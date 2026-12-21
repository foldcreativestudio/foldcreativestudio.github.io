/* FOLD order ticket: draws a brand-styled ticket on a canvas, exports PNG and a one-page PDF. */
(function () {
  const C = {lime:'#E7FF00', vio:'#5B00FF', mag:'#FF1E8A', ch:'#1A1A1A', w:'#FFFFFF'};
  const W = 1600, H = 900;
  const img = src => new Promise(res => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });
  let qrLib = null;
  function loadQR() {
    if (window.qrcode) return Promise.resolve(window.qrcode);
    if (!qrLib) qrLib = new Promise((res, rej) => { const s = document.createElement('script'); s.src = 'assets/vendor/qrcode.js'; s.onload = () => res(window.qrcode); s.onerror = rej; document.head.appendChild(s); });
    return qrLib;
  }
  function rr(x, y, w, h, r) { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; }
  function fit(ctx, text, max, size, font) {
    let s = size; ctx.font = `${s}px ${font}`;
    while (ctx.measureText(text).width > max && s > 14) { s -= 2; ctx.font = `${s}px ${font}`; }
    return s;
  }
  function txt(ctx, t, x, y, o) {
    ctx.save(); ctx.direction = o.dir || 'rtl'; ctx.textAlign = o.align || 'right'; ctx.textBaseline = o.base || 'alphabetic';
    ctx.fillStyle = o.color || C.ch;
    if (o.max) fit(ctx, t, o.max, o.size, o.font || 'Lalezar'); else ctx.font = `${o.size}px ${o.font || 'Lalezar'}`;
    ctx.fillText(t, x, y); ctx.restore();
  }
  function drawQR(ctx, q, x, y, size) {
    const qr = q(0, 'M'); qr.addData(arguments[5]); qr.make();
    const n = qr.getModuleCount(), pad = 12, cell = (size - pad * 2) / n;
    ctx.fillStyle = C.w; ctx.fill(rr(x, y, size, size, 14));
    ctx.fillStyle = C.ch;
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (qr.isDark(r, c))
      ctx.fillRect(Math.floor(x + pad + c * cell), Math.floor(y + pad + r * cell), Math.ceil(cell), Math.ceil(cell));
  }

  async function draw(d) {
    const q = await loadQR();
    try { await Promise.all(['64px Lalezar', '64px Melons'].map(f => document.fonts.load(f))); } catch (e) {}
    const logo = await Promise.all(['star', 'row0', 'row1', 'row2'].map(n => img('assets/intro/' + n + '.webp')));
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const ctx = cv.getContext('2d');
    // background: violet with lime stripes
    ctx.fillStyle = C.vio; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.strokeStyle = 'rgba(231,255,0,.09)'; ctx.lineWidth = 6;
    for (let i = -H; i < W; i += 34) { ctx.beginPath(); ctx.moveTo(i, H); ctx.lineTo(i + H, 0); ctx.stroke(); }
    ctx.restore();
    // ticket shape with notches
    const X = 60, Y = 56, TW = 1480, TH = 788, SX = 500;
    const shape = new Path2D(); shape.roundRect(X, Y, TW, TH, 34);
    const cut = new Path2D(); cut.arc(SX, Y, 30, 0, Math.PI * 2); cut.arc(SX, Y + TH, 30, 0, Math.PI * 2);
    ctx.save(); ctx.translate(14, 14); ctx.fillStyle = C.ch; ctx.fill(shape); ctx.restore();
    ctx.save(); ctx.clip(shape);
    ctx.fillStyle = C.lime; ctx.fillRect(SX, Y, X + TW - SX, TH);
    ctx.fillStyle = C.ch; ctx.fillRect(X, Y, SX - X, TH);
    ctx.restore();
    ctx.save(); ctx.lineWidth = 6; ctx.strokeStyle = C.ch; ctx.stroke(shape); ctx.restore();
    ctx.save(); ctx.fillStyle = C.vio; ctx.fill(cut); ctx.lineWidth = 6; ctx.strokeStyle = C.ch; ctx.stroke(cut); ctx.restore();
    ctx.save(); ctx.setLineDash([16, 14]); ctx.lineWidth = 5; ctx.strokeStyle = C.lime; ctx.beginPath(); ctx.moveTo(SX, Y + 40); ctx.lineTo(SX, Y + TH - 40); ctx.stroke(); ctx.restore();

    // ---- main part (right, RTL)
    const R = X + TW - 50, L = SX + 50;
    logo.forEach(i => i && ctx.drawImage(i, L - 20, Y + 6, 230, 230));
    txt(ctx, 'تذكرة طلب خطة', R, Y + 104, {size:72});
    txt(ctx, 'FOLD CREATIVE STUDIO', R, Y + 150, {size:30, font:'Melons', dir:'ltr', color:C.vio});
    // order number pill
    ctx.save(); ctx.font = '40px Melons'; const nw = ctx.measureText(d.no).width; ctx.restore();
    const pw = nw + 220, px = R - pw, py = Y + 176;
    ctx.save(); ctx.fillStyle = C.ch; ctx.fill(rr(px + 6, py + 6, pw, 64, 32)); ctx.fillStyle = C.mag; ctx.fill(rr(px, py, pw, 64, 32));
    ctx.lineWidth = 4; ctx.strokeStyle = C.ch; ctx.stroke(rr(px, py, pw, 64, 32)); ctx.restore();
    txt(ctx, 'رقم الطلب', R - 26, py + 44, {size:28, color:C.w});
    txt(ctx, d.no, px + 26, py + 46, {size:40, font:'Melons', dir:'ltr', align:'left', color:C.w});

    // package panel
    const bx = L, by = Y + 268, bw = R - L, bh = 222;
    ctx.save(); ctx.fillStyle = C.ch; ctx.fill(rr(bx, by, bw, bh, 26)); ctx.restore();
    txt(ctx, 'الخطة', R - 34, by + 50, {size:28, color:'rgba(255,255,255,.6)'});
    txt(ctx, d.pkg, R - 34, by + 140, {size:84, font:'Melons', dir:'ltr', color:C.lime, max:520});
    const priceTxt = d.priceLabel || ('$' + d.price);
    const priceSize = priceTxt.length > 7 ? 58 : 84;
    txt(ctx, priceTxt, bx + 34, by + 140, {size:priceSize, font:'Melons,Lalezar', dir:'ltr', align:'left', color:C.w});
    ctx.save(); ctx.font = priceSize + 'px Melons,Lalezar'; const prw = ctx.measureText(priceTxt).width; ctx.restore();
    txt(ctx, '/ شهريًا', bx + 34 + prw + 14, by + 138, {size:30, align:'left', color:'rgba(255,255,255,.7)'});
    if (d.old && +d.old > +d.price) {
      const oldTxt = d.oldLabel || ('$' + d.old);
      txt(ctx, oldTxt, bx + 34, by + 54, {size:34, font:'Melons,Lalezar', dir:'ltr', align:'left', color:'rgba(255,255,255,.55)'});
      ctx.save(); ctx.font = '34px Melons,Lalezar'; const ow = ctx.measureText(oldTxt).width; ctx.restore();
      ctx.save(); ctx.strokeStyle = C.mag; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(bx + 30, by + 42); ctx.lineTo(bx + 38 + ow, by + 42); ctx.stroke(); ctx.restore();
      const off = d.tag || 'خصم ' + Math.round((1 - d.price / d.old) * 100) + '%';
      ctx.save(); ctx.font = '26px Lalezar'; const cw = ctx.measureText(off).width + 30; ctx.fillStyle = C.mag; ctx.fill(rr(bx + 50 + ow, by + 20, cw, 42, 21)); ctx.restore();
      txt(ctx, off, bx + 50 + ow + cw / 2, by + 50, {size:26, align:'center', color:C.w});
    }
    if (d.inc) txt(ctx, d.inc, R - 34, by + 196, {size:26, color:'rgba(255,255,255,.85)', max:bw - 68});

    // client fields 2x2
    const fields = [['الاسم', d.name], ['البراند', d.brand], ['الموبايل', d.phone], ['تاريخ الطلب', d.date]];
    const colW = (bw - 30) / 2;
    fields.forEach(([k, v], i) => {
      const cx = R - (i % 2) * (colW + 30), cy = by + bh + 20 + Math.floor(i / 2) * 90;
      txt(ctx, k, cx, cy + 26, {size:24, color:'rgba(26,26,26,.6)'});
      const latin = /^[\s\d+\-()A-Za-z.@]+$/.test(v || '');
      txt(ctx, v || '-', cx, cy + 72, {size:38, color:C.ch, max:colW - 10, dir:latin ? 'ltr' : 'rtl', align:'right'});
      ctx.save(); ctx.strokeStyle = 'rgba(26,26,26,.2)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx, cy + 86); ctx.lineTo(cx - colW, cy + 86); ctx.stroke(); ctx.restore();
    });

    // bottom band
    const fy = Y + TH - 84;
    ctx.save(); ctx.beginPath(); ctx.roundRect(X, Y, TW, TH, 34); ctx.clip();
    ctx.fillStyle = C.vio; ctx.fillRect(SX, fy, X + TW - SX, 84); ctx.restore();
    ctx.save(); ctx.strokeStyle = C.ch; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(SX, fy); ctx.lineTo(X + TW, fy); ctx.stroke(); ctx.restore();
    txt(ctx, 'واتساب ' + d.waLocal, R, fy + 54, {size:32, color:C.w});
    if (d.email) txt(ctx, d.email, L, fy + 54, {size:30, font:'Lalezar', dir:'ltr', align:'left', color:C.lime, max:420});
    else txt(ctx, 'هنكلمك خلال 24 ساعة', L, fy + 54, {size:30, align:'left', color:C.lime});

    // ---- stub (left): QR codes
    const sc = (X + SX) / 2;
    txt(ctx, 'تابعنا وكلمنا', sc, Y + 74, {size:40, align:'center', color:C.lime});
    const qs = [['واتساب', 'https://wa.me/' + d.wa], ['إنستجرام', d.ig], ['فيسبوك', d.fb]].filter(x => x[1]);
    const qsz = 168, gap = (TH - 150 - qs.length * qsz) / qs.length;
    qs.forEach(([label, url], i) => {
      const qy = Y + 104 + i * (qsz + gap);
      drawQR(ctx, q, X + 44, qy, qsz, url);
      txt(ctx, label, SX - 34, qy + qsz / 2 + 4, {size:34, color:C.w});
      txt(ctx, 'امسح الكود', SX - 34, qy + qsz / 2 + 44, {size:22, color:'rgba(255,255,255,.55)'});
    });
    txt(ctx, d.no, sc, Y + TH - 30, {size:26, font:'Melons', dir:'ltr', align:'center', color:'rgba(231,255,0,.7)'});
    return cv;
  }

  function pdf(cv) {
    const b64 = cv.toDataURL('image/jpeg', 0.92).split(',')[1], bin = atob(b64);
    const jpg = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) jpg[i] = bin.charCodeAt(i);
    const pw = 842, ph = Math.round(842 * H / W * 100) / 100;
    const enc = new TextEncoder(), parts = [], offs = [];
    let len = 0;
    const add = x => { const u = typeof x === 'string' ? enc.encode(x) : x; parts.push(u); len += u.length; };
    const obj = (n, body) => { offs[n] = len; add(`${n} 0 obj\n`); body(); add('\nendobj\n'); };
    add('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
    obj(1, () => add('<< /Type /Catalog /Pages 2 0 R >>'));
    obj(2, () => add('<< /Type /Pages /Kids [3 0 R] /Count 1 >>'));
    obj(3, () => add(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pw} ${ph}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>`));
    obj(4, () => { add(`<< /Type /XObject /Subtype /Image /Width ${W} /Height ${H} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.length} >>\nstream\n`); add(jpg); add('\nendstream'); });
    const cs = `q ${pw} 0 0 ${ph} 0 0 cm /Im0 Do Q`;
    obj(5, () => add(`<< /Length ${cs.length} >>\nstream\n${cs}\nendstream`));
    const xref = len;
    add(`xref\n0 6\n0000000000 65535 f \n${[1, 2, 3, 4, 5].map(n => String(offs[n]).padStart(10, '0') + ' 00000 n \n').join('')}`);
    add(`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`);
    return new Blob(parts, {type:'application/pdf'});
  }
  function save(blob, name) {
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }
  window.FoldTicket = {
    draw,
    pdf: (cv, name) => save(pdf(cv), name + '.pdf'),
    png: (cv, name) => cv.toBlob(b => save(b, name + '.png'), 'image/png'),
  };
})();
