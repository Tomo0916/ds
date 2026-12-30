/* 技術の紹介「JPEG」。輝度だけの、本物と同じ手順（8×8のDCT、規格の量子化表、libjpegと同じ画質の計算） */
(() => {
  const { add, h, s, svg, txt, box, path, btn, pick, slider } = window.CS;
  const QT = [16, 11, 10, 16, 24, 40, 51, 61, 12, 12, 14, 19, 26, 58, 60, 55, 14, 13, 16, 24, 40, 57, 69, 56, 14, 17, 22, 29, 51, 87, 80, 62, 18, 22, 37, 56, 68, 109, 103, 77, 24, 35, 55, 64, 81, 104, 113, 92, 49, 64, 78, 87, 103, 121, 120, 101, 72, 92, 95, 98, 112, 100, 103, 99];
  const ZZ = (() => { const a = []; for (let d = 0; d < 15; d++) for (let i = 0; i <= d; i++) { const [r, c] = d % 2 ? [i, d - i] : [d - i, i]; if (r < 8 && c < 8) a.push(r * 8 + c); } return a; })();
  const K = Array.from({ length: 8 }, (_, u) => Array.from({ length: 8 }, (_, x) => (u ? .5 : Math.SQRT1_2 / 2) * Math.cos((2 * x + 1) * u * Math.PI / 16)));
  const pass = (b, inv) => { const o = new Float64Array(64), t = new Float64Array(64); for (let r = 0; r < 8; r++) for (let u = 0; u < 8; u++) { let v = 0; for (let x = 0; x < 8; x++) v += b[r * 8 + x] * (inv ? K[x][u] : K[u][x]); t[r * 8 + u] = v; } for (let c = 0; c < 8; c++) for (let u = 0; u < 8; u++) { let v = 0; for (let x = 0; x < 8; x++) v += t[x * 8 + c] * (inv ? K[x][u] : K[u][x]); o[u * 8 + c] = v; } return o; };
  const dct = b => pass(b, false), idct = b => pass(b, true), clamp = v => Math.max(0, Math.min(255, Math.round(v)));
  const qtab = q => { const f = q < 50 ? 5000 / q : 200 - 2 * q; return QT.map(v => Math.max(1, Math.min(255, Math.floor((v * f + 50) / 100)))); };
  /* 画素を BMP の data URL にする（canvas を使わない） */
  function bmp(px, w, hh) { const n = 54 + w * hh * 4, b = new Uint8Array(n), d = new DataView(b.buffer); b[0] = 66; b[1] = 77; d.setUint32(2, n, true); d.setUint32(10, 54, true); d.setUint32(14, 40, true); d.setInt32(18, w, true); d.setInt32(22, -hh, true); d.setUint16(26, 1, true); d.setUint16(28, 32, true); for (let i = 0; i < w * hh; i++) { const o = 54 + i * 4; b[o] = b[o + 1] = b[o + 2] = px[i]; b[o + 3] = 255; } let t = ''; for (const c of b) t += String.fromCharCode(c); return 'data:image/bmp;base64,' + btoa(t); }
  const img = (px, w, hh, alt) => h('img', { src: bmp(px, w, hh), alt, style: 'width:100%;image-rendering:pixelated;border-radius:8px;display:block;border:1px solid var(--rule)' });
  function codec(px, w, hh, q) {
    const T = qtab(q), o = new Float64Array(w * hh); let bits = 0, dc = 0, nz = 0; const cat = v => v ? Math.floor(Math.log2(Math.abs(v))) + 1 : 0;
    for (let y = 0; y < hh; y += 8) for (let x = 0; x < w; x += 8) {
      const b = new Float64Array(64); for (let i = 0; i < 64; i++) b[i] = px[(y + (i >> 3)) * w + x + (i & 7)] - 128; const c = dct(b), z = ZZ.map(i => Math.sign(c[i]) * Math.floor(Math.abs(c[i]) / T[i] + .5)); let run = 0; bits += 3 + cat(z[0] - dc) + (cat(z[0] - dc) > 5 ? cat(z[0] - dc) - 5 : 0); dc = z[0];
      for (let k = 1; k < 64; k++) { if (!z[k]) { run++; continue; } nz++; const s0 = cat(z[k]); bits += s0 + Math.min(16, 1 + s0 + run * (s0 > 1 ? 2 : 1) + (run > 3 ? 1 : 0)); run = 0; } if (run) bits += 4; const r = new Float64Array(64); ZZ.forEach((i, k) => { r[i] = z[k] * T[i]; }); const v = idct(r); for (let i = 0; i < 64; i++) o[(y + (i >> 3)) * w + x + (i & 7)] = clamp(v[i] + 128); }
    return { px: o, bytes: Math.ceil(bits / 8), nz };
  }
  const W = 96, H = 64, FONT = { A: '01110100011000111111100011000110001', B: '11110100011000111110100011000111110', C: '01110100011000010000100001000101110' };
  const scene = () => { const p = new Float64Array(W * H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let v = 205 - y * 1.1 + 10 * Math.sin(x / 13); const d = Math.hypot(x - 74, y - 15); if (d < 8) v = 250; const m = 40 - 13 * Math.sin(x / 15 + .6) - 4 * Math.sin(x / 5); if (y > m) v = 95 + 22 * Math.sin(x / 3.1 + y / 2.3) * Math.sin(y / 3.7) - (y - m) * .7; p[y * W + x] = clamp(v); } [...'ABC'].forEach((c, i) => [...FONT[c]].forEach((b, k) => { if (b === '1') for (let a = 0; a < 4; a++) p[(6 + (k / 5 | 0) * 2 + (a >> 1)) * W + 8 + i * 13 + (k % 5) * 2 + (a & 1)] = 10; })); return p; };
  window.CS.jpeg = { dct, idct, codec, scene, W, H, ZZ, qtab, img };
  add('sheet', (el, t) => {
    const g = svg(720, 330, { 'aria-label': t('lo') + ' → ' + t('hi') }); for (let v = 0; v < 8; v++) for (let u = 0; u < 8; u++) { const px = new Float64Array(64); for (let i = 0; i < 64; i++) px[i] = clamp(128 + 127 * Math.cos((2 * (i & 7) + 1) * u * Math.PI / 16) * Math.cos((2 * (i >> 3) + 1) * v * Math.PI / 16)); const e = s('image', { x: 210 + u * 38, y: 20 + v * 38, width: 34, height: 34, href: bmp(px, 8, 8), style: 'image-rendering:pixelated' }); g.append(e); }
    g.append(txt(200, 42, t('lo'), 'e b'), txt(522, 312, t('hi'), 'b')); el.append(g);
  });
  add('dct', (el, t, api) => {
    const P = { flat: () => 150, grad: (x, y) => 40 + x * 22 + y * 6, edge: (x, y) => x + y > 7 ? 225 : 35, tex: (x, y) => (x + y) % 2 ? 200 : 60 }; let k = 'grad', n = 6, px; const seen = {}, view = h('div'); const set = () => { px = Array.from({ length: 64 }, (_, i) => P[k](i & 7, i >> 3)); };
    set(); el.append(pick(Object.keys(P).map(x => [x, t(x)]), k, v => { k = v; set(); draw(true); }).el, slider(t('keep'), 1, 64, 1, n, v => String(v), v => { n = v; draw(true); }).el, view);
    function draw(u) {
      const c = dct(px.map(v => v - 128)), keep = new Set(ZZ.slice(0, n)), r = idct(c.map((v, i) => keep.has(i) ? v : 0)).map(v => clamp(v + 128)), err = r.reduce((a, v, i) => a + Math.abs(v - px[i]), 0) / 64, g = svg(720, 262, { 'aria-label': t('err', { e: err.toFixed(1) }).replace(/<[^>]+>/g, '') });
      const grid = (x, ti, a) => { g.append(txt(x + 90, 16, ti, 'm b')); a.forEach((v, i) => g.append(s('rect', { x: x + (i & 7) * 22.5, y: 26 + (i >> 3) * 22.5, width: 22.5, height: 22.5, style: `fill:rgb(${v},${v},${v})` }))); g.append(box(x, 26, 180, 180, 'ln', 0)); };
      grid(0, t('org'), px); grid(540, t('rec'), [...r]); g.append(txt(360, 16, t('coef'), 'm b')); c.forEach((v, i) => { const X = 216 + (i & 7) * 36, Y = 26 + (i >> 3) * 27; g.append(box(X, Y, 34, 25, keep.has(i) ? 'bxa' : 'bxs', 3), txt(X + 17, Y + 17, Math.abs(v) < .5 ? 0 : String(Math.round(v)).replace('-', '−'), 'm mono ' + (keep.has(i) && Math.abs(v) >= .5 ? 'b' : 's'), { style: 'font-size:11px' })); });
      view.replaceChildren(g, h('p', { class: 'msg', html: '<b>' + t.html('err', { e: err.toFixed(1) }) + '</b>' })); if (!u) return; seen[k] = Math.min(seen[k] ?? 99, n); if (k === 'grad' && n <= 6) api.done(0); if (k === 'edge' && n <= 10) api.done(1);
    }
    draw();
  });
  add('zigzag', (el, t) => { const g = svg(720, 250, { 'aria-label': t('q') }), c = dct(Array.from({ length: 64 }, (_, i) => 40 + (i & 7) * 22 + (i >> 3) * 6 + ((i * 7) % 5) * 3 - 128)), T = qtab(50), Z = ZZ.map(i => Math.round(c[i] / T[i])); ZZ.forEach((i, k) => { const X = 30 + (i & 7) * 38, Y = 14 + (i >> 3) * 28; g.append(box(X, Y, 36, 26, Z[k] ? 'bxa' : 'bxs', 3), txt(X + 18, Y + 18, String(Z[k]).replace('-', '−'), 'm mono ' + (Z[k] ? 'b' : 's'))); }); g.append(path(ZZ.map((i, k) => `${k ? 'L' : 'M'}${30 + (i & 7) * 38 + 18} ${14 + (i >> 3) * 28 + 13}`).join(''), 'lnb', { style: 'stroke-width:1.2;opacity:.55' })); let e = 63; while (e && !Z[e]) e--; g.append(txt(370, 60, t('q'), 'b'), txt(370, 100, Z.slice(0, e + 1).map(v => String(v).replace('-', '−')).join(', '), 'mono b'), txt(370, 130, t('rest', { n: 63 - e }), '')); el.append(g); });
  add('quality', (el, t, api) => {
    const S = scene(); let q = 75, times = 0, base = S; const view = h('div'), sl = slider(t('q'), 2, 95, 1, q, v => String(v), v => { q = v; base = S; times = 0; draw(true); });
    el.append(sl.el, h('div', { class: 'row' }, btn(t('again'), () => { const c = codec(base, W, H, q).px, p = new Float64Array(W * H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) p[y * W + x] = c[y * W + Math.min(W - 1, x + 1)]; base = p; times++; if (times >= 5) api.done(2); draw(); }), btn(t('reset'), () => { base = S; times = 0; draw(); }, 'sm')), view);
    function draw(u) { const r = codec(base, W, H, q); view.replaceChildren(h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:12px;margin-top:8px;align-items:end' }, h('div', {}, h('p', { class: 'lbl' }, t('org', { n: (W * H).toLocaleString('en') })), img(S, W, H, t('org', { n: W * H }))), h('div', {}, h('p', { class: 'lbl' }, t('out', { n: r.bytes.toLocaleString('en'), p: (r.bytes / W / H * 100).toFixed(0) })), img(r.px, W, H, t('q') + ' ' + q))), h('p', { class: 'msg' }, times ? t('times', { n: times }) : t('nz', { n: r.nz.toLocaleString('en'), m: (W * H).toLocaleString('en') }))); if (!u) return; if (q <= 10) api.done(0); if (q >= 90) api.done(1); }
    draw();
  });
})();
