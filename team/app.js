/* FOLD Team — studio task manager (Supabase + offline demo) */
'use strict';

// ---------------------------------------------------------------- constants
const SERVICES = {packaging:'تغليف', identity:'هوية بصرية', social:'سوشيال ميديا', motion:'موشن', aiad:'إعلان AI', mockup:'موكاب 3D', print:'طباعة', other:'أخرى'};
const DEPTS = {management:'إدارة', design:'تصميم', motion:'موشن', video:'مونتاج', marketing:'ديجيتال ماركتينج', sales:'عملاء ومبيعات', print:'طباعة'};
const ROLES = {admin:'أدمن (كل الصلاحيات)', finance:'إدارة وحسابات', member:'عضو تيم'};
const STATUS = {new:'جديدة', todo:'لم تبدأ بعد', in_progress:'قيد التنفيذ', review:'مراجعة', revisions:'تعديلات', delivered:'تم التسليم', cancelled:'ملغية'};
const BOARD_COLS = [['inbox',['new','todo'],'بانتظار البدء'],['in_progress',['in_progress'],'قيد التنفيذ'],['review',['review'],'مراجعة'],['revisions',['revisions'],'تعديلات'],['delivered',['delivered'],'اتسلمت']];
const DURS = [[120,'ساعتين'],[420,'7 ساعات'],[1440,'يوم'],[2880,'يومين'],[4320,'3 أيام'],[10080,'أسبوع']];
const COLORS = ['#5B00FF','#FF1E8A','#E7FF00','#1A1A1A'];
const PRI = {1:'عاجل', 2:'عادي', 3:'غير عاجل'};

const ICON = {
  site:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>',
  bell:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>',
  tasks:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="7" height="16" rx="2"/><rect x="14" y="4" width="7" height="10" rx="2"/></svg>',
  clients:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21V8l9-5 9 5v13"/><path d="M9 21v-6h6v6"/></svg>',
  team:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.5 3.4-5.5 6.5-5.5s5.7 2 6.5 5.5"/><circle cx="17.5" cy="9" r="2.5"/><path d="M17 14.5c2.4.2 4 1.8 4.5 4.5"/></svg>',
  reports:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
  chat:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.9A8 8 0 1 1 21 12z"/></svg>',
  clip:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m21 11-8.5 8.5a5 5 0 0 1-7-7L14 4a3.5 3.5 0 0 1 5 5l-8.5 8.5a2 2 0 0 1-3-3L15 7"/></svg>',
  send:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11.5 21 3l-7.5 18-2.5-7.5z"/></svg>',
  clock:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  work:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="8" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/><path d="M17 13v8M13 17h8"/></svg>',
  share:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/></svg>',
  user:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/></svg>',
};

// ---------------------------------------------------------------- utils
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : 'id-' + Math.random().toString(36).slice(2) + Date.now().toString(36));
const nowIso = () => new Date().toISOString();
const fmtNum = n => Number(n || 0).toLocaleString('en-US');
const fmtDate = d => d ? new Date(d).toLocaleString('ar-EG-u-nu-latn', {weekday:'short', day:'numeric', month:'short', hour:'numeric', minute:'2-digit'}) : '';
const fmtDay = d => d ? new Date(d).toLocaleDateString('ar-EG-u-nu-latn', {day:'numeric', month:'short', year:'numeric'}) : '';
const initials = n => (n || '؟').trim().split(/\s+/).map(w => w[0]).slice(0, 2).join('');
const toLocalInput = d => { if (!d) return ''; const x = new Date(d); x.setMinutes(x.getMinutes() - x.getTimezoneOffset()); return x.toISOString().slice(0, 16); };
function durLabel(min) {
  if (!min) return '';
  const hit = DURS.find(d => d[0] === min); if (hit) return hit[1];
  const d = Math.floor(min / 1440), h = Math.floor(min % 1440 / 60), m = min % 60;
  return [d && `${d} يوم`, h && `${h} ساعة`, m && `${m} دقيقة`].filter(Boolean).join(' و ');
}
function spanText(ms) {
  ms = Math.abs(ms);
  const s = Math.floor(ms / 1000), d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60), sec = s % 60;
  const p = n => String(n).padStart(2, '0');
  if (d > 0) return `${d} يوم ${p(h)}:${p(m)}:${p(sec)}`;
  return `${p(h)}:${p(m)}:${p(sec)}`;
}
function toast(msg, err) {
  const el = document.createElement('div'); el.className = 'toast' + (err ? ' err' : ''); el.textContent = msg;
  $('#toasts').appendChild(el); setTimeout(() => el.remove(), err ? 5200 : 2800);
}
function errMsg(e) {
  const m = (e && (e.message || e.error_description || e.msg)) || String(e);
  const map = {
    'Invalid login credentials':'البريد الإلكتروني أو كلمة المرور غير صحيحة',
    'only the admin can edit task details':'تعديل بيانات المهمة للأدمن بس',
    'only the admin marks a task delivered':'تأكيد التسليم للعميل من صلاحيات المسؤول',
    'this task is not assigned to you':'هذه المهمة ليست مسندة إليك',
    'only the admin can change role, job or status':'الأدمن بس اللي يغير الوظيفة والصلاحيات',
    'User already registered':'هذا البريد مسجل بالفعل',
    'Password should be at least 6 characters':'كلمة السر لازم 6 حروف على الأقل',
    'already been registered':'هذا البريد مسجل بالفعل',
    'already_setup':'حساب المسؤول موجود بالفعل، سُجّل الدخول به',
    'bad_email':'البريد الإلكتروني غير صحيح',
    'short_password':'كلمة السر لازم 6 حروف على الأقل',
    'admin_only':'الحاجة دي للأدمن بس',
    'cannot_delete_self':'مينفعش تحذف نفسك',
    'Failed to send a request':'مفيش اتصال بالسيرفر، اتأكد من النت',
  };
  for (const k in map) if (m.includes(k)) return map[k];
  return m;
}

// countdown state for a task
function cdState(t, now = Date.now()) {
  if (t.status === 'cancelled') return {cls:'none', text:'ملغية'};
  if (t.status === 'delivered') {
    if (t.deadline && t.delivered_at) {
      const diff = new Date(t.deadline) - new Date(t.delivered_at);
      return {cls:'done', text: diff >= 0 ? 'تم التسليم في الموعد' : 'تم التسليم متأخرًا ' + spanText(diff).replace(/:\d\d$/, '')};
    }
    return {cls:'done', text:'تم التسليم'};
  }
  if (!t.deadline) {
    if (t.duration_min) return {cls:'wait', text:`${durLabel(t.duration_min)} · تبدأ عند الضغط على ابدأ`, short: durLabel(t.duration_min)};
    return {cls:'none', text:'من غير ميعاد'};
  }
  const left = new Date(t.deadline) - now;
  if (left < 0) return {cls:'late', text:'متأخرة ' + spanText(left), left};
  return {cls: left < 864e5 ? 'soon' : 'ok', text:'باقي ' + spanText(left), left};
}
function cdHtml(t) {
  const s = cdState(t);
  return `<span class="cd ${s.cls}" data-cd="${t.id}">${ICON.clock}<span>${esc(s.short || s.text)}</span></span>`;
}

// ---------------------------------------------------------------- config
const CFG = (() => {
  const f = window.FOLD_CONFIG || {};
  let url = f.url, key = f.key;
  try { const ls = JSON.parse(localStorage.getItem('fold-cfg') || 'null'); if (ls && !url) { url = ls.url; key = ls.key; } } catch (e) {}
  // When the real server is configured, the demo only opens with ?demo in the link.
  let demo = localStorage.getItem('fold-mode') === 'demo';
  if (f.url && !/[?&]demo\b/.test(location.search)) { demo = false; localStorage.removeItem('fold-mode'); }
  return {url, key, demo};
})();

// ================================================================= SUPABASE API
function SupaAPI(url, key) {
  const sb = supabase.createClient(url, key, {auth:{persistSession:true, autoRefreshToken:true, detectSessionInUrl:true}});
  const ok = ({data, error}) => { if (error) throw error; return data; };
  let channel;
  return {
    demo:false, sb,
    async session() { return (await sb.auth.getSession()).data.session; },
    async signIn(email, password) { ok(await sb.auth.signInWithPassword({email, password})); },
    async signOut() { await sb.auth.signOut(); },
    async resetPassword(email) { ok(await sb.auth.resetPasswordForEmail(email, {redirectTo: location.origin + location.pathname})); },
    async setPassword(password) { ok(await sb.auth.updateUser({password})); },
    onAuth(cb) { sb.auth.onAuthStateChange((ev, s) => cb(ev, s)); },
    async me() { const s = await this.session(); if (!s) return null; return ok(await sb.from('profiles').select('*').eq('id', s.user.id).maybeSingle()); },
    async profiles() { return ok(await sb.from('profiles').select('*').order('created_at')); },
    async updateProfile(id, patch) { return ok(await sb.from('profiles').update(patch).eq('id', id).select().single()); },
    async fn(body) {
      const {data, error} = await sb.functions.invoke('fold-admin', {body});
      if (error) { let msg = error.message; try { const j = await error.context.json(); msg = j.error || msg; } catch (e) {} throw new Error(msg); }
      return data;
    },
    async needsSetup() { const d = await this.fn({action:'needs_setup'}); return !!(d && d.needs_setup); },
    async bootstrap(full_name, email, password) { await this.fn({action:'bootstrap', full_name, email, password}); },
    async addMember(m) { await this.fn({action:'create_member', ...m, email:m.email.toLowerCase()}); },
    async resetMemberPassword(user_id, password) { await this.fn({action:'set_password', user_id, password}); },
    async deleteMember(user_id) { await this.fn({action:'delete_member', user_id}); },
    async clients() { return ok(await sb.from('clients').select('*').order('created_at', {ascending:false})); },
    async saveClient(c) {
      const row = {name:c.name, company:c.company || null, phone:c.phone || null, country:c.country || null, industry:c.industry || null, notes:c.notes || null};
      if (c.id) return ok(await sb.from('clients').update(row).eq('id', c.id).select().single());
      return ok(await sb.from('clients').insert(row).select().single());
    },
    async deleteClient(id) { ok(await sb.from('clients').delete().eq('id', id)); },
    async tasks() { return ok(await sb.from('tasks').select('*').order('created_at', {ascending:false}).limit(1000)); },
    async saveTask(t) {
      const row = {...t}; delete row.id;
      if (t.id) return ok(await sb.from('tasks').update(row).eq('id', t.id).select().single());
      return ok(await sb.from('tasks').insert(row).select().single());
    },
    async patchTask(id, patch) { return ok(await sb.from('tasks').update(patch).eq('id', id).select().single()); },
    async deleteTask(id) { ok(await sb.from('tasks').delete().eq('id', id)); },
    async finance() { return ok(await sb.from('task_finance').select('*')); },
    async saveFinance(f) { return ok(await sb.from('task_finance').upsert({...f, updated_at: nowIso()}).select().single()); },
    async comments(taskId) { return ok(await sb.from('task_comments').select('*').eq('task_id', taskId).order('created_at')); },
    async addComment(taskId, body, me) { return ok(await sb.from('task_comments').insert({task_id:taskId, body, author_id:me.id}).select().single()); },
    async activity(taskId) { return ok(await sb.from('activity').select('*').eq('task_id', taskId).order('created_at', {ascending:false}).limit(40)); },
    async files(taskId) { return ok(await sb.from('task_files').select('*').eq('task_id', taskId).order('created_at', {ascending:false})); },
    async upload(taskId, file, me) {
      const safe = file.name.replace(/[^\w.\-]+/g, '_').slice(-80) || 'file';
      const path = `${taskId}/${Date.now()}_${safe}`;
      ok(await sb.storage.from('task-files').upload(path, file, {upsert:false, contentType:file.type || undefined}));
      return ok(await sb.from('task_files').insert({task_id:taskId, path, name:file.name, size:file.size, uploaded_by:me.id}).select().single());
    },
    async fileUrl(f) { return ok(await sb.storage.from('task-files').createSignedUrl(f.path, 3600, {download:f.name})).signedUrl; },
    async deleteFile(f) { await sb.storage.from('task-files').remove([f.path]); ok(await sb.from('task_files').delete().eq('id', f.id)); },
    async notifications() { return ok(await sb.from('notifications').select('*').order('created_at', {ascending:false}).limit(60)); },
    async markRead(ids) { if (ids.length) ok(await sb.from('notifications').update({read:true}).in('id', ids)); },
    async checkDeadlines() { try { await sb.rpc('check_deadlines'); } catch (e) {} },
    async messages(room) { const d = ok(await sb.from('messages').select('*').eq('room', room).order('created_at', {ascending:false}).limit(150)); return d.reverse(); },
    async sendMessage(room, body, file, me) {
      const row = {room, body:body || '', sender_id:me.id};
      if (file) {
        const safe = file.name.replace(/[^\w.\-]+/g, '_').slice(-80) || 'file';
        const path = `chat/${room.replace(/[^\w-]+/g, '_')}/${Date.now()}_${safe}`;
        ok(await sb.storage.from('task-files').upload(path, file, {upsert:false, contentType:file.type || undefined}));
        Object.assign(row, {file_path:path, file_name:file.name, file_type:file.type || ''});
      }
      return ok(await sb.from('messages').insert(row).select().single());
    },
    async deleteMessage(m) { if (m.file_path) await sb.storage.from('task-files').remove([m.file_path]); ok(await sb.from('messages').delete().eq('id', m.id)); },
    async chatUnread() { const d = ok(await sb.rpc('chat_unread')); return Object.fromEntries((d || []).map(r => [r.room, Number(r.n)])); },
    async markRoomRead(room, me) { await sb.from('chat_reads').upsert({user_id:me.id, room, last_read:nowIso()}); },
    async msgFileUrl(m) { return ok(await sb.storage.from('task-files').createSignedUrl(m.file_path, 3600)).signedUrl; },
    async portfolio() {
      const [items, vw] = await Promise.all([sb.from('portfolio_items').select('*').order('sort').order('created_at', {ascending:false}), sb.from('portfolio_views').select('item_id,views')]);
      const m = Object.fromEntries(((vw && vw.data) || []).map(x => [x.item_id, x.views]));
      return ok(items).map(p => ({...p, views:m[p.id] || 0}));
    },
    async savePortfolio(p) {
      const row = {...p, updated_at: nowIso()}; delete row.id; delete row.created_at; delete row.created_by; delete row.views;
      if (p.id) return ok(await sb.from('portfolio_items').update(row).eq('id', p.id).select().single());
      return ok(await sb.from('portfolio_items').insert(row).select().single());
    },
    async deletePortfolio(p) {
      const paths = [p.cover_path, ...(p.gallery || []).map(g => g.path)].filter(x => x && !/^https?:/.test(x));
      if (paths.length) await sb.storage.from('portfolio').remove(paths);
      ok(await sb.from('portfolio_items').delete().eq('id', p.id));
    },
    async uploadPortfolio(file, folder) {
      const safe = file.name.replace(/[^\w.\-]+/g, '_').slice(-60) || 'file';
      const path = `${folder}/${Date.now()}_${Math.random().toString(36).slice(2, 6)}_${safe}`;
      ok(await sb.storage.from('portfolio').upload(path, file, {upsert:false, contentType:file.type || undefined, cacheControl:'31536000'}));
      return path;
    },
    async removePortfolioFiles(paths) { paths = paths.filter(x => x && !/^https?:/.test(x)); if (paths.length) await sb.storage.from('portfolio').remove(paths); },
    pubUrl(path) { return !path ? '' : /^(data:|https?:)/.test(path) ? path : `${url}/storage/v1/object/public/portfolio/${path.split('/').map(encodeURIComponent).join('/')}`; },
    async siteContent(key) { const d = ok(await sb.from('site_content').select('value').eq('key', key).maybeSingle()); return d ? d.value : {}; },
    async saveSiteContent(key, value) { ok(await sb.from('site_content').upsert({key, value, updated_at: nowIso()})); },
    async siteVisits(since) { return ok(await sb.from('site_visits').select('*').gte('started_at', since).order('started_at', {ascending:false}).limit(5000)); },
    async siteMembers() { return ok(await sb.from('customers').select('*').order('created_at', {ascending:false})); },
    async memberOrders() {
      let r = await sb.from('package_orders').select('no,package,price,plan_id,currency,customer_id,created_at,offer,offer_state,offer_note,task_id,tasks(status,client_approval_status,client_deliverable_url)').not('customer_id', 'is', null);
      if (r.error) r = await sb.from('package_orders').select('no,package,price,plan_id,currency,customer_id,created_at,offer,offer_state,offer_note,tasks(status)').not('customer_id', 'is', null);
      if (r.error) r = await sb.from('package_orders').select('no,package,price,customer_id,created_at,offer,offer_state,offer_note,tasks(status)').not('customer_id', 'is', null);
      if (r.error) r = await sb.from('package_orders').select('no,package,price,customer_id,created_at').not('customer_id', 'is', null);
      return r.error ? [] : r.data;
    },
    async setOrderOffer(no, v) { ok(await sb.from('package_orders').update({...v, offer_at: nowIso()}).eq('no', no)); },
    async tickets() { return ok(await sb.from('support_tickets').select('*, ticket_messages(id, staff, body, created_at)').order('updated_at', {ascending:false})); },
    async ticketMsgs(id) { return ok(await sb.from('ticket_messages').select('*').eq('ticket_id', id).order('created_at')); },
    async replyTicket(id, body) { ok(await sb.from('ticket_messages').insert({ticket_id:id, staff:true, body})); },
    async setTicket(id, status) { ok(await sb.from('support_tickets').update({status}).eq('id', id)); },
    async setClientDelivery(taskId, v) { const r = await sb.rpc('team_set_client_delivery', {p_task_id:taskId, p_url:v.url || null, p_label:v.label || null, p_visible:!!v.visible}); if (r.error) throw r.error; return r.data; },
    async siteComments() { return ok(await sb.from('portfolio_comments').select('*, portfolio_items(title)').order('created_at', {ascending:false}).limit(200)); },
    async hideComment(id, hidden) { ok(await sb.from('portfolio_comments').update({hidden}).eq('id', id)); },
    async deleteComment(id) { ok(await sb.from('portfolio_comments').delete().eq('id', id)); },
    async staffComment(item_id, body) { ok(await sb.from('portfolio_comments').insert({item_id, staff:true, body})); },
    async customerFn(body) {
      const {data, error} = await sb.functions.invoke('fold-client', {body});
      if (error) { let msg = error.message; try { const j = await error.context.json(); msg = j.error || msg; } catch (e) {} throw new Error(msg); }
      return data;
    },
    async packageOrders() { let r = await sb.from('package_orders').select('no,package,price,plan_id,currency,country,created_at').order('created_at', {ascending:false}); if (r.error) r = await sb.from('package_orders').select('no,package,price,country,created_at').order('created_at', {ascending:false}); if (r.error) return null; return r.data; },
    subscribe(me, onNotif, onChange, onMessage) {
      if (channel) sb.removeChannel(channel);
      channel = sb.channel('fold-' + me.id)
        .on('postgres_changes', {event:'INSERT', schema:'public', table:'notifications', filter:`user_id=eq.${me.id}`}, p => onNotif(p.new))
        .on('postgres_changes', {event:'*', schema:'public', table:'tasks'}, () => onChange())
        .on('postgres_changes', {event:'INSERT', schema:'public', table:'messages'}, p => onMessage && onMessage(p.new))
        .subscribe();
    },
  };
}

