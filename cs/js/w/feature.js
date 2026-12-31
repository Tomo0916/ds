/* 講座：データを、機械が読める形にする */
(() => {
  const { h, s, svg, txt, line, path, btn, slider, pick, rng } = window.CS;
  const read = (a, b) => h('div', { class: 'read' }, h('span', {}, a), h('b', {}, b));
  const dot = (x, y, r, c) => s('circle', { cx: x, cy: y, r, class: c });
  /* 最小二乗法。計算がこわれないように、ごく小さな重しを足す */
  function fit(X, y) { const p = X[0].length, A = Array.from({ length: p }, () => Array(p + 1).fill(0)); X.forEach((r, k) => { for (let i = 0; i < p; i++) { for (let j = 0; j < p; j++) A[i][j] += r[i] * r[j]; A[i][p] += r[i] * y[k]; } }); for (let i = 0; i < p; i++) A[i][i] += 1e-6; for (let i = 0; i < p; i++) { let b = i; for (let r = i + 1; r < p; r++) if (Math.abs(A[r][i]) > Math.abs(A[b][i])) b = r;[A[i], A[b]] = [A[b], A[i]]; for (let r = 0; r < p; r++) if (r !== i) { const f = A[r][i] / A[i][i]; if (f) for (let j = i; j <= p; j++) A[r][j] -= f * A[i][j]; } } return A.map((r, i) => r[p] / r[i]); }
  const dotp = (w, r) => w.reduce((a, v, i) => a + v * r[i], 0), mae = (w, X, y) => X.reduce((a, r, i) => a + Math.abs(dotp(w, r) - y[i]), 0) / y.length;
  const gauss = R => Math.sqrt(-2 * Math.log(1 - R())) * Math.cos(6.2832 * R());

  /* 1. 番号のつけ方で、答えが変わる */
  window.CS.add('ftcode', (el, t, api) => {
    const P = [900, 650, 1800, 780, 1300], view = h('div'), R = rng(Date.now() % 88813); let ord = [0, 1, 2, 3, 4], m = 'num', u = false, n = 0;
    function draw() {
      const g = svg(480, 226, { 'data-fit': 1, 'aria-label': t('aria') }), X = i => 84 + i * 88, Y = v => 172 - v * .075, xs = ord.map((_, i) => i), y = ord.map(k => P[k]);
      const w = fit(xs.map(i => m === 'num' ? [1, i] : xs.map(j => +(i === j))), y), pr = xs.map(i => m === 'num' ? w[0] + w[1] * i : w[i]);
      for (const v of [0, 1000, 2000]) g.append(line(44, Y(v), 466, Y(v), v ? 'ln dash' : 'ln'), txt(40, Y(v) + 4, v.toLocaleString('en-US'), 'e s'));
      ord.forEach((k, i) => { g.append(s('rect', { x: X(i) - 17, y: Y(P[k]), width: 34, height: Y(0) - Y(P[k]), class: 'bxs', rx: 3 }), txt(X(i), 192, t('m' + k), 'm s'), txt(X(i), 214, m === 'num' ? String(i + 1) : xs.map(j => +(i === j)).join(' '), 'm mono s')); g.append(line(X(i) - 26, Y(pr[i]), X(i) + 26, Y(pr[i]), 'lna')); });
      if (m === 'num') g.append(line(X(0), Y(pr[0]), X(4), Y(pr[4]), 'lna dash'));
      const e = pr.reduce((a, v, i) => a + Math.abs(v - y[i]), 0) / 5; view.replaceChildren(g, h('div', { class: 'reads' }, read(t('zure'), t('en', { n: Math.round(e) }))), h('p', { class: 'msg' }, t('s_' + m)));
      if (u && m === 'num' && n >= 2) api.done(0); if (u && m === 'hot') api.done(1);
    }
    el.append(pick([['num', t('num')], ['hot', t('hot')]], m, v => { u = true; m = v; draw(); }).el, view, h('div', { class: 'row' }, btn(t('narabi'), () => { u = true; n++; const o = ord.join(); do { ord = ord.map(k => [R(), k]).sort((a, b) => a[0] - b[0]).map(q => q[1]); } while (ord.join() === o); draw(); }, 'main'))); draw();
  });

  /* 2. 時刻の書き方 */
  const WD = [1, 1, 1, 1, 2, 6, 20, 48, 70, 40, 24, 26, 30, 28, 26, 30, 44, 78, 66, 42, 28, 20, 12, 5], HD = [6, 4, 2, 1, 1, 2, 4, 8, 16, 28, 40, 50, 56, 57, 56, 54, 50, 44, 36, 28, 22, 18, 14, 9];
  window.CS.add('fthour', (el, t, api) => {
    const R = rng(5), mk = n => { const o = []; for (let d = 0; d < n; d++) for (let q = 0; q < 24; q++) { const w = d % 7 < 5; o.push([q, w, Math.max(0, (w ? WD : HD)[q] * (1 + .14 * gauss(R)) + gauss(R))]); } return o; }, TR = mk(28), TE = mk(14), view = h('div'); let m = 'num', wd = true, u = false;
    const F = { num: (q, w) => [1, q, +w], circ: (q, w) => [1, Math.sin(q / 24 * 6.28319), Math.cos(q / 24 * 6.28319), +w], hot: (q, w) => [...Array(24)].map((_, i) => +(i === q)).concat(+w), cross: (q, w) => [...Array(48)].map((_, i) => +(i === q + (w ? 24 : 0))) }, W = {}, E = {};
    for (const k in F) { W[k] = fit(TR.map(r => F[k](r[0], r[1])), TR.map(r => r[2])); E[k] = mae(W[k], TE.map(r => F[k](r[0], r[1])), TE.map(r => r[2])); }
    function draw() {
      const g = svg(480, 218, { 'data-fit': 1, 'aria-label': t('aria') }), X = q => 40 + q * 18, Y = v => 180 - v * 1.8;
      for (const v of [0, 40, 80]) g.append(line(36, Y(v), 460, Y(v), v ? 'ln dash' : 'ln'), txt(32, Y(v) + 4, v, 'e s')); for (const q of [0, 6, 12, 18, 23]) g.append(txt(X(q), 198, t('ji', { n: q }), 'm s'));
      (wd ? WD : HD).forEach((v, q) => g.append(dot(X(q), Y(v), 4, 'fb'))); g.append(path([...Array(24)].map((_, q) => (q ? 'L' : 'M') + X(q) + ',' + Y(Math.max(-14, dotp(W[m], F[m](q, wd)))).toFixed(1)).join(' '), 'lna', { 'stroke-width': 3 }), txt(460, 214, t('hanrei'), 'e s'));
      view.replaceChildren(g, h('div', { class: 'reads' }, read(t('zure'), t('dai', { n: E[m].toFixed(1) })), read(t('kosu'), t('ko', { n: F[m](0, true).length }))), h('p', { class: 'msg' }, t('s_' + m)));
      if (u && m === 'circ') api.done(0); if (u && m === 'hot' && !wd) api.done(1); if (u && m === 'cross') api.done(2);
    }
    el.append(pick(Object.keys(F).map(k => [k, t(k)]), m, v => { u = true; m = v; draw(); }).el, h('div', { class: 'row' }, h('span', {}, t('miru')), pick([[true, t('heijitsu')], [false, t('kyujitsu')]], wd, v => { u = true; wd = v; draw(); }).el), view); draw();
  });

  /* 3. 手がかりを、選んで作る */
  window.CS.add('ftpick', (el, t, api) => {
    const K = ['tate', 'yoko', 'hiro', 'eki', 'kai', 'zatsu'], on = new Set(['tate']), view = h('div'); let R, TR, TE, u = false; const box = h('div', { class: 'row' });
    const mk = n => Array.from({ length: n }, () => { const a = 2 + R() * 6, b = 2 + R() * 6, e = 1 + R() * 19, k = 1 + Math.floor(R() * 10), z = Array.from({ length: 12 }, () => R() * 2 - 1); return { f: { tate: [a - 5], yoko: [b - 5], hiro: [(a * b - 25) / 10], eki: [(e - 10) / 5], kai: [(k - 5) / 3], zatsu: z }, y: 3 + .22 * a * b - .13 * e + .08 * k + .45 * gauss(R) }; });
    function fresh() { R = rng(Date.now() % 99991); TR = mk(26); TE = mk(200); }
    function draw() {
      const V = r => [1, ...K.filter(k => on.has(k)).flatMap(k => r.f[k])], w = fit(TR.map(V), TR.map(r => r.y)), a = mae(w, TR.map(V), TR.map(r => r.y)), b = mae(w, TE.map(V), TE.map(r => r.y));
      const g = svg(480, 92, { 'data-fit': 1, 'aria-label': t('aria') }), bar = (y, v, l, c) => g.append(txt(4, y + 17, l, 's'), s('rect', { x: 126, y, width: Math.min(270, v * 120), height: 24, class: c, rx: 3 }), txt(132 + Math.min(270, v * 120), y + 17, t('man', { n: v.toFixed(2) }), 's b')); bar(10, a, t('ren'), 'fs'); bar(48, b, t('hon'), 'fb');
      view.replaceChildren(g, h('p', { class: 'msg' }, t(on.has('zatsu') ? 's_zatsu' : on.has('hiro') && on.has('eki') ? 's_yoi' : on.has('tate') && on.has('yoko') && !on.has('hiro') ? 's_tasu' : 's0')));
      box.replaceChildren(...K.map(k => { const q = btn(t(k), () => { u = true; if (on.has(k)) on.delete(k); else on.add(k); draw(); }, 'sm' + (on.has(k) ? ' on' : '')); q.setAttribute('aria-pressed', String(on.has(k))); return q; }));
      if (u && on.has('hiro') && on.has('eki') && b < .6) api.done(0); if (u && on.has('zatsu') && b > a * 1.5) api.done(1);
    }
    fresh(); el.append(box, view, h('div', { class: 'row' }, btn(t('again'), () => { fresh(); draw(); }, 'sm'))); draw();
  });
})();
