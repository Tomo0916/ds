/* 技術の紹介「ロボット掃除機」：車輪だけの見当、つぶで場所をしぼる、地図を作る */
(() => {
  const { add, h, s, svg, txt, line, path, btn, pick, slider, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), gas = r => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
  const seg = (a, b, q, w) => s('line', { x1: a, y1: b, x2: q, y2: w, style: 'stroke:var(--line);stroke-width:7;stroke-linecap:round' }), bot = (S, x, y, a, c, r) => S.append(s('circle', { cx: x, cy: y, r: r || 13, style: `fill:var(${c});stroke:var(--card);stroke-width:2.5` }), s('line', { x1: x, y1: y, x2: x + Math.cos(a) * (r || 13), y2: y + Math.sin(a) * (r || 13), style: 'stroke:var(--card);stroke-width:3' }));

  /* 車輪の回転だけで場所を計算すると、小さなずれがたまる */
  add('odometry', (el, t, api) => {
    let e = 1, n = 1; const view = h('div'), W = [[80, 70], [640, 70], [640, 130], [80, 130], [80, 190], [640, 190], [640, 250], [80, 250], [80, 70]];
    el.append(slider(t('err'), 0, 5, .5, e, v => t('pc', { n: v }), v => { e = v; draw(); }).el, slider(t('lap'), 1, 5, 1, n, v => t('ln', { n: v }), v => { n = v; draw(); }).el, view);
    function draw() {
      const S = svg(720, 330, { 'aria-label': t('aria') }), r = rng(12); S.append(s('rect', { x: 30, y: 26, width: 660, height: 276, rx: 6, style: 'fill:var(--soft);stroke:var(--line);stroke-width:4' })); let x = W[0][0], y = W[0][1], da = 0; const P = [[x, y]], bias = e / 100 * .9;
      for (let k = 0; k < n; k++) for (let i = 1; i < W.length; i++) { const L = Math.hypot(W[i][0] - W[i - 1][0], W[i][1] - W[i - 1][1]), a = Math.atan2(W[i][1] - W[i - 1][1], W[i][0] - W[i - 1][0]), m = Math.max(1, Math.round(L / 40)); for (let q = 0; q < m; q++) { da += (bias * .35 + gas(r) * e / 100 * .5) * .35; const l = L / m * (1 + gas(r) * e / 100); x += Math.cos(a + da) * l; y += Math.sin(a + da) * l; P.push([x, y]); } }
      S.append(path('M' + W.map(p => p.join(',')).join('L'), 'ln dash')); S.append(path('M' + P.map(p => p.map(v => v.toFixed(1)).join(',')).join('L'), 'ln lna')); S.lastChild.style.opacity = .8; bot(S, W[0][0], W[0][1], 0, '--ok'); bot(S, x, y, da, '--acc');
      const d = Math.hypot(x - W[0][0], y - W[0][1]) / 100, len = W.slice(1).reduce((q, p, i) => q + Math.hypot(p[0] - W[i][0], p[1] - W[i][1]), 0) * n / 100; if (e === 1 && n === 5) api.done(0); if (e === 0) api.done(1);
      const lg = (c, k) => h('span', { style: 'display:inline-flex;align-items:center;gap:6px;margin-right:14px' }, h('i', { style: `width:14px;height:14px;border-radius:50%;background:var(${c})` }), t(k));
      view.replaceChildren(h('div', { class: 'read' }, rd(t('run'), t('m', { n: len.toFixed(0) })), rd(t('gap'), t('m', { n: d.toFixed(1) }), d > .5 ? 'ng' : 'ok')), S, h('p', { class: 'lbl' }, lg('--ok', 'real'), lg('--acc', 'think')), h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, t(e ? d > 1 ? 's1' : 's0' : 's2')));
    }
    draw();
  });

  /* 部屋の壁（cm ではなく図の座標） */
  const WALL = [[40, 40, 680, 40], [680, 40, 680, 320], [680, 320, 40, 320], [40, 320, 40, 40], [260, 40, 260, 180], [440, 320, 440, 170], [440, 170, 540, 170], [100, 240, 170, 240], [170, 240, 170, 320]];
  const ray = (x, y, a, M) => { let b = M || 900; const c = Math.cos(a), d = Math.sin(a); for (const [p, q, u, v] of WALL) { const ex = u - p, ey = v - q, k = c * ey - d * ex; if (Math.abs(k) < 1e-9) continue; const T = ((p - x) * ey - (q - y) * ex) / k, U = ((p - x) * d - (q - y) * c) / k; if (T > 0 && U >= 0 && U <= 1 && T < b) b = T; } return b; }, free = (x, y, m) => x > 40 + m && x < 680 - m && y > 40 + m && y < 320 - m && WALL.every(([p, q, u, v]) => { const L = (u - p) ** 2 + (v - q) ** 2, k = Math.max(0, Math.min(1, ((x - p) * (u - p) + (y - q) * (v - q)) / L)); return Math.hypot(x - p - k * (u - p), y - q - k * (v - q)) > m; });
  const DIR = [-Math.PI / 2, 0, Math.PI / 2, Math.PI], AN = [0, 1, 2, 3, 4, 5, 6, 7].map(i => i * Math.PI / 4);
  const pad = (go, t) => h('div', { class: 'row' }, ...['↑', '→', '↓', '←'].map((c, i) => btn(c, () => go(i), 'sm')));
  window.CS.robotWorld = { ray, free };

  add('particles', (el, t, api) => {
    let r, X, P, mv, got; const view = h('div'), N = 400, reset = () => { r = rng(8); X = [120, 120]; P = Array.from({ length: N }, () => rand()); mv = 0; got = false; }, rand = () => { let q; do q = [40 + r() * 640, 40 + r() * 280]; while (!free(q[0], q[1], 14)); return q; };
    const sense = () => { const Z = AN.map(a => ray(X[0], X[1], a) + gas(r) * 6), w = P.map(p => { if (!free(p[0], p[1], 6)) return 0; let e = 0; AN.forEach((a, i) => { e += Math.min(9, ((ray(p[0], p[1], a) - Z[i]) / 22) ** 2); }); return Math.exp(-e / 2.4) + 1e-9; }), sum = w.reduce((a, b) => a + b, 0), Q = []; let u = r() / N, c = 0, k = 0; for (let i = 0; i < N; i++) { while (k < N - 1 && c + w[k] / sum < u) c += w[k++] / sum; Q.push(P[k].slice()); u += 1 / N; } P = Q.map((p, i) => i % 25 === 0 ? rand() : p); }, go = i => { const [c, d] = [Math.cos(DIR[i]), Math.sin(DIR[i])]; let l = 40; while (l > 0 && !free(X[0] + c * l, X[1] + d * l, 16)) l -= 5; X = [X[0] + c * l, X[1] + d * l]; P = P.map(p => [p[0] + c * l + gas(r) * 5, p[1] + d * l + gas(r) * 5]); mv++; sense(); draw(); };
    const est = () => { let b = 0, bn = -1; P.forEach((p, i) => { const n = P.filter(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < 28).length; if (n > bn) { bn = n; b = i; } }); const C = P.filter(q => Math.hypot(q[0] - P[b][0], q[1] - P[b][1]) < 28); return [C.reduce((a, q) => a + q[0], 0) / C.length, C.reduce((a, q) => a + q[1], 0) / C.length, bn / N]; };
    reset(); el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('move')), pad(go, t)), h('div', { class: 'row' }, btn(t('auto'), () => { [1, 1, 2, 2, 1, 1, 1, 0].forEach(go); }, 'primary'), btn(t('lift'), () => { X = Math.hypot(X[0] - 600, X[1] - 90) > 150 ? [600, 90] : [90, 280]; lifted = true; draw(); }), btn(t('clear'), () => { reset(); lifted = false; draw(); }, 'sm')), view); let lifted = false;
    function draw() {
      const S = svg(720, 360, { 'aria-label': t('aria') }), q = est(), ok = q[2] > .55 && Math.hypot(q[0] - X[0], q[1] - X[1]) < 30, G = s('g', {}); S.append(s('rect', { x: 40, y: 40, width: 640, height: 280, style: 'fill:var(--soft)' })); WALL.forEach(w => S.append(seg(...w))); AN.forEach(a => { const l = ray(X[0], X[1], a); S.append(line(X[0], X[1], X[0] + Math.cos(a) * l, X[1] + Math.sin(a) * l, 'lns')); });
      P.forEach(p => G.append(s('circle', { cx: p[0].toFixed(1), cy: p[1].toFixed(1), r: 3.4, style: 'fill:var(--acc);opacity:.6' }))); S.append(G); bot(S, X[0], X[1], 0, '--ok', 11); if (ok) { got = true; api.done(0); if (lifted) api.done(1); }
      view.replaceChildren(h('div', { class: 'read' }, rd(t('moves'), t('kn', { n: mv })), rd(t('sure'), Math.round(q[2] * 100) + '%', ok ? 'ok' : '')), S, h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, t(!mv ? 's0' : ok ? lifted ? 's3' : 's2' : lifted ? 's4' : 's1')));
    }
    draw();
  });

  add('mapping', (el, t, api) => {
    const K = 16, W = 44, H = 21; let X, M, r, off, fix = 0, tr; const view = h('div'), reset = () => { r = rng(6); X = [120, 110]; M = new Float32Array(W * H); off = [0, 0]; tr = [[120, 110]]; scan(); }, cell = (x, y) => { const i = Math.floor((x - 8) / K), j = Math.floor((y - 12) / K); return i < 0 || j < 0 || i >= W || j >= H ? -1 : j * W + i; };
    const scan = () => { for (let a = 0; a < 72; a++) { const g = a * Math.PI / 36, L = ray(X[0], X[1], g, 230), hit = L < 230, l = L + gas(r) * 4, o = [X[0] + off[0], X[1] + off[1]]; for (let q = 0; q < l - 10; q += 8) { const c = cell(o[0] + Math.cos(g) * q, o[1] + Math.sin(g) * q); if (c >= 0) M[c] = Math.max(-4, M[c] - .35); } if (hit) { const c = cell(o[0] + Math.cos(g) * l, o[1] + Math.sin(g) * l); if (c >= 0) M[c] = Math.min(4, M[c] + 1); } } };
    /* 新しく見えた壁を、もうかいた地図の上で少しずつずらし、いちばんよく重なる場所を選ぶ */
    const val = (x, y) => { const u = (x - 8) / K - .5, v = (y - 12) / K - .5, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j; if (i < 0 || j < 0 || i >= W - 1 || j >= H - 1) return 0; const q = k => Math.max(0, M[k]); return (q(j * W + i) * (1 - a) + q(j * W + i + 1) * a) * (1 - b) + (q(j * W + W + i) * (1 - a) + q(j * W + W + i + 1) * a) * b; };
    const match = () => { const R = []; for (let a = 0; a < 72; a++) { const g = a * Math.PI / 36, L = ray(X[0], X[1], g, 230); if (L < 230) R.push([Math.cos(g) * (L + gas(r) * 4), Math.sin(g) * (L + gas(r) * 4)]); } let b = [-1, 0, 0]; for (let u = -18; u <= 18; u += 3) for (let v = -18; v <= 18; v += 3) { let e = -.012 * Math.hypot(u, v) * R.length / 10; R.forEach(q => { e += Math.min(2, val(X[0] + off[0] + u + q[0], X[1] + off[1] + v + q[1])); }); if (e > b[0]) b = [e, u, v]; } off = [off[0] + b[1], off[1] + b[2]]; };
    const go = i => { const [c, d] = [Math.cos(DIR[i]), Math.sin(DIR[i])]; let l = 40; while (l > 0 && !free(X[0] + c * l, X[1] + d * l, 16)) l -= 5; X = [X[0] + c * l, X[1] + d * l]; off = [off[0] + l * .06 * (Math.abs(d) + .4) + gas(r) * l * .03, off[1] + l * .05 * Math.abs(c) + gas(r) * l * .03]; tr.push(X.slice()); if (fix) match(); scan(); };
    reset(); el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('how')), pick([[0, t('h0')], [1, t('h1')]], 0, v => { fix = v; reset(); draw(); }).el), h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('move')), pad(i => { go(i); draw(); }, t)), h('div', { class: 'row' }, btn(t('auto'), () => { reset(); [2, 2, 1, 1, 1, 2, 2, 1, 0, 0, 0, 1, 1, 0, 0, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 3, 3, 0, 1, 0, 0, 0, 3, 3, 3, 3, 3, 2, 2, 3, 3, 3, 3, 3, 0, 0].forEach(go); draw(); api.done(fix); }, 'primary'), btn(t('clear'), () => { reset(); draw(); }, 'sm')), view);
    function draw() {
      const S = svg(720, 360, { 'aria-label': t('aria') }); let wl = 0, fr = 0; for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const v = M[j * W + i], a = Math.min(1, Math.abs(v) / 2); if (v > .8) wl++; if (v < -.5) fr++; S.append(s('rect', { x: 8 + i * K, y: 12 + j * K, width: K - 1, height: K - 1, style: `fill:${v > .2 ? `color-mix(in srgb,var(--ink) ${Math.round(a * 100)}%,var(--card))` : v < -.2 ? `color-mix(in srgb,var(--blue) ${Math.round(8 + a * 22)}%,var(--card))` : 'color-mix(in srgb,var(--ink) 14%,var(--card))'}` })); }
      if (off[0] || off[1]) bot(S, X[0], X[1], 0, '--ok', 10); bot(S, X[0] + off[0], X[1] + off[1], 0, '--acc', 10);
      view.replaceChildren(h('div', { class: 'read' }, rd(t('drift'), t('cm', { n: Math.round(Math.hypot(...off)) }), Math.hypot(...off) > 20 ? 'ng' : 'ok')), S, h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, t(tr.length < 8 ? 's0' : fix ? 's2' : 's1')));
    }
    draw();
  });
})();