// ================================================================= DEMO API (local, same rules as the database)
function DemoAPI() {
  const KEY = 'fold-demo-db';
  let db = JSON.parse(localStorage.getItem(KEY) || 'null') || seed();
  let me = JSON.parse(localStorage.getItem('fold-demo-me') || 'null');
  let subs = null;
  const save = () => localStorage.setItem(KEY, JSON.stringify(db));
  const clone = x => JSON.parse(JSON.stringify(x));
  const role = () => (db.profiles.find(p => p.id === me) || {}).role;
  const isMgr = () => ['admin','finance'].includes(role());
  function seed() {
    const P = (id, full_name, job_title, department, role, color) => ({id, full_name, email: id + '@fold.studio', job_title, department, role, color, active:true, created_at: nowIso()});
    const profiles = [
      P('muhamed','محمد ربيع','Creative Director','management','admin','#5B00FF'),
      P('ahmed','أحمد الكردي','Sales & Print Manager','sales','finance','#1A1A1A'),
      P('sara','سارة','Creative Designer','design','member','#FF1E8A'),
      P('omar','عمر','Motion Designer','motion','member','#E7FF00'),
    ];
    const C = (id, name, company, phone, country, industry) => ({id, name, company, phone, country, industry, notes:'', source:'manual', created_at: nowIso()});
    const clients = [C('c1','أ. هشام','Egy Food','01000000001','مصر','مصنع أغذية'), C('c2','د. منى','عيادة منى للأسنان','01000000002','مصر','عيادة'), C('c3','خالد','Dar Estates','966500000003','السعودية','عقارات')];
    const H = 36e5, n = Date.now();
    const T = (o) => ({id:uid(), description:'', priority:2, duration_min:null, deadline:null, started_at:null, delivered_at:null, drive_url:'', brief:null, source:'manual', created_by:'muhamed', created_at:new Date(n - 3 * 864e5).toISOString(), updated_at:nowIso(), ...o});
    const tasks = [
      T({client_id:'c1', title:'تغليف كيكة حكاية - شوكولاتة', service:'packaging', assignee_id:'sara', status:'in_progress', priority:1, duration_min:2880, started_at:new Date(n - 30 * H).toISOString(), deadline:new Date(n + 18 * H).toISOString()}),
      T({client_id:'c1', title:'ريل إعلان حكاية 15 ثانية', service:'motion', assignee_id:'omar', status:'todo', duration_min:1440}),
      T({client_id:'c2', title:'12 بوست سوشيال لشهر يناير', service:'social', assignee_id:'sara', status:'review', duration_min:10080, started_at:new Date(n - 6 * 864e5).toISOString(), deadline:new Date(n + 864e5 * 1.2).toISOString()}),
      T({client_id:'c3', title:'إعلان AI لمشروع سكني', service:'aiad', assignee_id:'omar', status:'in_progress', duration_min:420, started_at:new Date(n - 8 * H).toISOString(), deadline:new Date(n - H).toISOString()}),
      T({client_id:'c2', title:'بريف: عيادة منى - هوية', service:'identity', assignee_id:null, status:'new', source:'brief', brief:{'الاسم':'د. منى','النشاط':'عيادة أسنان','الخدمة':'هوية بصرية + سوشيال','الستايل':'فخم وهادي','الميعاد':'خلال أسبوعين'}}),
      T({client_id:'c1', title:'تحديث تغليف بسكويت', service:'packaging', assignee_id:'sara', status:'delivered', duration_min:4320, started_at:new Date(n - 9 * 864e5).toISOString(), deadline:new Date(n - 6 * 864e5).toISOString(), delivered_at:new Date(n - 6.2 * 864e5).toISOString()}),
    ];
    const finance = [{task_id:tasks[0].id, price:8000, paid:4000, currency:'EGP', notes:''}, {task_id:tasks[2].id, price:6000, paid:6000, currency:'EGP', notes:''}, {task_id:tasks[3].id, price:600, paid:300, currency:'USD', notes:'عميل خليجي'}, {task_id:tasks[5].id, price:4500, paid:4500, currency:'EGP', notes:''}];
    const M = (sender_id, body, mins) => ({id:uid(), room:'general', sender_id, body, file_path:null, file_name:null, file_type:null, created_at:new Date(n - mins * 6e4).toISOString()});
    const messages = [M('muhamed','صباح الفل يا تيم. النهارده عايزين نخلص تغليف حكاية ونبعت السوشيال للمراجعة.', 180), M('sara','تمام، التغليف قرب يخلص وهبعته على المراجعة بعد الضهر.', 170), M('omar','أنا شغال على إعلان العقارات، محتاج الصور النهائية للمشروع.', 95), M('ahmed','هبعتهالك من العميل خلال ساعة.', 90)];
    return {profiles, clients, tasks, finance, comments:[], files:[], notifications:[], activity:[], messages, reads:{}};
  }
  function notify(user, task, kind, title, body) {
    if (!user) return;
    const n = {id:uid(), user_id:user, task_id:task, kind, title, body, read:false, created_at:nowIso()};
    db.notifications.unshift(n);
    if (subs && user === me) setTimeout(() => subs.onNotif(clone(n)), 50);
  }
  const notifyMgrs = (task, kind, title, body, except) => db.profiles.filter(p => p.active && ['admin','finance'].includes(p.role) && p.id !== except).forEach(p => notify(p.id, task, kind, title, body));
  const log = (task, action, detail) => db.activity.unshift({id:uid(), task_id:task, actor_id:me, action, detail, created_at:nowIso()});
  const nameOf = id => (db.profiles.find(p => p.id === id) || {}).full_name || '';
  function rules(old, t) {
    t.updated_at = nowIso();
    if (old && !isMgr()) {
      if (old.assignee_id !== me) throw new Error('this task is not assigned to you');
      for (const k of ['title','client_id','assignee_id','duration_min','priority','service','description']) if ((t[k] ?? null) !== (old[k] ?? null)) throw new Error('only the admin can edit task details');
      if (t.status === 'delivered') throw new Error('only the admin marks a task delivered');
    }
    if (t.status === 'in_progress' && !t.started_at) t.started_at = nowIso();
    if (t.started_at && !t.deadline && t.duration_min) t.deadline = new Date(new Date(t.started_at).getTime() + t.duration_min * 6e4).toISOString();
    if (t.status === 'delivered' && (!old || old.status !== 'delivered')) t.delivered_at = nowIso();
    else if (t.status !== 'delivered') t.delivered_at = null;
    return t;
  }
  function after(old, t) {
    if (!old) {
      log(t.id, 'created', t.title);
      if (t.assignee_id && t.assignee_id !== me) notify(t.assignee_id, t.id, 'assigned', 'مهمة جديدة معاك', t.title);
      return;
    }
    if (t.assignee_id !== old.assignee_id) { log(t.id, 'assigned', nameOf(t.assignee_id)); if (t.assignee_id && t.assignee_id !== me) notify(t.assignee_id, t.id, 'assigned', 'مهمة جديدة معاك', t.title); }
    if (t.status !== old.status) {
      log(t.id, 'status', STATUS[t.status]);
      if (['review','in_progress'].includes(t.status)) notifyMgrs(t.id, 'status', nameOf(me) + ': ' + STATUS[t.status], t.title, me);
      else if (['revisions','delivered'].includes(t.status) && t.assignee_id !== me) notify(t.assignee_id, t.id, 'status', t.status === 'revisions' ? 'المهمة رجعت بتعديلات' : 'المهمة اتسلمت للعميل', t.title);
    }
    if (t.deadline !== old.deadline && t.deadline && old.started_at) notify(t.assignee_id, t.id, 'deadline', 'ميعاد التسليم اتغير', t.title);
  }
  const changed = () => { save(); if (subs) setTimeout(subs.onChange, 30); };
  return {
    demo:true,
    async session() { return me ? {user:{id:me}} : null; },
    async signIn(id) { me = id; localStorage.setItem('fold-demo-me', JSON.stringify(id)); },
    async signOut() { me = null; localStorage.removeItem('fold-demo-me'); },
    async resetPassword() {}, async setPassword() {}, onAuth() {},
    demoUsers() { return clone(db.profiles.filter(p => p.active)); },
    reset() { localStorage.removeItem(KEY); db = seed(); save(); },
    async me() { return clone(db.profiles.find(p => p.id === me) || null); },
    async profiles() { return clone(db.profiles); },
    async updateProfile(id, patch) { const p = db.profiles.find(x => x.id === id); Object.assign(p, patch); changed(); return clone(p); },
    async needsSetup() { return false; },
    async resetMemberPassword() {},
    async deleteMember(id) { db.profiles = db.profiles.filter(p => p.id !== id); db.tasks.forEach(t => { if (t.assignee_id === id) t.assignee_id = null; }); changed(); },
    async addMember(m) {
      if (db.profiles.some(p => p.email === m.email.toLowerCase())) throw new Error('User already registered');
      db.profiles.push({id:uid(), full_name:m.full_name, email:m.email.toLowerCase(), job_title:m.job_title, department:m.department, role:m.role, color:m.color, active:true, created_at:nowIso()}); changed();
    },
    async clients() { return clone(db.clients); },
    async saveClient(c) {
      if (c.id) { const x = db.clients.find(y => y.id === c.id); Object.assign(x, c); changed(); return clone(x); }
      const x = {...c, id:uid(), source:'manual', created_by:me, created_at:nowIso()}; db.clients.unshift(x); changed(); return clone(x);
    },
    async deleteClient(id) { db.clients = db.clients.filter(c => c.id !== id); db.tasks.forEach(t => { if (t.client_id === id) t.client_id = null; }); changed(); },
    async tasks() { return clone(db.tasks); },
    async saveTask(t) {
      if (t.id) { const i = db.tasks.findIndex(x => x.id === t.id); const old = clone(db.tasks[i]); const n = rules(old, {...old, ...t}); db.tasks[i] = n; after(old, n); changed(); return clone(n); }
      const n = rules(null, {id:uid(), status:'todo', priority:2, source:'manual', created_by:me, created_at:nowIso(), delivered_at:null, started_at:null, deadline:null, ...t}); db.tasks.unshift(n); after(null, n); changed(); return clone(n);
    },
    async patchTask(id, patch) { return this.saveTask({id, ...patch}); },
    async deleteTask(id) { db.tasks = db.tasks.filter(t => t.id !== id); db.finance = db.finance.filter(f => f.task_id !== id); changed(); },
    async finance() { return isMgr() ? clone(db.finance) : []; },
    async saveFinance(f) { if (!isMgr()) throw new Error('no access'); db.finance = db.finance.filter(x => x.task_id !== f.task_id); db.finance.push({...f, updated_at:nowIso()}); changed(); return clone(f); },
    async comments(taskId) { return clone(db.comments.filter(c => c.task_id === taskId)); },
    async addComment(taskId, body) {
      const c = {id:uid(), task_id:taskId, author_id:me, body, created_at:nowIso()}; db.comments.push(c);
      const t = db.tasks.find(x => x.id === taskId);
      if (t.assignee_id !== me) notify(t.assignee_id, t.id, 'comment', 'تعليق من ' + nameOf(me), body.slice(0, 140));
      notifyMgrs(t.id, 'comment', 'تعليق من ' + nameOf(me), body.slice(0, 140), me); changed(); return clone(c);
    },
    async activity(taskId) { return clone(db.activity.filter(a => a.task_id === taskId)); },
    async files(taskId) { return clone(db.files.filter(f => f.task_id === taskId)); },
    async upload(taskId, file) {
      if (file.size > 1.5e6) throw new Error('في النسخة التجريبية الملف لازم يكون أقل من 1.5 ميجا');
      const data = await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(file); });
      const f = {id:uid(), task_id:taskId, path:data, name:file.name, size:file.size, uploaded_by:me, created_at:nowIso()}; db.files.unshift(f);
      try { save(); } catch (e) { db.files.shift(); throw new Error('امتلأت مساحة النسخة التجريبية'); } return clone(f);
    },
    async fileUrl(f) { return f.path; },
    async deleteFile(f) { db.files = db.files.filter(x => x.id !== f.id); changed(); },
    async notifications() { return clone(db.notifications.filter(n => n.user_id === me).slice(0, 60)); },
    async markRead(ids) { db.notifications.forEach(n => { if (ids.includes(n.id)) n.read = true; }); save(); },
    async checkDeadlines() {
      const now = Date.now(); let ch = false;
      db.tasks.forEach(t => {
        if (['delivered','cancelled'].includes(t.status) || !t.deadline) return;
        const left = new Date(t.deadline) - now;
        if (left < 0 && !t.warned_late) { notify(t.assignee_id, t.id, 'late', 'المهمة اتأخرت عن ميعادها', t.title); notifyMgrs(t.id, 'late', 'مهمة متأخرة', t.title, t.assignee_id); t.warned_late = t.warned_24h = true; ch = true; }
        else if (left > 0 && left < 864e5 && !t.warned_24h) { notify(t.assignee_id, t.id, 'deadline', 'باقي أقل من 24 ساعة على التسليم', t.title); notifyMgrs(t.id, 'deadline', 'تسليم خلال 24 ساعة', t.title, t.assignee_id); t.warned_24h = true; ch = true; }
      });
      if (ch) save();
    },
    async messages(room) { db.messages = db.messages || []; return clone(db.messages.filter(m => m.room === room).slice(-150)); },
    async sendMessage(room, body, file) {
      let path = null;
      if (file) {
        if (file.size > 1.5e6) throw new Error('في النسخة التجريبية الملف لازم يكون أقل من 1.5 ميجا');
        path = await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(file); });
      }
      const m = {id:uid(), room, sender_id:me, body:body || '', file_path:path, file_name:file ? file.name : null, file_type:file ? file.type : null, created_at:nowIso()};
      db.messages = db.messages || []; db.messages.push(m);
      try { save(); } catch (e) { db.messages.pop(); throw new Error('امتلأت مساحة النسخة التجريبية'); }
      if (subs && subs.onMessage) setTimeout(() => subs.onMessage(clone(m)), 30);
      return clone(m);
    },
    async deleteMessage(m) { db.messages = db.messages.filter(x => x.id !== m.id); save(); },
    async chatUnread() {
      const reads = (db.reads || {})[me] || {}, mine = db.profiles.find(p => p.id === me), out = {};
      (db.messages || []).forEach(m => {
        if (m.sender_id === me) return;
        if (!['general', 'consults', 'plans', 'free'].includes(m.room) && !m.room.includes(me)) return;
        if (m.created_at > (reads[m.room] || (mine && mine.created_at) || '')) out[m.room] = (out[m.room] || 0) + 1;
      });
      return out;
    },
    async markRoomRead(room) { db.reads = db.reads || {}; (db.reads[me] = db.reads[me] || {})[room] = nowIso(); save(); },
    async msgFileUrl(m) { return m.file_path; },
    async portfolio() { return clone((db.portfolio || []).slice().sort((x, y) => x.sort - y.sort || (y.created_at > x.created_at ? 1 : -1))); },
    async savePortfolio(p) {
      if (!isMgr()) throw new Error('غير مسموح');
      db.portfolio = db.portfolio || [];
      if (p.id) { const i = db.portfolio.findIndex(x => x.id === p.id); db.portfolio[i] = {...db.portfolio[i], ...p, updated_at: nowIso()}; save(); return clone(db.portfolio[i]); }
      const row = {...p, id: uid(), created_at: nowIso(), updated_at: nowIso()}; db.portfolio.push(row); save(); return clone(row);
    },
    async deletePortfolio(p) { db.portfolio = (db.portfolio || []).filter(x => x.id !== p.id); save(); },
    async uploadPortfolio(file) { if (file.size > 1.5e6) throw new Error('في النسخة التجريبية الملف لازم يبقى أقل من 1.5 ميجا'); return await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(file); }); },
    async removePortfolioFiles() {},
    pubUrl(path) { return path || ''; },
    async siteContent(key) { return clone((db.site || {})[key] || {}); },
    async saveSiteContent(key, value) { db.site = db.site || {}; db.site[key] = value; save(); },
    async packageOrders() { return null; },
    async siteVisits() { return []; },
    async siteMembers() { return clone(db.members || []); },
    async memberOrders() { return clone(db.memberOrders || []); },
    async setOrderOffer(no, v) { const o = (db.memberOrders || []).find(x => x.no === no); if (o) { Object.assign(o, v, {offer_at: nowIso()}); save(); } },
    async tickets() { return clone(db.tickets || []); },
    async ticketMsgs(id) { return clone(((db.tickets || []).find(t => t.id === id) || {}).ticket_messages || []); },
    async replyTicket(id, body) { const t = (db.tickets || []).find(x => x.id === id); if (t) { t.ticket_messages.push({id:uid(), staff:true, body, created_at:nowIso()}); t.updated_at = nowIso(); save(); } },
    async setTicket(id, status) { const t = (db.tickets || []).find(x => x.id === id); if (t) { t.status = status; save(); } },
    async setClientDelivery(taskId, v) { const t = db.tasks.find(x => x.id === taskId); if (t) { t.client_deliverable_url = v.url || null; t.client_deliverable_label = v.label || null; t.client_visible = !!v.visible; if (v.visible && v.url && t.status === 'review') t.client_approval_status = 'pending'; save(); } },
    async siteComments() { return clone(db.comments || []); },
    async hideComment(id, hidden) { const c = (db.comments || []).find(x => x.id === id); if (c) { c.hidden = hidden; save(); } },
    async deleteComment(id) { db.comments = (db.comments || []).filter(x => x.id !== id); save(); },
    async staffComment(item_id, body) { db.comments = db.comments || []; db.comments.unshift({id:uid(), item_id, staff:true, author_name:'FOLD Studio', body, created_at:nowIso(), portfolio_items:{title:''}}); save(); },
    async customerFn(b) { if (b.action === 'delete_customer') { db.members = (db.members || []).filter(x => x.id !== b.user_id); save(); } return {ok:true}; },
    subscribe(_me, onNotif, onChange, onMessage) { subs = {onNotif, onChange, onMessage}; },
  };
}

// ================================================================= state
const S = {
  api:null, me:null, profiles:[], clients:[], tasks:[], finance:{}, notifs:[],
  view: localStorage.getItem('fold-view') || 'tasks',
  who: localStorage.getItem('fold-who') || 'all', layout: localStorage.getItem('fold-layout') || 'board',
  room:'general', chatOpen:false, msgs:[], unread:{}, q:'', clientFilter:null, month: new Date().toISOString().slice(0, 7),
};
const isAdmin = () => S.me && S.me.role === 'admin';
const isMgr = () => S.me && ['admin','finance'].includes(S.me.role);
const prof = id => S.profiles.find(p => p.id === id);
const client = id => S.clients.find(c => c.id === id);
function avHtml(p, cls = '') {
  if (!p) return `<span class="av ${cls}" style="background:var(--card);color:var(--ch50);border-style:dashed">؟</span>`;
  const lime = (p.color || '').toUpperCase() === '#E7FF00' ? ' lime' : '';
  return `<span class="av ${cls}${lime}" style="background:${esc(p.color || '#5B00FF')}" title="${esc(p.full_name)}">${esc(initials(p.full_name))}</span>`;
}

// ================================================================= boot
async function boot() {
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('sw.js').catch(() => {});
    navigator.serviceWorker.addEventListener('message', e => { if (e.data && e.data.openTask) openTask(e.data.openTask); if (e.data && e.data.openRoom) { S.view = 'chat'; S.room = e.data.openRoom; S.chatOpen = true; render(); } });
  }
  if (CFG.demo) S.api = DemoAPI();
  else if (CFG.url && CFG.key) S.api = SupaAPI(CFG.url, CFG.key);
  else return renderSetup();
  S.api.onAuth((ev) => { if (ev === 'PASSWORD_RECOVERY') passwordModal(true); if (ev === 'SIGNED_OUT') renderLogin(); });
  const s = await S.api.session().catch(() => null);
  if (!s) return renderLogin();
  await enter();
}

async function enter() {
  try { S.me = await S.api.me(); } catch (e) { toast(errMsg(e), true); }
  if (!S.me) return renderLogin();
  try { localStorage.setItem('fold-notrack', '1'); } catch (e) {}
  if (!S.me.active) return renderPending();
  renderShell();
  await loadAll();
  S.api.subscribe(S.me, onNotif, debounce(refresh, 400), onMessage);
  loadUnread();
  S.api.checkDeadlines().then(loadNotifs);
  setInterval(() => S.api.checkDeadlines().then(loadNotifs), 10 * 6e4);
  const qs = new URLSearchParams(location.search), tid = qs.get('task'), rm = qs.get('room'); if (tid) openTask(tid); if (rm) { S.view = 'chat'; S.room = rm; S.chatOpen = true; render(); }
}
function debounce(fn, ms) { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; }

async function loadAll() {
  try {
    const [p, c, t, f] = await Promise.all([S.api.profiles(), S.api.clients(), S.api.tasks(), isMgr() ? S.api.finance() : Promise.resolve([])]);
    S.profiles = p; S.clients = c; S.tasks = t; S.finance = Object.fromEntries(f.map(x => [x.task_id, x]));
  } catch (e) { toast(errMsg(e), true); }
  await loadLists();
  await loadNotifs();
  render();
}
async function refresh() {
  try {
    const [t, f, p] = await Promise.all([S.api.tasks(), isMgr() ? S.api.finance() : Promise.resolve([]), S.api.profiles()]);
    S.tasks = t; S.profiles = p; S.finance = Object.fromEntries(f.map(x => [x.task_id, x]));
    render();
    if (S.openTaskId && $('#taskModal')) openTask(S.openTaskId, true);
  } catch (e) {}
}
async function loadNotifs() {
  try { S.notifs = await S.api.notifications(); } catch (e) { S.notifs = []; }
  const n = S.notifs.filter(x => !x.read).length;
  const b = $('#bellBadge'); if (b) { b.textContent = n > 99 ? '99+' : n; b.hidden = !n; }
  if ($('#np')) renderNotifPanel();
  if ('setAppBadge' in navigator) { try { n ? navigator.setAppBadge(n) : navigator.clearAppBadge(); } catch (e) {} }
}
function onNotif(n) {
  loadNotifs(); refresh();
  toast(n.title + (n.body ? ' — ' + n.body : ''));
  if ('Notification' in window && Notification.permission === 'granted' && (document.hidden || !document.hasFocus())) {
    const opts = {body:n.body || '', icon:'icon-192.png', badge:'icon-192.png', tag:n.id, data:{taskId:n.task_id}};
    navigator.serviceWorker && navigator.serviceWorker.ready.then(r => r.showNotification(n.title, opts)).catch(() => new Notification(n.title, opts));
  }
}

// ================================================================= screens: setup / login
function renderSetup() {
  $('#app').innerHTML = `<div class="auth"><div class="authbox">
    <img src="logo.png" alt=""><h1>تشغيل FOLD Team</h1>
    <p class="muted small">حط بيانات مشروع Supabase مرة واحدة بس على الجهاز ده</p>
    <label class="f">Project URL</label><input class="inp" id="su" dir="ltr" placeholder="https://xxxx.supabase.co">
    <label class="f">anon public key</label><input class="inp" id="sk" dir="ltr" placeholder="eyJhbGciOi...">
    <div class="actions"><button class="btn lime big" id="sgo" style="flex:1;justify-content:center">حفظ وتشغيل</button></div>
    <div class="actions"><button class="btn ghost" id="sdemo" style="flex:1;justify-content:center">جرّب نسخة تجريبية الأول</button></div>
  </div></div>`;
  $('#sgo').onclick = () => {
    const url = $('#su').value.trim(), key = $('#sk').value.trim();
    if (!/^https:\/\/.+/.test(url) || key.length < 30) return toast('تحقق من الرابط والمفتاح', true);
    localStorage.setItem('fold-cfg', JSON.stringify({url, key})); localStorage.removeItem('fold-mode'); location.reload();
  };
  $('#sdemo').onclick = () => { localStorage.setItem('fold-mode', 'demo'); location.reload(); };
}

function renderLogin() {
  if (S.api.demo) {
    const users = S.api.demoUsers();
    $('#app').innerHTML = `<div class="auth"><div class="authbox">
      <img src="logo.png" alt=""><h1>نسخة تجريبية</h1><p class="muted small">ادخل بأي يوزر عشان تشوف البرنامج من عينه</p>
      <div class="demo-users">${users.map(u => `<button data-u="${esc(u.id)}">${avHtml(u)}<span><b>${esc(u.full_name)}</b><br><span class="muted small">${esc(u.job_title)} · ${esc(ROLES[u.role])}</span></span></button>`).join('')}</div>
      <div class="actions"><button class="btn ghost sm" id="real">عندي Supabase، شغّل النسخة الحقيقية</button></div>
    </div></div>`;
    $$('.demo-users button').forEach(b => b.onclick = async () => { await S.api.signIn(b.dataset.u); enter(); });
    $('#real').onclick = () => { localStorage.removeItem('fold-mode'); location.reload(); };
    return;
  }
  if (!S.setupChecked) {
    S.setupChecked = true;
    $('#app').innerHTML = `<div class="auth"><div class="authbox"><img src="logo.png" alt=""><p>بيحمّل…</p></div></div>`;
    S.api.needsSetup().then(n => n ? renderBootstrap() : renderLogin()).catch(() => renderLogin());
    return;
  }
  $('#app').innerHTML = `<div class="auth"><form class="authbox" id="lf">
    <img src="logo.png" alt=""><h1>FOLD Team</h1><p class="muted small">سُجّل الدخول بالبريد الإلكتروني وكلمة المرور التي أنشأها لك محمد</p>
    <label class="f">البريد الإلكتروني</label><input class="inp" id="le" type="email" dir="ltr" autocomplete="username" required>
    <label class="f">كلمة السر</label><input class="inp" id="lp" type="password" dir="ltr" autocomplete="current-password" required>
    <div class="actions"><button class="btn lime big" style="flex:1;justify-content:center">دخول</button></div>
    <div class="actions" style="justify-content:space-between"><button type="button" class="btn ghost sm" id="lforgot">نسيت كلمة السر</button><button type="button" class="btn ghost sm" id="lcfg">إعدادات السيرفر</button></div>
  </form></div>`;
  $('#lf').onsubmit = async e => {
    e.preventDefault(); const b = $('#lf button'); b.disabled = true;
    try { await S.api.signIn($('#le').value.trim(), $('#lp').value); await enter(); } catch (er) { toast(errMsg(er), true); b.disabled = false; }
  };
  $('#lforgot').onclick = async () => {
    const em = $('#le').value.trim(); if (!em) return toast('اكتب بريدك الإلكتروني أولًا', true);
    try { await S.api.resetPassword(em); toast('أرسلنا رابطًا إلى بريدك الإلكتروني'); } catch (er) { toast(errMsg(er), true); }
  };
  $('#lcfg').onclick = () => { if (!window.FOLD_CONFIG || !window.FOLD_CONFIG.url) { localStorage.removeItem('fold-cfg'); renderSetup(); } else toast('السيرفر متظبط من الملف'); };
}
function renderBootstrap() {
  $('#app').innerHTML = `<div class="auth"><form class="authbox" id="bf">
    <img src="logo.png" alt=""><h1>أهلاً بيك في FOLD Team</h1>
    <p class="small">أول مرة؟ أنشئ حسابك بنفسك. يصبح أول حساب هو المسؤول، ثم تضيف الفريق من داخل البرنامج.</p>
    <label class="f">اسمك</label><input class="inp" id="bn" required value="">
    <label class="f">بريدك الإلكتروني</label><input class="inp" id="be" type="email" dir="ltr" autocomplete="username" required>
    <label class="f">اختار كلمة سر (6 حروف أو أكتر)</label><input class="inp" id="bp" type="password" dir="ltr" autocomplete="new-password" minlength="6" required>
    <div class="actions"><button class="btn lime big" style="flex:1;justify-content:center">اعمل حسابي وادخل</button></div>
  </form></div>`;
  $('#bf').onsubmit = async e => {
    e.preventDefault(); const b = $('#bf button'); b.disabled = true;
    const name = $('#bn').value.trim(), email = $('#be').value.trim(), pw = $('#bp').value;
    try { await S.api.bootstrap(name, email, pw); await S.api.signIn(email, pw); toast('أهلاً يا ' + name); await enter(); }
    catch (er) { toast(errMsg(er), true); b.disabled = false; if (/already_setup/.test(String(er.message))) renderLogin(); }
  };
}
function renderPending() {
  $('#app').innerHTML = `<div class="auth"><div class="authbox"><img src="logo.png" alt=""><h1>بانتظار التفعيل</h1>
  <p>تم إنشاء حسابك ولم يُفعَّل بعد. تواصل مع محمد لتفعيله من صفحة الفريق.</p>
  <div class="actions"><button class="btn" id="lo" style="flex:1;justify-content:center">خروج</button></div></div></div>`;
  $('#lo').onclick = async () => { await S.api.signOut(); renderLogin(); };
}

// ================================================================= shell
function renderShell() {
  const tabs = [['tasks','المهام',ICON.tasks],['chat','الشات',ICON.chat],['clients','العملاء',ICON.clients],['team','التيم',ICON.team],['work','أعمالنا',ICON.work],['reports','التقارير',ICON.reports]];
  if (isMgr()) tabs.splice(3, 0, ['site', 'الموقع', ICON.site]);
  $('#app').innerHTML = `
    ${S.api.demo ? `<div class="demobar">نسخة تجريبية: البيانات متخزنة على الجهاز ده بس <button id="demoReset">رجّع البيانات</button><button id="demoOut">غيّر اليوزر</button></div>` : ''}
    <header class="top">
      <a class="brand" href="#" id="home"><img src="logo.png" alt=""><b>FOLD <span>TEAM</span></b></a>
      <nav class="nav">${tabs.map(t => `<button data-v="${t[0]}">${t[1]}${t[0] === 'chat' ? '<span class="nb" data-chatbadge hidden></span>' : ''}</button>`).join('')}</nav>
      <span class="sp"></span>
      <span data-theme-slot></span>
      <button class="iconbtn" id="bell" aria-label="الإشعارات">${ICON.bell}<span class="badge" id="bellBadge" hidden>0</span></button>
      <button class="iconbtn" id="meBtn" aria-label="حسابي" style="background:none;padding:0">${avHtml(S.me)}</button>
    </header>
    <main id="main"></main>
    ${isMgr() ? '<button class="fab" id="priceFab" title="دليل الأسعار" aria-label="دليل الأسعار">$</button>' : ''}
    <nav class="bnav">${tabs.map(t => `<button data-v="${t[0]}">${t[2]}<span>${t[1]}</span>${t[0] === 'chat' ? '<span class="nb" data-chatbadge hidden></span>' : ''}</button>`).join('')}</nav>`;
  if (window.FoldTheme) FoldTheme.mount();
  $$('[data-v]').forEach(b => b.onclick = () => go(b.dataset.v));
  $('#home').onclick = e => { e.preventDefault(); go('tasks'); };
  $('#bell').onclick = toggleNotifPanel;
  $('#meBtn').onclick = meModal;
  if ($('#priceFab')) $('#priceFab').onclick = priceGuide;
  if (S.api.demo) {
    $('#demoReset').onclick = () => { S.api.reset(); location.reload(); };
    $('#demoOut').onclick = async () => { await S.api.signOut(); location.reload(); };
  }
}
function go(v) { S.view = v; localStorage.setItem('fold-view', v); if (v !== 'tasks') S.clientFilter = null; render(); window.scrollTo(0, 0); }
function render() {
  if (!$('#main')) return;
  $$('[data-v]').forEach(b => b.classList.toggle('on', b.dataset.v === S.view));
  ({tasks:renderTasks, chat:renderChat, clients:renderClients, team:renderTeam, work:renderWork, reports:renderReports, site:isMgr() ? renderSite : renderTasks}[S.view] || renderTasks)();
  paintChatBadge();
}

