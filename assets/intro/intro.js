/* FOLD logo intro: plays once per visit (per browser tab), about 2 seconds, tap to skip. */
(function () {
  try { if (sessionStorage.getItem('fold-intro')) return; sessionStorage.setItem('fold-intro', '1'); } catch (e) {}
  if (/[?&]nointro\b/.test(location.search)) return;
  var base = (document.currentScript && document.currentScript.src || '').replace(/intro\.js.*$/, '');
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var css = '' +
    '#fi{position:fixed;top:0;right:0;bottom:0;left:0;z-index:2147483000;background:#E7FF00;display:grid;place-items:center;overflow:hidden;cursor:pointer;' +
    'background-image:repeating-linear-gradient(-12deg,transparent 0 46px,rgba(91,0,255,.10) 46px 52px,transparent 52px 70px,rgba(255,30,138,.10) 70px 76px);' +
    'clip-path:circle(150% at var(--cx,50%) var(--cy,50%));transition:clip-path .55s cubic-bezier(.7,0,.3,1)}' +
    '#fi.out{clip-path:circle(0% at var(--cx,50%) var(--cy,50%))}' +
    '#fi .lg{position:relative;width:min(72vw,62vh,440px);aspect-ratio:1}' +
    '#fi .lg img,#fi .lg svg{position:absolute;inset:0;width:100%;height:100%;opacity:0}' +
    '#fi.go .st{animation:fiStar .6s cubic-bezier(.2,1.5,.4,1) forwards}' +
    '#fi.go .r0{animation:fiDrop .5s .22s cubic-bezier(.2,1.6,.45,1) forwards}' +
    '#fi.go .r1{animation:fiR .45s .36s cubic-bezier(.2,1.4,.4,1) forwards}' +
    '#fi.go .r2{animation:fiL .45s .48s cubic-bezier(.2,1.4,.4,1) forwards}' +
    '#fi.go .cu{animation:fiCur .5s .8s cubic-bezier(.3,1.3,.5,1) forwards,fiClick .18s 1.32s ease-in-out}' +
    '#fi.go .lg{animation:fiPress .22s 1.32s ease-in-out}' +
    '#fi .rp{position:absolute;width:30px;height:30px;margin:-15px 0 0 -15px;border-radius:50%;border:5px solid #5B00FF;opacity:0;pointer-events:none}' +
    '#fi.go .rp{animation:fiRip .55s 1.38s ease-out forwards}' +
    '#fi .bars{position:absolute;inset:auto 0 0 0;height:10px;display:flex}' +
    '#fi .bars i{flex:1;transform:scaleX(0);transform-origin:right}' +
    '#fi.go .bars i{animation:fiBar 1.5s linear forwards}' +
    '@keyframes fiStar{from{opacity:0;transform:scale(.2) rotate(-120deg)}to{opacity:1;transform:none}}' +
    '@keyframes fiDrop{from{opacity:0;transform:translateY(-60%)}to{opacity:1;transform:none}}' +
    '@keyframes fiR{from{opacity:0;transform:translateX(-50%)}to{opacity:1;transform:none}}' +
    '@keyframes fiL{from{opacity:0;transform:translateX(50%)}to{opacity:1;transform:none}}' +
    '@keyframes fiCur{from{opacity:0;transform:translate(-55%,45%) rotate(-25deg)}to{opacity:1;transform:none}}' +
    '@keyframes fiClick{50%{transform:scale(.82)}}' +
    '@keyframes fiPress{50%{transform:scale(.96)}}' +
    '@keyframes fiRip{from{opacity:1;transform:scale(.3)}to{opacity:0;transform:scale(5)}}' +
    '@keyframes fiBar{to{transform:scaleX(1)}}' +
    '#fi.rm .lg img,#fi.rm .lg svg{opacity:1}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  var d = document.createElement('div'); d.id = 'fi'; d.setAttribute('aria-hidden', 'true');
  var P = '472.2,359.2 531.9,388.1 512.0,395.2 531.5,418.3 521.6,426.0 503.2,402.9 494.0,419.5';
  d.innerHTML = '<div class="lg">' +
    '<img class="st" alt="" src="' + base + 'star.webp"><img class="r0" alt="" src="' + base + 'row0.webp">' +
    '<img class="r1" alt="" src="' + base + 'row1.webp"><img class="r2" alt="" src="' + base + 'row2.webp">' +
    '<svg class="cu" viewBox="0 0 560 560" style="transform-origin:84% 64%"><polygon points="' + P + '" fill="#fff" stroke="#1A1A1A" stroke-width="7" stroke-linejoin="round"/></svg>' +
    '<span class="rp" style="left:84.3%;top:64.1%"></span></div>' +
    '<div class="bars"><i style="background:#5B00FF"></i><i style="background:#FF1E8A;animation-delay:.2s"></i><i style="background:#1A1A1A;animation-delay:.4s"></i></div>';
  var html = document.documentElement, prevOv = html.style.overflow;
  html.style.overflow = 'hidden';
  (document.body || html).appendChild(d);
  var done = false;
  function end() {
    if (done) return; done = true;
    var r = d.querySelector('.rp').getBoundingClientRect();
    d.style.setProperty('--cx', (r.left + r.width / 2) + 'px'); d.style.setProperty('--cy', (r.top + r.height / 2) + 'px');
    d.classList.add('out');
    html.style.overflow = prevOv;
    setTimeout(function () { d.remove(); st.remove(); }, 650);
  }
  d.addEventListener('click', end);
  var imgs = [].slice.call(d.querySelectorAll('img'));
  var ready = Promise.all(imgs.map(function (i) { return i.decode ? i.decode().catch(function () {}) : Promise.resolve(); }));
  var timeout = new Promise(function (r) { setTimeout(r, 1200); });
  Promise.race([ready, timeout]).then(function () {
    if (done) return;
    if (reduce) { d.classList.add('rm'); setTimeout(end, 700); return; }
    d.classList.add('go');
    setTimeout(end, 1850);
  });
  setTimeout(end, 4500); // never trap anyone behind the intro
})();
