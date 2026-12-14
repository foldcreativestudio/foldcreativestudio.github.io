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
  async function me() {
    if (!hasSession()) return null;
    const sb = await client();
    const { data } = await sb.auth.getSession();
    if (!data.session) return null;
    const { data: c } = await sb.from('customers').select('*').eq('id', data.session.user.id).maybeSingle();
    return c ? {...c, session:data.session} : null;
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
  window.FoldAccount = {client, me, signUp, signIn, signOut, hasSession, base};
})();
