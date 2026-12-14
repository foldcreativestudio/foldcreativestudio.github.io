/* FOLD day / night mode, shared by every page (site, brief, account, team app).
   Load it in <head> (not deferred) so the saved theme is applied before the first paint.
   Puts a toggle into any element with [data-theme-slot]; otherwise a floating one bottom-left.
   Switch animation: a circle that grows from the button (View Transitions), colour fade as fallback. */
(function () {
  var KEY = 'fold-theme', d = document.documentElement, mq = window.matchMedia ? matchMedia('(prefers-color-scheme: dark)') : null;
  var saved = null; try { saved = localStorage.getItem(KEY); } catch (e) {}
  var cur = function () { return d.getAttribute('data-theme') === 'dark' ? 'dark' : 'light'; };
  var meta = function (t) {
    var m = document.querySelector('meta[name="theme-color"]');
    if (!m) return;
    if (!m.dataset.day) m.dataset.day = m.content;
    m.content = t === 'dark' ? '#121212' : m.dataset.day;
  };
  var apply = function (t) {
    d.setAttribute('data-theme', t);
    meta(t);
    var bs = document.querySelectorAll('.fx-theme');
    for (var i = 0; i < bs.length; i++) { bs[i].setAttribute('aria-pressed', t === 'dark'); bs[i].title = t === 'dark' ? 'الوضع النهاري' : 'الوضع الليلي'; bs[i].setAttribute('aria-label', bs[i].title); }
    try { window.dispatchEvent(new CustomEvent('fold-theme', {detail: t})); } catch (e) {}
  };
  apply(saved === 'dark' || saved === 'light' ? saved : (mq && mq.matches ? 'dark' : 'light'));
  if (mq && mq.addEventListener) mq.addEventListener('change', function (e) { var s = null; try { s = localStorage.getItem(KEY); } catch (x) {} if (!s) apply(e.matches ? 'dark' : 'light'); });

  var css = '' +
    '.fx-theme{--tb:#fff;--ti:#1A1A1A;position:relative;width:62px;height:34px;flex:none;border-radius:999px;border:2.5px solid #1A1A1A;background:#fff;box-shadow:2px 2px 0 #1A1A1A;cursor:pointer;padding:0;overflow:hidden;transition:background .5s,box-shadow .2s,transform .1s;-webkit-tap-highlight-color:transparent}' +
    '.fx-theme:hover{transform:translate(-1px,-1px);box-shadow:3px 3px 0 #1A1A1A}.fx-theme:active{transform:translate(1px,1px);box-shadow:0 0 0 #1A1A1A}' +
    '.fx-theme .k{position:absolute;top:2px;inset-inline-start:2px;width:25px;height:25px;border-radius:50%;background:#E7FF00;border:2px solid #1A1A1A;display:grid;place-items:center;transition:inset-inline-start .55s cubic-bezier(.7,-0.4,.3,1.4),background .5s,transform .55s}' +
    '.fx-theme svg{width:15px;height:15px;position:absolute;transition:transform .55s cubic-bezier(.7,-0.4,.3,1.4),opacity .3s}' +
    '.fx-theme .sun{color:#1A1A1A}.fx-theme .moon{color:#E7FF00;transform:rotate(-120deg) scale(.3);opacity:0}' +
    '.fx-theme .st{position:absolute;inset:0;transition:opacity .5s;opacity:0}.fx-theme .st i{position:absolute;width:3px;height:3px;border-radius:50%;background:#fff}' +
    '[data-theme=dark] .fx-theme{background:#1A1A1A;border-color:#E7FF00;box-shadow:2px 2px 0 #E7FF00}' +
    '[data-theme=dark] .fx-theme .k{inset-inline-start:calc(100% - 29px);background:#5B00FF;border-color:#E7FF00;transform:rotate(360deg)}' +
    '[data-theme=dark] .fx-theme .sun{transform:rotate(120deg) scale(.3);opacity:0}[data-theme=dark] .fx-theme .moon{transform:none;opacity:1}[data-theme=dark] .fx-theme .st{opacity:1}' +
    '.fx-theme.fl{position:fixed;bottom:18px;left:18px;z-index:90}' +
    '::view-transition-old(root),::view-transition-new(root){animation:none;mix-blend-mode:normal}' +
    'html.fx-fade,html.fx-fade *,html.fx-fade *::before,html.fx-fade *::after{transition:background-color .45s ease,color .45s ease,border-color .45s ease,box-shadow .45s ease,fill .45s ease!important}' +
    '@media (prefers-reduced-motion:reduce){.fx-theme .k,.fx-theme svg{transition:none}}';
  var st = document.createElement('style'); st.textContent = css; (document.head || d).appendChild(st);

  var SUN = '<svg class="sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><circle cx="12" cy="12" r="4.2" fill="currentColor"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/></svg>';
  var MOON = '<svg class="moon" viewBox="0 0 24 24" fill="currentColor"><path d="M20.5 14.6A8.6 8.6 0 0 1 9.4 3.5a8.6 8.6 0 1 0 11.1 11.1z"/></svg>';
  var STARS = '<span class="st"><i style="top:7px;right:12px"></i><i style="top:18px;right:20px;width:2px;height:2px"></i><i style="top:10px;right:27px;width:2px;height:2px"></i></span>';

  var busy = false;
  var toggle = function (ev) {
    if (busy) return;
    var next = cur() === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem(KEY, next); } catch (e) {}
    var b = ev && ev.currentTarget, r = b ? b.getBoundingClientRect() : null;
    var x = r ? r.left + r.width / 2 : innerWidth / 2, y = r ? r.top + r.height / 2 : 0;
    var reduce = matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!document.startViewTransition || reduce) {
      if (!reduce) { d.classList.add('fx-fade'); setTimeout(function () { d.classList.remove('fx-fade'); }, 600); }
      apply(next); return;
    }
    busy = true;
    var end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    var t = document.startViewTransition(function () { apply(next); });
    t.ready.then(function () {
      d.animate({clipPath: ['circle(0px at ' + x + 'px ' + y + 'px)', 'circle(' + end + 'px at ' + x + 'px ' + y + 'px)']},
        {duration: 750, easing: 'cubic-bezier(.65,0,.25,1)', pseudoElement: '::view-transition-new(root)'});
    }).catch(function () {});
    t.finished.then(function () { busy = false; }, function () { busy = false; });
  };

  var mount = function () {
    var slots = document.querySelectorAll('[data-theme-slot]');
    var make = function (floating) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'fx-theme' + (floating ? ' fl' : '');
      b.innerHTML = STARS + '<span class="k">' + SUN + MOON + '</span>';
      b.addEventListener('click', toggle); return b;
    };
    if (slots.length) { var fl = document.querySelectorAll('.fx-theme.fl'); for (var j = 0; j < fl.length; j++) fl[j].remove(); for (var i = 0; i < slots.length; i++) if (!slots[i].querySelector('.fx-theme')) slots[i].appendChild(make(false)); }
    else if (!document.querySelector('.fx-theme')) document.body.appendChild(make(true));
    apply(cur());
  };
  window.FoldTheme = {mount: mount, toggle: toggle, get: cur};
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
