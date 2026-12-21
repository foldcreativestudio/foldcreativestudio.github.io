/* FOLD client accounts: shared helper for the site pages (account, work). Separate session from the team app. */
(function () {
  const base = (document.currentScript && document.currentScript.src || '').replace(/assets\/fold-account\.js.*$/, '');
  let sbP = null;
  const STORE = 'fold-client-auth';
  function load(src) { return new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); }); }
  async function client() {
    if (!sbP) sbP = (async () => {
      if (!window.FOLD_CONFIG) await load(base + 'team/config.js');
      if (!window.supabase) await load(base + 'team/supabase.js');
      const c = window.FOLD_CONFIG || {};
      return window.supabase.createClient(c.url, c.key, {auth:{storageKey:STORE, persistSession:true, autoRefreshToken:true, detectSessionInUrl:false}});
    })();
    return sbP;
  }
  const hasSession = () => { try { return !!JSON.parse(localStorage.getItem(STORE) || 'null'); } catch (e) { return false; } };
  async function consumeOAuth(sb) {
    // OAuth (Google) return: Supabase sends ?code= (PKCE) or #access_token= (implicit).
    // detectSessionInUrl is off, so exchange/store the session here, then clean the URL.
    const q = new URLSearchParams(location.search), h = new URLSearchParams(location.hash.slice(1));
    const code = q.get('code'), at = h.get('access_token'), rt = h.get('refresh_token');
    if (!code && !at) return;
    try {
      if (code) await sb.auth.exchangeCodeForSession(code);
      else if (at && rt) await sb.auth.setSession({access_token:at, refresh_token:rt});
    } catch (e) { /* fall through: no session -> auth form */ }
    q.delete('code'); q.delete('state');
    const qs = q.toString();
    history.replaceState(null, '', location.pathname + (qs ? '?' + qs : ''));
  }
  async function me() {
    const oauthReturn = /[?&#](code|access_token)=/.test(location.search + location.hash);
    if (!oauthReturn && !hasSession()) return null;
    const sb = await client();
    if (oauthReturn) await consumeOAuth(sb);
    const { data } = await sb.auth.getSession();
    if (!data.session) return null;
    const u = data.session.user;
    let { data: c } = await sb.from('customers').select('*').eq('id', u.id).maybeSingle();
    if (!c) {
      // First Google sign-in: ensure a customers row (free-design window runs from its created_at).
      // Normally the DB trigger creates it; this is the safety net (needs the self-insert policy).
      const meta = u.user_metadata || {};
      const providers = (u.app_metadata && u.app_metadata.providers) || [u.app_metadata && u.app_metadata.provider];
      if (providers.includes('google')) {
        await sb.from('customers').insert({id:u.id,
          full_name:String(meta.full_name || meta.name || (u.email || '').split('@')[0] || '').slice(0, 120),
          email:u.email || null, company:'', country:''});
        ({ data: c } = await sb.from('customers').select('*').eq('id', u.id).maybeSingle());
      }
    }
    return c ? {...c, session:data.session} : null;
  }
  async function signInGoogle(redirectTo) {
    const sb = await client();
    const { error } = await sb.auth.signInWithOAuth({provider:'google', options:{redirectTo}});
    if (error) throw error;
  }
  async function fn(body) {
    const c = window.FOLD_CONFIG || (await client(), window.FOLD_CONFIG);
    const r = await fetch(c.url + '/functions/v1/fold-client', {method:'POST', headers:{apikey:c.key, Authorization:'Bearer ' + c.key, 'Content-Type':'application/json'}, body:JSON.stringify(body)});
    const j = await r.json().catch(() => ({}));
    if (!r.ok || j.error) throw new Error(j.error || ('HTTP ' + r.status));
    return j;
  }
  const loginFor = (phoneDigits, email) => phoneDigits ? `p${phoneDigits}@phone.foldcreativestudio.com` : String(email || '').trim().toLowerCase();
  async function signUp(v) {
    const r = await fn({action:'signup', ...v});
    const sb = await client();
    const { error } = await sb.auth.signInWithPassword({email:r.login, password:v.password});
    if (error) throw error;
    return me();
  }
  async function signIn(phoneDigits, email, password) {
    const sb = await client();
    const { error } = await sb.auth.signInWithPassword({email:loginFor(phoneDigits, email), password});
    if (error) throw error;
    return me();
  }
  async function signOut() { const sb = await client(); await sb.auth.signOut(); }
  window.FoldAccount = {client, me, signUp, signIn, signInGoogle, signOut, hasSession, base};
})();
