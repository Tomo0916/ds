/* 技術の紹介「QRコード」。バージョン3（29×29）のQRコードを、その場で作る */
(() => {
  const { add, h, svg, s, txt, box, line, path, btn, pick } = window.CS;
  const N = 29;
  /* ガロア体 GF(256)、生成多項式 0x11D */
  const EX = [], LG = []; for (let i = 0, x = 1; i < 255; i++) { EX[i] = x; LG[x] = i; x <<= 1; if (x & 256) x ^= 0x11D; }
  const mul = (a, b) => a && b ? EX[(LG[a] + LG[b]) % 255] : 0;
  function ecc(data, n) { let g = [1]; for (let i = 0; i < n; i++) { const r = new Array(g.length + 1).fill(0); g.forEach((c, j) => { r[j] ^= c; r[j + 1] ^= mul(c, EX[i]); }); g = r; } const m = data.concat(new Array(n).fill(0)); for (let i = 0; i < data.length; i++) { const f = m[i]; if (f) g.forEach((c, j) => { m[i + j] ^= mul(c, f); }); } return m.slice(data.length); }
  const LV = { L: { b: 1, d: 55, e: 15, f: 1, t: 7 }, M: { b: 1, d: 44, e: 26, f: 0, t: 13 }, Q: { b: 2, d: 17, e: 18, f: 3, t: 9 }, H: { b: 2, d: 13, e: 22, f: 2, t: 11 } };
  const MASK = [(r, c) => (r + c) % 2, r => r % 2, (r, c) => c % 3, (r, c) => (r + c) % 3, (r, c) => ((r >> 1) + Math.floor(c / 3)) % 2, (r, c) => r * c % 2 + r * c % 3, (r, c) => (r * c % 2 + r * c % 3) % 2, (r, c) => ((r + c) % 2 + r * c % 3) % 2];
  const utf8 = str => [...unescape(encodeURIComponent(str))].map(c => c.charCodeAt(0));

  /* m: 0/1、k: 役割（F 位置検出、A 位置合わせ、T タイミング、I 形式情報、D データ、E 誤り訂正）、w: 何番目のコード語か */
  function make(str, lv, mask) {
    const L = LV[lv], by = utf8(str), cap = L.b * L.d; let bits = '0100' + by.length.toString(2).padStart(8, '0') + by.map(b => b.toString(2).padStart(8, '0')).join('');
    if (bits.length > cap * 8) return null;
    bits += '0'.repeat(Math.min(4, cap * 8 - bits.length)); bits += '0'.repeat((8 - bits.length % 8) % 8);
    const cw = bits.match(/.{8}/g).map(x => parseInt(x, 2)); for (let i = 0; cw.length < cap; i++) cw.push(i % 2 ? 17 : 236);
    const B = Array.from({ length: L.b }, (_, i) => cw.slice(i * L.d, (i + 1) * L.d)), X = B.map(b => ecc(b, L.e)), all = [], own = [];
    for (let i = 0; i < L.d; i++) B.forEach((b, j) => { all.push(b[i]); own.push(j); }); for (let i = 0; i < L.e; i++) X.forEach((b, j) => { all.push(b[i]); own.push(j); });
    const m = Array.from({ length: N }, () => new Array(N).fill(0)), k = m.map(r => r.map(() => '')), w = m.map(r => r.map(() => -1));
    const set = (r, c, v, z) => { if (r >= 0 && c >= 0 && r < N && c < N) { m[r][c] = v ? 1 : 0; k[r][c] = z; } };
    for (const [r0, c0] of [[0, 0], [0, N - 7], [N - 7, 0]]) for (let r = -1; r < 8; r++) for (let c = -1; c < 8; c++) { const q = Math.max(Math.abs(r - 3), Math.abs(c - 3)); set(r0 + r, c0 + c, q !== 2 && q !== 4, 'F'); }
    for (let r = -2; r < 3; r++) for (let c = -2; c < 3; c++) set(22 + r, 22 + c, Math.max(Math.abs(r), Math.abs(c)) !== 1, 'A');
    for (let i = 8; i < N - 8; i++) { set(6, i, i % 2 === 0, 'T'); set(i, 6, i % 2 === 0, 'T'); }
    for (let i = 0; i < 9; i++) { if (!k[8][i]) set(8, i, 0, 'I'); if (!k[i][8]) set(i, 8, 0, 'I'); } for (let i = 0; i < 8; i++) { set(8, N - 1 - i, 0, 'I'); set(N - 1 - i, 8, 0, 'I'); }
    const put = msk => { let n = 0; for (let c = N - 1, up = true; c > 0; c -= 2, up = !up) { if (c === 6) c--; for (let i = 0; i < N; i++) { const r = up ? N - 1 - i : i; for (const cc of [c, c - 1]) if (!k[r][cc] || k[r][cc] === 'D' || k[r][cc] === 'E') { const q = n >> 3, b = q < all.length ? all[q] >> (7 - n % 8) & 1 : 0; k[r][cc] = q < L.b * L.d ? 'D' : 'E'; w[r][cc] = q < all.length ? q : -1; m[r][cc] = msk === null ? b : b ^ (MASK[msk](r, cc) === 0 ? 1 : 0); n++; } } }
      let f = L.f << 3 | (msk || 0), x = f << 10; for (let i = 14; i >= 10; i--) if (x >> i & 1) x ^= 0x537 << (i - 10); f = (f << 10 | x) ^ 0x5412; const g = i => f >> i & 1;
      for (let i = 0; i < 6; i++) m[i][8] = g(i); m[7][8] = g(6); m[8][8] = g(7); m[8][7] = g(8); for (let i = 9; i < 15; i++) m[8][14 - i] = g(i);
      for (let i = 0; i < 8; i++) m[8][N - 1 - i] = g(i); for (let i = 8; i < 15; i++) m[N - 15 + i][8] = g(i); m[N - 8][8] = 1; };
    const score = () => { let p = 0, dark = 0; const ln = a => { let run = 1; for (let i = 1; i <= N; i++) { if (i < N && a[i] === a[i - 1]) run++; else { if (run >= 5) p += run - 2; run = 1; } } const z = a.join(''); for (const q of ['10111010000', '00001011101']) for (let i = z.indexOf(q); i >= 0; i = z.indexOf(q, i + 1)) p += 40; };
      for (let i = 0; i < N; i++) { ln(m[i]); ln(m.map(r => r[i])); m[i].forEach(v => { dark += v; }); } for (let r = 0; r < N - 1; r++) for (let c = 0; c < N - 1; c++) if (m[r][c] === m[r][c + 1] && m[r][c] === m[r + 1][c] && m[r][c] === m[r + 1][c + 1]) p += 3; return p + 10 * Math.floor(Math.abs(dark / N / N * 100 - 50) / 5); };
    let best = mask; if (mask === undefined) { let lo = 1e9; for (let i = 0; i < 8; i++) { put(i); const q = score(); if (q < lo) { lo = q; best = i; } } }
    put(best); return { m, k, w, own, best, L, plain: () => { put(null); return m.map(r => r.slice()); } };
  }
  window.CS.qr = make;

  function draw(q, o) {
    const u = 10, P = 40, S = N * u + 2 * P, g = svg(S, S, { style: `max-width:${o.w || 380}px;touch-action:none`, 'aria-label': 'QR code' });
    g.append(s('rect', { x: 0, y: 0, width: S, height: S, fill: '#fff', rx: 8 }));
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) { const f = o.color(r, c); if (f) g.append(s('rect', { x: P + c * u, y: P + r * u, width: u + .3, height: u + .3, fill: f })); }
    return g;
  }

  /* 役割ごとに色をつける */
  add('qrparts', (el, t) => {
    const q = make('Hello from QR!', 'M'), CL = { F: ['#c2410c', '#fbd9c6'], A: ['#a21caf', '#f5d5f7'], T: ['#0b7a43', '#c9ecd8'], I: ['#8a6100', '#ffe9a8'], D: ['#1d4ed8', '#d5e0ff'], E: ['#44474d', '#e3e5e8'] };
    let on = ''; const v = h('div'), p = h('p', { class: 'msg' });
    el.append(h('div', { style: 'display:flex;flex-wrap:wrap;gap:18px;align-items:center' }, h('div', { style: 'flex:1 1 280px' }, v), h('div', { style: 'flex:1 1 240px' }, pick([['', t('all')], ...'FATIDE'.split('').map(x => [x, t('n' + x)])], '', x => { on = x; show(); }).el, p)));
    function show() { v.replaceChildren(draw(q, { color: (r, c) => { const k = q.k[r][c], b = q.m[r][c]; return !on ? (b ? '#111214' : null) : k === on ? CL[k][b ? 0 : 1] : (b ? '#c9ccd1' : null); } })); p.textContent = t('d' + (on || '0')); }
    show();
  });

  /* 切り口の比 1:1:3:1:1 */
  add('ratio', (el, t) => {
    const g = svg(680, 260, { 'aria-label': t('cap2') }), u = 22, ox = 130, oy = 20;
    g.append(s('rect', { x: ox - u, y: oy - u * .6, width: 9 * u, height: 8.2 * u, fill: '#fff' }));
    [[0, 7, '#111214'], [1, 5, '#fff'], [2, 3, '#111214']].forEach(([a, n, f]) => g.append(s('rect', { x: ox + a * u, y: oy + a * u, width: n * u, height: n * u, fill: f })));
    const cx = ox + 3.5 * u, cy = oy + 3.5 * u;
    [[0, 'lna'], [35, 'lnb'], [90, 'lng']].forEach(([a, c]) => { const z = a * Math.PI / 180, R = 3.5 * u / Math.max(Math.abs(Math.cos(z)), Math.abs(Math.sin(z))) + 16; g.append(line(cx - R * Math.cos(z), cy - R * Math.sin(z), cx + R * Math.cos(z), cy + R * Math.sin(z), c)); });
    const bar = (y, k, c, lab) => { let x = 400; g.append(txt(400, y - 8, lab, 's')); [1, 1, 3, 1, 1].forEach((n, i) => { g.append(s('rect', { x, y, width: n * k, height: 24, fill: i % 2 ? '#fff' : '#111214', stroke: '#111214' }), txt(x + n * k / 2, y + 42, n, 'm b')); x += n * k; }); g.append(line(392, y, 392, y + 24, c)); };
    bar(30, 22, 'lna', t('l1')); bar(110, 26.8, 'lnb', t('l2')); bar(190, 22, 'lng', t('l3'));
    el.append(g);
  });

  /* 汚して、直せるか */
  add('qrdirt', (el, t, api) => {
    let str = t('def'), lv = 'M', q, d, brush = false, used = new Set(); const v = h('div'), info = h('div', { 'aria-live': 'polite' });
    const inp = h('input', { type: 'text', value: str, maxlength: 24, 'aria-label': t('text') }); inp.addEventListener('input', () => { const x = make(inp.value, lv); if (inp.value && utf8(inp.value).length <= 24 && x) { str = inp.value; gen(); } else info.replaceChildren(h('p', { class: 'msg ng' }, t('long'))); });
    el.append(h('label', { class: 'sl', style: 'grid-template-columns:auto 1fr' }, h('span', {}, t('text')), inp), h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('level')), pick(['L', 'M', 'Q', 'H'].map(x => [x, x]), lv, x => { lv = x; gen(true); }).el, btn(t('blot'), blot, 'sm'), btn(t('clean'), () => { d.fill(0); show(); }, 'sm')), h('div', { style: 'display:flex;flex-wrap:wrap;gap:18px;align-items:center' }, h('div', { style: 'flex:1 1 280px' }, v), h('div', { style: 'flex:1 1 240px' }, info)));
    function gen(keep) { q = make(str, lv); if (!keep || !d) d = new Uint8Array(N * N); show(); }
    let seed = 1; const R = window.CS.rng(20);
    function blot() { const r0 = 9 + R() * 17, c0 = 9 + R() * 17, z = 2 + R() * 1.6; for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if ((r - r0) ** 2 + (c - c0) ** 2 < z * z) d[r * N + c] = 1; show(); }
    function at(e) { const g = v.firstChild, b = g.getBoundingClientRect(); if (!b.width) return null; const S = N * 10 + 80, x = ((e.clientX - b.left) / b.width * S - 40) / 10, y = ((e.clientY - b.top) / b.height * S - 40) / 10; return x >= 0 && y >= 0 && x < N && y < N ? [Math.floor(y), Math.floor(x)] : null; }
    const paint = e => { const p = at(e); if (!p) return; for (let r = p[0] - 1; r <= p[0]; r++) for (let c = p[1] - 1; c <= p[1]; c++) if (r >= 0 && c >= 0) d[r * N + c] = 1; show(); };
    v.addEventListener('pointerdown', e => { brush = true; paint(e); }); v.addEventListener('pointermove', e => { if (brush) paint(e); }); window.addEventListener('pointerup', () => { brush = false; });
    function show() {
      v.replaceChildren(draw(q, { color: (r, c) => d[r * N + c] ? '#7c4a21' : q.m[r][c] ? '#111214' : null }));
      const bad = q.L.b === 1 ? [new Set()] : [new Set(), new Set()], fin = [0, 0, 0]; let any = 0;
      for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (d[r * N + c]) { any = 1; if (!q.m[r][c]) { const w = q.w[r][c]; if (w >= 0) bad[q.own[w]].add(w); if (q.k[r][c] === 'F') fin[r > 14 ? 2 : c > 14 ? 1 : 0]++; } }
      const nb = bad.reduce((a, b) => a + b.size, 0), broke = fin.some(x => x > 5), ok = !broke && bad.every(b => b.size <= q.L.t), tot = q.L.b * (q.L.d + q.L.e);
      const bars = bad.map(b => { const W = 240, mx = q.L.t * 2, g = svg(W, 34, {}); g.append(box(0, 8, W, 14, 'bxs', 4), box(0, 8, Math.min(W, b.size / mx * W), 14, b.size > q.L.t ? 'bxr' : 'bxg', 4), line(W / 2, 2, W / 2, 28, 'ln')); return g; });
      info.replaceChildren(h('p', { class: 'msg' }, t('bad', { n: nb, t: tot, m: q.L.t * q.L.b })), ...bars, h('p', { class: 'msg ' + (ok ? 'ok' : 'ng') }, h('b', {}, !any ? t('clean0') : broke ? t('nofind') : ok ? t('yes') : t('no'))));
      if (any && nb && ok) api.done(0); if (any && !ok && !broke) { used.add(lv); } if (lv === 'H' && ok && nb > 13) api.done(1);
      if (broke) api.done(2);
    }
    gen();
  });

  add('qrmask', (el, t, api) => {
    let m = 0; const a = h('div', { style: 'flex:1 1 200px' }), b = h('div', { style: 'flex:1 1 200px' }), base = make('AAAAAAAAAAAAAAAA', 'L', 0), pl = base.plain();
    el.append(pick([0, 1, 2, 3, 4, 5, 6, 7].map(i => [i, String(i)]), 0, x => { m = x; show(); api.done(0); }).el, h('div', { style: 'display:flex;gap:14px;flex-wrap:wrap' }, h('div', { style: 'flex:1 1 200px' }, h('p', { class: 'lbl' }, t('before')), draw(base, { w: 300, color: (r, c) => pl[r][c] ? '#111214' : null })), a, b));
    function show() { const q = make('AAAAAAAAAAAAAAAA', 'L', m); a.replaceChildren(h('p', { class: 'lbl' }, t('mask')), draw(q, { w: 300, color: (r, c) => 'DE'.includes(q.k[r][c]) && MASK[m](r, c) === 0 ? '#ff4f00' : null })); b.replaceChildren(h('p', { class: 'lbl' }, t('after')), draw(q, { w: 300, color: (r, c) => q.m[r][c] ? '#111214' : null })); }
    show();
  });
})();
