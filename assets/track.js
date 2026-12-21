/* FOLD site analytics: one row per page view (site_visits) + clicks + visible time. No cookies, no third party.
   Team members are skipped (team app sets localStorage 'fold-notrack'). */
(function () {
  try {
    var C = window.FOLD_CONFIG; if (!C || !C.url || navigator.webdriver || localStorage.getItem('fold-notrack')) return;
    if (/[?&]notrack/.test(location.search)) { localStorage.setItem('fold-notrack', '1'); return; }
    var H = {'Content-Type': 'application/json', apikey: C.key, Authorization: 'Bearer ' + C.key};
    var rpc = function (fn, body, keep) { return fetch(C.url + '/rest/v1/rpc/' + fn, {method: 'POST', headers: H, body: JSON.stringify(body), keepalive: !!keep}); };
    var vid = localStorage.getItem('fold-vid'); if (!vid) { vid = Math.random().toString(36).slice(2) + Date.now().toString(36); localStorage.setItem('fold-vid', vid); }
    var tz = ''; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
    var TZ = {Cairo:'EG', Riyadh:'SA', Dubai:'AE', Kuwait:'KW', Qatar:'QA', Bahrain:'BH', Muscat:'OM', Amman:'JO', Beirut:'LB', Baghdad:'IQ', Damascus:'SY', Tripoli:'LY', Tunis:'TN', Algiers:'DZ', Casablanca:'MA', Khartoum:'SD', Aden:'YE', Gaza:'PS', Hebron:'PS', Istanbul:'TR', London:'GB', Paris:'FR', Berlin:'DE', Rome:'IT', Madrid:'ES', Amsterdam:'NL', Brussels:'BE', Vienna:'AT', Zurich:'CH', Stockholm:'SE', Oslo:'NO', Athens:'GR', Moscow:'RU', Kiev:'UA', Kyiv:'UA', Karachi:'PK', Kolkata:'IN', Calcutta:'IN', Dhaka:'BD', Jakarta:'ID', Kuala_Lumpur:'MY', Singapore:'SG', Manila:'PH', Shanghai:'CN', Tokyo:'JP', Seoul:'KR', Sydney:'AU', Toronto:'CA', New_York:'US', Chicago:'US', Denver:'US', Los_Angeles:'US', Phoenix:'US', Sao_Paulo:'BR', Mexico_City:'MX', Lagos:'NG', Nairobi:'KE', Johannesburg:'ZA', Addis_Ababa:'ET'};
    var country = TZ[tz.split('/').pop()] || '';
    var ua = navigator.userAgent, ref = document.referrer || '', q = new URLSearchParams(location.search);
    var src = q.get('utm_source') || q.get('src') || '';
    if (!src) {
      if (/FBAN|FBAV|FB_IAB/.test(ua)) src = 'facebook'; else if (/Instagram/.test(ua)) src = 'instagram';
      else if (ref) { try { var rh = new URL(ref).hostname; if (rh === location.hostname) src = 'internal'; else if (/facebook|fb\.(com|me)/.test(rh)) src = 'facebook'; else if (/instagram/.test(rh)) src = 'instagram'; else if (/whatsapp|wa\.me/.test(rh)) src = 'whatsapp'; else if (/google\./.test(rh)) src = 'google'; else if (/bing|yahoo|duckduckgo|yandex/.test(rh)) src = 'search'; else if (/tiktok/.test(rh)) src = 'tiktok'; else if (/t\.co|twitter|x\.com/.test(rh)) src = 'x'; else src = rh.replace(/^www\./, ''); } catch (e) {} }
      else src = 'direct';
    }
    var dev = /iPad|Tablet/.test(ua) ? 'tablet' : /Mobi|Android|iPhone/.test(ua) ? 'mobile' : 'desktop';
    var os = /Android/.test(ua) ? 'Android' : /iPhone|iPad|iPod/.test(ua) ? 'iOS' : /Windows/.test(ua) ? 'Windows' : /Mac OS/.test(ua) ? 'Mac' : /Linux/.test(ua) ? 'Linux' : 'other';
    var path = location.pathname.replace(/\/index\.html$/, '/'), seg = path.split('/').filter(Boolean).filter(function (s) { return s !== 'fold-brief'; });
    var page = !seg.length || seg[0] === 'work' ? 'work' : seg[0];
    if (q.get('p')) page += '?p=' + q.get('p').slice(0, 40);
    var id = null, vis = 0, since = document.visibilityState === 'visible' ? Date.now() : 0, buf = [], t0 = Date.now();
    var dur = function () { return Math.round((vis + (since ? Date.now() - since : 0)) / 1000); };
    var ping = function (keep) { if (!id) return; var c = buf.splice(0, 20); rpc('track_ping', {i: id, d: dur(), c: c}, keep).catch(function () {}); };
    rpc('track_visit', {p: {vid: vid, page: page, ref: ref.slice(0, 200), src: src, country: country, tz: tz, lang: ((window.FOLD_I18N && FOLD_I18N.lang) || localStorage.getItem('fold-lang') || navigator.language || '').slice(0, 20), device: dev, os: os, w: innerWidth}})
      .then(function (r) { return r.json(); }).then(function (x) { if (typeof x === 'string') { id = x; if (buf.length) ping(); } }).catch(function () {});
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'hidden') { if (since) { vis += Date.now() - since; since = 0; } ping(true); }
      else since = Date.now();
    });
    addEventListener('pagehide', function () { if (since) { vis += Date.now() - since; since = 0; } ping(true); });
    setInterval(function () { if (document.visibilityState === 'visible') ping(); }, 15000);
    document.addEventListener('click', function (e) {
      var el = e.target.closest && e.target.closest('a,button,[data-p],[role=button],input[type=submit],summary,label');
      if (!el) return;
      var l = el.getAttribute('data-track') || el.getAttribute('aria-label') || (el.innerText || el.value || el.alt || '').replace(/\s+/g, ' ').trim() || el.getAttribute('title') || '';
      if (!l && el.tagName === 'IMG') l = 'صورة: ' + (el.alt || ''); if (!l && el.querySelector) { var im = el.querySelector('img'); if (im) l = 'صورة: ' + (im.alt || ''); }
      var sec = el.closest('section[id],[id^="pf"],#show,#prices,#svc,#inds,header,footer'); sec = sec ? (sec.id || sec.tagName.toLowerCase()) : '';
      var href = el.getAttribute('href') || ''; if (/wa\.me|whatsapp/.test(href)) l = '📞 واتساب: ' + l; else if (/facebook|instagram/.test(href)) l = '🔗 ' + l;
      buf.push({l: l.slice(0, 60), s: sec.slice(0, 20), t: Math.round((Date.now() - t0) / 1000)});
      if (buf.length >= 5) ping();
    }, true);
    var pushEv = function (l, s) { buf.push({l: l.slice(0, 60), s: (s || '').slice(0, 20), t: Math.round((Date.now() - t0) / 1000)}); if (buf.length >= 5) ping(); };
    var SECN = {work:'شغلنا', about:'إحنا مين', services:'خدماتنا', prices:'الخطط والأسعار', process:'طريقة الشغل'};
    if ('IntersectionObserver' in window) {
      var seenSec = {};
      var io = new IntersectionObserver(function (es) { es.forEach(function (en) {
        if (en.isIntersecting && en.intersectionRatio >= 0.35 && !seenSec[en.target.id]) { seenSec[en.target.id] = 1; pushEv('👀 وصل لقسم: ' + (SECN[en.target.id] || en.target.id), en.target.id); }
      }); }, {threshold: [0.35]});
      document.querySelectorAll('section[id]').forEach(function (s) { io.observe(s); });
    }
    var depths = [50, 90], doneDepth = {};
    addEventListener('scroll', function () {
      var h = document.documentElement, max = h.scrollHeight - innerHeight; if (max <= 0) return;
      var pct = Math.round((scrollY / max) * 100);
      depths.forEach(function (d) { if (pct >= d && !doneDepth[d]) { doneDepth[d] = 1; pushEv('📜 نزل لحد ' + d + '% من الصفحة', 'scroll'); } });
    }, {passive: true});
  } catch (e) {}
})();
