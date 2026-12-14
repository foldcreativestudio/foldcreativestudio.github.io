/* FOLD winter mood: light snow that reacts to the visitor (mouse/finger pushes flakes, moving the mouse makes wind,
   a click or tap throws a puff of snow, scrolling lifts the flakes), a snow cap on the header,
   and colours that follow day/night mode. Shows only in winter (Dec, Jan, Feb), so it switches itself off in March.
   A small snowflake button next to the day/night toggle turns it off/on (saved in localStorage 'fold-snow').
   Test any month with ?snow, hide with ?nosnow. Load with defer after theme.js. */
(function () {
  var q = location.search, m = new Date().getMonth();
  if (/[?&]nosnow\b/.test(q)) return;
  if (!(m === 11 || m <= 1 || /[?&]snow\b/.test(q))) return;
  var KEY = 'fold-snow', d = document.documentElement;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var on = true; try { on = localStorage.getItem(KEY) !== 'off'; } catch (e) {}

  var css = '' +
    '#fx-snow{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:55;transition:opacity .6s}' +
    'html.fx-snow-off #fx-snow{opacity:0}' +
    '[data-theme-slot]{display:inline-flex;align-items:center;gap:8px}' +
    '.fx-snowb{width:34px;height:34px;flex:none;border-radius:50%;border:2.5px solid #1A1A1A;background:#fff;box-shadow:2px 2px 0 #1A1A1A;cursor:pointer;display:grid;place-items:center;padding:0;color:#5B00FF;transition:transform .2s}' +
    '.fx-snowb svg{width:18px;height:18px;transition:transform .6s cubic-bezier(.7,-0.4,.3,1.4)}' +
    '.fx-snowb:hover{transform:translate(-1px,-1px);box-shadow:3px 3px 0 #1A1A1A}.fx-snowb:hover svg{transform:rotate(60deg)}' +
    '.fx-snowb[aria-pressed=false]{color:#999}.fx-snowb[aria-pressed=false]::after{content:"";position:absolute;width:22px;height:2.5px;background:currentColor;transform:rotate(-45deg);border-radius:2px}' +
    '.fx-snowb{position:relative}' +
    '[data-theme=dark] .fx-snowb{background:#1A1A1A;border-color:#E7FF00;box-shadow:2px 2px 0 #E7FF00;color:#fff}' +
    /* snow cap sitting on the header's bottom edge */
    '.fx-cap{position:absolute;left:0;right:0;bottom:-9px;height:16px;pointer-events:none;z-index:2;transition:opacity .6s;' +
      'background:radial-gradient(14px 9px at 14px 3px,#fff 98%,transparent) 0 0/46px 16px repeat-x,radial-gradient(9px 6px at 34px 2px,#fff 98%,transparent) 0 0/46px 16px repeat-x,linear-gradient(#fff,#fff) 0 0/100% 4px no-repeat;' +
      'filter:drop-shadow(0 2px 0 rgba(91,0,255,.25))}' +
    'html.fx-snow-off .fx-cap{opacity:0}' +
    '@media (prefers-reduced-motion:reduce){.fx-snowb svg{transition:none}}';
  var st = document.createElement('style'); st.textContent = css; (document.head || d).appendChild(st);
  if (!on) d.classList.add('fx-snow-off');

  var ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7"/><path d="M9.5 3.5L12 6l2.5-2.5M9.5 20.5L12 18l2.5 2.5M3.2 10.2l3.4-.9-.9-3.4M20.8 13.8l-3.4.9.9 3.4M5.7 18.1l.9-3.4-3.4-.9M18.3 5.9l-.9 3.4 3.4.9"/></svg>';

  var cv, ctx, W = 0, H = 0, dpr = 1, flakes = [], puffs = [];
  var mouse = {x: -999, y: -999, vx: 0, t: 0}, wind = 0, windT = 0, lift = 0, lastY = window.scrollY || 0;
  var dark = function () { return d.getAttribute('data-theme') === 'dark'; };

  function count() { var a = innerWidth * innerHeight; var n = Math.round(a / 16000); n = Math.max(28, Math.min(n, 90)); return reduce ? Math.round(n / 3) : n; }
  function flake(top) {
    var z = Math.random(); // depth: 0 far, 1 near
    return {
      x: Math.random() * W, y: top ? -10 - Math.random() * H * 0.2 : Math.random() * H,
      r: 1.2 + z * 2.8, z: z, vy: 0.35 + z * 0.9, vx: 0, ph: Math.random() * 6.28, sw: 0.4 + Math.random() * 0.8,
      star: z > 0.72 && Math.random() < 0.55, rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.02,
      tint: Math.random() // picks colour per mode
    };
  }
  function size() {
    dpr = Math.min(window.devicePixelRatio || 1, 1.5); W = innerWidth; H = innerHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var n = count(); while (flakes.length < n) flakes.push(flake(false)); flakes.length = n;
  }
  function colour(f, k) {
    var a = (0.45 + f.z * 0.5) * k;
    if (dark()) return f.tint < 0.12 ? 'rgba(231,255,0,' + a + ')' : f.tint < 0.2 ? 'rgba(255,30,138,' + a + ')' : 'rgba(255,255,255,' + a + ')';
    // day: white "paper" flakes with a thin violet outline (brand ink), a few magenta ones
    return f.tint < 0.12 ? 'rgba(255,30,138,' + a * 0.8 + ')' : 'rgba(255,255,255,' + Math.min(1, a + 0.3) + ')';
  }
  function dot(f, c, k) {
    ctx.fillStyle = c; ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.283); ctx.fill();
    if (!dark() && f.tint >= 0.12) { ctx.strokeStyle = 'rgba(91,0,255,' + (0.35 + f.z * 0.4) * k + ')'; ctx.lineWidth = 1; ctx.stroke(); }
  }
  function starCol(f, c, k) { return dark() || f.tint < 0.12 ? c : 'rgba(91,0,255,' + (0.45 + f.z * 0.4) * k + ')'; }
  function drawStar(f, c) {
    ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.rot); ctx.strokeStyle = c; ctx.lineWidth = Math.max(1, f.r * 0.45); ctx.lineCap = 'round';
    var L = f.r * 2.2; ctx.beginPath();
    for (var i = 0; i < 3; i++) { var a = i * Math.PI / 3; ctx.moveTo(-Math.cos(a) * L, -Math.sin(a) * L); ctx.lineTo(Math.cos(a) * L, Math.sin(a) * L); }
    ctx.stroke(); ctx.restore();
  }
  var last = 0, running = false;
  function frame(t) {
    if (!running) return;
    var dt = Math.min(2.5, last ? (t - last) / 16.67 : 1); last = t;
    windT += 0.0016 * dt; var breeze = Math.sin(windT) * 0.35 + Math.sin(windT * 2.7) * 0.15;
    wind += (breeze + mouse.vx * 0.06 - wind) * 0.03 * dt; mouse.vx *= 0.9; lift *= 0.9;
    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      f.ph += 0.02 * dt;
      // push away from the pointer
      var dx = f.x - mouse.x, dy = f.y - mouse.y, d2 = dx * dx + dy * dy, R = 110;
      if (d2 < R * R) { var dd = Math.sqrt(d2) || 1, k = (1 - dd / R) * 2.4 * (0.5 + f.z); f.vx += dx / dd * k * 0.35; f.y += dy / dd * k * 0.6 * dt; }
      f.vx *= 0.94;
      f.x += (Math.sin(f.ph) * f.sw * 0.5 + wind * (0.6 + f.z) + f.vx) * dt;
      f.y += (f.vy + lift * (0.4 + f.z)) * dt;
      f.rot += f.vr * dt;
      if (f.y > H + 10) { flakes[i] = flake(true); continue; }
      if (f.y < -40) f.y = H + 5;
      if (f.x > W + 10) f.x = -10; else if (f.x < -10) f.x = W + 10;
      var c = colour(f, 1);
      if (f.star) drawStar(f, starCol(f, c, 1)); else dot(f, c, 1);
    }
    for (var j = puffs.length - 1; j >= 0; j--) {
      var p = puffs[j]; p.life -= 0.018 * dt;
      if (p.life <= 0) { puffs.splice(j, 1); continue; }
      p.vy += 0.06 * dt; p.vx *= 0.97; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += 0.05 * dt;
      var col = colour(p, p.life);
      if (p.star) drawStar(p, starCol(p, col, p.life)); else dot(p, col, p.life);
    }
    requestAnimationFrame(frame);
  }
  function start() { if (running || !on || document.hidden) return; running = true; last = 0; requestAnimationFrame(frame); }
  function stop() { running = false; if (ctx) ctx.clearRect(0, 0, W, H); }
  function puff(x, y) {
    if (reduce) return;
    for (var i = 0; i < 16; i++) {
      var a = Math.random() * 6.28, s = 1.5 + Math.random() * 3.5, f = flake(false);
      f.x = x; f.y = y; f.vx = Math.cos(a) * s; f.vy = Math.sin(a) * s - 2; f.life = 1; f.z = 0.5 + Math.random() * 0.5; f.r = 1.5 + Math.random() * 2.5;
      puffs.push(f);
    }
  }

  function addCaps() {
    var hs = document.querySelectorAll('header.top, .top, body > header');
    for (var i = 0; i < hs.length; i++) {
      var h = hs[i]; if (h.querySelector(':scope > .fx-cap')) continue;
      if (getComputedStyle(h).position === 'static') h.style.position = 'relative';
      var c = document.createElement('span'); c.className = 'fx-cap'; c.setAttribute('aria-hidden', 'true'); if (getComputedStyle(h).overflow !== 'visible') c.style.bottom = '0'; h.appendChild(c);
    }
  }
  function setBtn() {
    var bs = document.querySelectorAll('.fx-snowb');
    for (var i = 0; i < bs.length; i++) { bs[i].setAttribute('aria-pressed', on); bs[i].title = on ? 'وقّف التلج' : 'شغّل التلج'; bs[i].setAttribute('aria-label', bs[i].title); }
  }
  function toggle(ev) {
    on = !on; try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch (e) {}
    d.classList.toggle('fx-snow-off', !on); setBtn();
    if (on) { start(); var r = ev && ev.currentTarget ? ev.currentTarget.getBoundingClientRect() : null; if (r) puff(r.left + r.width / 2, r.top + r.height / 2); }
    else setTimeout(function () { if (!on) stop(); }, 600);
  }
  function mountBtn() {
    var slots = document.querySelectorAll('[data-theme-slot]');
    for (var i = 0; i < slots.length; i++) {
      if (slots[i].querySelector('.fx-snowb')) continue;
      var b = document.createElement('button'); b.type = 'button'; b.className = 'fx-snowb'; b.innerHTML = ICON;
      b.addEventListener('click', toggle); slots[i].appendChild(b);
    }
    setBtn();
  }

  function init() {
    cv = document.createElement('canvas'); cv.id = 'fx-snow'; cv.setAttribute('aria-hidden', 'true');
    document.body.appendChild(cv); ctx = cv.getContext('2d');
    size(); addCaps(); mountBtn();
    addEventListener('resize', size);
    addEventListener('pointermove', function (e) { if (mouse.t) mouse.vx += (e.clientX - mouse.x) * 0.15; mouse.x = e.clientX; mouse.y = e.clientY; mouse.t = 1; }, {passive: true});
    document.addEventListener('pointerleave', function () { mouse.x = mouse.y = -999; mouse.t = 0; });
    addEventListener('pointerdown', function (e) { if (on && running) puff(e.clientX, e.clientY); }, {passive: true});
    addEventListener('scroll', function () { var y = window.scrollY || 0; lift += Math.max(-3, Math.min(3, (lastY - y) * 0.05)); lastY = y; }, {passive: true});
    document.addEventListener('visibilitychange', function () { if (document.hidden) running = false; else start(); });
    // a slot may appear later (e.g. after login screens re-render)
    if (window.MutationObserver) new MutationObserver(function () { try { if (document.querySelector('[data-theme-slot]:not(:has(.fx-snowb))')) mountBtn(); } catch (e) {} }).observe(document.body, {childList: true, subtree: true});
    start();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  window.FoldSnow = {toggle: toggle, puff: puff};
})();
