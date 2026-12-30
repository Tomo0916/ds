/* 技術の紹介「動画圧縮」。w/jpeg.js の小さな画像の符号化を使う */
(() => {
  const { add, h, s, svg, txt, box, line, path, btn, pick, slider, rng } = window.CS, J = window.CS.jpeg, W = 96, H = 64, B = 16;
  /* 横に長い景色。x は小数でもよい */
  function land(x, y) {
    if (Math.hypot(x - 78, y - 13) < 7) return 252; const m = 42 - 12 * Math.sin(x / 15 + .6) - 4 * Math.sin(x / 5.3);
    if (y > m) return 95 + 24 * Math.sin(x / 2.9 + y / 7) + 14 * Math.sin(y / 2.3 + x / 9) - (y - m) * .6; return 205 - y * 1.1 + 9 * Math.sin(x / 13);
  }
  const KIND = {
    still: () => (x, y, f) => { const d = Math.hypot(x - 30 - f * .6, y - 50); return d < 5 ? 30 : land(x, y); },
    pan: () => (x, y, f) => land(x + f * 3, y + (f % 2)),
    conf: () => { const r = rng(9), P = Array.from({ length: 220 }, () => [r() * W, r() * H, 1.5 + r() * 3.5, r() * 6.3, r() > .5 ? 245 : 25]); return (x, y, f) => { let v = land(x, y); for (const [a, b, sp, ph, c] of P) { const X = a + 3 * Math.sin(ph + f * 1.9), Y = (b + f * sp) % H; if (Math.abs(x - X) < 1.5 && Math.abs(y - Y) < 1.2) v = c; } return v; }; }
  };
  const frame = (fn, f) => Float64Array.from({ length: W * H }, (_, i) => Math.max(0, Math.min(255, Math.round(fn(i % W, Math.floor(i / W), f)))));
  const at = (p, x, y) => p[Math.max(0, Math.min(H - 1, y)) * W + Math.max(0, Math.min(W - 1, x))];
  const sad = (c, p, bx, by, dx, dy, lim) => { let v = 0; for (let y = 0; y < B; y++) { for (let x = 0; x < B; x++) v += Math.abs(c[(by + y) * W + bx + x] - at(p, bx + x + dx, by + y + dy)); if (v >= lim) return v; } return v; };
  function best(c, p, bx, by, R) { let o = [0, 0, sad(c, p, bx, by, 0, 0, Infinity)]; for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) { const v = sad(c, p, bx, by, dx, dy, o[2]); if (v < o[2]) o = [dx, dy, v]; } return o; }
  /* mode 0: まるごと、1: 前のコマとの差、2: 動きを探して差。戻り値は復元した絵とバイト数 */
  function enc(c, p, mode, q) {
    if (!mode || !p) return J.codec(c, W, H, q); const pr = new Float64Array(W * H); let mv = 0;
    for (let by = 0; by < H; by += B) for (let bx = 0; bx < W; bx += B) { const [dx, dy] = mode === 2 ? best(c, p, bx, by, 6) : [0, 0]; if (mode === 2) mv += dx || dy ? 1.2 : .2; for (let y = 0; y < B; y++) for (let x = 0; x < B; x++) pr[(by + y) * W + bx + x] = at(p, bx + x + dx, by + y + dy); }
    const r = J.codec(c.map((v, i) => v - pr[i] + 128), W, H, q); return { px: r.px.map((v, i) => Math.max(0, Math.min(255, v - 128 + pr[i]))), bytes: r.bytes + Math.ceil(mv) };
  }
  window.CS.video = { KIND, frame, enc, best };

  add('gop', (el, t, api) => {
    const N = 8, F = {}, C = {}; let k = 'still', m = 0; const out = h('div'), msg = h('p', { class: 'msg', 'aria-live': 'polite' }), seen = {};
    const fr = x => F[x] || (F[x] = (fn => Array.from({ length: N }, (_, f) => frame(fn, f)))(KIND[x]()));
    const run = (x, q) => { const key = x + q; if (!C[key]) { let p = null; C[key] = fr(x).map(c => { const r = enc(c, p, q, 60); p = r.px; return r; }); } return C[key]; };
    function draw(u) {
      const R = run(k, m), base = run(k, 0), tot = a => a.reduce((x, y) => x + y.bytes, 0), mx = Math.max(...base.map(r => r.bytes), ...R.map(r => r.bytes)), g = svg(720, 190, { 'aria-label': t('res', { b: tot(R), a: tot(base), p: Math.round(tot(R) / tot(base) * 100) }) }), w = 90;
      R.forEach((r, i) => { const hh = r.bytes / mx * 120; g.append(box(i * w + 8, 150 - hh, w - 16, hh, m && i ? 'bxb' : 'bxa', 3), txt(i * w + w / 2, 142 - hh, r.bytes, 'm mono s'), txt(i * w + w / 2, 172, t('f', { n: i + 1 }), 'm s')); }); g.append(line(0, 150, 720, 150, 'lns'));
      out.replaceChildren(h('div', { style: 'display:grid;grid-template-columns:repeat(8,1fr);gap:4px' }, ...R.map((r, i) => J.img(r.px.map(Math.round), W, H, t('f', { n: i + 1 })))), g);
      msg.textContent = t('res', { b: tot(R), a: tot(base), p: Math.round(tot(R) / tot(base) * 100) });
      if (!u) return; seen[k + m] = 1; if (seen.still1) api.done(0); if (seen.pan1 && seen.pan2) api.done(1); if (seen.conf2) api.done(2);
    }
    el.append(h('p', { class: 'lbl' }, t('scene')), pick(['still', 'pan', 'conf'].map(x => [x, t(x)]), k, v => { k = v; draw(1); }).el, h('p', { class: 'lbl' }, t('how')), pick([0, 1, 2].map(x => [x, t('m' + x)]), m, v => { m = v; draw(1); }).el, out, msg); draw();
  });

  add('motion', (el, t, api) => {
    const fn = (x, y, f) => { const X = x - 26 - f * 9, Y = y - 34 + f * 4; if (Math.hypot(X, Y) < 10) return 40 + 170 * ((Math.floor((X + 30) / 5) + Math.floor((Y + 30) / 5)) % 2); return land(x, y); };
    const P = frame(fn, 0), C = frame(fn, 1), bx = 28, by = 22; let dx = 0, dy = 0; const view = h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,190px),1fr));gap:12px;align-items:end' }), msg = h('p', { class: 'msg', 'aria-live': 'polite' });
    const s1 = slider(t('dx'), -14, 14, 1, 0, v => String(v).replace('-', '−'), v => { dx = v; draw(); }), s2 = slider(t('dy'), -10, 10, 1, 0, v => String(v).replace('-', '−'), v => { dy = v; draw(); });
    const pic = (px, l, x, y, c) => h('div', {}, h('p', { class: 'lbl' }, l), h('div', { style: 'position:relative' }, J.img(px, W, H, l), h('span', { style: `position:absolute;left:${x / W * 100}%;top:${y / H * 100}%;width:${B / W * 100}%;height:${B / H * 100}%;outline:3px solid var(--${c})` })));
    function draw() {
      const v = sad(C, P, bx, by, dx, dy, Infinity) / 256, r = new Float64Array(256); for (let y = 0; y < B; y++) for (let x = 0; x < B; x++) r[y * B + x] = Math.max(0, Math.min(255, Math.round(128 + C[(by + y) * W + bx + x] - at(P, bx + x + dx, by + y + dy))));
      view.replaceChildren(pic(P, t('prev'), bx + dx, by + dy, 'blue'), pic(C, t('cur'), bx, by, 'acc'), h('div', { style: 'max-width:150px' }, h('p', { class: 'lbl' }, t('diff')), J.img(r, B, B, t('diff'))));
      msg.className = 'msg' + (v < 1 ? ' ok' : ''); msg.textContent = t(v < 1 ? 'hit' : 'now', { v: v.toFixed(1) }); if (v < 1) api.done(0);
    }
    el.append(view, s1.el, s2.el, h('div', { class: 'row' }, btn(t('auto'), () => { const b = best(C, P, bx, by, 10); s1.set(b[0]); s2.set(b[1]); draw(); })), msg); draw();
  });

  add('ipb', (el, t) => {
    const g = svg(720, 210, { 'aria-label': t('title') }), T = 'IBBPBBPI', w = 88, X = i => 12 + i * w;
    const arc = (a, b, c, f, up) => { const x1 = X(a) + 36, x2 = X(b) + 36, y = up ? 66 : 128, q = up ? 66 - 14 - Math.abs(a - b) * 9 : 128 + 14 + Math.abs(a - b) * 9; g.append(path(`M${x1} ${y}Q${(x1 + x2) / 2} ${q} ${x2} ${y}`, c, { fill: 'none' }), s('circle', { cx: x2, cy: y, r: 4, class: f })); };
    arc(0, 3, 'lna', 'fa', true); arc(3, 6, 'lna', 'fa', true); [[1, 0], [1, 3], [2, 0], [2, 3], [4, 3], [4, 6], [5, 3], [5, 6]].forEach(([b, a]) => arc(a, b, 'lnb', 'fb', false));
    [...T].forEach((c, i) => g.append(box(X(i), 66, 72, 62, c === 'I' ? 'bxk' : c === 'P' ? 'bxa' : 'bxb', 6), txt(X(i) + 36, 104, c, 'm b l' + (c === 'I' ? ' inv' : ''))));
    g.append(txt(12, 200, t('time'), 's')); el.append(g);
  });
})();