// ================================================================= tasks view
function filteredTasks() {
  const q = S.q.trim().toLowerCase();
  return S.tasks.filter(t => {
    if (S.who === 'mine' && t.assignee_id !== S.me.id) return false;
    if (S.who === 'none' && t.assignee_id) return false;
    if (!['all','mine','none'].includes(S.who) && t.assignee_id !== S.who) return false;
    if (S.clientFilter && t.client_id !== S.clientFilter) return false;
    if (q) { const c = client(t.client_id); const hay = [t.title, c && c.name, c && c.company, SERVICES[t.service]].join(' ').toLowerCase(); if (!hay.includes(q)) return false; }
    return true;
  });
}
function sortTasks(a, b) {
  const da = a.deadline ? new Date(a.deadline).getTime() : Infinity, dbb = b.deadline ? new Date(b.deadline).getTime() : Infinity;
  if (a.priority !== b.priority) return a.priority - b.priority;
  return da - dbb;
}
function taskCard(t) {
  const c = client(t.client_id), p = prof(t.assignee_id), mine = t.assignee_id === S.me.id;
  const canStart = mine && ['new','todo'].includes(t.status);
  return `<div class="card ${mine ? 'mine' : ''}" data-task="${t.id}">
    <div class="row"><span class="chip">${esc(SERVICES[t.service] || t.service)}</span>${t.priority == 1 ? '<span class="chip st-revisions">مستعجل</span>' : ''}${t.source === 'brief' ? '<span class="chip st-new">من البريف</span>' : ''}</div>
    <div class="t">${esc(t.title)}</div>
    <div class="c">${esc(c ? (c.company || c.name) : 'من غير عميل')}</div>
    <div class="row">${cdHtml(t)}<span class="who">${avHtml(p, 'sm')}${esc(p ? p.full_name : 'غير مسندة')}</span></div>
    ${canStart ? `<button class="btn vio sm startbtn" data-start="${t.id}">ابدأ الشغل وشغّل العداد</button>` : ''}
  </div>`;
}
function renderTasks() {
  const list = filteredTasks().sort(sortTasks);
  const people = S.profiles.filter(p => p.active);
  const cf = S.clientFilter && client(S.clientFilter);
  $('#main').innerHTML = `
    <div class="head"><h1>المهام</h1>${cf ? `<span class="chip st-review">${esc(cf.company || cf.name)} <a href="#" id="clrc" style="color:inherit">✕</a></span>` : ''}
      <span class="sp"></span><button class="btn vio" id="shareBrief">${ICON.share.replace('<svg', '<svg width="18" height="18"')} أرسل طلب المشروع إلى عميل</button>${isMgr() ? `<button class="btn lime" id="newTask">+ مهمة جديدة</button>` : ''}</div>
    <div class="head tools">
      <select class="inp" id="who" style="width:auto">
        <option value="all">كل التيم</option><option value="mine">مهامي أنا</option>
        ${people.map(p => `<option value="${p.id}">${esc(p.full_name)} · ${esc(p.job_title)}</option>`).join('')}
        <option value="none">غير مسندة</option></select>
      <input class="inp search" id="q" placeholder="دور على مهمة أو عميل" value="${esc(S.q)}">
      <span class="sp"></span>
      <div class="seg"><button data-l="board" class="${S.layout === 'board' ? 'on' : ''}">لوحة</button><button data-l="list" class="${S.layout === 'list' ? 'on' : ''}">قائمة</button></div>
    </div>
    <div id="tasksBody"></div>`;
  $('#who').value = S.who; if (!$('#who').value) { S.who = 'all'; $('#who').value = 'all'; }
  $('#who').onchange = e => { S.who = e.target.value; localStorage.setItem('fold-who', S.who); renderTasks(); };
  $('#q').oninput = debounce(e => { S.q = e.target.value; renderTaskBody(); }, 200);
  $$('[data-l]').forEach(b => b.onclick = () => { S.layout = b.dataset.l; localStorage.setItem('fold-layout', S.layout); renderTasks(); });
  if ($('#newTask')) $('#newTask').onclick = () => taskForm();
  $('#shareBrief').onclick = shareModal;
  if ($('#clrc')) $('#clrc').onclick = e => { e.preventDefault(); S.clientFilter = null; renderTasks(); };
  renderTaskBody();
}
function renderTaskBody() {
  const list = filteredTasks().sort(sortTasks), body = $('#tasksBody'); if (!body) return;
  if (S.layout === 'board') {
    body.innerHTML = `<div class="board">${BOARD_COLS.map(([k, sts, label]) => {
      let items = list.filter(t => sts.includes(t.status));
      if (k === 'delivered') items = items.sort((a, b) => new Date(b.delivered_at || 0) - new Date(a.delivered_at || 0)).slice(0, 12);
      return `<div class="col"><div class="colh"><h3>${label}</h3><span class="n">${items.length}</span></div>${items.map(taskCard).join('') || '<div class="empty">مفيش</div>'}</div>`;
    }).join('')}</div>`;
  } else {
    const rows = list.filter(t => t.status !== 'cancelled');
    body.innerHTML = `<div class="list"><div class="lr hd"><span>المهمة</span><span class="hide-m">العميل</span><span class="hide-m">مع مين</span><span class="hide-m">الحالة</span><span>العداد</span></div>
      ${rows.map(t => { const c = client(t.client_id), p = prof(t.assignee_id); return `<div class="lr" data-task="${t.id}"><span><b>${esc(t.title)}</b><br><span class="small muted">${esc(SERVICES[t.service] || '')}</span></span><span class="hide-m">${esc(c ? (c.company || c.name) : '—')}</span><span class="hide-m" style="display:flex;gap:6px;align-items:center">${avHtml(p, 'sm')}${esc(p ? p.full_name : '—')}</span><span class="hide-m"><span class="chip st-${t.status}">${STATUS[t.status]}</span></span><span>${cdHtml(t)}</span></div>`; }).join('') || '<div class="empty">مفيش مهام</div>'}</div>`;
  }
  $$('[data-task]', body).forEach(el => el.onclick = e => { if (e.target.closest('[data-start]')) return; openTask(el.dataset.task); });
  $$('[data-start]', body).forEach(b => b.onclick = e => { e.stopPropagation(); setStatus(b.dataset.start, 'in_progress'); });
}

async function setStatus(id, status) {
  try {
    const t = await S.api.patchTask(id, {status});
    const i = S.tasks.findIndex(x => x.id === id); if (i >= 0) S.tasks[i] = t;
    toast(status === 'in_progress' ? 'العداد اشتغل. بالتوفيق!' : 'اتحدثت: ' + STATUS[status]);
    render(); if ($('#taskModal')) openTask(id, true);
  } catch (e) { toast(errMsg(e), true); }
}

// live countdowns
setInterval(() => {
  const now = Date.now();
  $$('[data-cd]').forEach(el => {
    const t = S.tasks.find(x => x.id === el.dataset.cd); if (!t) return;
    const s = cdState(t, now); el.className = 'cd ' + s.cls; const sp = el.querySelector('span'); const txt = s.short || s.text; if (sp.textContent !== txt) sp.textContent = txt;
  });
  const big = $('#bigcd'); if (big) {
    const t = S.tasks.find(x => x.id === big.dataset.id); if (t) { const s = cdState(t, now); big.className = 'bigcd ' + s.cls; $('.num', big).textContent = s.text; }
  }
}, 1000);

// ================================================================= modals
function modal(html, cls = '', id = '') {
  closeModal();
  const ov = document.createElement('div'); ov.className = 'fx-ov'; ov.id = 'ov';
  ov.innerHTML = `<div class="fx-modal ${cls}" ${id ? `id="${id}"` : ''}><button class="x" aria-label="إغلاق">×</button>${html}</div>`;
  document.body.appendChild(ov); document.body.style.overflow = 'hidden';
  ov.addEventListener('mousedown', e => { if (e.target === ov) closeModal(); });
  $('.x', ov).onclick = closeModal;
  return $('.fx-modal', ov);
}
function closeModal() { const o = $('#ov'); if (o) o.remove(); document.body.style.overflow = ''; S.openTaskId = null; }
document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeModal(); const np = $('#np'); if (np) np.remove(); } });

// ---------- task form (create / edit)
function taskForm(t) {
  t = t || {service:'packaging', priority:2, duration_min:2880, status:'todo', client_id:S.clientFilter || ''};
  const fin = t.id ? (S.finance[t.id] || {}) : {};
  let mode = t.deadline && !t.started_at && !t.duration_min ? 'date' : (t.deadline && t.started_at ? 'date' : 'dur');
  let dur = t.duration_min || 2880;
  const m = modal(`
    <h2>${t.id ? 'تعديل المهمة' : 'مهمة جديدة'}</h2>
    <label class="f">اسم المهمة</label><input class="inp" id="ft" value="${esc(t.title)}" placeholder="مثلاً: تغليف كيكة حكاية - شوكولاتة">
    <div class="grid2">
      <div><label class="f">العميل</label><select class="inp" id="fc"><option value="">— من غير عميل —</option>${S.clients.map(c => `<option value="${c.id}">${esc(c.company ? c.company + ' · ' + c.name : c.name)}</option>`).join('')}<option value="__new">+ عميل جديد</option></select></div>
      <div><label class="f">الخدمة</label><select class="inp" id="fs">${Object.entries(SERVICES).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></div>
    </div>
    <div class="grid2">
      <div><label class="f">المسند إليه</label><select class="inp" id="fa"><option value="">— لم يُسند بعد —</option>${S.profiles.filter(p => p.active).map(p => `<option value="${p.id}">${esc(p.full_name)} · ${esc(p.job_title)}</option>`).join('')}</select></div>
      <div><label class="f">الأولوية</label><select class="inp" id="fp">${Object.entries(PRI).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></div>
    </div>
    <label class="f">ميعاد التسليم</label>
    <div class="seg" id="fmode"><button type="button" data-m="dur">مدة تبدأ لما الشغل يبدأ</button><button type="button" data-m="date">ميعاد محدد</button></div>
    <div id="fdur" style="margin-top:10px"><div class="pick">${DURS.map(([v, l]) => `<button type="button" data-d="${v}">${l}</button>`).join('')}<button type="button" data-d="custom">مدة تانية</button></div>
      <div id="fcustom" hidden style="margin-top:8px;display:flex;gap:8px;align-items:center"><input class="inp" id="fdd" type="number" min="0" style="width:90px" placeholder="أيام"> يوم <input class="inp" id="fdh" type="number" min="0" max="23" style="width:90px" placeholder="ساعات"> ساعة</div></div>
    <div id="fdate" style="margin-top:10px"><input class="inp" id="fd" type="datetime-local" value="${esc(toLocalInput(t.deadline))}"></div>
    <label class="f">التفاصيل</label><textarea class="inp" id="fdesc" placeholder="المطلوب بالظبط، المقاسات، الملاحظات">${esc(t.description)}</textarea>
    <label class="f">رابط مجلد Drive</label><input class="inp" id="fdrive" dir="ltr" value="${esc(t.drive_url)}" placeholder="https://drive.google.com/...">
    ${isMgr() ? `<div class="sec"><h3>الأمور المالية <span class="small muted">(أنت وأحمد فقط من يرى هذا)</span></h3><div class="money">
      <div><label class="f">السعر</label><input class="inp" id="fpr" type="number" min="0" value="${esc(fin.price ?? '')}"></div>
      <div><label class="f">المدفوع</label><input class="inp" id="fpd" type="number" min="0" value="${esc(fin.paid ?? '')}"></div>
      <div><label class="f">العملة</label><select class="inp" id="fcur"><option>EGP</option><option>USD</option><option>SAR</option><option>AED</option></select></div></div></div>` : ''}
    <div class="actions"><button class="btn lime big" id="fsave">${t.id ? 'حفظ التعديل' : 'إضافة المهمة'}</button>${t.id && isAdmin() ? '<span class="sp"></span><button class="btn ghost" id="fdel">مسح المهمة</button>' : ''}</div>`);
  $('#fc', m).value = t.client_id || ''; $('#fs', m).value = t.service || 'other'; $('#fa', m).value = t.assignee_id || ''; $('#fp', m).value = String(t.priority || 2);
  if ($('#fcur', m)) $('#fcur', m).value = fin.currency || 'EGP';
  $('#fc', m).onchange = e => { if (e.target.value === '__new') clientForm(null, c => { taskForm({...collect(), client_id:c.id, id:t.id}); }); };
  const paint = () => {
    $$('#fmode button', m).forEach(b => b.classList.toggle('on', b.dataset.m === mode));
    $('#fdur', m).hidden = mode !== 'dur'; $('#fdate', m).hidden = mode !== 'date';
    const known = DURS.some(d => d[0] === dur);
    $$('[data-d]', m).forEach(b => b.classList.toggle('on', b.dataset.d === String(dur) || (b.dataset.d === 'custom' && !known)));
    $('#fcustom', m).hidden = known; if (!known) { $('#fdd', m).value = Math.floor(dur / 1440) || ''; $('#fdh', m).value = Math.floor(dur % 1440 / 60) || ''; }
  };
  $$('#fmode button', m).forEach(b => b.onclick = () => { mode = b.dataset.m; paint(); });
  $$('[data-d]', m).forEach(b => b.onclick = () => { dur = b.dataset.d === 'custom' ? (DURS.some(d => d[0] === dur) ? 90 : dur) : +b.dataset.d; paint(); });
  ['#fdd','#fdh'].forEach(s => $(s, m).oninput = () => { dur = (+$('#fdd', m).value || 0) * 1440 + (+$('#fdh', m).value || 0) * 60 || 60; });
  paint();
  function collect() {
    const row = {title:$('#ft', m).value.trim(), client_id:$('#fc', m).value && $('#fc', m).value !== '__new' ? $('#fc', m).value : null, service:$('#fs', m).value,
      assignee_id:$('#fa', m).value || null, priority:+$('#fp', m).value, description:$('#fdesc', m).value.trim() || null, drive_url:$('#fdrive', m).value.trim() || null};
    if (mode === 'dur') { row.duration_min = dur; if (!t.started_at) row.deadline = null; else row.deadline = new Date(new Date(t.started_at).getTime() + dur * 6e4).toISOString(); }
    else { const v = $('#fd', m).value; row.deadline = v ? new Date(v).toISOString() : null; row.duration_min = null; }
    return row;
  }
  $('#fsave', m).onclick = async () => {
    const row = collect(); if (!row.title) return toast('اكتب اسم المهمة', true);
    if (t.id) row.id = t.id; else { row.status = 'todo'; }
    if (!t.id && t.source) { row.source = t.source; }
    const b = $('#fsave', m); b.disabled = true;
    try {
      const saved = await S.api.saveTask(row);
      if (isMgr() && ($('#fpr', m).value || $('#fpd', m).value || S.finance[saved.id])) {
        const f = await S.api.saveFinance({task_id:saved.id, price:+$('#fpr', m).value || 0, paid:+$('#fpd', m).value || 0, currency:$('#fcur', m).value});
        S.finance[saved.id] = f;
      }
      toast(t.id ? 'اتحفظ' : 'المهمة اتضافت' + (row.assignee_id ? ' ووصل إشعار لـ ' + (prof(row.assignee_id) || {}).full_name : ''));
      closeModal(); await refresh(); if (t.id) openTask(t.id);
    } catch (e) { toast(errMsg(e), true); b.disabled = false; }
  };
  if ($('#fdel', m)) $('#fdel', m).onclick = async () => {
    if (!confirm('هل أنت متأكد من حذف هذه المهمة؟ لن يمكن التراجع.')) return;
    try { await S.api.deleteTask(t.id); closeModal(); toast('اتمسحت'); refresh(); } catch (e) { toast(errMsg(e), true); }
  };
}

// ---------- task details
// ---------- brief: parsed into titled sections so designers can scan it
const SKIP_BRIEF = ['name','phone','company','country','industry','service','title','summary'];
function briefSections(t) {
  const b = t.brief && typeof t.brief === 'object' ? t.brief : null;
  const txt = (b && b.summary) || (t.source === 'brief' ? t.description : '') || '';
  const out = []; let cur = null;
  txt.split('\n').forEach(line => {
    const l = line.trim(); if (!l) return;
    const h = l.match(/^(?:▪️|▪|■|•)\s*\*?(.+?)\*?$/);
    if (h) { cur = {h:h[1].trim(), rows:[]}; out.push(cur); return; }
    if (!cur) { cur = {h:'تفاصيل', rows:[]}; out.push(cur); }
    const i = l.indexOf(':');
    if (i > 0 && i < 40) cur.rows.push([l.slice(0, i).trim(), l.slice(i + 1).trim()]); else cur.rows.push(['', l]);
  });
  if (!out.length && b) {
    const rows = Object.entries(b).filter(([k, v]) => v !== '' && v != null && !SKIP_BRIEF.includes(k)).map(([k, v]) => [k, Array.isArray(v) ? v.join('، ') : typeof v === 'object' ? JSON.stringify(v) : String(v)]);
    if (rows.length) out.push({h:'البريف', rows});
  }
  return out.filter(s => s.rows.length);
}
function briefBlock(t) {
  const secs = briefSections(t); if (!secs.length) return '';
  const val = v => { const parts = v.split(/،\s*/).filter(Boolean); return parts.length > 1 ? `<span class="bf-tags">${parts.map(p => `<span>${esc(p)}</span>`).join('')}</span>` : esc(v); };
  return `<div class="sec bf"><div class="bf-top"><h3>البريف</h3><span class="muted small">${secs.reduce((n, s) => n + s.rows.length, 0)} إجابة</span><span class="sp"></span><button class="btn sm ghost" id="bfcopy">انسخ البريف</button></div>
    <div class="bf-grid">${secs.map((s, i) => `<section class="bf-card${i === 1 ? ' goal' : ''}${s.h === 'الذوق والميعاد' ? ' when' : ''}"><header><span class="bf-n">${i + 1}</span><h4>${esc(s.h)}</h4></header>
      <dl>${s.rows.map(([k, v]) => `${k ? `<dt>${esc(k)}</dt>` : ''}<dd${k ? '' : ' class="full"'}>${val(v)}</dd>`).join('')}</dl></section>`).join('')}</div></div>`;
}
function briefText(t) { return briefSections(t).map(s => `▪️ ${s.h}\n` + s.rows.map(([k, v]) => k ? `${k}: ${v}` : v).join('\n')).join('\n\n'); }
async function copyText(txt, msg) {
  try { await navigator.clipboard.writeText(txt); toast(msg || 'اتنسخ'); }
  catch (e) { const ta = document.createElement('textarea'); ta.value = txt; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); toast(msg || 'اتنسخ'); } catch (x) { prompt('انسخ من هنا', txt); } ta.remove(); }
}
async function openTask(id, keepScroll) {
  let t = S.tasks.find(x => x.id === id);
  if (!t) { await refresh(); t = S.tasks.find(x => x.id === id); if (!t) return toast('المهمة غير موجودة', true); }
  const prevScroll = keepScroll && $('#ov') ? $('#ov').scrollTop : 0;
  S.openTaskId = id;
  const c = client(t.client_id), p = prof(t.assignee_id), mine = t.assignee_id === S.me.id, mgr = isMgr(), fin = S.finance[t.id];
  const s = cdState(t);
  const acts = [];
  if ((mine || mgr) && ['new','todo'].includes(t.status) && t.assignee_id) acts.push(`<button class="btn vio big" data-s="in_progress">ابدأ الشغل وشغّل العداد</button>`);
  if ((mine || mgr) && ['in_progress','revisions'].includes(t.status)) acts.push(`<button class="btn lime big" data-s="review">انتهيت، أرسل للمراجعة</button>`);
  if (mgr && t.status === 'review') { acts.push(`<button class="btn lime big" data-s="delivered">تم التسليم للعميل</button>`); acts.push(`<button class="btn mag" data-s="revisions">رجّعها بتعديلات</button>`); }
  if (mgr && t.status === 'new') acts.push(`<button class="btn" data-s="todo">اتراجعت، جاهزة للتوزيع</button>`);
  if (mgr && ['delivered','cancelled'].includes(t.status)) acts.push(`<button class="btn" data-s="revisions">أعد فتحها</button>`);
  if (mgr && !['delivered','cancelled'].includes(t.status)) acts.push(`<button class="btn ghost" data-s="cancelled">إلغاء</button>`);
  const briefHtml = briefBlock(t);
  const m = modal(`
    <div class="chips"><span class="chip st-${t.status}">${STATUS[t.status]}</span><span class="chip">${esc(SERVICES[t.service] || '')}</span>${t.priority == 1 ? '<span class="chip st-revisions">مستعجل</span>' : ''}</div>
    <h2 style="margin-top:8px">${esc(t.title)}</h2>
    <div class="muted">${c ? esc(c.company ? c.company + ' · ' + c.name : c.name) : 'من غير عميل'}</div>
    <div class="bigcd ${s.cls}" id="bigcd" data-id="${t.id}">${ICON.clock.replace('<svg', '<svg width="34" height="34"')}<div><div class="num">${esc(s.text)}</div>
      <div class="small">${t.deadline ? 'التسليم: ' + esc(fmtDate(t.deadline)) : t.duration_min ? 'المدة: ' + esc(durLabel(t.duration_min)) + '، يبدأ العداد مع أول ضغطة على ابدأ' : 'لسه متحددش ميعاد'}</div></div></div>
    <div class="actions">${acts.join('')}${mgr ? '<span class="sp"></span><button class="btn ghost" id="tedit">تعديل</button>' : ''}</div>
    <div class="sec"><dl class="kv">
      <dt>المسند إليه</dt><dd style="display:flex;align-items:center;gap:6px">${avHtml(p, 'sm')}${esc(p ? p.full_name + ' · ' + p.job_title : 'غير مسندة بعد')}</dd>
      ${t.started_at ? `<dt>بدأت</dt><dd>${esc(fmtDate(t.started_at))}</dd>` : ''}
      ${t.delivered_at ? `<dt>تم التسليم</dt><dd>${esc(fmtDate(t.delivered_at))}</dd>` : ''}
      ${t.duration_min ? `<dt>المدة</dt><dd>${esc(durLabel(t.duration_min))}</dd>` : ''}
      <dt>اتضافت</dt><dd>${esc(fmtDay(t.created_at))}${t.created_by && prof(t.created_by) ? ' · ' + esc(prof(t.created_by).full_name) : ''}${t.source === 'brief' ? ' · من فورم البريف' : ''}</dd>
      ${c && c.phone && mgr ? `<dt>العميل</dt><dd><a href="https://wa.me/${esc(c.phone.replace(/\D/g, '').replace(/^0/, '20'))}" target="_blank" rel="noopener">واتساب ${esc(c.phone)}</a></dd>` : ''}
      <dt>Drive</dt><dd>${t.drive_url ? `<a href="${esc(t.drive_url)}" target="_blank" rel="noopener" dir="ltr">افتح الفولدر</a>` : '<span class="muted">مفيش</span>'} ${(mine || mgr) ? '<button class="btn ghost sm" id="tdrive">تغيير</button>' : ''}</dd>
    </dl>${t.description && !(t.source === 'brief' && briefSections(t).length) ? `<p style="white-space:pre-wrap;margin:12px 0 0">${esc(t.description)}</p>` : ''}</div>
    ${briefHtml}
    ${mgr ? `<div class="sec"><h3>الفلوس</h3>${fin ? `<div class="money"><div class="stat"><div class="l">السعر</div><div class="v">${fmtNum(fin.price)}</div></div><div class="stat lime"><div class="l">المدفوع</div><div class="v">${fmtNum(fin.paid)}</div></div><div class="stat ${fin.price - fin.paid > 0 ? 'mag' : ''}"><div class="l">الباقي (${esc(fin.currency)})</div><div class="v">${fmtNum(fin.price - fin.paid)}</div></div></div>` : '<span class="muted">مفيش سعر متسجل. حطه من تعديل.</span>'}</div>` : ''}
    ${(mine || mgr) ? `<div class="sec"><h3>العميل والتسليم</h3>
      <p class="small muted" style="margin:0 0 8px">رابط Drive اللي فوق داخلي للتيم ومش بيظهر للعميل. هنا بس تحط رابط الملفات النهائية اللي العميل يقدر ينزّلها من حسابه، وتفعّل ظهور الطلب عنده. لما تنشر رابط والطلب في المراجعة، العميل يقدر يعتمد أو يطلب تعديل.</p>
      ${t.client_approval_status ? `<p style="margin:0 0 8px"><span class="chip ${t.client_approval_status === 'approved' ? 'st-delivered' : t.client_approval_status === 'revision_requested' ? 'st-revisions' : 'st-review'}">${{pending:'مستني اعتماد العميل',approved:'العميل اعتمد ✓',revision_requested:'العميل طلب تعديل'}[t.client_approval_status] || esc(t.client_approval_status)}</span>${t.client_approval_note ? ` <span class="small">${esc(t.client_approval_note)}</span>` : ''}</p>` : ''}
      <label class="f">رابط الملفات النهائية للعميل (https)</label><input class="inp" id="cdurl" dir="ltr" value="${esc(t.client_deliverable_url || '')}" placeholder="https://drive.google.com/...">
      <label class="f" style="margin-top:8px">اسم زرار التنزيل</label><input class="inp" id="cdlabel" value="${esc(t.client_deliverable_label || '')}" placeholder="نزّل الملفات النهائية">
      <label style="display:flex;gap:8px;align-items:center;margin-top:10px;font-weight:700"><input type="checkbox" id="cdvis" ${t.client_visible ? 'checked' : ''}> الطلب ظاهر للعميل في حسابه</label>
      <div class="actions"><button class="btn lime" id="cdsave">احفظ للعميل</button></div></div>` : ''}
    <div class="sec"><h3>الملفات</h3><div id="tfiles"><span class="muted small">بيحمّل…</span></div>
      <label class="btn sm" style="margin-top:6px">+ ارفع ملف<input type="file" id="tup" hidden multiple></label></div>
    <div class="sec"><h3>التعليقات</h3><div id="tcm"><span class="muted small">بيحمّل…</span></div>
      <div style="display:flex;gap:8px;margin-top:8px"><textarea class="inp" id="tcmt" style="min-height:44px" placeholder="اكتب تعليق أو ملاحظة"></textarea><button class="btn vio" id="tcms">أرسل</button></div></div>
    <div class="sec"><h3>اللي حصل</h3><div id="tlog" class="small muted">…</div></div>`, '', 'taskModal');
  if (prevScroll) $('#ov').scrollTop = prevScroll;
  if ($('#bfcopy', m)) $('#bfcopy', m).onclick = () => copyText(`${t.title}\n\n${briefText(t)}`, 'البريف اتنسخ');
  $$('[data-s]', m).forEach(b => b.onclick = () => {
    if (b.dataset.s === 'cancelled' && !confirm('تلغي المهمة دي؟')) return;
    setStatus(t.id, b.dataset.s);
  });
  if ($('#tedit', m)) $('#tedit', m).onclick = () => taskForm(t);
  if ($('#tdrive', m)) $('#tdrive', m).onclick = async () => {
    const v = prompt('رابط مجلد Drive', t.drive_url || ''); if (v === null) return;
    try { await S.api.patchTask(t.id, {drive_url:v.trim() || null}); await refresh(); } catch (e) { toast(errMsg(e), true); }
  };
  if ($('#cdsave', m)) $('#cdsave', m).onclick = async () => {
    const url = $('#cdurl', m).value.trim();
    if (url && !/^https:\/\/[^\s]+$/i.test(url)) return toast('رابط الملفات لازم يبدأ بـ https://', true);
    try { await S.api.setClientDelivery(t.id, {url, label:$('#cdlabel', m).value.trim().slice(0,80), visible:$('#cdvis', m).checked}); toast('اتحفظ وظهر للعميل حسب اختيارك'); await refresh(); openTask(t.id, true); }
    catch (e) { toast(/team_set_client_delivery|function|schema cache/i.test(String(e.message || e)) ? 'فعّل داشبورد العميل الأول بتشغيل ملف fold-client-dashboard.sql في Supabase' : errMsg(e), true); }
  };
  $('#tup', m).onchange = async e => {
    for (const f of e.target.files) {
      if (f.size > 50 * 1024 * 1024) { toast(`${f.name}: أكبر من 50 ميجا، حطه على Drive`, true); continue; }
      try { toast('بيرفع ' + f.name); await S.api.upload(t.id, f, S.me); } catch (er) { toast(errMsg(er), true); }
    }
    loadFiles(t.id);
  };
  $('#tcms', m).onclick = async () => {
    const v = $('#tcmt', m).value.trim(); if (!v) return;
    try { await S.api.addComment(t.id, v, S.me); $('#tcmt', m).value = ''; loadComments(t.id); } catch (e) { toast(errMsg(e), true); }
  };
  loadFiles(t.id); loadComments(t.id); loadLog(t.id);
}
async function loadFiles(id) {
  const box = $('#tfiles'); if (!box) return;
  try {
    const fs = await S.api.files(id);
    box.innerHTML = fs.map(f => `<div class="file"><a href="#" data-f="${f.id}">${esc(f.name)}</a><span class="small muted">${f.size ? (f.size / 1048576).toFixed(1) + ' MB' : ''} · ${esc((prof(f.uploaded_by) || {}).full_name || '')}</span>${(f.uploaded_by === S.me.id || isAdmin()) ? `<button class="btn ghost sm" data-fd="${f.id}">حذف</button>` : ''}</div>`).join('') || '<span class="muted small">مفيش ملفات</span>';
    $$('[data-f]', box).forEach(a => a.onclick = async e => { e.preventDefault(); const f = fs.find(x => x.id === a.dataset.f); try { const u = await S.api.fileUrl(f); const l = document.createElement('a'); l.href = u; l.download = f.name; l.target = '_blank'; l.rel = 'noopener'; document.body.appendChild(l); l.click(); l.remove(); } catch (er) { toast(errMsg(er), true); } });
    $$('[data-fd]', box).forEach(b => b.onclick = async () => { if (!confirm('تمسح الملف؟')) return; try { await S.api.deleteFile(fs.find(x => x.id === b.dataset.fd)); loadFiles(id); } catch (er) { toast(errMsg(er), true); } });
  } catch (e) { box.innerHTML = `<span class="muted small">${esc(errMsg(e))}</span>`; }
}
async function loadComments(id) {
  const box = $('#tcm'); if (!box) return;
  const cs = await S.api.comments(id).catch(() => []);
  box.innerHTML = cs.map(c => { const p = prof(c.author_id); return `<div class="cm">${avHtml(p, 'sm')}<div class="b"><b>${esc(p ? p.full_name : '')}</b> <span class="m">${esc(fmtDate(c.created_at))}</span><br>${esc(c.body)}</div></div>`; }).join('') || '<span class="muted small">مفيش تعليقات</span>';
}
async function loadLog(id) {
  const box = $('#tlog'); if (!box) return;
  const ls = await S.api.activity(id).catch(() => []);
  const verb = {created:'أضاف المهمة', assigned:'وزّعها على', status:'غيّر الحالة لـ'};
  box.innerHTML = ls.map(a => `<div class="log">${esc(fmtDate(a.created_at))} · <b>${esc((prof(a.actor_id) || {}).full_name || 'البريف')}</b> ${esc(verb[a.action] || a.action)} ${esc(a.action === 'created' ? '' : a.detail || '')}</div>`).join('') || 'لسه مفيش';
}

