/* 連合学習：直し方だけを集める、かたよった手元、ふくめんで足す、直し方から中身がもれる */
(() => {
  const { h, s, svg, txt, box, line, path, btn, slider, pick, rng } = window.CS;
  const read = (l, v) => h('span', { class: 'read' }, l, h('b', { class: 'mono' }, v));
  const gs = R => Math.sqrt(-2 * Math.log(1 - R())) * Math.cos(6.2832 * R());
  /* 本当の線：y = 0.7x + 1.2。5人が、せまい範囲だけを持っている */
  const R0 = rng(12), PH = [...Array(5)].map((_, k) => [...Array(12)].map(() => { const x = k * 1.8 + R0() * 2; return [x, .7 * x + 1.2 + gs(R0) * .55]; }));
  const grad = (w, D) => { let a = 0, b = 0; D.forEach(([x, y]) => { const e = w[0] * x + w[1] - y; a += e * x; b += e; }); return [a / D.length * 2, b / D.length * 2]; };
  const loss = w => PH.flat().reduce((q, [x, y]) => q + (w[0] * x + w[1] - y) ** 2, 0) / 60;
  const C = ['fa', 'fb', 'fg', 'fr', 'fs'], L = ['lna', 'lnb', 'lng', 'lnr', 'ln'];

  /* 1. 1周ずつ */
  window.CS.add('fedavg', (el, t, api) => {
    let w = [0, 4], loc = null, n = 0, step = 10; const view = h('div');
    const local = () => PH.map(D => { let q = [...w]; for (let i = 0; i < step; i++) { const g = grad(q, D); q = [q[0] - .004 * g[0], q[1] - .02 * g[1]]; } return q; });
    function draw() {
      const v = svg(480, 236, { 'aria-label': t('aria'), 'data-fit': 1 }), X = x => 30 + x * 46, Y = y => 214 - y * 22;
      v.append(line(24, 214, 468, 214, 'ln')); PH.forEach((D, k) => D.forEach(([x, y]) => v.append(s('circle', { cx: X(x), cy: Y(y), r: 4, class: C[k], opacity: .85 }))));
      const ln = (q, c) => v.append(line(X(0), Y(q[1]), X(9.4), Y(q[0] * 9.4 + q[1]), c)); if (loc) loc.forEach((q, k) => ln(q, L[k] + ' dash')); const g = s('g', { 'stroke-width': 4 }); g.append(line(X(0), Y(w[1]), X(9.4), Y(w[0] * 9.4 + w[1]), 'ln')); v.append(g);
      const e = loss(w);
      view.replaceChildren(v, h('div', { class: 'reads' }, read(t('kai'), n), read(t('zure'), e.toFixed(2)), read(t('sou'), t('sokai', { n: n * 5 }))), h('p', { class: 'msg' }, loc ? t('s_loc') : n === 0 ? t('s0') : e < .5 ? t('s_ok') : t('s_go')));
      if (n > 0 && !loc) { if (e < .5) { api.done(0); if (n <= 12) api.done(1); } }
    }
    const one = () => { if (!loc) { loc = local(); } else { w = [0, 1].map(i => loc.reduce((a, q) => a + q[i], 0) / 5); loc = null; n++; } draw(); };
    el.append(slider(t('tema'), 1, 60, 1, step, v => t('do', { n: v }), v => { step = v; w = [0, 4]; loc = null; n = 0; draw(); }).el, h('div', { class: 'row' }, btn(t('susumu'), one), btn(t('juu'), () => { if (loc) one(); for (let i = 0; i < 10 && loss(w) >= .5; i++) { loc = local(); one(); } draw(); }), btn(t('hajime'), () => { w = [0, 4]; loc = null; n = 0; draw(); })), view); draw();
  });

  /* 2. ふくめんをつけて、足す */
  window.CS.add('masksum', (el, t, api) => {
    const V = [12, -5, 8, 3], N = 4; let seed = 1, show = false, drop = false; const view = h('div');
    function draw() {
      const R = rng(seed * 31), M = {}; for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) M[i + '' + j] = Math.floor(R() * 199) - 99;
      const sent = V.map((x, i) => x + [0, 1, 2, 3].reduce((a, j) => j === i ? a : a + (i < j ? M[i + '' + j] : -M[j + '' + i]), 0)), v = svg(480, 236, { 'aria-label': t('aria'), 'data-fit': 1 }), use = drop ? [0, 1, 2] : [0, 1, 2, 3];
      V.forEach((x, i) => { const y = 8 + i * 48, off = drop && i === 3; v.append(box(10, y, 118, 38, 'bx ' + (off ? 'bxs' : 'bxb')), txt(69, y + 24, t('hito', { n: i + 1 }) + (show ? '：' + (x > 0 ? '+' : '') + x : '：？'), 'm s')); if (!off) v.append(window.CS.arrow(132, y + 19, 296, y + 19, 'ln'), txt(212, y + 13, (sent[i] > 0 ? '+' : '') + sent[i], 'm mono b')); });
      const tot = use.reduce((a, i) => a + sent[i], 0), tr = use.reduce((a, i) => a + V[i], 0); v.append(box(304, 40, 166, 116, 'bx bxa'), txt(387, 72, t('atsume'), 'm s'), txt(387, 112, (tot > 0 ? '+' : '') + tot, 'm mono xl'), txt(387, 142, t('goukei'), 'm s'));
      v.append(txt(10, 226, show ? t('kotae', { n: tr }) : '', 's'));
      view.replaceChildren(v, h('p', { class: 'msg' }, drop ? t('s_drop') : show ? t('s_show') : t('s0')));
    }
    el.append(h('div', { class: 'row' }, btn(t('mata'), () => { seed++; api.done(0); draw(); }), btn(t('mise'), () => { show = !show; draw(); }), btn(t('nuke'), () => { drop = !drop; if (drop) api.done(1); draw(); })), view); draw();
  });

  /* 3. 手元のデータが、かたよっていると（3種類を見分ける AI を、本当に学ばせる） */
  const CT = [[-1, -.6], [1, -.6], [.1, .9]], MAIN = [0, 1, 2, 0, 1, 2], KEEP = {};
  function world(sk) { const R = rng(5), pt = c => [CT[c][0] + gs(R) * .55, CT[c][1] + gs(R) * .55, c]; return { D: MAIN.map(m => [...Array(30)].map(() => pt(R() < sk ? m : Math.floor(R() * 3)))), T: [...Array(300)].map((_, i) => pt(i % 3)) }; }
  const prob = (w, x) => { const z = [0, 1, 2].map(c => w[c * 3] * x[0] + w[c * 3 + 1] * x[1] + w[c * 3 + 2]), m = Math.max(...z), e = z.map(q => Math.exp(q - m)), a = e[0] + e[1] + e[2]; return e.map(q => q / a); };
  function train(sk, lo, np) {
    const key = [sk, lo, np].join(); if (KEEP[key]) return KEEP[key]; const { D, T } = world(sk); let w = Array(9).fill(0); const acc = [];
    for (let r = 0; r < 20; r++) {
      const qs = [...Array(np)].map((_, i) => D[(r * np + i) % 6]).map(d => { const q = [...w]; for (let i = 0; i < lo; i++) { const g = Array(9).fill(0); d.forEach(x => { const p = prob(q, x); for (let c = 0; c < 3; c++) { const e = p[c] - (x[2] === c); g[c * 3] += e * x[0]; g[c * 3 + 1] += e * x[1]; g[c * 3 + 2] += e; } }); for (let j = 0; j < 9; j++) q[j] -= g[j] / d.length; } return q; });
      w = w.map((_, j) => qs.reduce((a, q) => a + q[j], 0) / np); acc.push(T.filter(x => { const p = prob(w, x); return p.indexOf(Math.max(...p)) === x[2]; }).length / 3);
    }
    return KEEP[key] = { acc, D };
  }
  window.CS.add('skewfed', (el, t, api) => {
    let sk = 0, np = 1; const view = h('div');
    function draw(u) {
      const { acc, D } = train(sk, 20, np), v = svg(480, 236, { 'aria-label': t('aria'), 'data-fit': 1 }), X = r => 48 + r * 21.4, Y = q => 128 - (Math.max(40, q) - 40) / 60 * 112;
      for (const q of [40, 70, 100]) v.append(line(48, Y(q), 470, Y(q), 'lns'), txt(44, Y(q) + 4, q + '%', 'e s')); let d = ''; acc.forEach((q, i) => { d += `${i ? 'L' : 'M'}${X(i)} ${Y(q).toFixed(1)}`; }); v.append(path(d, 'lna')); acc.forEach((q, i) => v.append(s('circle', { cx: X(i), cy: Y(q), r: 3, class: 'fa' }))); for (const r of [1, 5, 10, 15, 20]) v.append(txt(X(r - 1), 146, r, 'm s'));
      D.forEach((d, k) => { const x = 20 + k * 76; v.append(txt(x + 32, 228, t('hito', { n: k + 1 }), 'm s')); [0, 1, 2].forEach(c => { const n = d.filter(q => q[2] === c).length / 30; v.append(s('rect', { x: x + c * 22, y: 212 - n * 48, width: 20, height: Math.max(1, n * 48), class: ['fa', 'fb', 'fg'][c] })); }); });
      const low = Math.min(...acc.slice(8)), jit = low < 90, late = acc.slice(0, 2).some(q => q < 80);
      view.replaceChildren(v, h('div', { class: 'reads' }, read(t('sai'), Math.round(acc[19]) + '%'), read(t('low'), Math.round(low) + '%')), h('p', { class: 'msg' }, sk < .3 ? t('s_same') : jit || late ? t('s_skew') : t('s_many')));
      if (u) { if (sk >= .9 && jit) api.done(0); if (sk >= .9 && !jit && !late) api.done(1); }
    }
    el.append(slider(t('kata'), 0, 1, .1, sk, v => Math.round(v * 100) + '%', v => { sk = v; draw(1); }).el, slider(t('nin'), 1, 6, 1, np, v => t('dai', { n: v }), v => { np = v; draw(1); }).el, view); draw();
  });

  /* 4. 直し方から、もとの絵が見える */
  const PX = ['00111100011001100110011001100110011001100110011001100110001111 00', '00011000001110000001100000011000000110000001100000011000001111 00', '00111100011001100000011000001100000110000011000001100000011111 10', '00111100011001100000011000011100000001100000011001100110001111 00', '00001100000111000010110001001100011111100000110000001100000011 00', '01111110011000000110000001111100000001100000011001100110001111 00', '00111100011000000110000001111100011001100110011001100110001111 00', '01111110000001100000110000011000000110000011000000110000001100 00', '01100110111111111111111111111111011111100011110000011000000000 00', '00011000001111000111111011111111000110000001100000011000000110 00'].map(q => [...q.replace(/ /g, '')].map(Number));
  window.CS.add('gradpeek', (el, t, api) => {
    let n = 1, nz = 0; const view = h('div'), one = PX[8];
    function draw(u) {
      const R = rng(9), use = [one]; while (use.length < n) use.push(PX[Math.floor(R() * PX.length)]); const g = one.map((_, i) => use.reduce((a, p, k) => a + p[i] * (k ? .5 + R() * .5 : .9), 0) / n + gs(R) * nz), lo = Math.min(...g), hi = Math.max(...g), z = g.map(q => (q - lo) / (hi - lo || 1));
      const v = svg(480, 220, { 'aria-label': t('aria'), 'data-fit': 1, 'shape-rendering': 'crispEdges' }), q = 22; const pic = (a, x0) => a.forEach((c, i) => { const k = Math.round(24 + c * 220); v.append(s('rect', { x: x0 + i % 8 * q, y: 26 + (i / 8 | 0) * q, width: q, height: q, style: `fill:rgb(${k},${k},${k})` })); });
      pic(one, 30); pic(z, 274); v.append(txt(118, 18, t('moto'), 'm s'), txt(362, 18, t('naoshi'), 'm s'), window.CS.arrow(214, 114, 264, 114, 'ln'));
      const m = a => a.reduce((x, y) => x + y, 0) / 64, ma = m(one), mb = m(z); let ab = 0, aa = 0, bb = 0; for (let i = 0; i < 64; i++) { ab += (one[i] - ma) * (z[i] - mb); aa += (one[i] - ma) ** 2; bb += (z[i] - mb) ** 2; } const r = Math.max(0, ab / Math.sqrt(aa * bb));
      view.replaceChildren(v, h('div', { class: 'reads' }, read(t('nite'), Math.round(r * 100) + '%')), h('p', { class: 'msg' }, r > .85 ? t('s_see') : r > .45 ? t('s_half') : t('s_safe')));
      if (u) { if (n >= 10) api.done(0); if (r < .3) api.done(1); }
    }
    el.append(slider(t('mai'), 1, 30, 1, n, v => t('mm', { n: v }), v => { n = v; draw(1); }).el, slider(t('zatsu'), 0, 1, .05, nz, v => Math.round(v * 100) + '%', v => { nz = v; draw(1); }).el, view); draw();
  });
})();
