/* FOLD winter mood, calm version: a light snowfall only inside the top banner of the page
   (site hero, brief header, account welcome card), BEHIND the text, so the work, prices and forms stay clean.
   Flakes drift slowly, step aside from the mouse/finger, and the snowfall pauses when the banner is off screen.
   A snow cap sits on the header's bottom edge. Colours follow day/night mode.
   Shows only in winter (Dec, Jan, Feb). Snowflake button next to the day/night toggle turns it off/on
   (localStorage 'fold-snow'). Test any month with ?snow, hide with ?nosnow. Load with defer after theme.js. */
(function () {
  var q = location.search, m = new Date().getMonth();
  if (/[?&]nosnow\b/.test(q)) return;
  if (!(m === 11 || m <= 1 || /[?&]snow\b/.test(q))) return;
  var KEY = 'fold-snow', d = document.documentElement;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var on = true; try { on = localStorage.getItem(KEY) !== 'off'; } catch (e) {}
  var HOSTS = '.hero, body > header:not(.top), .hello';

  var css = '' +
    '.fx-snowc{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:0;transition:opacity .8s}' +
    'html.fx-snow-off .fx-snowc{opacity:0}' +
    '[data-theme-slot]{display:inline-flex;align-items:center;gap:8px}' +
    '.fx-snowb{position:relative;width:34px;height:34px;flex:none;border-radius:50%;border:2.5px solid #1A1A1A;background:#fff;box-shadow:2px 2px 0 #1A1A1A;cursor:pointer;display:grid;place-items:center;padding:0;color:#5B00FF;transition:transform .2s}' +
    '.fx-snowb svg{width:18px;height:18px;transition:transform .6s cubic-bezier(.7,-0.4,.3,1.4)}' +
    '.fx-snowb:hover{transform:translate(-1px,-1px);box-shadow:3px 3px 0 #1A1A1A}.fx-snowb:hover svg{transform:rotate(60deg)}' +
    '.fx-snowb[aria-pressed=false]{color:#999}.fx-snowb[aria-pressed=false]::after{content:"";position:absolute;width:22px;height:2.5px;background:currentColor;transform:rotate(-45deg);border-radius:2px}' +
    '[data-theme=dark] .fx-snowb{background:#1A1A1A;border-color:#E7FF00;box-shadow:2px 2px 0 #E7FF00;color:#fff}' +
    '.fx-cap{position:absolute;left:0;right:0;bottom:-9px;height:16px;pointer-events:none;z-index:2;transition:opacity .6s;' +
      'background:radial-gradient(14px 9px at 14px 3px,#fff 98%,transparent) 0 0/46px 16px repeat-x,radial-gradient(9px 6px at 34px 2px,#fff 98%,transparent) 0 0/46px 16px repeat-x,linear-gradient(#fff,#fff) 0 0/100% 4px no-repeat;' +
      'filter:drop-shadow(0 2px 0 rgba(91,0,255,.25))}' +
    'html.fx-snow-off .fx-cap{opacity:0}' +
    '@media (prefers-reduced-motion:reduce){.fx-snowb svg{transition:none}}';
  var st = document.createElement('style'); st.textContent = css; (document.head || d).appendChild(st);
  if (!on) d.classList.add('fx-snow-off');

  var ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7"/><path d="M9.5 3.5L12 6l2.5-2.5M9.5 20.5L12 18l2.5 2.5M3.2 10.2l3.4-.9-.9-3.4M20.8 13.8l-3.4.9.9 3.4M5.7 18.1l.9-3.4-3.4-.9M18.3 5.9l-.9 3.4 3.4.9"/></svg>';
  var dark = function () { return d.getAttribute('data-theme') === 'dark'; };

  // one snowfall per banner
  function Snow(host) {
    var cv = document.createElement('canvas'), ctx = cv.getContext('2d'), W = 0, H = 0, flakes = [], running = false, visible = true, last = 0;
    var mouse = {x: -999, y: -999}, t0 = Math.random() * 100;
    cv.className = 'fx-snowc'; cv.setAttribute('aria-hidden', 'true');
    if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
    // keep the banner's own content above the snow
    for (var i = 0; i < host.children.length; i++) { var c = host.children[i], cs = getComputedStyle(c); if (cs.position === 'static') c.style.position = 'relative'; if (cs.zIndex === 'auto') c.style.zIndex = '1'; }
    host.insertBefore(cv, host.firstChild);
    function flake(top) {
      var z = Math.random();
      return {x: Math.random() * W, y: top ? -6 : Math.random() * H, r: 0.9 + z * 1.9, z: z, vy: 0.22 + z * 0.45, vx: 0, ph: Math.random() * 6.28, sw: 0.25 + Math.random() * 0.4, tint: Math.random()};
    }
    function size() {
      var r = host.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      W = r.width; H = r.height; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.max(14, Math.min(40, Math.round(W * H / 20000))); if (reduce) n = Math.round(n / 2);
      while (flakes.length < n) flakes.push(flake(false)); flakes.length = n;
    }
    function frame(t) {
      if (!running) return;
      var dt = Math.min(2.5, last ? (t - last) / 16.67 : 1); last = t; t0 += 0.0012 * dt;
      var wind = Math.sin(t0) * 0.18, dk = dark();
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i]; f.ph += 0.015 * dt;
        var dx = f.x - mouse.x, dy = f.y - mouse.y, d2 = dx * dx + dy * dy;
        if (d2 < 6400) { var dd = Math.sqrt(d2) || 1; f.vx += dx / dd * (1 - dd / 80) * 0.25; }
        f.vx *= 0.95;
        f.x += (Math.sin(f.ph) * f.sw * 0.4 + wind * (0.5 + f.z) + f.vx) * dt;
        f.y += f.vy * (reduce ? 0.5 : 1) * dt;
        if (f.y > H + 6) { flakes[i] = flake(true); continue; }
        if (f.x > W + 6) f.x = -6; else if (f.x < -6) f.x = W + 6;
        // fade in at the top and out near the bottom of the banner
        var k = Math.min(1, f.y / 40, (H - f.y) / 60); if (k <= 0) continue;
        var a = (0.35 + f.z * 0.45) * k;
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.283);
        if (dk) { ctx.fillStyle = f.tint < 0.1 ? 'rgba(231,255,0,' + a + ')' : 'rgba(255,255,255,' + a + ')'; ctx.fill(); }
        else { ctx.fillStyle = 'rgba(255,255,255,' + Math.min(1, a + 0.35) + ')'; ctx.fill(); ctx.strokeStyle = 'rgba(91,0,255,' + a * 0.7 + ')'; ctx.lineWidth = 0.9; ctx.stroke(); }
      }
      requestAnimationFrame(frame);
    }
    function start() { if (running || !on || !visible || document.hidden) return; running = true; last = 0; requestAnimationFrame(frame); }
    function stop() { running = false; }
    size();
    if (window.ResizeObserver) new ResizeObserver(size).observe(host); else addEventListener('resize', size);
    if (window.IntersectionObserver) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible) start(); else stop(); }).observe(host);
    host.addEventListener('pointermove', function (e) { var r = host.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; }, {passive: true});
    host.addEventListener('pointerleave', function () { mouse.x = mouse.y = -999; });
    document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else start(); });
    start();
    return {start: start, stop: function () { stop(); ctx.clearRect(0, 0, W, H); }};
  }
  var falls = [];
  function attach() {
    var hs = document.querySelectorAll(HOSTS);
    for (var i = 0; i < hs.length; i++) if (!hs[i].__snow && hs[i].getBoundingClientRect().height > 60) { hs[i].__snow = Snow(hs[i]); falls.push(hs[i].__snow); }
  }

  function addCaps() {
    var hs = document.querySelectorAll('header.top');
    for (var i = 0; i < hs.length; i++) {
      var h = hs[i]; if (h.querySelector(':scope > .fx-cap')) continue;
      if (getComputedStyle(h).position === 'static') h.style.position = 'relative';
      var c = document.createElement('span'); c.className = 'fx-cap'; c.setAttribute('aria-hidden', 'true'); h.appendChild(c);
    }
  }
  function setBtn() {
    var bs = document.querySelectorAll('.fx-snowb');
    for (var i = 0; i < bs.length; i++) { bs[i].setAttribute('aria-pressed', on); bs[i].title = on ? 'وقّف التلج' : 'شغّل التلج'; bs[i].setAttribute('aria-label', bs[i].title); }
  }
  function toggle() {
    on = !on; try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch (e) {}
    d.classList.toggle('fx-snow-off', !on); setBtn();
    for (var i = 0; i < falls.length; i++) { if (on) falls[i].start(); else (function (f) { setTimeout(function () { if (!on) f.stop(); }, 800); })(falls[i]); }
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
    addCaps(); mountBtn(); attach();
    // banners or slots that appear later (account welcome card after login)
    if (window.MutationObserver) {
      var pend = false;
      new MutationObserver(function () { if (pend) return; pend = true; setTimeout(function () { pend = false; attach(); mountBtn(); }, 300); }).observe(document.body, {childList: true, subtree: true});
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  window.FoldSnow = {toggle: toggle};
})();