// ================================================================= clients
function renderClients() {
  const q = S.q.trim().toLowerCase();
  const list = S.clients.filter(c => !q || [c.name, c.company, c.phone, c.industry].join(' ').toLowerCase().includes(q));
  $('#main').innerHTML = `<div class="head"><h1>العملاء</h1><span class="sp"></span><input class="inp search" id="cq" placeholder="دور على عميل" value="${esc(S.q)}">${isMgr() ? '<button class="btn lime" id="newC">+ عميل جديد</button>' : ''}</div>
    <div class="panels">${list.map(c => {
      const ts = S.tasks.filter(t => t.client_id === c.id), act = ts.filter(t => !['delivered','cancelled'].includes(t.status));
      const money = isMgr() ? ts.reduce((a, t) => { const f = S.finance[t.id]; if (f && f.currency === 'EGP') { a.p += +f.price; a.d += +f.paid; } return a; }, {p:0, d:0}) : null;
      return `<div class="panel"><div class="pm"><span class="av lg" style="background:var(--lime);color:#1A1A1A">${esc(initials(c.company || c.name))}</span><div><h3>${esc(c.company || c.name)}</h3><div class="small muted">${esc(c.company ? c.name : '')} ${c.industry ? '· ' + esc(c.industry) : ''} ${c.country ? '· ' + esc(c.country) : ''}</div></div></div>
        <dl class="kv"><dt>المهام</dt><dd>${act.length} شغالة من ${ts.length}</dd>${c.phone && isMgr() ? `<dt>واتساب</dt><dd><a href="https://wa.me/${esc(c.phone.replace(/\D/g, '').replace(/^0/, '20'))}" target="_blank" rel="noopener" dir="ltr">${esc(c.phone)}</a></dd>` : ''}${money && money.p ? `<dt>الحساب</dt><dd>${fmtNum(money.d)} من ${fmtNum(money.p)} ج.م</dd>` : ''}${c.source === 'brief' ? '<dt>جه من</dt><dd>فورم البريف</dd>' : ''}</dl>
        ${c.notes ? `<p class="small" style="white-space:pre-wrap">${esc(c.notes)}</p>` : ''}
        <div class="actions"><button class="btn sm vio" data-ct="${c.id}">مهامه</button>${isMgr() ? `<button class="btn sm" data-ce="${c.id}">تعديل</button><button class="btn sm lime" data-cn="${c.id}">+ مهمة له</button>` : ''}</div></div>`;
    }).join('') || '<div class="empty">لا يوجد عملاء بعد</div>'}</div>`;
  $('#cq').oninput = debounce(e => { S.q = e.target.value; renderClients(); $('#cq').focus(); $('#cq').setSelectionRange(99, 99); }, 250);
  if ($('#newC')) $('#newC').onclick = () => clientForm(null, () => renderClients());
  $$('[data-ct]').forEach(b => b.onclick = () => { S.clientFilter = b.dataset.ct; S.who = 'all'; S.q = ''; S.view = 'tasks'; render(); });
  $$('[data-ce]').forEach(b => b.onclick = () => clientForm(client(b.dataset.ce), () => renderClients()));
  $$('[data-cn]').forEach(b => b.onclick = () => { S.clientFilter = b.dataset.cn; taskForm(); S.clientFilter = null; });
}
function clientForm(c, done) {
  c = c || {country:'مصر'};
  const m = modal(`<h2>${c.id ? 'تعديل عميل' : 'عميل جديد'}</h2>
    <div class="grid2"><div><label class="f">اسم الشخص</label><input class="inp" id="cn" value="${esc(c.name)}"></div><div><label class="f">الشركة / البراند</label><input class="inp" id="cc" value="${esc(c.company)}"></div></div>
    <div class="grid2"><div><label class="f">الموبايل / واتساب</label><input class="inp" id="cp" dir="ltr" value="${esc(c.phone)}"></div><div><label class="f">البلد</label><input class="inp" id="cco" value="${esc(c.country)}" list="countries"><datalist id="countries"><option>مصر</option><option>السعودية</option><option>الإمارات</option><option>الكويت</option><option>قطر</option></datalist></div></div>
    <label class="f">النشاط</label><input class="inp" id="ci" value="${esc(c.industry)}" placeholder="مصنع أغذية، عيادة، عقارات، علامة ملابس…">
    <label class="f">ملاحظات</label><textarea class="inp" id="cno">${esc(c.notes)}</textarea>
    <div class="actions"><button class="btn lime big" id="csave">حفظ</button>${c.id && isAdmin() ? '<span class="sp"></span><button class="btn ghost" id="cdel">مسح العميل</button>' : ''}</div>`, 'narrow');
  $('#csave', m).onclick = async () => {
    const row = {id:c.id, name:$('#cn', m).value.trim(), company:$('#cc', m).value.trim(), phone:$('#cp', m).value.trim(), country:$('#cco', m).value.trim(), industry:$('#ci', m).value.trim(), notes:$('#cno', m).value.trim()};
    if (!row.name && !row.company) return toast('اكتب اسم العميل', true);
    if (!row.name) row.name = row.company;
    try { const saved = await S.api.saveClient(row); S.clients = await S.api.clients(); closeModal(); toast('اتحفظ'); done && done(saved); } catch (e) { toast(errMsg(e), true); }
  };
  if ($('#cdel', m)) $('#cdel', m).onclick = async () => {
    if (!confirm('تمسح العميل؟ مهامه هتفضل موجودة من غير عميل.')) return;
    try { await S.api.deleteClient(c.id); S.clients = await S.api.clients(); closeModal(); renderClients(); } catch (e) { toast(errMsg(e), true); }
  };
}

// ================================================================= team
function renderTeam() {
  const people = S.profiles.slice().sort((a, b) => (b.active - a.active) || (a.role === 'admin' ? -1 : b.role === 'admin' ? 1 : 0));
  const unassigned = S.tasks.filter(t => !t.assignee_id && !['delivered','cancelled'].includes(t.status));
  $('#main').innerHTML = `<div class="head"><h1>الفريق</h1><span class="muted">مهام كل عضو حاليًا</span><span class="sp"></span>${isAdmin() ? '<button class="btn lime" id="addM">+ عضو جديد</button>' : ''}</div>
    <div class="panels">${people.filter(p => p.active || isAdmin()).map(p => {
      const act = S.tasks.filter(t => t.assignee_id === p.id && !['delivered','cancelled'].includes(t.status)).sort(sortTasks);
      const late = act.filter(t => t.deadline && new Date(t.deadline) < Date.now()).length;
      return `<div class="panel" ${!p.active ? 'style="opacity:.6;border-style:dashed"' : ''}><div class="pm">${avHtml(p, 'lg')}<div><h3>${esc(p.full_name)}</h3><div class="small"><b>${esc(p.job_title || '—')}</b> · ${esc(DEPTS[p.department] || p.department)}</div><div class="small muted">${esc(ROLES[p.role])}${!p.active ? ' · مش مفعّل' : ''}</div></div></div>
        <div class="chips" style="margin-top:10px"><span class="chip st-in_progress">${act.length} مهمة معاه</span>${late ? `<span class="chip st-revisions">${late} متأخرة</span>` : ''}</div>
        <div style="margin-top:8px">${act.map(t => `<div class="mini" data-task="${t.id}"><span class="tt">${esc(t.title)}</span>${cdHtml(t)}</div>`).join('') || '<div class="small muted" style="padding:8px 0">فارغ حاليًا</div>'}</div>
        <div class="actions">${isAdmin() ? `<button class="btn sm" data-pe="${p.id}">تعديل</button>` : ''}<button class="btn sm vio" data-pt="${p.id}">كل مهامه</button>${p.id !== S.me.id && p.active ? `<button class="btn sm lime" data-pm="${p.id}">ابعتله رسالة</button>` : ''}</div>
      </div>`;
    }).join('')}
    ${unassigned.length ? `<div class="panel" style="border-color:var(--mag);box-shadow:4px 4px 0 var(--mag)"><div class="pm"><span class="av lg" style="background:var(--card);color:var(--mag);border-color:var(--mag)">؟</span><div><h3>مش متوزعة</h3><div class="small muted">مهام مستنية حد ياخدها</div></div></div>
      <div style="margin-top:8px">${unassigned.map(t => `<div class="mini" data-task="${t.id}"><span class="tt">${esc(t.title)}</span><span class="chip st-${t.status}">${STATUS[t.status]}</span></div>`).join('')}</div></div>` : ''}
    </div>`;
  $$('[data-task]').forEach(el => el.onclick = () => openTask(el.dataset.task));
  $$('[data-pt]').forEach(b => b.onclick = () => { S.who = b.dataset.pt; S.view = 'tasks'; render(); });
  $$('[data-pe]').forEach(b => b.onclick = () => memberForm(prof(b.dataset.pe)));
  $$('[data-pm]').forEach(b => b.onclick = () => { S.view = 'chat'; S.room = dmRoom(b.dataset.pm); S.chatOpen = true; render(); });
  if ($('#addM')) $('#addM').onclick = () => memberForm(null);
}
function memberForm(p) {
  const isNew = !p; p = p || {department:'design', role:'member', color:'#FF1E8A', active:true};
  const m = modal(`<h2>${isNew ? 'عضو جديد في التيم' : 'تعديل ' + esc(p.full_name)}</h2>
    <label class="f">الاسم</label><input class="inp" id="mn" value="${esc(p.full_name)}">
    <div class="grid2"><div><label class="f">اسم الوظيفة</label><input class="inp" id="mj" value="${esc(p.job_title)}" placeholder="Creative Designer" list="jobs"><datalist id="jobs"><option>Creative Designer</option><option>Graphic Designer</option><option>Motion Designer</option><option>Video Editor</option><option>Digital Marketing Specialist</option><option>Content Creator</option><option>Account Manager</option></datalist></div>
    <div><label class="f">القسم</label><select class="inp" id="md">${Object.entries(DEPTS).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></div></div>
    <label class="f">الصلاحية</label><select class="inp" id="mr">${Object.entries(ROLES).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select>
    <p class="small muted" style="margin:6px 0 0">عضو فريق: يرى كل المهام والمسند إليه، ويحرّك مهامه فقط، ولا يرى الأمور المالية. إدارة وحسابات: يضيف عملاء ومهام ويشوف الفلوس.</p>
    <label class="f">لونه في البرنامج</label><div class="pick" id="mc">${COLORS.map(c => `<button type="button" data-c="${c}" style="background:${c};width:42px;height:42px;padding:0"></button>`).join('')}</div>
    ${isNew ? `<div class="grid2"><div><label class="f">البريد الإلكتروني (لتسجيل الدخول)</label><input class="inp" id="me" type="email" dir="ltr"></div><div><label class="f">كلمة سر مؤقتة</label><input class="inp" id="mp" dir="ltr" value="${esc('fold-' + Math.random().toString(36).slice(2, 8))}"></div></div>
      <p class="small muted">أرسل له البريد الإلكتروني وكلمة المرور هذين، وسيغيّر كلمة المرور من حسابه عند أول دخول.</p>` :
      `<label class="f">الحالة</label><div class="pick" id="ma"><button type="button" data-a="1">مفعّل</button><button type="button" data-a="0">موقوف (لن يستطيع تسجيل الدخولوف حاجة)</button></div>
      ${p.id !== S.me.id ? `<label class="f">نسي كلمة السر؟ اعمله واحدة جديدة</label><div style="display:flex;gap:8px"><input class="inp" id="mnp" dir="ltr" placeholder="كلمة سر جديدة"><button type="button" class="btn" id="mnps">تغيير</button></div>` : ''}`}
    <div class="actions"><button class="btn lime big" id="msave">${isNew ? 'إضافة للتيم' : 'حفظ'}</button>${!isNew && p.id !== S.me.id ? '<span class="sp"></span><button class="btn ghost" id="mdel" style="color:var(--mag);border-color:var(--mag)">حذف من التيم</button>' : ''}</div>`, 'narrow');
  $('#md', m).value = p.department; $('#mr', m).value = p.role;
  let color = p.color, active = p.active;
  const paint = () => { $$('#mc button', m).forEach(b => b.classList.toggle('on', b.dataset.c.toUpperCase() === (color || '').toUpperCase())); $$('#ma button', m).forEach(b => b.classList.toggle('on', (b.dataset.a === '1') === !!active)); };
  $$('#mc button', m).forEach(b => b.onclick = () => { color = b.dataset.c; paint(); });
  if ($('#mdel', m)) $('#mdel', m).onclick = async () => {
    const open = S.tasks.filter(t => t.assignee_id === p.id && !['delivered','cancelled'].includes(t.status)).length;
    const msg = `هل أنت متأكد من حذف ${p.full_name} نهائي؟\n\n- مش هيقدر يدخل البرنامج تاني.\n- رسايله في الشات وتعليقاته هتتمسح.\n` + (open ? `- معاه ${open} مهمة شغالة، هيبقوا "مش متوزعة" وتوزعهم على حد تاني.\n` : '') + `\nلو عايز توقفه بس وتحتفظ بشغله، اختار "موقوف" بدل الحذف.`;
    if (!confirm(msg)) return;
    try { await S.api.deleteMember(p.id); toast(`${p.full_name} اتحذف من التيم`); S.profiles = await S.api.profiles(); closeModal(); await refresh(); } catch (e) { toast(errMsg(e), true); }
  };
  if ($('#mnps', m)) $('#mnps', m).onclick = async () => {
    const v = $('#mnp', m).value.trim(); if (v.length < 6) return toast('6 حروف على الأقل', true);
    try { await S.api.resetMemberPassword(p.id, v); toast(`كلمة السر الجديدة لـ ${p.full_name}: ${v}`); $('#mnp', m).value = ''; } catch (e) { toast(errMsg(e), true); }
  };
  $$('#ma button', m).forEach(b => b.onclick = () => { if (p.id === S.me.id) return toast('مينفعش توقف نفسك', true); active = b.dataset.a === '1'; paint(); });
  paint();
  $('#msave', m).onclick = async () => {
    const row = {full_name:$('#mn', m).value.trim(), job_title:$('#mj', m).value.trim(), department:$('#md', m).value, role:$('#mr', m).value, color};
    if (!row.full_name) return toast('اكتب الاسم', true);
    if (p.id === S.me.id && row.role !== 'admin') return toast('مينفعش تشيل صلاحية الأدمن من نفسك', true);
    const b = $('#msave', m); b.disabled = true;
    try {
      if (isNew) {
        row.email = $('#me', m).value.trim(); row.password = $('#mp', m).value;
        if (!/^\S+@\S+\.\S+$/.test(row.email)) { b.disabled = false; return toast('اكتب بريدًا إلكترونيًا صحيحًا', true); }
        await S.api.addMember(row);
        toast(`${row.full_name} تمت إضافته. أرسل له: ${row.email} / ${row.password}`);
      } else { await S.api.updateProfile(p.id, {...row, active}); toast('اتحفظ'); }
      S.profiles = await S.api.profiles(); closeModal(); render();
    } catch (e) { toast(errMsg(e), true); b.disabled = false; }
  };
}

// ================================================================= reports
function renderReports() {
  const [y, mo] = S.month.split('-').map(Number);
  const from = new Date(y, mo - 1, 1), to = new Date(y, mo, 1);
  const inMonth = d => d && new Date(d) >= from && new Date(d) < to;
  const delivered = S.tasks.filter(t => t.status === 'delivered' && inMonth(t.delivered_at));
  const onTime = t => !t.deadline || new Date(t.delivered_at) <= new Date(t.deadline);
  const active = S.tasks.filter(t => !['delivered','cancelled'].includes(t.status));
  const lateNow = active.filter(t => t.deadline && new Date(t.deadline) < Date.now());
  const created = S.tasks.filter(t => inMonth(t.created_at));
  const pct = (a, b) => b ? Math.round(a / b * 100) : 0;
  const people = S.profiles.filter(p => p.active);
  const rows = people.map(p => {
    const d = delivered.filter(t => t.assignee_id === p.id), ok = d.filter(onTime).length;
    const hrs = d.filter(t => t.started_at).map(t => (new Date(t.delivered_at) - new Date(t.started_at)) / 36e5);
    return {p, d:d.length, ok, late:d.length - ok, act:active.filter(t => t.assignee_id === p.id).length, lateNow:lateNow.filter(t => t.assignee_id === p.id).length, avg: hrs.length ? hrs.reduce((a, b) => a + b, 0) / hrs.length : 0};
  });
  const bySvc = Object.keys(SERVICES).map(k => [k, created.filter(t => t.service === k).length]).filter(x => x[1]);
  const maxSvc = Math.max(1, ...bySvc.map(x => x[1]));
  let moneyHtml = '';
  if (isMgr()) {
    const cur = {};
    created.forEach(t => { const f = S.finance[t.id]; if (!f) return; const c = cur[f.currency] = cur[f.currency] || {p:0, d:0}; c.p += +f.price; c.d += +f.paid; });
    const owed = {}; S.tasks.forEach(t => { const f = S.finance[t.id]; if (f && f.price - f.paid > 0 && t.status !== 'cancelled') owed[f.currency] = (owed[f.currency] || 0) + (f.price - f.paid); });
    moneyHtml = `<div class="sec"><h3>الأمور المالية <span class="small muted">(أنت وأحمد فقط)</span></h3><table class="t"><tr><th>العملة</th><th>عمل منجز هذا الشهر</th><th>اتدفع منه</th><th>كل الفلوس اللي لسه برّه</th></tr>
      ${[...new Set([...Object.keys(cur), ...Object.keys(owed)])].map(c => `<tr><td><b>${esc(c)}</b></td><td>${fmtNum((cur[c] || {}).p)}</td><td>${fmtNum((cur[c] || {}).d)}</td><td><b style="color:var(--mag)">${fmtNum(owed[c])}</b></td></tr>`).join('') || '<tr><td colspan="4" class="muted">مفيش أسعار متسجلة</td></tr>'}</table></div>`;
  }
  $('#main').innerHTML = `<div class="head"><h1>التقارير</h1><span class="sp"></span><input class="inp" type="month" id="rm" value="${S.month}" style="width:auto"></div>
    <div class="stats">
      <div class="stat vio"><div class="l">تم تسليمه هذا الشهر</div><div class="v">${fmtNum(delivered.length)}</div></div>
      <div class="stat lime"><div class="l">في الميعاد</div><div class="v">${pct(delivered.filter(onTime).length, delivered.length)}%</div></div>
      <div class="stat"><div class="l">قيد التنفيذ حاليًا</div><div class="v">${fmtNum(active.length)}</div></div>
      <div class="stat mag"><div class="l">متأخر حاليًا</div><div class="v">${fmtNum(lateNow.length)}</div></div>
      <div class="stat"><div class="l">مهام جديدة الشهر ده</div><div class="v">${fmtNum(created.length)}</div></div>
    </div>
    <div class="panel"><h3 style="font-size:20px;margin-bottom:10px">كل واحد في التيم</h3><div style="overflow-x:auto"><table class="t">
      <tr><th>الاسم</th><th>اتسلم</th><th>في الميعاد</th><th>اتأخر</th><th>لديه حاليًا</th><th>متأخر حاليًا</th><th>متوسط وقت المهمة</th></tr>
      ${rows.map(r => `<tr><td style="display:flex;align-items:center;gap:8px">${avHtml(r.p, 'sm')}<span><b>${esc(r.p.full_name)}</b><br><span class="small muted">${esc(r.p.job_title)}</span></span></td><td>${r.d}</td><td><div class="bar" title="${pct(r.ok, r.d)}%"><i style="width:${pct(r.ok, r.d)}%"></i></div><span class="small">${r.d ? pct(r.ok, r.d) + '%' : '—'}</span></td><td>${r.late || '—'}</td><td>${r.act}</td><td>${r.lateNow ? `<b style="color:var(--mag)">${r.lateNow}</b>` : '—'}</td><td>${r.avg ? (r.avg >= 24 ? (r.avg / 24).toFixed(1) + ' يوم' : r.avg.toFixed(1) + ' ساعة') : '—'}</td></tr>`).join('')}
    </table></div></div>
    <div class="sec"><h3>الشغل حسب الخدمة (مهام الشهر)</h3>${bySvc.map(([k, n]) => `<div style="display:flex;align-items:center;gap:10px;margin:6px 0"><span style="width:110px;font-weight:700">${SERVICES[k]}</span><div class="bar" style="flex:1"><i style="width:${n / maxSvc * 100}%;background:${['#5B00FF','#FF1E8A','#E7FF00','#1A1A1A'][Object.keys(SERVICES).indexOf(k) % 4]}"></i></div><b>${n}</b></div>`).join('') || '<span class="muted">مفيش مهام الشهر ده</span>'}</div>
    ${moneyHtml}`;
  $('#rm').onchange = e => { S.month = e.target.value || S.month; renderReports(); };
}

// ================================================================= chat
const dmRoom = other => 'dm:' + [S.me.id, other].sort().join(':');
const roomOther = room => room.startsWith('dm:') ? room.slice(3).split(':').find(x => x !== S.me.id) : null;
// rooms the website posts into (sender_id null = the site): consultations and plan requests, each in its own room
const SITE_ROOMS = {consults:{e:'🎁', n:'الاستشارات المجانية', sub:'كل طلبات الاستشارة المجانية اللي جاية من الموقع', bg:'var(--mag)'}, plans:{e:'🛎️', n:'طلبات الخطط', sub:'كل خطة بيطلبها عميل من الموقع، بتفاصيلها', bg:'var(--vio)'}, free:{e:'🎨', n:'التصميمات المجانية', sub:'طلبات التصميم المجاني من الحسابات الجديدة (أول 5 أيام)', bg:'var(--mag)'}};
const isGroup = room => room === 'general' || !!SITE_ROOMS[room];
const siteAv = (room, cls = '') => SITE_ROOMS[room] ? `<span class="av ${cls}" style="background:${SITE_ROOMS[room].bg};color:#fff;font-size:${cls ? 15 : 18}px">${SITE_ROOMS[room].e}</span>` : `<span class="av ${cls}" style="background:var(--lime);color:#1A1A1A">F</span>`;
const roomName = room => room === 'general' ? 'شات التيم كله' : SITE_ROOMS[room] ? SITE_ROOMS[room].n : ((prof(roomOther(room)) || {}).full_name || 'رسالة خاصة');
async function loadUnread() { try { S.unread = await S.api.chatUnread(); } catch (e) { S.unread = {}; } paintChatBadge(); if (S.view === 'chat') paintRooms(); }
function paintChatBadge() {
  const n = Object.values(S.unread || {}).reduce((a, b) => a + b, 0);
  $$('[data-chatbadge]').forEach(b => { b.textContent = n > 99 ? '99+' : n; b.hidden = !n; });
}
function onMessage(m) {
  if (!S.me) return;
  const mine = m.sender_id === S.me.id;
  const here = S.view === 'chat' && S.room === m.room && !document.hidden;
  if (S.view === 'chat' && S.room === m.room) {
    if (!S.msgs.some(x => x.id === m.id)) { S.msgs.push(m); paintMsgs(true); }
    if (here) S.api.markRoomRead(m.room, S.me);
  }
  if (mine) return;
  if (!here) {
    S.unread[m.room] = (S.unread[m.room] || 0) + 1; paintChatBadge(); if (S.view === 'chat') paintRooms();
    const who = m.sender_id ? (prof(m.sender_id) || {}).full_name || '' : 'الموقع';
    const title = SITE_ROOMS[m.room] ? SITE_ROOMS[m.room].e + ' ' + SITE_ROOMS[m.room].n : m.room === 'general' ? who + ' في شات التيم' : 'رسالة من ' + who;
    const body = m.body || ('📎 ' + (m.file_name || 'ملف'));
    if (S.view !== 'chat') toast(title + ': ' + body.slice(0, 80));
    if ('Notification' in window && Notification.permission === 'granted' && (document.hidden || !document.hasFocus())) {
      const opts = {body, icon:'icon-192.png', badge:'icon-192.png', tag:'chat-' + m.room, renotify:true, data:{room:m.room}};
      navigator.serviceWorker && navigator.serviceWorker.ready.then(r => r.showNotification(title, opts)).catch(() => {});
    }
  }
}
function renderChat() {
  $('#main').innerHTML = `<div class="chat ${S.chatOpen ? 'inroom' : ''}" id="chat">
    <aside class="rooms"><h1 style="font-size:28px;padding:4px 6px 10px">الشات</h1><div id="roomList"></div></aside>
    <section class="room">
      <div class="roomh"><button class="btn ghost sm back" id="chatBack">→ رجوع</button><span id="roomAv"></span><div><h3 id="roomTitle"></h3><div class="small muted" id="roomSub"></div></div></div>
      <div class="msgs" id="msgs"><div class="empty">بيحمّل…</div></div>
      <div class="composer">
        <label class="iconbtn attach" title="أرسل ملفًا أو صورة">${ICON.clip}<input type="file" id="chatFile" hidden></label>
        <textarea class="inp" id="chatInput" rows="1" placeholder="اكتب رسالة…"></textarea>
        <button class="iconbtn sendbtn" id="chatSend" aria-label="إرسال">${ICON.send}</button>
      </div>
    </section></div>`;
  paintRooms();
  $('#chatBack').onclick = () => { S.chatOpen = false; $('#chat').classList.remove('inroom'); };
  const inp = $('#chatInput');
  inp.addEventListener('input', () => { inp.style.height = 'auto'; inp.style.height = Math.min(inp.scrollHeight, 160) + 'px'; });
  inp.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); sendChat(); } });
  $('#chatSend').onclick = () => sendChat();
  $('#chatFile').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (f) sendChat(f); };
  openRoom(S.room);
}
function paintRooms() {
  const box = $('#roomList'); if (!box) return;
  const people = S.profiles.filter(p => p.active && p.id !== S.me.id);
  const item = (room, av, name, sub) => { const n = S.unread[room] || 0; return `<button class="ritem ${room === S.room ? 'on' : ''}" data-room="${esc(room)}">${av}<span class="rn"><b>${esc(name)}</b><span class="small muted">${esc(sub)}</span></span>${n ? `<span class="nb">${n}</span>` : ''}</button>`; };
  box.innerHTML = item('general', `<span class="av" style="background:var(--lime);color:#1A1A1A">${ICON.team.replace('<svg', '<svg width="18" height="18"')}</span>`, 'شات التيم كله', `${S.profiles.filter(p => p.active).length} أشخاص`)
    + '<div class="small muted" style="padding:12px 8px 4px;font-weight:700">طلبات الموقع</div>'
    + Object.entries(SITE_ROOMS).map(([k, r]) => item(k, siteAv(k), r.n, r.sub)).join('')
    + '<div class="small muted" style="padding:12px 8px 4px;font-weight:700">رسايل خاصة</div>'
    + people.map(p => item(dmRoom(p.id), avHtml(p), p.full_name, p.job_title)).join('');
  $$('[data-room]', box).forEach(b => b.onclick = () => { S.chatOpen = true; $('#chat').classList.add('inroom'); openRoom(b.dataset.room); });
}
async function openRoom(room, silent) {
  S.room = room;
  const other = prof(roomOther(room));
  if ($('#roomTitle')) {
    $('#roomTitle').textContent = roomName(room);
    $('#roomSub').textContent = room === 'general' ? 'كل التيم بيشوف الرسايل هنا' : SITE_ROOMS[room] ? SITE_ROOMS[room].sub + ' · كل التيم بيشوفها' : (other ? other.job_title + ' · محدش غيركم بيشوفها' : '');
    $('#roomAv').innerHTML = SITE_ROOMS[room] ? siteAv(room) : room === 'general' ? `<span class="av" style="background:var(--lime);color:#1A1A1A">${ICON.team.replace('<svg', '<svg width="18" height="18"')}</span>` : avHtml(other);
  }
  try { const ms = await S.api.messages(room); if (S.room !== room) return; S.msgs = ms; } catch (e) { if (!silent) toast(errMsg(e), true); S.msgs = []; }
  paintMsgs(false);
  if (S.unread[room]) { S.unread[room] = 0; paintChatBadge(); }
  paintRooms();
  S.api.markRoomRead(room, S.me).catch(() => {});
  if (!silent && window.innerWidth > 860) { const i = $('#chatInput'); if (i) i.focus(); }
}
function paintMsgs(keepBottom) {
  const box = $('#msgs'); if (!box) return;
  const atBottom = box.scrollHeight - box.scrollTop - box.clientHeight < 120;
  let lastDay = '', lastSender = '', lastTime = 0;
  box.innerHTML = S.msgs.map(m => {
    const d = new Date(m.created_at), day = d.toDateString(), p = prof(m.sender_id), mine = m.sender_id === S.me.id;
    let head = '';
    if (day !== lastDay) { head = `<div class="day"><span>${esc(fmtDay(m.created_at))}</span></div>`; lastDay = day; lastSender = ''; }
    const cont = lastSender === m.sender_id && d - lastTime < 5 * 6e4; lastSender = m.sender_id; lastTime = d;
    const isImg = m.file_path && /^image\//.test(m.file_type || '');
    const file = m.file_path ? (isImg ? `<img class="mimg" data-mf="${m.id}" alt="${esc(m.file_name)}">` : `<a href="#" class="mfile" data-mf="${m.id}">${ICON.clip.replace('<svg', '<svg width="16" height="16"')} ${esc(m.file_name)}</a>`) : '';
    return head + `<div class="msg ${mine ? 'me' : ''} ${cont ? 'cont' : ''}">${!mine ? (cont ? '<span class="avsp"></span>' : m.sender_id ? avHtml(p, 'sm') : siteAv(m.room, 'sm')) : ''}<div class="bub" data-mid="${m.id}">${!mine && !cont && isGroup(S.room) ? `<b class="who">${esc(m.sender_id ? (p ? p.full_name : '') : 'الموقع')}</b>` : ''}${file}${m.body ? `<div class="tx">${esc(m.body).replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>')}</div>` : ''}<span class="tm">${d.toLocaleTimeString('ar-EG-u-nu-latn', {hour:'numeric', minute:'2-digit'})}</span></div></div>`;
  }).join('') || `<div class="empty">${S.room === 'general' ? 'ابدأ المحادثة مع الفريق' : SITE_ROOMS[S.room] ? 'لا توجد طلبات هنا بعد. عند أول طلب من عميل عبر الموقع هيظهر هنا.' : 'مفيش رسايل لسه. قول أهلاً 👋'}</div>`;
  $$('[data-mf]', box).forEach(async el => {
    const m = S.msgs.find(x => x.id === el.dataset.mf);
    if (el.tagName === 'IMG') { try { el.src = await S.api.msgFileUrl(m); el.onload = () => { if (atBottom || !keepBottom) box.scrollTop = box.scrollHeight; }; el.onclick = () => window.open(el.src, '_blank', 'noopener'); } catch (e) {} }
    else el.onclick = async e => { e.preventDefault(); try { const u = await S.api.msgFileUrl(m); const l = document.createElement('a'); l.href = u; l.download = m.file_name; l.target = '_blank'; l.rel = 'noopener'; document.body.appendChild(l); l.click(); l.remove(); } catch (er) { toast(errMsg(er), true); } };
  });
  $$('.msg.me .bub, .bub', box).forEach(b => b.oncontextmenu = e => {
    const m = S.msgs.find(x => x.id === b.dataset.mid); if (!m || (m.sender_id !== S.me.id && !isAdmin())) return;
    e.preventDefault(); if (confirm('تمسح الرسالة دي؟')) S.api.deleteMessage(m).then(() => { S.msgs = S.msgs.filter(x => x.id !== m.id); paintMsgs(true); }).catch(er => toast(errMsg(er), true));
  });
  if (!keepBottom || atBottom) box.scrollTop = box.scrollHeight;
}
let sending = false;
async function sendChat(file) {
  const inp = $('#chatInput'); const body = inp.value.trim();
  if ((!body && !file) || sending) return;
  if (file && file.size > 50 * 1024 * 1024) return toast('الملف أكبر من 50 ميجابايت، ضعه على Drive وأرسل الرابط', true);
  sending = true; $('#chatSend').disabled = true;
  if (file) toast('بيرفع ' + file.name);
  try {
    const m = await S.api.sendMessage(S.room, file ? '' : body, file, S.me);
    if (!S.msgs.some(x => x.id === m.id)) { S.msgs.push(m); }
    if (!file) { inp.value = ''; inp.style.height = 'auto'; }
    paintMsgs(false);
  } catch (e) { toast(errMsg(e), true); }
  sending = false; $('#chatSend').disabled = false; inp.focus();
}

// ================================================================= notifications panel
function toggleNotifPanel() {
  const np = $('#np'); if (np) return np.remove();
  const el = document.createElement('div'); el.className = 'np'; el.id = 'np'; document.body.appendChild(el);
  renderNotifPanel();
  setTimeout(() => document.addEventListener('click', function h(e) { if (!e.target.closest('#np,#bell')) { const x = $('#np'); if (x) x.remove(); document.removeEventListener('click', h); } }), 0);
}
function renderNotifPanel() {
  const el = $('#np'); if (!el) return;
  const perm = 'Notification' in window ? Notification.permission : 'unsupported';
  el.innerHTML = `<div class="nh"><h3>الإشعارات</h3><button class="btn sm" id="nall">علّم الكل مقروء</button></div>
    ${perm === 'default' ? `<div style="padding:10px 14px;border-bottom:1px solid var(--ch15)"><button class="btn vio sm" id="nperm">شغّل إشعارات الجهاز</button> <span class="small muted">عشان توصلك حتى لو البرنامج متصغّر</span></div>` : ''}
    ${S.notifs.map(n => `<div class="ni ${n.read ? 'read' : 'unread'}" data-n="${n.id}"><span class="dot"></span><div><b>${esc(n.title)}</b>${n.body ? `<div class="small">${esc(n.body)}</div>` : ''}<small>${esc(fmtDate(n.created_at))}</small></div></div>`).join('') || '<div class="empty">مفيش إشعارات</div>'}`;
  $('#nall', el).onclick = async () => { await S.api.markRead(S.notifs.filter(n => !n.read).map(n => n.id)); loadNotifs(); };
  if ($('#nperm', el)) $('#nperm', el).onclick = async () => { const r = await Notification.requestPermission(); toast(r === 'granted' ? 'الإشعارات اشتغلت' : 'الإشعارات مقفولة من المتصفح', r !== 'granted'); renderNotifPanel(); };
  $$('[data-n]', el).forEach(d => d.onclick = async () => {
    const n = S.notifs.find(x => x.id === d.dataset.n); el.remove();
    if (!n.read) { await S.api.markRead([n.id]); loadNotifs(); }
    if (n.task_id) openTask(n.task_id);
    else if (['comment', 'support', 'customer'].includes(n.kind) && isMgr()) { S.siteTab = {comment:'comments', support:'support', customer:'members'}[n.kind]; go('site'); }
  });
}

// ================================================================= me / settings
function meModal() {
  const p = S.me;
  const m = modal(`<div class="pm">${avHtml(p, 'lg')}<div><h2>${esc(p.full_name)}</h2><div class="muted">${esc(p.job_title)} · ${esc(ROLES[p.role])}</div></div></div>
    <div class="sec"><h3>لوني</h3><div class="pick" id="mc">${COLORS.map(c => `<button type="button" data-c="${c}" style="background:${c};width:42px;height:42px;padding:0"></button>`).join('')}</div></div>
    ${!S.api.demo ? `<div class="sec"><h3>تغيير كلمة السر</h3><input class="inp" id="np1" type="password" dir="ltr" placeholder="كلمة السر الجديدة" autocomplete="new-password"><div class="actions"><button class="btn" id="npsave">تغيير</button></div></div>` : ''}
    <div class="sec"><h3>الإشعارات</h3><p class="small muted" style="margin:0 0 8px">${'Notification' in window ? (Notification.permission === 'granted' ? 'إشعارات الجهاز شغالة.' : 'إشعارات الجهاز مقفولة.') : 'الجهاز ده مش بيدعم الإشعارات.'}</p>${'Notification' in window && Notification.permission !== 'granted' ? '<button class="btn vio sm" id="mperm">شغّل الإشعارات</button>' : ''}</div>
    <div class="sec"><h3>تثبيت البرنامج</h3><p class="small" style="margin:0">على الكمبيوتر: افتح البرنامج من Chrome أو Edge، واضغط على أيقونةة التسطيب اللي في آخر شريط العنوان. على الأندرويد: من القايمة اختار "إضافة إلى الشاشة الرئيسية". على الآيفون: من Safari دوس مشاركة وبعدين "إضافة إلى الشاشة الرئيسية".</p>${S.installEvt ? '<div class="actions"><button class="btn lime" id="minst">سطّب البرنامج دلوقتي</button></div>' : ''}</div>
    <div class="actions"><button class="btn mag" id="mout">تسجيل خروج</button></div>`, 'narrow');
  let color = p.color;
  const paint = () => $$('#mc button', m).forEach(b => b.classList.toggle('on', b.dataset.c.toUpperCase() === (color || '').toUpperCase()));
  $$('#mc button', m).forEach(b => b.onclick = async () => { color = b.dataset.c; paint(); try { S.me = await S.api.updateProfile(p.id, {color}); S.profiles = await S.api.profiles(); renderShell(); render(); loadNotifs(); } catch (e) { toast(errMsg(e), true); } });
  paint();
  if ($('#npsave', m)) $('#npsave', m).onclick = async () => { const v = $('#np1', m).value; if (v.length < 6) return toast('6 حروف على الأقل', true); try { await S.api.setPassword(v); toast('كلمة السر اتغيرت'); closeModal(); } catch (e) { toast(errMsg(e), true); } };
  if ($('#mperm', m)) $('#mperm', m).onclick = async () => { await Notification.requestPermission(); meModal(); };
  if ($('#minst', m)) $('#minst', m).onclick = async () => { S.installEvt.prompt(); S.installEvt = null; closeModal(); };
  $('#mout', m).onclick = async () => { await S.api.signOut(); closeModal(); location.reload(); };
}
function passwordModal() {
  const m = modal(`<h2>كلمة سر جديدة</h2><input class="inp" id="rp" type="password" dir="ltr" autocomplete="new-password"><div class="actions"><button class="btn lime" id="rps">حفظ</button></div>`, 'narrow');
  $('#rps', m).onclick = async () => { const v = $('#rp', m).value; if (v.length < 6) return toast('6 حروف على الأقل', true); try { await S.api.setPassword(v); toast('اتغيرت'); closeModal(); enter(); } catch (e) { toast(errMsg(e), true); } };
}
// ================================================================= share links (brief + portfolio)
const LINKS = {
  brief: () => new URL('../brief/', location.href).href,
  work: () => new URL('../', location.href).href,
};
const SHARE_MSG = {
  brief: 'أهلاً بحضرتك 👋\nعشان نفهم طلبك بالظبط، جاوب على البريف ده (دقيقتين بس، أغلبه ضغطات):\n',
  work: 'مرحبًا بك 👋\nهذه صفحة أعمال FOLD Creative Studio: من نحن، وخدماتنا، وأعمالنا المنشورة:\n',
};
function shareRow(kind, title, desc) {
  const url = LINKS[kind]();
  return `<div class="shr"><div class="shr-h"><b>${title}</b><span class="muted small">${desc}</span></div>
    <div class="shr-url" dir="ltr">${esc(url)}</div>
    <div class="actions" style="margin-top:8px">
      <button class="btn sm lime" data-sh="copy" data-k="${kind}">انسخ الرابط</button>
      <a class="btn sm vio" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(SHARE_MSG[kind] + url)}">أرسل عبر واتساب</a>
      ${navigator.share ? `<button class="btn sm" data-sh="native" data-k="${kind}">شير</button>` : ''}
      <a class="btn sm ghost" target="_blank" rel="noopener" href="${esc(url)}">افتحه</a></div></div>`;
}
function bindShare(root) {
  $$('[data-sh]', root).forEach(b => b.onclick = async () => {
    const k = b.dataset.k, url = LINKS[k]();
    if (b.dataset.sh === 'copy') return copyText(url, 'تم نسخ الرابط');
    try { await navigator.share({title: k === 'brief' ? 'بريف FOLD Studio' : 'أعمال FOLD Studio', text: SHARE_MSG[k], url}); } catch (e) {}
  });
}
function shareModal() {
  const m = modal(`<h2>أرسل إلى العميل</h2><p class="muted" style="margin-top:0">يمكن لأي عضو في الفريق إرسال هذه الروابط. يفتح طلب المشروع فارغًا كل مرة، وعندما يرسل العميل يبعته بيتحول لمهمة هنا لوحده.</p>
    ${shareRow('brief', 'البريف', 'العميل يختار الخدمة ويجاوب على أسئلتها')}
    ${shareRow('work', 'صفحة أعمالنا', 'مين إحنا، خدماتنا، وكل المشاريع')}`, 'narrow');
  bindShare(m);
}

// ================================================================= portfolio
const WORK_TOOLS = {ps:'فوتوشوب', ai:'إليستريتور', aigen:'صور AI', ae:'أفتر إفكتس', pr:'بريمير', id:'إن ديزاين', bl:'بلندر'};
const WORK_INDS = {fmcg:'مواد غذائية (FMCG)', clinic:'عيادات', realestate:'عقارات', fashion:'براندات ملابس', food:'مطاعم وكافيهات', tourism:'منتجعات وسياحة', sports:'محتوى رياضي وكرة قدم', creators:'كونتنت كريتورز ويوتيوب', other:'مجالات تانية'};
const WORK_SUBS = {hero:'Product Hero Films · أفلام المنتج البطل', table:'Tabletop & Food Moments · لحظات تيبل توب', range:'Range Spots · إعلانات التشكيلة', char:'Character-Driven Ads · إعلانات بشخصية وحكاية'};
const WORK_CATS = {packaging:'تغليف وعبوات', identity:'بناء الهوية البصرية', social:'سوشيال ميديا', motion:'ريلز وموشن', aiad:'إعلانات وأفلام منتجات AI', mockup:'صور منتج و3D', print:'مطبوعات', cards:'كروت (مناسبات وبيزنس)', other:'حاجات تانية'};
const isVideo = p => /\.(mp4|webm|mov|m4v)$/i.test(p || '') || /^data:video/.test(p || '');
// ---- lists the admin can extend (service types, client fields, tools). Stored in site_content 'lists':
// {cats:{key:{l,e}}, inds:{key:{l}}, tools:{key:{l,g}}}. Built-in items stay; 'other' is always last.
const LIST_BASE = {cats:{...WORK_CATS}, inds:{...WORK_INDS}, tools:{...WORK_TOOLS}};
const LIST_TARGET = {cats:WORK_CATS, inds:WORK_INDS, tools:WORK_TOOLS};
const LIST_NAMES = {cats:'نوع الشغل (خدمة)', inds:'مجال العميل', tools:'البرامج'};
S.lists = {cats:{}, inds:{}, tools:{}};
function applyLists(v) {
  v = v || {};
  S.lists = {cats:v.cats || {}, inds:v.inds || {}, tools:v.tools || {}};
  for (const n of ['cats', 'inds', 'tools']) {
    const base = LIST_BASE[n], t = LIST_TARGET[n];
    Object.keys(t).forEach(k => delete t[k]);
    const own = S.lists[n], lab = k => (own[k] && own[k].l) || base[k];
    Object.keys(base).filter(k => k !== 'other').forEach(k => { t[k] = lab(k); });
    Object.entries(own).forEach(([k, x]) => { if (!base[k] && x && x.l) t[k] = x.l; });
    if (base.other) t.other = lab('other');
  }
}
async function loadLists() { try { applyLists(await S.api.siteContent('lists')); } catch (e) {} }
async function addListItem(kind, label, extra) {
  label = String(label || '').trim().slice(0, 60);
  if (!label) throw new Error('اكتب اسم البند');
  if (Object.values(LIST_TARGET[kind]).some(v => v.trim() === label)) throw new Error('البند ده موجود بالفعل');
  let v = {}; try { v = await S.api.siteContent('lists'); } catch (e) {}
  v = {cats:{}, inds:{}, tools:{}, ...v}; v[kind] = {...(v[kind] || {})};
  const key = 'x' + Date.now().toString(36);
  v[kind][key] = {l:label, ...(extra || {})};
  await S.api.saveSiteContent('lists', v);
  applyLists(v);
  return key;
}
// rename any item (built-in or added). A built-in item keeps its key, so old projects keep it.
async function renameListItem(kind, key, label) {
  label = String(label || '').trim().slice(0, 60);
  if (!label) throw new Error('اكتب الاسم');
  if (Object.entries(LIST_TARGET[kind]).some(([k, v]) => k !== key && v.trim() === label)) throw new Error('الاسم ده موجود بالفعل');
  let v = {}; try { v = await S.api.siteContent('lists'); } catch (e) {}
  v = {cats:{}, inds:{}, tools:{}, ...v}; v[kind] = {...(v[kind] || {})};
  if (LIST_BASE[kind][key] === label) { const x = {...(v[kind][key] || {})}; delete x.l; if (Object.keys(x).length) v[kind][key] = x; else delete v[kind][key]; }
  else v[kind][key] = {...(v[kind][key] || {}), l:label};
  await S.api.saveSiteContent('lists', v);
  applyLists(v);
}
async function removeListItem(kind, key) {
  let v = {}; try { v = await S.api.siteContent('lists'); } catch (e) {}
  v = {cats:{}, inds:{}, tools:{}, ...v}; v[kind] = {...(v[kind] || {})}; delete v[kind][key];
  await S.api.saveSiteContent('lists', v);
  applyLists(v);
}
// admin: a "+ new item" choice at the end of a <select>; picking it opens a small inline box under the select
function listAdder(sel, kind) {
  if (!isAdmin()) return;
  const opt = document.createElement('option'); opt.value = '__add'; opt.textContent = '➕ ضيف بند جديد…'; sel.appendChild(opt);
  let prev = sel.value === '__add' ? '' : sel.value;
  sel.addEventListener('focus', () => { if (sel.value !== '__add') prev = sel.value; });
  sel.addEventListener('change', () => {
    if (sel.value !== '__add') { prev = sel.value; return; }
    sel.value = prev;
    if (sel.nextElementSibling && sel.nextElementSibling.classList.contains('ladd')) { $('input', sel.nextElementSibling).focus(); return; }
    const box = document.createElement('div'); box.className = 'ladd';
    box.innerHTML = `${kind === 'cats' ? '<input class="inp" data-e maxlength="4" placeholder="😀" title="إيموجي للتاب في الموقع" style="width:56px;text-align:center">' : ''}<input class="inp" data-l placeholder="اسم البند الجديد"><button class="btn sm lime" type="button">ضيف</button><button class="btn sm" type="button" data-x>إلغاء</button>`;
    sel.after(box); $('[data-l]', box).focus();
    const done = () => box.remove();
    $('[data-x]', box).onclick = done;
    const save = async () => {
      const b = $('.lime', box); b.disabled = true;
      try {
        const e = $('[data-e]', box), key = await addListItem(kind, $('[data-l]', box).value, e && e.value.trim() ? {e:e.value.trim()} : null);
        const o = document.createElement('option'); o.value = key; o.textContent = LIST_TARGET[kind][key];
        sel.insertBefore(o, sel.querySelector('option[value="other"]') || sel.querySelector('option[value="__add"]'));
        sel.value = key; prev = key; done(); toast('اتضاف ✓ وبقى موجود في الموقع كمان');
      } catch (x) { b.disabled = false; toast(errMsg(x), true); }
    };
    $('.lime', box).onclick = save;
    $('[data-l]', box).onkeydown = ev => { if (ev.key === 'Enter') { ev.preventDefault(); save(); } };
  });
}
// admin panel: see / add / remove the extra items
async function listsModal() {
  await loadLists();
  const m = modal(`<h2>🧩 البنود</h2><p class="muted small" style="margin-top:-4px">أضف أو عدّل الخدمات أو المجالات أو البرامج. ✏️ يغيّر الاسم (حتى البنود الأساسية)، و× يمسح اللي إنت ضايفه. التغيير بيظهر في الفورم وفي الموقع على طول. ده ليك إنت بس.</p><div id="lsts"></div>`, 'narrow');
  const box = document.createElement('div'); $('#lsts', m).appendChild(box);
  listEditor(box, ['cats', 'inds', 'tools'], () => { if (S.view === 'work') paintWork(); });
}
// chips with ✏️ rename / × remove + an add row, for one or more lists. Used in 🧩 البنود and inside the work form.
function listEditor(root, kinds, changed) {
  const paint = () => {
    root.innerHTML = kinds.map(n => `<div class="pg-cat">${kinds.length > 1 ? `<h3>${LIST_NAMES[n]}</h3>` : ''}
      <div class="lchips">${Object.entries(LIST_TARGET[n]).map(([k, l]) => { const mine = S.lists[n][k], added = !LIST_BASE[n][k], ren = !added && mine && mine.l; return `<span class="chip ${added ? 'mine' : ''}">${mine && mine.e ? esc(mine.e) + ' ' : ''}${esc(l)}<button type="button" class="ed" data-ed="${n}:${k}" title="غيّر الاسم" aria-label="غيّر اسم ${esc(l)}">✏️</button>${added ? `<button type="button" data-rm="${n}:${k}" title="امسح" aria-label="امسح ${esc(l)}">×</button>` : ren ? `<button type="button" class="ed" data-rs="${n}:${k}" title="رجّع الاسم الأصلي: ${esc(LIST_BASE[n][k])}">↺</button>` : ''}</span>`; }).join('')}</div>
      <div class="ladd">${n === 'cats' ? '<input class="inp" data-e maxlength="4" placeholder="😀" title="إيموجي للتاب في الموقع" style="width:56px;text-align:center">' : ''}${n === 'tools' ? '<input class="inp" data-g maxlength="3" dir="ltr" placeholder="Dt" title="حرفين بيظهروا في الأيقونة" style="width:62px;text-align:center">' : ''}<input class="inp" data-l placeholder="${n === 'cats' ? 'مثال: تصميمات DTF للملابس' : n === 'inds' ? 'مثال: صيدليات' : 'مثال: كانفا'}"><button class="btn sm lime" type="button" data-add="${n}">ضيف</button></div></div>`).join('');
    root.querySelectorAll('[data-add]').forEach(b => b.onclick = async () => {
      const box = b.parentElement, n = b.dataset.add, e = $('[data-e]', box), g = $('[data-g]', box);
      const extra = {}; if (e && e.value.trim()) extra.e = e.value.trim(); if (g && g.value.trim()) extra.g = g.value.trim();
      b.disabled = true;
      try { await addListItem(n, $('[data-l]', box).value, extra); toast('اتضاف ✓'); paint(); changed && changed(n); } catch (x) { b.disabled = false; toast(errMsg(x), true); }
    });
    root.querySelectorAll('[data-l]').forEach(i => i.onkeydown = ev => { if (ev.key === 'Enter') { ev.preventDefault(); $('[data-add]', i.parentElement).click(); } });
    root.querySelectorAll('[data-ed],[data-rs]').forEach(b => b.onclick = async () => {
      const [n, k] = (b.dataset.ed || b.dataset.rs).split(':');
      const label = b.dataset.rs ? LIST_BASE[n][k] : prompt('الاسم الجديد:', LIST_TARGET[n][k]);
      if (label == null || label.trim() === LIST_TARGET[n][k]) return;
      try { await renameListItem(n, k, label); toast('اتعدّل ✓ وفي الموقع كمان'); paint(); changed && changed(n); } catch (x) { toast(errMsg(x), true); }
    });
    root.querySelectorAll('[data-rm]').forEach(b => b.onclick = async () => {
      const [n, k] = b.dataset.rm.split(':');
      const used = n === 'cats' ? (S.work || []).filter(p => p.category === k).length : n === 'inds' ? (S.work || []).filter(p => p.industry === k).length : (S.work || []).filter(p => (p.tools || []).includes(k)).length;
      if (!confirm(used ? `فيه ${used} مشروع على البند ده. لو مسحته هيتشال من عليهم. تمسحه؟` : 'تمسح البند ده؟')) return;
      try { await removeListItem(n, k); paint(); changed && changed(n); } catch (x) { toast(errMsg(x), true); }
    });
  };
  paint();
}

async function loadWork(force) {
  if (S.work && !force) return S.work;
  try { S.work = await S.api.portfolio(); } catch (e) { S.work = []; toast(errMsg(e), true); }
  return S.work;
}
async function renderWork() {
  const mgr = isMgr();
  $('#main').innerHTML = `<div class="head"><h1>أعمالنا</h1><span class="muted">البورتفوليو اللي العميل بيشوفه</span><span class="sp"></span>
      <button class="btn vio" id="wshare">${ICON.share.replace('<svg', '<svg width="18" height="18"')} أرسل إلى العميل</button>
      ${isAdmin() ? '<button class="btn vio" id="worders">📊 طلبات الباقات</button><button class="btn" id="wlists">🧩 البنود</button>' : ''}${mgr ? '<button class="btn" id="wprice">الباقات والعروض</button><button class="btn" id="wabout">تعريف الاستوديو</button><button class="btn" id="wptn">🤝 شركات بنشتغل معاها</button><button class="btn lime" id="wnew">+ مشروع جديد</button>' : ''}</div>
    <div class="wk-tip">${shareRow('work', 'رابط صفحة أعمالنا', 'هذا ما ترسله لأي عميل: تعريف بنا + الخدمات + كل المشاريع المنشورة')}</div>
    <div class="pick" id="wcats" style="margin:14px 0"></div>
    <p class="small muted" id="wordhint" hidden style="margin:0 0 10px">↕️ رتّب المشاريع كما تريد: اسحب البطاقة بالفأرة (أو من ⠿ على الهاتف)، أو استخدم الأسهم، أو دوس على الرقم واكتب مكانه. نفس الترتيب بيظهر في الموقع.</p>
    <div id="wgrid" class="wk-grid"><div class="empty">بيحمّل…</div></div>`;
  bindShare($('.wk-tip'));
  $('#wshare').onclick = shareModal;
  if (mgr) { $('#wnew').onclick = () => workForm(null); $('#wabout').onclick = aboutForm; $('#wptn').onclick = partnersForm; $('#wprice').onclick = () => packagesForm(); }
  if ($('#worders')) $('#worders').onclick = ordersModal;
  if ($('#wlists')) $('#wlists').onclick = listsModal;
  await loadWork(true);
  paintWork();
}
function paintWork() {
  const g = $('#wgrid'); if (!g) return;
  const all = S.work || [], mgr = isMgr(), f = S.workCat || 'all';
  const cats = Object.keys(WORK_CATS).filter(k => all.some(p => p.category === k));
  $('#wcats').innerHTML = [['all', `الكل (${all.length})`], ...cats.map(k => [k, `${WORK_CATS[k]} (${all.filter(p => p.category === k).length})`])]
    .map(([k, l]) => `<button class="${f === k ? 'on' : ''}" data-wc="${k}">${esc(l)}</button>`).join('');
  $$('[data-wc]').forEach(b => b.onclick = () => { S.workCat = b.dataset.wc; paintWork(); });
  const list = all.filter(p => f === 'all' || p.category === f);
  g.innerHTML = list.map((p, i) => {
    const cover = S.api.pubUrl(p.cover_path || ((p.gallery || []).find(x => !isVideo(x.path)) || {}).path);
    return `<div class="wk${p.published ? '' : ' off'}" data-wo="${p.id}">
      <div class="wk-img">${mgr ? `<span class="wk-drag" data-drag title="اسحب عشان ترتّب">⠿</span><button type="button" class="wk-pos" data-pos="${p.id}" title="غيّر مكانه (رقم)">${i + 1}</button>` : ''}${cover ? `<img draggable="false" src="${esc(/\/assets\/work\/[^/]+\/\d+\.webp$/.test(cover) ? cover.replace(/\.webp$/, '.s.webp') : cover)}" onerror="this.onerror=null;this.src='${esc(cover)}'" alt="" loading="lazy" decoding="async">` : `<span class="disp">${esc(p.title)}</span>`}
        <div class="wk-badges">${p.featured ? '<span class="chip st-review">★ مميز</span>' : ''}${!p.published ? '<span class="chip wk-priv">🔒 مخفي من الموقع</span>' : ''}${(p.gallery || []).length ? `<span class="chip">${p.gallery.length + (p.cover_path ? 1 : 0)} ملف</span>` : ''}${p.video_url ? `<span class="chip">${p.video_hidden ? '🔒' : '▶'} فيديو</span>` : ''}${p.views ? `<span class="chip" title="${p.views.toLocaleString('en')} مشاهدة على الموقع">👁 ${p.views.toLocaleString('en')}</span>` : ''}${(p.gallery || []).some(g => g.hidden) ? `<span class="chip">🔒 ${p.gallery.filter(g => g.hidden).length} خاص</span>` : ''}</div></div>
      <div class="wk-b"><span class="chip">${esc(WORK_CATS[p.category] || p.category)}</span><div class="t">${esc(p.title)}</div><div class="small muted">${esc([p.client, p.year].filter(Boolean).join(' · '))}</div>
      ${mgr ? `<div class="wk-ord"><button class="btn sm ghost" data-up="${p.id}" ${i === 0 ? 'disabled' : ''} title="قدّم">→</button><button class="btn sm ghost" data-dn="${p.id}" ${i === list.length - 1 ? 'disabled' : ''} title="أخّر">←</button><span class="sp"></span><button class="btn sm ${p.published ? '' : 'lime'}" data-pub="${p.id}">${p.published ? '🔒 اخفيه' : '👁 اظهره'}</button></div>` : ''}</div></div>`;
  }).join('') || `<div class="empty" style="grid-column:1/-1">لا توجد مشاريع بعد${mgr ? '. اضغط "+ مشروع جديد" وارفع أول عمل.' : ''}</div>`;
  if (mgr && list.length) {
    const hint = $('#wordhint'); if (hint) hint.hidden = false;
    workSortable(g, list);
  }
  $$('[data-wo]').forEach(el => el.onclick = e => {
    if (e.target.closest('button') || g.dataset.dragged) return;
    const p = all.find(x => x.id === el.dataset.wo);
    if (mgr) workForm(p); else window.open(LINKS.work() + '?p=' + p.id, '_blank');
  });
  $$('[data-up],[data-dn]').forEach(b => b.onclick = () => { const k = list.findIndex(p => p.id === (b.dataset.up || b.dataset.dn)), ids = list.map(p => p.id), j = k + (b.dataset.up ? -1 : 1);
    [ids[k], ids[j]] = [ids[j], ids[k]]; reorderWork(list, ids); });
  $$('[data-pos]').forEach(b => b.onclick = () => {
    const k = list.findIndex(p => p.id === b.dataset.pos), n = prompt(`تحطه في مكان رقم كام؟ (من 1 لـ ${list.length})`, k + 1);
    const j = Math.max(1, Math.min(list.length, parseInt(n, 10) || 0)) - 1; if (!n || j === k || isNaN(parseInt(n, 10))) return;
    const ids = list.map(p => p.id); ids.splice(j, 0, ids.splice(k, 1)[0]); reorderWork(list, ids);
  });
  $$('[data-pub]').forEach(b => b.onclick = async () => {
    const p = all.find(x => x.id === b.dataset.pub);
    try { await S.api.savePortfolio({id:p.id, published:!p.published}); p.published = !p.published; paintWork(); toast(p.published ? 'اتنشر على صفحة أعمالنا' : 'اتخفى من الصفحة'); } catch (e) { toast(errMsg(e), true); }
  });
}
// drag a card (mouse: anywhere on it, touch: by the ⠿ handle) to a new place, like a Behance project grid
function workSortable(g, list) {
  let st = null;
  const cards = () => [...g.querySelectorAll('.wk')];
  g.ondragstart = e => e.preventDefault(); // Firefox: stop the browser's own image drag
  g.onpointerdown = e => {
    const card = e.target.closest('.wk'); if (!card || e.button || e.target.closest('button,a,input')) return;
    const touch = e.pointerType !== 'mouse';
    if (touch && !e.target.closest('[data-drag]')) return;
    st = {card, x:e.clientX, y:e.clientY, on:false, id:e.pointerId};
    if (touch) { e.preventDefault(); begin(e); }
  };
  const begin = e => {
    const c = st.card, r = c.getBoundingClientRect();
    st.on = true; st.dx = e.clientX - r.left; st.dy = e.clientY - r.top;
    st.ph = document.createElement('div'); st.ph.className = 'wk-ph'; st.ph.style.height = r.height + 'px';
    c.after(st.ph); c.classList.add('dragging'); Object.assign(c.style, {width:r.width + 'px', height:r.height + 'px', left:r.left + 'px', top:r.top + 'px'});
    document.body.classList.add('wk-sorting');
  };
  const move = e => {
    if (!st) return;
    if (!st.on) { if (Math.hypot(e.clientX - st.x, e.clientY - st.y) < 7) return; begin(e); }
    e.preventDefault();
    const c = st.card; c.style.left = (e.clientX - st.dx) + 'px'; c.style.top = (e.clientY - st.dy) + 'px';
    if (e.clientY < 90) scrollBy(0, -14); else if (e.clientY > innerHeight - 70) scrollBy(0, 14);
    c.style.visibility = 'hidden'; const el = document.elementFromPoint(e.clientX, e.clientY); c.style.visibility = '';
    const t = el && el.closest('.wk'); if (!t || t === c || !g.contains(t)) return;
    const all = [...g.children], ti = all.indexOf(t), pi = all.indexOf(st.ph);
    ti > pi ? t.after(st.ph) : t.before(st.ph);
  };
  const end = () => {
    if (!st) return; const s = st; st = null; if (!s.on) return;
    const c = s.card; s.ph.replaceWith(c); c.classList.remove('dragging'); c.removeAttribute('style'); document.body.classList.remove('wk-sorting');
    g.dataset.dragged = 1; setTimeout(() => delete g.dataset.dragged, 60);
    const ids = cards().map(x => x.dataset.wo);
    if (ids.join() !== list.map(p => p.id).join()) reorderWork(list, ids);
  };
  if (!S._wkSortBound) { S._wkSortBound = true;
    addEventListener('pointermove', e => S._wkMove && S._wkMove(e), {passive:false});
    addEventListener('pointerup', () => S._wkEnd && S._wkEnd()); addEventListener('pointercancel', () => S._wkEnd && S._wkEnd()); }
  S._wkMove = move; S._wkEnd = end;
}
// the shown list (all, or one service type) gets the new order; the other projects keep their places
async function reorderWork(list, ids) {
  const all = S.work, slots = list.map(p => all.indexOf(p)).sort((a, b) => a - b), byId = Object.fromEntries(list.map(p => [p.id, p]));
  slots.forEach((at, k) => { all[at] = byId[ids[k]]; });
  paintWork();
  const changed = all.map((p, k) => [p, (k + 1) * 10]).filter(([p, s]) => p.sort !== s);
  try { await Promise.all(changed.map(([p, s]) => { p.sort = s; return S.api.savePortfolio({id:p.id, sort:s}); })); if (changed.length) toast('تم حفظ الترتيب ✓ وأصبح كذلك في الموقع'); } catch (e) { toast(errMsg(e), true); }
}
async function shrinkImage(file, max = 2200) {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size < 450e3) return file;
  const png = file.type === 'image/png';
  // some browsers/GPUs hand back an empty (transparent) canvas for very large artboards: check the result and keep the original if it came out blank
  const blank = async bl => { try { const b = await createImageBitmap(bl); const c = document.createElement('canvas'); c.width = c.height = 24; const g = c.getContext('2d', {willReadFrequently:true}); g.drawImage(b, 0, 0, 24, 24); const d = g.getImageData(0, 0, 24, 24).data; let mn = 765, mx = 0, a = 0; for (let i = 0; i < d.length; i += 4) { const v = d[i] + d[i + 1] + d[i + 2]; mn = Math.min(mn, v); mx = Math.max(mx, v); a = Math.max(a, d[i + 3]); } return a === 0 || mx - mn < 4; } catch (e) { return true; } };
  const viaImg = () => new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = URL.createObjectURL(file); });
  let dims = null; try { const im = await viaImg(); dims = [im.naturalWidth, im.naturalHeight]; } catch (e) {}
  // first let the decoder itself resize (light on memory for huge artboards), then full decode, then a plain <img>
  const direct = () => { const k = Math.min(1, max / Math.max(...dims)); return createImageBitmap(file, {resizeWidth: Math.round(dims[0] * k), resizeHeight: Math.round(dims[1] * k), resizeQuality: 'high'}); };
  for (const load of [...(dims ? [direct] : []), () => createImageBitmap(file), viaImg]) {
    try {
      const src = await load(); const w = src.naturalWidth || src.width, h = src.naturalHeight || src.height; const k = Math.min(1, max / Math.max(w, h));
      const c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k);
      c.getContext('2d').drawImage(src, 0, 0, c.width, c.height);
      const bl = await new Promise(r => c.toBlob(r, png ? 'image/png' : 'image/jpeg', .88));
      if (!bl || bl.size >= file.size) return file;
      if (await blank(bl)) continue;
      return new File([bl], file.name.replace(/\.\w+$/, png ? '.png' : '.jpg'), {type: bl.type});
    } catch (e) {}
  }
  return file;
}
// ---------- video helpers for the portfolio form: a second popup over the open one, frame grab for the cover
function subModal(html) {
  const ov = document.createElement('div'); ov.className = 'fx-ov'; ov.id = 'ov2'; ov.style.zIndex = 120;
  ov.innerHTML = `<div class="fx-modal narrow"><button class="x" aria-label="إغلاق">×</button>${html}</div>`;
  document.body.appendChild(ov);
  const close = () => { ov.remove(); document.removeEventListener('keydown', esc2, true); };
  const esc2 = e => { if (e.key === 'Escape') { e.stopPropagation(); close(); } };
  document.addEventListener('keydown', esc2, true);
  $('.x', ov).onclick = close;
  return {el: $('.fx-modal', ov), close};
}
// pick a frame from a video (File or URL) and resolve with an image File, or null
function pickVideoFrame(src, name) {
  return new Promise(resolve => {
    const url = src instanceof Blob ? URL.createObjectURL(src) : src;
    const {el, close} = subModal(`<h2>📸 اختار صورة الغلاف من الفيديو</h2>
      <p class="muted" style="margin-top:-6px">شغّل أو اسحب حتى اللقطة التي تريدها، ثم اضغط "اختر هذه اللقطة".</p>
      <video id="vfv" controls playsinline preload="auto" style="width:100%;max-height:55vh;border-radius:12px;background:#000"></video>
      <input type="range" id="vfr" min="0" max="1000" value="0" style="width:100%;margin-top:8px">
      <div class="actions"><button class="btn lime big" id="vfok">خد اللقطة دي</button><span class="small muted" id="vft"></span></div>`);
    const v = $('#vfv', el), r = $('#vfr', el);
    if (!(src instanceof Blob)) v.crossOrigin = 'anonymous';
    v.src = url;
    const fmt = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
    v.onloadedmetadata = () => { v.currentTime = Math.min(1, v.duration / 3); };
    v.ontimeupdate = () => { if (v.duration) { r.value = Math.round(v.currentTime / v.duration * 1000); $('#vft', el).textContent = fmt(v.currentTime) + ' / ' + fmt(v.duration); } };
    r.oninput = () => { if (v.duration) { v.pause(); v.currentTime = r.value / 1000 * v.duration; } };
    let done = false;
    const finish = f => { if (done) return; done = true; if (src instanceof Blob) URL.revokeObjectURL(url); close(); resolve(f); };
    $('.x', el).onclick = () => finish(null);
    $('#vfok', el).onclick = async () => {
      try {
        v.pause();
        const c = document.createElement('canvas'); c.width = v.videoWidth; c.height = v.videoHeight;
        c.getContext('2d').drawImage(v, 0, 0);
        const bl = await new Promise(res => c.toBlob(res, 'image/jpeg', .92));
        if (!bl) throw new Error('x');
        finish(new File([bl], (name || 'video').replace(/\.\w+$/, '') + '-cover.jpg', {type:'image/jpeg'}));
      } catch (e) { toast('تعذّر أخذ لقطة من هذا الفيديو. جرّب اختيار الفيديو من جهازك.', true); }
    };
  });
}
function workForm(p) {
  const isNew = !p;
  p = p ? JSON.parse(JSON.stringify(p)) : {category:'packaging', year:new Date().getFullYear(), published:true, featured:false, gallery:[]};
  p.gallery = p.gallery || [];
  const removed = [];
  const m = modal(`<h2>${isNew ? 'مشروع جديد' : 'تعديل المشروع'}</h2>
    <label class="wvis"><input type="checkbox" id="wpub" ${p.published ? 'checked' : ''}><span class="on">👁 المشروع ظاهر في الموقع</span><span class="off">🔒 المشروع كله مخفي من الموقع (خاص، يفضل هنا بس)</span><i></i></label>
    <div class="grid2"><div><label class="f">اسم المشروع *</label><input class="inp" id="wt" value="${esc(p.title)}" placeholder="مثال: تغليف كيك حكاية"></div>
      <div><label class="f">العميل / البراند</label><input class="inp" id="wc" value="${esc(p.client)}" placeholder="مثال: Egy Food"></div></div>
    <div class="grid2"><div><label class="f">نوع الشغل${isAdmin() ? '<button type="button" class="lnk" data-wle="cats">✏️ عدّل/ضيف</button>' : ''}</label><select class="inp" id="wcat">${Object.entries(WORK_CATS).map(([k, v]) => `<option value="${k}" ${p.category === k ? 'selected' : ''}>${v}</option>`).join('')}</select></div>
      <div><label class="f">مجال العميل${isAdmin() ? '<button type="button" class="lnk" data-wle="inds">✏️ عدّل/ضيف</button>' : ''}</label><select class="inp" id="wind"><option value="">—</option>${Object.entries(WORK_INDS).map(([k, v]) => `<option value="${k}" ${p.industry === k ? 'selected' : ''}>${v}</option>`).join('')}</select></div></div>
    <div class="grid2"><div><label class="f">السنة</label><input class="inp" id="wy" type="number" dir="ltr" value="${esc(p.year)}"></div><div><label class="f">القسم الفرعي (بيظهر كفلتر "النوع" في الموقع)</label><select class="inp" id="wsub"><option value="">—</option>${Object.entries(WORK_SUBS).map(([k, v]) => `<option value="${k}" ${p.subcat === k ? 'selected' : ''}>${v}</option>`).join('')}</select></div></div>
    <label class="f">البرامج المستخدمة (بتظهر كأيقونات للعميل)${isAdmin() ? '<button type="button" class="lnk" data-wle="tools">✏️ عدّل/ضيف</button>' : ''}</label><div id="wtools" style="display:flex;flex-wrap:wrap;gap:6px 14px;margin-bottom:6px"></div>
    <div class="wle" id="wle" hidden><div class="wle-h"><b id="wleT"></b><button type="button" class="btn sm" id="wleX">تمام</button></div><div id="wleB"></div></div>
    <label class="f">وصف قصير (هيظهر للعميل)</label><textarea class="inp" id="ws" placeholder="المشكلة، الفكرة، والنتيجة في سطرين">${esc(p.summary)}</textarea>
    <label class="f">صورة الغلاف</label>
    <div class="wk-cover" id="wcov"></div>
    <label class="f">بقية الصور والفيديوهات (رتّبها بالسهم →)</label>
    <div class="wk-gal" id="wgal"></div>
    <label class="btn sm" style="margin-top:8px">+ ضيف صور أو فيديو<input type="file" id="wgf" accept="image/*,video/mp4,video/webm,video/quicktime" multiple hidden></label>
    <label class="f">رابط فيديو (يوتيوب، فيسبوك، Drive) إن وجد</label><input class="inp" id="wv" dir="ltr" value="${esc(p.video_url)}" placeholder="https://">
    <label class="ck small" id="wvhl" style="margin-top:6px" ${p.video_url ? '' : 'hidden'}><input type="checkbox" id="wvh" ${p.video_hidden ? 'checked' : ''}> 🔒 لينك الفيديو ده بس خاص (باقي المشروع يفضل ظاهر)</label>
    <div class="small muted" style="margin-top:4px">🔒 على أي صورة أو فيديو فوق = خاص: يفضل عندك هنا ومايظهرش للعملاء في الموقع.</div>
    <div class="chips" style="margin-top:14px;gap:16px">
      <label class="ck"><input type="checkbox" id="wfeat" ${p.featured ? 'checked' : ''}> مشروع مميز (يظهر كبير في الأول)</label></div>
    <div class="actions"><button class="btn lime big" id="wsave">حفظ</button>${!isNew ? `<a class="btn ghost" target="_blank" rel="noopener" href="${esc(LINKS.work() + '?p=' + p.id)}">شوفه زي العميل</a><span class="sp"></span><button class="btn ghost" id="wdel">مسح المشروع</button>` : ''}</div>
    <div class="small muted" id="wprog" style="margin-top:8px"></div>`, 'wide');
  listAdder($('#wcat', m), 'cats'); listAdder($('#wind', m), 'inds');
  $('#wv', m).addEventListener('input', () => { $('#wvhl', m).hidden = !$('#wv', m).value.trim(); });
  // admin: edit the lists right here; the selects / tool boxes repaint and keep what was picked
  const toolsPick = new Set(p.tools || []);
  const paintTools = () => { $('#wtools', m).innerHTML = Object.entries(WORK_TOOLS).map(([k, v]) => `<label class="small" style="display:inline-flex;gap:5px;align-items:center;cursor:pointer"><input type="checkbox" value="${k}" ${toolsPick.has(k) ? 'checked' : ''}>${esc(v)}</label>`).join('');
    $$('#wtools input', m).forEach(c => c.onchange = () => c.checked ? toolsPick.add(c.value) : toolsPick.delete(c.value)); };
  paintTools();
  const repaintSel = (sel, kind, blank) => { const v = sel.value; sel.innerHTML = (blank ? '<option value="">—</option>' : '') + Object.entries(LIST_TARGET[kind]).map(([k, l]) => `<option value="${k}">${esc(l)}</option>`).join('') + '<option value="__add">➕ ضيف بند جديد…</option>'; sel.value = LIST_TARGET[kind][v] || (blank && !v) ? v : sel.options[0].value; };
  const onList = n => { if (n === 'tools') paintTools(); else if (n === 'cats') repaintSel($('#wcat', m), 'cats'); else repaintSel($('#wind', m), 'inds', true); };
  $$('[data-wle]', m).forEach(b => b.onclick = () => {
    const n = b.dataset.wle, box = $('#wle', m);
    if (!box.hidden && box.dataset.k === n) { box.hidden = true; return; }
    box.dataset.k = n; box.hidden = false; $('#wleT', m).textContent = '✏️ ' + LIST_NAMES[n] + ': اضغط ✏️ لتغيير الاسم، أو أضف عنصرًا جديدًا بالأسفل';
    listEditor($('#wleB', m), [n], onList);
    (n === 'tools' ? $('#wtools', m) : b.closest('.grid2')).after(box);
    box.scrollIntoView({block:'nearest', behavior:'smooth'});
  });
  $('#wleX', m).onclick = () => { $('#wle', m).hidden = true; };
  let coverFile = null;
  const pending = []; // {file, url}
  const paintCover = () => {
    const src = coverFile ? URL.createObjectURL(coverFile) : S.api.pubUrl(p.cover_path);
    $('#wcov', m).innerHTML = `${src ? `<img src="${esc(src)}" alt="">` : '<div class="wk-ph">مفيش غلاف</div>'}
      <div class="actions" style="margin:0"><label class="btn sm lime">${src ? 'غيّر الغلاف' : 'ارفع غلاف'}<input type="file" id="wcf" accept="image/*" hidden></label><button class="btn sm" id="wcv" type="button">📸 من فيديو</button>${src ? '<button class="btn sm ghost" id="wcx">شيله</button>' : ''}</div>
      <input type="file" id="wcvf" accept="video/*" hidden>`;
    $('#wcf', m).onchange = e => { if (e.target.files[0]) { coverFile = e.target.files[0]; paintCover(); } };
    if ($('#wcx', m)) $('#wcx', m).onclick = () => { if (p.cover_path) removed.push(p.cover_path); p.cover_path = null; coverFile = null; paintCover(); };
    const useFrame = async (src, name) => { const f = await pickVideoFrame(src, name); if (f) { coverFile = f; paintCover(); toast('أصبحت اللقطة هي الغلاف، لا تنسَ الضغط على حفظ'); } };
    $('#wcvf', m).onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (f) useFrame(f, f.name); };
    $('#wcv', m).onclick = () => {
      const yt = ($('#wv', m).value.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{6,})/) || [])[1];
      if (yt) return ytCoverPick(yt, /\/shorts\//.test($('#wv', m).value));
      const vids = items().filter(o => o.vid);
      if (!vids.length) return $('#wcvf', m).click();
      const o = vids[vids.length - 1];
      useFrame(o.x ? o.x.file : o.src, o.x ? o.x.file.name : 'video');
    };
  };
  // cover from the YouTube video in "لينك فيديو": YouTube's own stills (cover + 3 frames from the video), no download needed
  const ytCoverPick = (id, short) => {
    const old = $('#wytp', m); if (old) { old.remove(); return; }
    const names = short ? ['oar2', 'oar1', 'oar3', 'maxresdefault'] : ['maxresdefault', 'maxres1', 'maxres2', 'maxres3'];
    const box = document.createElement('div'); box.id = 'wytp'; box.className = 'wle';
    box.innerHTML = `<div class="wle-h"><b>📸 اختار الغلاف من فيديو اليوتيوب</b><button type="button" class="btn sm" data-x>إلغاء</button></div>
      <div class="ytp">${names.map(n => `<button type="button" data-u="https://i.ytimg.com/vi/${id}/${n}.jpg" class="${short && n !== 'maxresdefault' ? 'v' : ''}"><img src="https://i.ytimg.com/vi/${id}/${n}.jpg" alt="" loading="lazy" onload="if(this.naturalWidth<=120)this.parentNode.remove()" onerror="this.parentNode.remove()"></button>`).join('')}</div>
      <div class="actions" style="margin:6px 0 0"><button type="button" class="btn sm ghost" data-f>أو لقطة من فيديو على جهازك</button></div>`;
    $('#wcov', m).after(box);
    $('[data-x]', box).onclick = () => box.remove();
    $('[data-f]', box).onclick = () => { box.remove(); $('#wcvf', m).click(); };
    box.querySelectorAll('[data-u]').forEach(b => b.onclick = () => { if (p.cover_path && !/^https?:/.test(p.cover_path)) removed.push(p.cover_path); p.cover_path = b.dataset.u; coverFile = null; box.remove(); paintCover(); toast('بقت الغلاف، متنساش تدوس حفظ'); });
  };
  const items = () => [...p.gallery.map(g => ({src:S.api.pubUrl(g.path), vid:isVideo(g.path), g, priv:!!g.hidden})), ...pending.map(x => ({src:x.url, vid:/^video/.test(x.file.type), x, priv:!!x.hidden}))];
  const paintGal = () => {
    const it = items();
    $('#wgal', m).innerHTML = it.map((o, i) => `<figure class="${o.priv ? 'priv' : ''}">${o.vid ? `<video src="${esc(o.src)}" muted preload="metadata"></video><span class="vb">▶</span>` : `<img src="${esc(o.src)}" alt="">`}
      <div class="gb">${o.vid ? `<button type="button" data-gc="${i}" title="اختر غلافًا من هذا الفيديو">📸</button>` : ''}${i ? `<button type="button" data-gl="${i}" title="قدّم">→</button>` : ''}<button type="button" data-gh="${i}" title="${o.priv ? 'خاص: دوس عشان يظهر في الموقع' : 'اخفيه من الموقع (خاص)'}">${o.priv ? '🔒' : '👁'}</button><button type="button" data-gx="${i}" title="شيل">×</button></div>${o.x ? '<span class="nw">جديد</span>' : ''}${o.priv ? '<span class="pv">🔒 خاص</span>' : ''}</figure>`).join('') || '<div class="small muted">لسه مفيش</div>';
    $$('[data-gc]', m).forEach(b => b.onclick = async () => { const o = items()[+b.dataset.gc]; const f = await pickVideoFrame(o.x ? o.x.file : o.src, o.x ? o.x.file.name : 'video'); if (f) { coverFile = f; paintCover(); toast('أصبحت اللقطة هي الغلاف، لا تنسَ الضغط على حفظ'); } });
    $$('[data-gh]', m).forEach(b => b.onclick = () => { const o = items()[+b.dataset.gh], t = o.g || o.x; if (t.hidden) delete t.hidden; else t.hidden = true; paintGal(); });
    $$('[data-gx]', m).forEach(b => b.onclick = () => { const o = items()[+b.dataset.gx]; if (o.g) { removed.push(o.g.path); p.gallery.splice(p.gallery.indexOf(o.g), 1); } else pending.splice(pending.indexOf(o.x), 1); paintGal(); });
    $$('[data-gl]', m).forEach(b => b.onclick = () => {
      const i = +b.dataset.gl, n = p.gallery.length;
      if (i < n) [p.gallery[i - 1], p.gallery[i]] = [p.gallery[i], p.gallery[i - 1]];
      else if (i > n) [pending[i - n - 1], pending[i - n]] = [pending[i - n], pending[i - n - 1]];
      paintGal();
    });
  };
  paintCover(); paintGal();
  // storage on the free plan takes files up to 48MB: big videos keep full quality on YouTube/Drive (embedded on the site) or in the site repo
  const bigVideo = (file, firstForCover) => {
    const mb = Math.round(file.size / 1048576);
    const {el, close} = subModal(`<h2>🎬 الفيديو ده ${mb} ميجا</h2>
      <p>السيرفر المجاني بياخد ملفات لحد 48 ميجا بس، فعشان الفيديو يفضل <b>بجودته الكاملة</b> من غير ضغط:</p>
      <ol style="padding-inline-start:20px;line-height:1.9;margin:6px 0 10px"><li>ارفعه على يوتيوب <b>Unlisted (غير مدرج)</b> أو Google Drive.</li><li>ضع الرابط في خانة <b>"لينك فيديو"</b> تحت. الموقع بيعرضه جوه صفحة المشروع بجودته.</li><li>اختار الغلاف من الفيديو اللي على جهازك بزرار 📸 تحت.</li></ol>
      <p class="small muted">أو أرسله لي في المحادثة وسأرفعه على الموقع نفسه بجودته (حتى 100 ميجابايت).</p>
      <div class="actions"><button class="btn lime big" id="bvc">📸 اختر الغلاف منه الآن</button><button class="btn ghost" id="bvx">تمام</button></div>`);
    $('#bvx', el).onclick = close;
    $('#bvc', el).onclick = async () => { close(); const f = await pickVideoFrame(file, file.name); if (f) { coverFile = f; paintCover(); toast('أصبحت اللقطة هي الغلاف، لا تنسَ الضغط على حفظ'); } };
    $('#wv', m).focus();
  };
  $('#wgf', m).onchange = async e => {
    const files = [...e.target.files]; e.target.value = '';
    for (const file of files) {
      let f = file;
      if (file.size > 48e6) { if (/^video\//.test(file.type)) bigVideo(file); else toast(`${file.name} أكبر من 48 ميجا`, true); continue; }
      pending.push({file:f, url:URL.createObjectURL(f)});
      paintGal();
    }
  };
  $('#wsave', m).onclick = async () => {
    const title = $('#wt', m).value.trim(); if (!title) return toast('اكتب اسم المشروع', true);
    const btn = $('#wsave', m); btn.disabled = true;
    const prog = t => { $('#wprog', m).textContent = t; };
    try {
      const folder = p.id || uid();
      if (coverFile) { prog('بيرفع الغلاف…'); if (p.cover_path) removed.push(p.cover_path); p.cover_path = await S.api.uploadPortfolio(await shrinkImage(coverFile), folder); }
      for (let i = 0; i < pending.length; i++) { prog(`بيرفع ${i + 1} من ${pending.length}…`); const f = await shrinkImage(pending[i].file); p.gallery.push({...(pending[i].hidden ? {hidden:true} : {}), path: await S.api.uploadPortfolio(f, folder), type: f.type}); }
      const row = {id:p.id, title, client:$('#wc', m).value.trim() || null, category:$('#wcat', m).value, industry:$('#wind', m).value || null, subcat:$('#wsub', m).value || null, tools:[...m.querySelectorAll('#wtools input:checked')].map(x => x.value), year:+$('#wy', m).value || null, summary:$('#ws', m).value.trim() || null,
        video_url:$('#wv', m).value.trim() || null, video_hidden:$('#wvh', m).checked, cover_path:p.cover_path || null, gallery:p.gallery, published:$('#wpub', m).checked, featured:$('#wfeat', m).checked};
      if (isNew) row.sort = Math.min(0, ...(S.work || []).map(x => x.sort)) - 10;
      prog('بيحفظ…');
      await S.api.savePortfolio(row);
      S.api.removePortfolioFiles(removed).catch(() => {});
      closeModal(); toast('اتحفظ'); await loadWork(true); paintWork();
    } catch (e) { btn.disabled = false; prog(''); toast(errMsg(e), true); }
  };
  if ($('#wdel', m)) $('#wdel', m).onclick = async () => {
    if (!confirm('تمسح المشروع وكل صوره؟')) return;
    try { await S.api.deletePortfolio(p); closeModal(); toast('اتمسح'); await loadWork(true); paintWork(); } catch (e) { toast(errMsg(e), true); }
  };
}
// ---------- website accounts: members, support, comments (managers)
async function renderSite() {
  const tab = S.siteTab || 'support';
  $('#main').innerHTML = `<div class="head"><h1>حسابات الموقع</h1><span class="muted">العملاء اللي عملوا حساب، مشاكلهم، وتعليقاتهم</span><span class="sp"></span>
      ${isAdmin() ? '<button class="btn lime" id="moffers">🎁 عروض الأعضاء</button>' : ''}<a class="btn" href="${esc(new URL('../account/', location.href).href)}" target="_blank" rel="noopener">صفحة الحسابات</a></div>
    <div class="pick" id="stabs" style="margin:6px 0 16px">${[...(isAdmin() ? [['visits', '📈 الزوار']] : []), ['support', '🆘 المشاكل'], ['comments', '💬 التعليقات'], ['members', '👤 الأعضاء']].map(([k, l]) => `<button data-st="${k}" class="${k === tab ? 'on' : ''}">${l}<span class="nb" data-stb="${k}" hidden></span></button>`).join('')}</div>
    <div id="sbody"><div class="empty">بيحمّل…</div></div>`;
  $$('[data-st]').forEach(b => b.onclick = () => { S.siteTab = b.dataset.st; renderSite(); });
  if ($('#moffers')) $('#moffers').onclick = offersForm;
  if (tab === 'visits') return renderVisits($('#sbody'));
  let members = [], tickets = [], comments = [], orders = [];
  try { [members, tickets, comments, orders] = await Promise.all([S.api.siteMembers(), S.api.tickets(), S.api.siteComments(), S.api.memberOrders()]); } catch (e) { toast(errMsg(e), true); }
  const name = id => (members.find(m => m.id === id) || {}).full_name || 'عميل';
  const open = tickets.filter(t => t.status === 'open').length;
  if (open) { $('[data-stb="support"]').hidden = false; $('[data-stb="support"]').textContent = open; }
  const box = $('#sbody'), day = d => new Date(d).toLocaleDateString('ar-EG-u-nu-latn', {day:'numeric', month:'short'});
  if (tab === 'support') {
    box.innerHTML = tickets.map(t => { const ms = (t.ticket_messages || []).sort((a, b) => a.created_at < b.created_at ? -1 : 1), last = ms[ms.length - 1];
      return `<div class="st-row ${t.status}" data-tk="${t.id}"><div><b>${esc(t.subject)}</b><div class="small muted">${esc(name(t.customer_id))} · ${day(t.updated_at)}${last ? ' · ' + (last.staff ? 'آخر رد منا' : '<b style="color:var(--mag)">مستني ردنا</b>') : ''}</div></div><span class="sp"></span><span class="chip ${t.status === 'open' ? 'mag' : ''}">${t.status === 'open' ? 'مفتوحة' : 'اتحلّت'}</span></div>`; }).join('')
      || '<div class="empty">مفيش مشاكل من العملاء 🎉</div>';
    $$('[data-tk]', box).forEach(r => r.onclick = () => ticketModal(tickets.find(t => t.id === r.dataset.tk), name));
  } else if (tab === 'comments') {
    box.innerHTML = comments.map(c => `<div class="st-row ${c.hidden ? 'closed' : ''}"><div style="flex:1"><b>${esc(c.author_name)}</b> <span class="small muted">على "${esc((c.portfolio_items || {}).title || '')}" · ${day(c.created_at)}${c.hidden ? ' · مخفي' : ''}</span><div style="white-space:pre-wrap">${esc(c.body)}</div></div>
      <div class="actions" style="margin:0;flex:none">${c.staff ? '' : `<button class="btn sm" data-cr="${c.item_id}">رد</button>`}<button class="btn sm ghost" data-ch="${c.id}" data-hv="${c.hidden ? 0 : 1}">${c.hidden ? 'إظهار' : 'إخفاء'}</button><button class="btn sm ghost" data-cd="${c.id}">حذف</button></div></div>`).join('')
      || '<div class="empty">لا توجد تعليقات على العمل بعد</div>';
    $$('[data-ch]', box).forEach(b => b.onclick = async () => { try { await S.api.hideComment(b.dataset.ch, b.dataset.hv === '1'); renderSite(); } catch (e) { toast(errMsg(e), true); } });
    $$('[data-cd]', box).forEach(b => b.onclick = async () => { if (!confirm('تمسح التعليق؟')) return; try { await S.api.deleteComment(b.dataset.cd); renderSite(); } catch (e) { toast(errMsg(e), true); } });
    $$('[data-cr]', box).forEach(b => b.onclick = () => {
      const m = modal(`<h2>رد باسم FOLD Studio</h2><textarea class="inp" id="crb" style="min-height:90px" placeholder="شكراً جداً على كلامك…"></textarea><div class="actions"><button class="btn lime big" id="crs">انشر الرد</button></div>`, 'narrow');
      $('#crs', m).onclick = async () => { const v = $('#crb', m).value.trim(); if (!v) return; try { await S.api.staffComment(b.dataset.cr, v); closeModal(); toast('الرد اتنشر'); renderSite(); } catch (e) { toast(errMsg(e), true); } };
    });
  } else {
    await renderMembers(box, members, orders, day);
  }
}
// ---------- members + discounts (admin sees which client got which member offer)
const MTIERS = [[0, 'عضو', '✨'], [1, 'عميل', '🔥'], [2, 'عميل دائم', '💎'], [3, 'VIP', '👑']];
async function renderMembers(box, members, orders, day) {
  const adm = isAdmin();
  let offers = [];
  if (adm) { try { offers = ((await S.api.siteContent('member_offers')) || {}).items || []; } catch (e) {} }
  const live = o => !(o.tasks && o.tasks.status === 'cancelled');
  const dueAt = prev => offers.filter(x => prev >= (+x.min || 0)).sort((a, b) => (+b.min || 0) - (+a.min || 0))[0] || null;
  const info = members.map(m => {
    let k = 0;
    const rows = orders.filter(o => o.customer_id === m.id).sort((a, b) => a.created_at < b.created_at ? -1 : 1)
      .map(o => { const prev = k, ok = live(o); if (ok) k++; return {...o, prev, live: ok, due: ok ? dueAt(prev) : null}; });
    return {m, rows, n: k, pend: rows.filter(r => r.due && !r.offer_state).length, got: rows.filter(r => r.offer_state === 'applied').length};
  });
  const F = S.memF || 'all';
  const flt = {all: () => true, pend: x => x.pend > 0, got: x => x.got > 0, none: x => !x.rows.length};
  const cnt = k => info.filter(flt[k]).length;
  const list = info.filter(flt[F] || flt.all).sort((a, b) => (b.pend - a.pend) || (a.m.created_at < b.m.created_at ? 1 : -1));
  const ono = no => 'FOLD-' + String(no).padStart(4, '0');
  const badge = r => !adm ? '' : !r.live ? '<span class="ofs no">ملغية</span>'
    : r.offer_state === 'applied' ? `<span class="ofs ok">✅ أخد: ${esc(r.offer || 'خصم')}</span>`
    : r.offer_state === 'skipped' ? '<span class="ofs no">من غير خصم</span>'
    : r.due ? `<span class="ofs wait">⚠️ يستحق: ${esc(r.due.title)}</span>` : '<span class="ofs no">مفيش عرض</span>';
  box.innerHTML = (adm ? `<div class="mhelp">يظهر كل طلب أنشأه العميل أثناء تسجيل دخوله تحت اسمه. <b>⚠️ يستحق</b> يعني العميل له عرض على الطلب ده ولسه محدش سُجّل اتطبق ولا لأ: لما تطبّقه أو تقرر متطبّقوش، دوس <b>سُجّل الخصم</b>.</div>
    <div class="pick" id="memf" style="margin:0 0 12px">${[['all', 'الكل'], ['pend', '⚠️ بانتظار تسجيل الخصم'], ['got', '✅ حصلوا على خصم'], ['none', 'لم يطلبوا بعد']].map(([k, l]) => `<button data-mf="${k}" class="${k === F ? 'on' : ''}">${l} <span class="muted">${cnt(k)}</span></button>`).join('')}</div>`
    : `<div class="small muted" style="margin-bottom:8px">${members.length} عضو</div>`)
    + (list.map(({m, rows, n, pend}) => { const ph = (m.phone || '').replace(/\D/g, ''), t = [...MTIERS].reverse().find(x => n >= x[0]), first = dueAt(0);
      return `<div class="mcard ${pend ? 'pend' : ''}"><div class="mh"><div><b>${esc(m.full_name)}</b>${m.company ? ` <span class="muted">· ${esc(m.company)}</span>` : ''}${adm ? ` <span class="tierc">${t[2]} ${t[1]}</span>` : ''}
          <div class="small muted" dir="ltr" style="text-align:right">${esc([m.phone, m.email].filter(Boolean).join(' · '))}</div>
          <div class="small muted">سُجّل ${day(m.created_at)}${m.country ? ' · ' + esc(m.country) : ''}${adm ? ` · ${n ? n + (n === 1 ? ' خطة' : ' خطط') : 'لسه ما طلبش'}` : ''}</div></div><span class="sp"></span>
        <div class="actions" style="margin:0;flex:none">${ph ? `<a class="btn sm lime" target="_blank" rel="noopener" href="https://wa.me/${ph}">واتساب</a>` : ''}${m.email ? `<a class="btn sm vio" href="mailto:${esc(m.email)}?subject=${encodeURIComponent('من FOLD Creative Studio')}">إيميل</a>` : ''}${adm ? `<button class="btn sm ghost" data-mp="${m.id}">باسورد</button><button class="btn sm ghost" data-md="${m.id}">حذف</button>` : ''}</div></div>
        ${adm ? (rows.length ? rows.map(r => `<div class="mo"><b dir="ltr">${ono(r.no)}</b><span>${esc(r.package)}</span>${r.price ? `<span class="muted">${esc(r.price)}</span>` : ''}<span class="muted small">${day(r.created_at)}</span><span class="sp"></span>${r.tasks && r.tasks.client_approval_status ? `<span class="ofs ${r.tasks.client_approval_status === 'approved' ? 'ok' : 'wait'}">${{pending:'مستني اعتماد العميل',approved:'العميل اعتمد ✓',revision_requested:'العميل طلب تعديل'}[r.tasks.client_approval_status] || ''}</span>` : ''}${badge(r)}${r.offer_note ? `<span class="small muted">(${esc(r.offer_note)})</span>` : ''}${r.live ? `<button class="btn sm" data-of="${r.no}">${r.offer_state ? 'تعديل' : 'سُجّل الخصم'}</button>` : ''}</div>`).join('')
          : `<div class="mo muted small">لم يطلب خططًا بعد${first ? ` · سيحصل مع أول خطة على: <b>${esc(first.title)}</b>` : ''}</div>`) : ''}</div>`; }).join('')
      || `<div class="empty">${members.length ? 'لا يوجد أعضاء في هذا الفلتر' : 'لم ينشئ أحد حسابًا على الموقع بعد'}</div>`);
  $$('[data-md]', box).forEach(b => b.onclick = async () => { if (!confirm('تمسح حساب العميل ده؟ طلباته هتفضل في المهام.')) return; try { await S.api.customerFn({action:'delete_customer', user_id:b.dataset.md}); toast('اتمسح'); renderSite(); } catch (e) { toast(errMsg(e), true); } });
  $$('[data-mp]', box).forEach(b => b.onclick = async () => { const pw = prompt('الباسورد الجديد للعميل (6 حروف أو أرقام على الأقل):'); if (!pw) return; if (pw.length < 6) { toast('قصير', true); return; }
    try { await S.api.customerFn({action:'set_password', user_id:b.dataset.mp, password:pw}); toast('تم التغيير، أرسله له عبر واتساب'); } catch (e) { toast(errMsg(e), true); } });
  $$('[data-mf]', box).forEach(b => b.onclick = () => { S.memF = b.dataset.mf; renderMembers(box, members, orders, day); });
  $$('[data-of]', box).forEach(b => b.onclick = () => {
    const r = info.flatMap(x => x.rows).find(x => String(x.no) === b.dataset.of), who = info.find(x => x.rows.includes(r)).m;
    const open = offers.filter(x => r.prev >= (+x.min || 0));
    let sel = r.offer || (r.due && r.due.title) || '';
    const md = modal(`<h2>خصم الطلب <span dir="ltr">${ono(r.no)}</span></h2><div class="muted" style="margin-top:-6px">${esc(who.full_name)} · ${esc(r.package)}${r.price ? ' · ' + esc(r.price) : ''}</div>
      <p style="margin:12px 0 6px">${r.prev ? `العميل كان طالب ${r.prev} ${r.prev === 1 ? 'خطة' : 'خطط'} قبل الطلب ده، فالعروض المفتوحة ليه:` : 'ده أول طلب للعميل، فالعروض المفتوحة ليه:'}</p>
      <div class="pick" id="ofp" style="flex-wrap:wrap">${open.map(x => `<button data-o="${esc(x.title)}" class="${x.title === sel ? 'on' : ''}">${esc(x.title)}</button>`).join('') || '<span class="muted">مفيش عروض مفتوحة</span>'}</div>
      <input class="inp" id="ofx" style="margin-top:10px" placeholder="أو اكتب خصم تاني اتطبق (اختياري)" value="${esc(open.some(x => x.title === sel) ? '' : sel)}">
      <input class="inp" id="ofn" style="margin-top:8px" placeholder="ملاحظة (اختياري): مثلاً اتخصم 22$ من السعر" value="${esc(r.offer_note || '')}">
      <div class="actions"><button class="btn lime big" id="ofa">✅ الخصم اتطبق</button><button class="btn" id="ofs">مش هياخد خصم</button><span class="sp"></span>${r.offer_state ? '<button class="btn ghost" id="ofr">رجّعها مستنية</button>' : ''}</div>`, 'narrow');
    $$('[data-o]', md).forEach(x => x.onclick = () => { sel = x.dataset.o; $$('[data-o]', md).forEach(y => y.classList.toggle('on', y === x)); $('#ofx', md).value = ''; });
    const put = async v => { try { await S.api.setOrderOffer(r.no, v); closeModal(); toast('اتسجل'); renderSite(); } catch (e) { toast(errMsg(e), true); } };
    const note = () => $('#ofn', md).value.trim().slice(0, 200) || null;
    $('#ofa', md).onclick = () => { const o = $('#ofx', md).value.trim() || sel; if (!o) { toast('اختار العرض اللي اتطبق', true); return; } put({offer: o.slice(0, 120), offer_state: 'applied', offer_note: note()}); };
    $('#ofs', md).onclick = () => put({offer: null, offer_state: 'skipped', offer_note: note()});
    if ($('#ofr', md)) $('#ofr', md).onclick = () => put({offer: null, offer_state: null, offer_note: null});
  });
}
async function ticketModal(t, name) {
  let msgs = []; try { msgs = await S.api.ticketMsgs(t.id); } catch (e) {}
  const m = modal(`<h2>${esc(t.subject)}</h2><div class="muted" style="margin-top:-6px">${esc(name(t.customer_id))}</div>
    <div class="tk-thread">${msgs.map(x => `<div class="tk-msg ${x.staff ? 'staff' : ''}">${esc(x.body)}<small>${x.staff ? 'إحنا' : 'العميل'} · ${esc(fmtDate(x.created_at))}</small></div>`).join('')}</div>
    <textarea class="inp" id="tkr" style="min-height:80px" placeholder="ردك للعميل، هيشوفه في حسابه على الموقع…"></textarea>
    <div class="actions"><button class="btn lime big" id="tks">أرسل الرد</button><span class="sp"></span><button class="btn" id="tkc">${t.status === 'open' ? 'ضع علامة تم الحل ✓' : 'أعد فتحها'}</button></div>`, 'narrow');
  const th = $('.tk-thread', m); th.scrollTop = th.scrollHeight;
  $('#tks', m).onclick = async () => { const v = $('#tkr', m).value.trim(); if (!v) return; try { await S.api.replyTicket(t.id, v); closeModal(); toast('الرد وصل للعميل'); renderSite(); } catch (e) { toast(errMsg(e), true); } };
  $('#tkc', m).onclick = async () => { try { await S.api.setTicket(t.id, t.status === 'open' ? 'closed' : 'open'); closeModal(); renderSite(); } catch (e) { toast(errMsg(e), true); } };
}
// ---------- site analytics (admin): table site_visits, filled by assets/track.js
const CTRY = {EG:'مصر', SA:'السعودية', AE:'الإمارات', KW:'الكويت', QA:'قطر', BH:'البحرين', OM:'عُمان', JO:'الأردن', LB:'لبنان', IQ:'العراق', SY:'سوريا', LY:'ليبيا', TN:'تونس', DZ:'الجزائر', MA:'المغرب', SD:'السودان', YE:'اليمن', PS:'فلسطين', TR:'تركيا', GB:'بريطانيا', FR:'فرنسا', DE:'ألمانيا', IT:'إيطاليا', ES:'إسبانيا', NL:'هولندا', US:'أمريكا', CA:'كندا', RU:'روسيا', IN:'الهند', PK:'باكستان', CN:'الصين', AU:'أستراليا', BR:'البرازيل'};
const SRCN = {facebook:'فيسبوك', instagram:'إنستجرام', whatsapp:'واتساب', google:'جوجل', search:'محركات بحث أخرى', tiktok:'تيك توك', x:'X / تويتر', direct:'دخل باللينك مباشرة', internal:'من صفحة تانية في الموقع'};
const PAGEN = {brief:'طلب المشروع (الصفحة الرئيسية)', work:'أعمالنا والخطط', account:'حسابات العملاء'};
const flag = c => c && c.length === 2 ? String.fromCodePoint(...[...c.toUpperCase()].map(x => 127397 + x.charCodeAt(0))) : '🌍';
const fmtDur = s => !s ? '0ث' : s < 60 ? s + 'ث' : s < 3600 ? Math.floor(s / 60) + 'د' + (s % 60 ? ' ' + (s % 60) + 'ث' : '') : Math.floor(s / 3600) + 'س ' + Math.floor(s % 3600 / 60) + 'د';
async function renderVisits(box) {
  const days = S.visDays || 7;
  box.innerHTML = `<div class="pick" id="vdays" style="margin-bottom:14px">${[[1, 'النهارده'], [7, 'آخر 7 أيام'], [30, 'آخر 30 يوم'], [90, '3 شهور']].map(([d, l]) => `<button data-vd="${d}" class="${d === days ? 'on' : ''}">${l}</button>`).join('')}</div><div id="vbody"><div class="empty">بيحمّل…</div></div>`;
  $$('[data-vd]', box).forEach(b => b.onclick = () => { S.visDays = +b.dataset.vd; renderVisits(box); });
  const since = days === 1 ? new Date(new Date().setHours(0, 0, 0, 0)) : new Date(Date.now() - days * 864e5);
  let V = [];
  try { V = await S.api.siteVisits(since.toISOString()); } catch (e) { $('#vbody', box).innerHTML = `<div class="empty">${esc(errMsg(e))}</div>`; return; }
  if (!S.work) { try { S.work = await S.api.portfolio(); } catch (e) {} }
  const ctry = v => v.country_hdr || v.country || '';
  const uniq = new Set(V.map(v => v.vid)).size, avg = V.length ? Math.round(V.reduce((a, v) => a + (v.dur || 0), 0) / V.length) : 0;
  const byVid = {}; V.forEach(v => byVid[v.vid] = (byVid[v.vid] || 0) + 1);
  const back = Object.values(byVid).filter(n => n > 1).length;
  const clicks = V.flatMap(v => v.clicks || []), wa = clicks.filter(c => /واتساب/.test(c.l || '')).length;
  const secViews = clicks.filter(c => /^👀 وصل لقسم:/.test(c.l || ''));
  const realClicks = clicks.filter(c => !/^(👀|📜)/.test(c.l || ''));
  const funnel = [['زاروا الموقع', uniq],
    ['وصلوا لقسم شغلنا', new Set(V.filter(v => (v.clicks || []).some(c => c.s === 'work')).map(v => v.vid)).size],
    ['وصلوا للخطط والأسعار', new Set(V.filter(v => (v.clicks || []).some(c => c.s === 'prices')).map(v => v.vid)).size],
    ['ضغطوا استشارة مجانية', new Set(V.filter(v => (v.clicks || []).some(c => /استشارة/.test(c.l || ''))).map(v => v.vid)).size],
    ['ضغطوا واتساب', new Set(V.filter(v => (v.clicks || []).some(c => /واتساب/.test(c.l || ''))).map(v => v.vid)).size],
    ['راحوا لطلب المشروع', new Set(V.filter(v => v.page === 'brief').map(v => v.vid)).size]];
  const count = (arr, key) => { const m = {}; arr.forEach(x => { const k = key(x); if (k) m[k] = (m[k] || 0) + 1; }); return Object.entries(m).sort((a, b) => b[1] - a[1]); };
  const bars = (title, rows, lab, max = 8) => { const top = rows.slice(0, max), mx = Math.max(1, ...top.map(r => r[1]));
    return `<div class="panel vb"><h3>${title}</h3>${top.map(([k, n]) => `<div class="vrow"><span class="vl">${lab(k)}</span><span class="vbar"><i style="width:${Math.max(4, n / mx * 100)}%"></i></span><b>${n}</b></div>`).join('') || '<div class="small muted">لسه مفيش</div>'}</div>`; };
  const pageName = k => { const [b, id] = String(k).split('?p='); return id ? '🖼️ مشروع: ' + esc(((S.work || []).find(w => w.id === id) || {}).title || id.slice(0, 8)) : esc(PAGEN[b] || b); };
  const hours = Array(24).fill(0); V.forEach(v => hours[new Date(v.started_at).getHours()]++); const hm = Math.max(1, ...hours);
  const durBucket = v => { const d = v.dur || 0; return d < 10 ? '1|أقل من 10 ثواني' : d < 30 ? '2|10 – 30 ثانية' : d < 60 ? '3|30 ثانية – دقيقة' : d < 180 ? '4|1 – 3 دقايق' : '5|أكتر من 3 دقايق'; };
  $('#vbody', box).innerHTML = !V.length ? `<div class="empty">لا توجد زيارات في هذه الفترة بعد. التسجيل يعمل من اليوم، ولا تُحتسب زيارات الفريق نفسه.</div>` : `
    <div class="vk">
      <div class="panel"><small>زوار</small><b>${uniq}</b><span class="small muted">شخص مختلف</span></div>
      <div class="panel"><small>زيارات</small><b>${V.length}</b><span class="small muted">مرة فتحوا صفحة</span></div>
      <div class="panel"><small>متوسط القعدة</small><b>${fmtDur(avg)}</b><span class="small muted">في الصفحة</span></div>
      <div class="panel"><small>رجعوا تاني</small><b>${back}</b><span class="small muted">زائر دخل أكتر من مرة</span></div>
      <div class="panel"><small>ضغطوا واتساب</small><b>${wa}</b><span class="small muted">من ${clicks.length} ضغطة</span></div>
    </div>
    <div class="vg">
      ${bars('🌍 من أي بلد', count(V, ctry), k => `${flag(k)} ${esc(CTRY[k] || k)}`)}
      ${bars('🔗 جم منين', count(V, v => v.src || 'direct'), k => esc(SRCN[k] || k))}
      ${bars('📄 الصفحات', count(V, v => v.page), pageName)}
      ${bars('👆 أكتر حاجات اتضغطت', count(realClicks, c => c.l), k => esc(k), 12)}
      ${bars('👀 الأقسام اللي وصلوا لها', count(secViews, c => c.l.replace('👀 وصل لقسم: ', '')), k => esc(k))}
      ${bars('🎯 رحلة العميل (فانل)', funnel, k => esc(k), 6)}
      ${bars('📱 الأجهزة', count(V, v => (v.device === 'mobile' ? 'موبايل' : v.device === 'tablet' ? 'تابلت' : 'كمبيوتر') + ' · ' + (v.os || '')), k => esc(k))}
      ${bars('⏱️ قعدوا قد إيه', count(V, durBucket).sort((a, b) => a[0] < b[0] ? -1 : 1), k => esc(k.split('|')[1]))}
    </div>
    <div class="panel vb"><h3>🕐 متى يدخلون (بتوقيتك)</h3><div class="vh">${hours.map((n, h) => `<span title="${h}:00 · ${n}"><i style="height:${n / hm * 100}%"></i><em>${h % 3 ? '' : h}</em></span>`).join('')}</div></div>
    <div class="panel vb"><h3>آخر الزيارات <span class="small muted">(اضغط على أي زيارة لترى ما تم الضغط عليه بالترتيب)</span></h3>
      ${V.slice(0, 60).map(v => `<div class="st-row" data-vi="${v.id}" style="cursor:pointer"><span style="font-size:20px">${flag(ctry(v))}</span><div style="flex:1"><b>${pageName(v.page)}</b><div class="small muted">${esc(CTRY[ctry(v)] || ctry(v) || v.tz || '')} · ${esc(SRCN[v.src] || v.src || '')} · ${v.device === 'mobile' ? '📱' : '💻'} ${esc(v.os || '')} · ${new Date(v.started_at).toLocaleString('ar-EG-u-nu-latn', {day:'numeric', month:'short', hour:'numeric', minute:'2-digit'})}${byVid[v.vid] > 1 ? ' · زائر راجع' : ''}</div></div><span class="chip">${fmtDur(v.dur)}</span><span class="chip ${(v.clicks || []).length ? 'mag' : ''}">${(v.clicks || []).length} ضغطة</span></div>`).join('')}
    </div>`;
  $$('[data-vi]', box).forEach(r => r.onclick = () => { const v = V.find(x => x.id === r.dataset.vi), cs = v.clicks || [];
    modal(`<h2>${flag(ctry(v))} زيارة من ${esc(CTRY[ctry(v)] || ctry(v) || 'مكان مش معروف')}</h2><p class="small muted">${pageName(v.page)} · قعد ${fmtDur(v.dur)} · ${esc(SRCN[v.src] || v.src || '')} · ${esc(v.lang || '')}</p>
      ${(() => { const j = V.filter(x => x.vid === v.vid).slice().reverse(); return j.length > 1 ? `<div class="small muted" style="margin:8px 0">رحلته في الموقع: ${j.map(x => pageName(x.page)).join(' ← ')}</div>` : ''; })()}
      ${cs.length ? cs.map(c => `<div class="st-row"><span class="chip">بعد ${fmtDur(c.t)}</span><div style="flex:1">${esc(c.l || '—')}${c.s ? ` <span class="small muted">· ${esc(c.s)}</span>` : ''}</div></div>`).join('') : '<div class="empty">ماضغطش على حاجة، اتفرج وبس</div>'}`, 'narrow'); });
}

async function offersForm() {
  let v = {}; try { v = await S.api.siteContent('member_offers'); } catch (e) {}
  const items = (v.items || []).map(x => ({...x}));
  const m = modal(`<h2>عروض الأعضاء</h2><p class="muted" style="margin-top:0">بتظهر للعميل في حسابه. "يفتح بعد" = عدد الباقات اللي لازم يكون طلبها (0 = أول ما يسجّل).</p>
    <label class="f">الجملة اللي فوق العروض</label><input class="inp" id="oi" value="${esc(v.intro)}">
    <div id="oit"></div><button class="btn sm" id="oadd" style="margin-top:8px">+ عرض</button>
    <div class="actions"><button class="btn lime big" id="osave">حفظ</button></div>`, 'wide');
  const paint = () => {
    $('#oit', m).innerHTML = items.map((x, i) => `<div class="prow" data-i="${i}"><input class="inp" data-f="tag" placeholder="الشارة" value="${esc(x.tag)}"><input class="inp" data-f="title" placeholder="العرض" value="${esc(x.title)}"><input class="inp" data-f="body" placeholder="التفاصيل" value="${esc(x.body)}">
      <input class="inp" data-f="min" type="number" min="0" dir="ltr" title="يفتح بعد كام باقة" value="${esc(x.min)}"><button class="btn sm ghost" data-del="${i}">×</button></div>`).join('');
    $$('[data-i] [data-f]', m).forEach(el => el.oninput = () => { items[+el.closest('[data-i]').dataset.i][el.dataset.f] = el.value; });
    $$('[data-del]', m).forEach(b => b.onclick = () => { items.splice(+b.dataset.del, 1); paint(); });
  };
  paint();
  $('#oadd', m).onclick = () => { items.push({tag:'', title:'', body:'', min:0}); paint(); };
  $('#osave', m).onclick = async () => {
    const val = {intro:$('#oi', m).value.trim(), items:items.filter(x => x.title).map(x => ({...x, min:Math.max(0, +x.min || 0)})).sort((a, b) => a.min - b.min)};
    try { await S.api.saveSiteContent('member_offers', val); closeModal(); toast('العروض اتحفظت'); } catch (e) { toast(errMsg(e), true); }
  };
}
// ---------- internal price guide (managers only) + public packages editor
async function priceGuide() {
  let g = {}, pk = {};
  try { [g, pk] = await Promise.all([S.api.siteContent('price_guide'), S.api.siteContent('pricing')]); } catch (e) { toast(errMsg(e), true); }
  const items = g.items || [], cats = Object.keys(WORK_CATS).filter(k => items.some(i => i.cat === k));
  const m = modal(`<h2>دليل الأسعار</h2>
    <div class="pg-note"><b>قبل ما تدّي سعر:</b> ${esc(g.note || 'اقرأ البريف واعرف المطلوب بالظبط الأول، وبعدها حدد السعر للعميل.')}</div>
    ${cats.map(c => `<div class="pg-cat"><h3>${esc(WORK_CATS[c])}</h3>${items.filter(i => i.cat === c).map(i => `<div class="pg-row"><div><b>${esc(i.name)}</b><span>${esc(i.inc)}</span></div><div class="pg-p">$${esc(i.price)}<small>${esc(i.unit || 'متوسط')}</small></div></div>`).join('')}</div>`).join('') || '<div class="empty">لسه مفيش أسعار</div>'}
    ${(pk.packages || []).length ? `<div class="pg-cat"><h3>الخطط المعروضة على الموقع</h3>${pk.packages.map(p => `<div class="pg-row"><div><b>${esc(p.name)}</b>${p.id ? ` <small dir="ltr">(${esc(p.id)})</small>` : ''}<span>${esc((p.inc || '').split('\n').join(' · '))}</span></div><div class="pg-p">${p.old_price ? `<s>$${esc(p.old_price)}</s> ` : ''}$${esc(p.price)}<small>شهرياً</small></div></div>`).join('')}${pk.custom ? `<div class="pg-row"><div><b>${esc(pk.custom.name)}</b><span>${esc(pk.custom.who || 'تُبنى بعد الاستشارة المجانية')}</span></div><div class="pg-p">من $${esc(pk.custom.price_from)}<small>شهرياً</small></div></div>` : ''}${(pk.project_floors || []).map(f => `<div class="pg-row"><div><b>${esc(f.name)}</b><span>مشروع لوحده — سعر ابتدائي</span></div><div class="pg-p">من $${esc(f.price_from)}<small>${esc(f.unit || '')}</small></div></div>`).join('')}</div>` : ''}
    <div class="small muted" style="margin-top:10px">الأسعار بالدولار. للعملاء في مصر حوّلها بسعر اليوم أو استخدم أسعارك بالجنيه.</div>
    ${isAdmin() ? '<div class="actions"><button class="btn lime" id="pgEdit">عدّل الأسعار</button><button class="btn" id="pgPk">عدّل الباقات والعرض</button></div>' : ''}`, 'narrow');
  if ($('#pgEdit', m)) { $('#pgEdit', m).onclick = () => guideForm(g); $('#pgPk', m).onclick = () => packagesForm(pk); }
  if (isAdmin()) { const box = document.createElement('div'); box.className = 'pg-cat'; $('.pg-note', m).after(box); paintOrders(box, pk.packages || []); }
}
// admin-only: how many clients ordered each package from the site
async function paintOrders(box, pkgs) {
  let list = null;
  try { list = await S.api.packageOrders(); } catch (e) {}
  if (!list) list = S.tasks.filter(t => /^طلب (باقة|خطة) .+?:/.test(t.title || '')).map(t => ({package:t.title.replace(/^طلب (?:باقة|خطة) (.+?):.*$/, '$1'), created_at:t.created_at}));
  const mon = new Date(); mon.setDate(1); mon.setHours(0, 0, 0, 0);
  const ALIAS_ID = {'Design 8':'base','Design 12':'base','Design 20':'base','Starter':'growth','Growth':'growth','Fold Pro':'leadership'};
  const idOf = o => o.plan_id || ALIAS_ID[o.package] || '';
  const names = [...new Set([...pkgs.map(p => p.name), ...list.filter(o => !pkgs.some(p => p.id && p.id === idOf(o))).map(o => o.package)])];
  const row = n => { const pk0 = pkgs.find(p => p.name === n); const os = list.filter(o => o.package === n || (pk0 && pk0.id && idOf(o) === pk0.id)), mo = os.filter(o => new Date(o.created_at) >= mon).length;
    return `<div class="oc"><b>${esc(n)}</b><span class="oc-n">${os.length}</span><small>${mo ? `${mo} الشهر ده` : 'مفيش الشهر ده'}${os[0] ? ` · آخر طلب ${new Date(os[0].created_at).toLocaleDateString('ar-EG-u-nu-latn', {day:'numeric', month:'short'})}` : ''}</small></div>`; };
  box.innerHTML = `<h3>طلبات الخطط من الموقع <span class="muted small">(لك أنت فقط)</span></h3>
    <div class="ocs">${names.map(row).join('')}</div><div class="small muted" style="margin-top:6px">الإجمالي: ${list.length} طلب</div>`;
}
async function ordersModal() {
  let pk = {}; try { pk = await S.api.siteContent('pricing'); } catch (e) {}
  const m = modal('<h2>عدّاد طلبات الباقات</h2><div id="ocBox"><div class="muted">بيحمّل…</div></div>', 'narrow');
  paintOrders($('#ocBox', m), pk.packages || []);
}
function guideForm(v) {
  const items = (v.items || []).map(x => ({...x}));
  const m = modal(`<h2>تعديل دليل الأسعار</h2><p class="muted" style="margin-top:0">ده للتيم بس، مش بيظهر للعملاء.</p>
    <label class="f">الملاحظة اللي فوق</label><textarea class="inp" id="pn" style="min-height:60px">${esc(v.note)}</textarea>
    <div id="pit"></div><button class="btn sm" id="padd" style="margin-top:8px">+ خدمة</button>
    <div class="actions"><button class="btn lime big" id="psave">حفظ</button></div>`, 'wide');
  const catSel = c => `<select class="inp" data-f="cat">${Object.entries(WORK_CATS).map(([k, l]) => `<option value="${k}" ${c === k ? 'selected' : ''}>${l}</option>`).join('')}</select>`;
  const paint = () => {
    $('#pit', m).innerHTML = items.map((x, i) => `<div class="prow" data-i="${i}">${catSel(x.cat)}<input class="inp" data-f="name" placeholder="اسم الخدمة" value="${esc(x.name)}"><input class="inp" data-f="inc" placeholder="بتشمل إيه" value="${esc(x.inc)}">
      <input class="inp" data-f="price" type="number" dir="ltr" placeholder="$" value="${esc(x.price)}"><input class="inp" data-f="unit" placeholder="(للفيديو..)" value="${esc(x.unit)}"><button class="btn sm ghost" data-del="${i}">×</button></div>`).join('');
    $$('[data-i] [data-f]', m).forEach(el => el.oninput = el.onchange = () => { items[+el.closest('[data-i]').dataset.i][el.dataset.f] = el.value; });
    $$('[data-del]', m).forEach(b => b.onclick = () => { items.splice(+b.dataset.del, 1); paint(); });
  };
  paint();
  $('#padd', m).onclick = () => { items.push({cat:'packaging', name:'', inc:'', price:'', unit:''}); paint(); };
  $('#psave', m).onclick = async () => {
    const val = {note:$('#pn', m).value.trim(), items:items.filter(x => x.name && x.price !== '').map(x => ({...x, price:+x.price}))};
    try { await S.api.saveSiteContent('price_guide', val); toast('اتحفظ'); priceGuide(); } catch (e) { toast(errMsg(e), true); }
  };
}
async function packagesForm(v) {
  if (!v) { try { v = await S.api.siteContent('pricing'); } catch (e) { v = {}; } }
  const pk = (v.packages || []).map(x => ({group:'full', ...x}));
  const m = modal(`<h2>الباقات والعروض</h2><p class="muted" style="margin-top:0">دي الخطط اللي بتظهر للعميل في الموقع وبيطلبها من هناك. ما تغيّرش اسم أو معرّف خطة قائمة من غير ما ترجع لنا — الاسم والمعرّف مربوطين بالطلبات والتقارير.</p>
    <label class="f">الكلام اللي فوق الباقات</label><input class="inp" id="pn" value="${esc(v.note)}">
    <div class="grid2"><div><label class="f">اسم العرض</label><input class="inp" id="ot" value="${esc(v.offer_text)}" placeholder="عرض الافتتاح"></div>
      <div><label class="f">العرض سارٍ حتى</label><input class="inp" id="ou" type="date" value="${esc(v.offer_until)}"></div></div>
    <label class="f">طرق الدفع (افصل بينهم بفاصلة)</label><input class="inp" id="pay" value="${esc((v.payments || []).join('، '))}" placeholder="إنستاباي، فودافون كاش">
    <p class="small muted">السعر المعروض ثابت ومش بيقفز بعد انتهاء أي عرض. الخطة المخصصة وحدود أسعار المشروعات بتتعدل من قاعدة البيانات حاليًا، مش من هنا.</p>
    <div id="ppk"></div><button class="btn sm" id="pkadd" style="margin-top:8px">+ باقة</button>
    <div class="actions"><button class="btn lime big" id="psave">حفظ</button><a class="btn ghost" target="_blank" rel="noopener" href="${esc(LINKS.work())}#prices">شوف الصفحة</a></div>`, 'wide');
  const paint = () => {
    $('#ppk', m).innerHTML = pk.map((x, i) => `<div class="pkrow" data-k="${i}"><select class="inp" data-f="group"><option value="monthly" ${x.group === 'monthly' ? 'selected' : ''}>خطة شهرية</option><option value="full" ${x.group === 'full' ? 'selected' : ''}>سوشيال كاملة (قديم)</option><option value="design" ${x.group === 'design' ? 'selected' : ''}>تصاميم بس (قديم)</option></select>
      <input class="inp" data-f="name" placeholder="اسم الخطة" value="${esc(x.name)}">${x.id ? `<span class="small muted" dir="ltr">id: ${esc(x.id)}</span>` : ''}<input class="inp" data-f="price" type="number" dir="ltr" placeholder="السعر $" value="${esc(x.price)}">
      <input class="inp" data-f="old_price" type="number" dir="ltr" placeholder="قبل الخصم $" value="${esc(x.old_price)}">
      <input class="inp" data-f="value" type="number" dir="ltr" placeholder="قيمتها $" title="قيمتها الحقيقية: بتظهر للعميل كـ (بتوفّر كام)" value="${esc(x.value)}">
      <label class="ck"><input type="checkbox" data-f="popular" ${x.popular ? 'checked' : ''}> الأكتر طلباً</label><button class="btn sm ghost" data-kdel="${i}">×</button>
      <textarea class="inp" data-f="inc" placeholder="كل ميزة في سطر">${esc(x.inc)}</textarea></div>`).join('');
    $$('[data-k] [data-f]', m).forEach(el => el.oninput = el.onchange = () => { pk[+el.closest('[data-k]').dataset.k][el.dataset.f] = el.type === 'checkbox' ? el.checked : el.value; });
    $$('[data-kdel]', m).forEach(b => b.onclick = () => { pk.splice(+b.dataset.kdel, 1); paint(); });
  };
  paint();
  $('#pkadd', m).onclick = () => { pk.push({group:'monthly', name:'', inc:'', price:'', old_price:'', popular:false}); paint(); };
  $('#psave', m).onclick = async () => {
    const val = {...v, note:$('#pn', m).value.trim(), offer_text:$('#ot', m).value.trim(), offer_until:$('#ou', m).value || null,
      payments:$('#pay', m).value.split(/[,،]/).map(x => x.trim()).filter(Boolean),
      packages:pk.filter(x => x.name && x.price !== '').map(x => { const o = {...x, price:+x.price}; if (x.old_price === '' || x.old_price == null) delete o.old_price; else o.old_price = +x.old_price; if (x.value === '' || x.value == null) delete o.value; else o.value = +x.value; return o; })};
    delete val.items;
    try { await S.api.saveSiteContent('pricing', val); closeModal(); toast('الخطط اتحفظت'); } catch (e) { toast(errMsg(e), true); }
  };
}
async function partnersForm() {
  let v = {};
  try { v = await S.api.siteContent('partners'); } catch (e) {}
  const list = (v.list || []).map(x => ({...x}));
  const m = modal(`<h2>🤝 شركات نعمل معها</h2><p class="muted" style="margin-top:0">بتظهر في صفحة أعمالنا فوق شغل نفس المجال، بلوجو الشركة ورابط صفحتهم.</p><div id="pl"></div>
    <button class="btn" id="padd">+ شركة</button>
    <div class="actions"><button class="btn lime big" id="psave">حفظ</button></div>`, 'narrow');
  const paint = () => { $('#pl', m).innerHTML = list.map((x, i) => `<div class="card" style="padding:12px;margin-bottom:10px" data-i="${i}">
      <div class="grid2"><div><label class="f">اسم الشركة</label><input class="inp" data-k="name" value="${esc(x.name)}"></div>
      <div><label class="f">المجال</label><select class="inp" data-k="ind">${Object.entries(WORK_INDS).map(([k, l]) => `<option value="${k}" ${(x.ind || 'fmcg') === k ? 'selected' : ''}>${l}</option>`).join('')}</select></div></div>
      <label class="f">رابط صفحتهم</label><input class="inp" data-k="url" dir="ltr" value="${esc(x.url)}" placeholder="https://facebook.com/...">
      <div style="display:flex;gap:10px;align-items:center;margin-top:8px">${x.logo ? `<img src="${esc(S.api.pubUrl(x.logo))}" style="height:44px;border-radius:8px;border:1px solid #ddd">` : ''}
      <label class="btn sm">${x.logo ? 'غيّر الشعار' : 'ارفع الشعار'}<input type="file" accept="image/*" hidden data-logo></label><button class="btn sm ghost" data-del>حذف</button></div></div>`).join('') || '<p class="muted">لسه مفيش شركات.</p>';
    m.querySelectorAll('[data-i]').forEach(row => { const x = list[+row.dataset.i];
      row.querySelectorAll('[data-k]').forEach(inp => inp.oninput = inp.onchange = () => x[inp.dataset.k] = inp.value.trim());
      row.querySelector('[data-del]').onclick = () => { list.splice(+row.dataset.i, 1); paint(); };
      row.querySelector('[data-logo]').onchange = async e => { const f = e.target.files[0]; if (!f) return;
        try { toast('بيرفع اللوجو…'); x.logo = await S.api.uploadPortfolio(await shrinkImage(f), 'partners'); paint(); } catch (er) { toast(errMsg(er), true); } }; }); };
  paint();
  $('#padd', m).onclick = () => { list.push({name:'', ind:'fmcg', url:'', logo:''}); paint(); };
  $('#psave', m).onclick = async () => {
    try { await S.api.saveSiteContent('partners', {list:list.filter(x => x.name)}); closeModal(); toast('اتحفظ'); } catch (e) { toast(errMsg(e), true); }
  };
}
async function aboutForm() {
  let v = {};
  try { v = await S.api.siteContent('profile'); } catch (e) {}
  const m = modal(`<h2>تعريف الاستوديو</h2><p class="muted" style="margin-top:0">الكلام ده بيظهر في أول صفحة أعمالنا.</p>
    <label class="f">الجملة الكبيرة في الأول</label><input class="inp" id="at" value="${esc(v.tagline)}">
    <label class="f">مين إحنا</label><textarea class="inp" id="aa" style="min-height:120px">${esc(v.about)}</textarea>
    <label class="f">براندات اشتغلنا معاها (افصل بينهم بفاصلة)</label><input class="inp" id="ac" value="${esc(v.clients)}" placeholder="Egy Food، ...">
    <div class="grid2"><div><label class="f">واتساب (بكود الدولة)</label><input class="inp" id="aw" dir="ltr" value="${esc(v.whatsapp)}"></div><div><label class="f">إنستجرام</label><input class="inp" id="ai" dir="ltr" value="${esc(v.instagram)}" placeholder="https://instagram.com/..."></div></div>
    <div class="grid2"><div><label class="f">فيسبوك</label><input class="inp" id="af" dir="ltr" value="${esc(v.facebook)}"></div><div><label class="f">بريد الاستوديو الإلكتروني (يظهر في تذكرة الطلب)</label><input class="inp" id="ae" type="email" dir="ltr" value="${esc(v.email)}" placeholder="hello@..."></div></div>
    <div class="actions"><button class="btn lime big" id="asave">حفظ</button><a class="btn ghost" target="_blank" rel="noopener" href="${esc(LINKS.work())}">افتح الصفحة</a></div>`, 'narrow');
  $('#asave', m).onclick = async () => {
    const val = {...v, tagline:$('#at', m).value.trim(), about:$('#aa', m).value.trim(), clients:$('#ac', m).value.trim(), whatsapp:$('#aw', m).value.replace(/\D/g, ''), instagram:$('#ai', m).value.trim(), facebook:$('#af', m).value.trim(), email:$('#ae', m).value.trim()};
    try { await S.api.saveSiteContent('profile', val); closeModal(); toast('اتحفظ'); } catch (e) { toast(errMsg(e), true); }
  };
}

window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); S.installEvt = e; });
document.addEventListener('visibilitychange', () => { if (!document.hidden && S.me) { refresh(); loadNotifs(); loadUnread(); if (S.view === 'chat') openRoom(S.room, true); } });

boot();
