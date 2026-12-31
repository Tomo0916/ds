/* 講座「まだ、終わっていないデータ」（生存時間分析） */
(() => {
  const { add, h, s, svg, txt, line, path, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, m);
  /* 段の形の線。[[時刻, 残る割合], …] */
  const steps = (P, X, Y, end) => { let d = `M${X(0)} ${Y(1)}`; P.forEach(([a, v]) => { d += `H${X(a).toFixed(1)}V${Y(v).toFixed(1)}`; }); return d + `H${X(end)}`; };
  const km = D => { const T = [...new Set(D.filter(d => d[1]).map(d => d[0]))].sort((a, b) => a - b); let v = 1; const P = []; T.forEach(a => { const n = D.filter(d => d[0] >= a).length, k = D.filter(d => d[0] === a && d[1]).length; v *= 1 - k / n; P.push([a, v, n, k]); }); return P; };
  const med = P => { const q = P.find(p => p[1] <= .5 + 1e-9); return q ? q[0] : null; };

  add('svthree', (el, t, api) => {
    /* 8人の会員。[入った月, やめた月または null]。いまは12か月目 */
    const M = [[0, 3], [0, null], [1, 7], [2, null], [4, 6], [5, null], [7, null], [8, 11]], NOW = 12; let m = 'a'; const seen = {}, view = h('div'); el.append(h('div', { class: 'row' }, pick(['a', 'b', 'c'].map(k => [k, t(k)]), m, v => { m = v; draw(1); }).el), view);
    function draw(u) {
      const g = svg(480, 238, { 'data-fit': 1, 'aria-label': t('aria') }), X = v => 66 + v * 32; [0, 3, 6, 9, 12].forEach(v => g.append(line(X(v), 10, X(v), 206, 'ln', { style: 'opacity:.25' }), txt(X(v), 226, t('tuki', { n: v }), 'm s'))); M.forEach(([a, b], i) => { const y = 14 + i * 24, on = b === null, cut = m === 'a' && on; g.append(txt(4, y + 14, t('hito', { n: i + 1 }), 's'), s('rect', { x: X(a), y, width: X(on ? NOW : b) - X(a), height: 18, rx: 4, class: on ? 'fs' : 'fb', style: cut ? 'opacity:.2' : '' })); if (on && m === 'c') g.append(txt(X(NOW) + 5, y + 14, '→', 'b')); if (!on) g.append(txt(X(b) + 5, y + 14, '×', 'b')); }); g.append(line(X(NOW), 4, X(NOW), 206, 'lna'));
      const L = M.map(([a, b]) => [(b ?? NOW) - a, b !== null]), A = L.filter(q => q[1]).map(q => q[0]), av = q => q.reduce((x, y) => x + y, 0) / q.length, r = m === 'a' ? av(A) : m === 'b' ? av(L.map(q => q[0])) : L.reduce((x, y) => x + y[0], 0) / A.length; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kekka'), t('kagetu', { n: r.toFixed(1) }), m === 'c' ? 'ok' : 'bad')), msg(t('s_' + m))); view.dataset.v = r.toFixed(2); if (!u) return; seen[m] = 1; if (seen.b) api.done(0); if (seen.c) api.done(1);
    }
    draw();
  });

  add('svkm', (el, t, api) => {
    /* 10台。[時刻, こわれた(1)/まだ動く・とちゅうで外した(0)] */
    const D = [[2, 1], [3, 0], [5, 1], [6, 1], [7, 0], [9, 1], [11, 0], [12, 1], [14, 0], [15, 0]]; const P = km(D); let i = 0; const view = h('div'); el.append(h('div', { class: 'row' }, btn(t('tugi'), () => { i = i >= P.length ? 0 : i + 1; draw(1); })), view);
    function draw(u) {
      const g = svg(480, 268, { 'data-fit': 1, 'aria-label': t('aria') }), X = v => 46 + v * 27, now = i ? P[i - 1][0] : 0; D.forEach(([a, k], j) => { const y = 6 + j * 10.5; g.append(line(X(0), y + 4, X(a), y + 4, a >= now ? 'lnb' : 'ln', { 'stroke-width': 4, style: a >= now ? '' : 'opacity:.45' })); if (k) g.append(txt(X(a) + 4, y + 9, '×', 's b')); else g.append(s('circle', { cx: X(a) + 5, cy: y + 4, r: 3.5, style: 'fill:none;stroke:var(--sub);stroke-width:1.5' })); }); if (i) g.append(line(X(now), 4, X(now), 246, 'lna dash'));
      const Y = v => 246 - v * 118; [0, .5, 1].forEach(v => g.append(line(46, Y(v), 458, Y(v), 'ln', { style: v ? 'opacity:.3' : '' }), txt(41, Y(v) + 4, v * 100 + '%', 'e s'))); [0, 5, 10, 15].forEach(v => g.append(txt(X(v), 264, t('nen', { n: v }), 'm s'))); g.append(path(steps(P.slice(0, i), X, Y, i === P.length ? 15 : now), 'lng', { 'stroke-width': 3 }));
      const q = i ? P[i - 1] : null; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('ugoku'), q ? t('dai', { n: q[2] }) : '—'), rd(t('konkai'), q ? `× ${q[2] - q[3]}/${q[2]}` : '—'), rd(t('nokoru'), Math.round((q ? q[1] : 1) * 100) + '%')), msg(!q ? t('s0') : t(i === P.length ? 's_owari' : 's', { a: q[0], b: q[2], c: q[2] - q[3] }))); view.dataset.v = [i, q ? q[1].toFixed(3) : 1].join(); if (!u) return; if (i >= 1) api.done(0); if (i === P.length) api.done(1);
    }
    draw();
  });

  add('svcmp', (el, t, api) => {
    /* 2つの部品。本当の寿命は指数分布、導入の時期がちがうと、打ち切りの割合がちがう */
    let n = 40, obs = 3, m = 'km', r0 = 1814; const view = h('div'), LA = 6, LB = 9; el.append(h('div', { class: 'row' }, slider(t('kikan'), 1, 12, 1, obs, v => t('nen', { n: v }), v => { obs = +v; draw(1); }).el, slider(t('kazu'), 10, 200, 10, n, v => t('dai', { n: v }), v => { n = +v; draw(1); }).el), h('div', { class: 'row' }, pick([['nai', t('nai')], ['km', t('km')]], 'km', v => { m = v; draw(1); }).el), view); const gen = (L, sd) => { const r = rng(sd); return [...Array(200)].map(() => -Math.log(1 - r()) * L / Math.LN2); }, GA = gen(LA, r0), GB = gen(LB, r0 + 5);
    const rnd = v => Math.round(v * 100) / 100, mk = G => G.slice(0, n).map(v => v <= obs ? [rnd(v), 1] : [obs, 0]);
    function draw(u) {
      const g = svg(480, 226, { 'data-fit': 1, 'aria-label': t('aria') }), X = v => 46 + v * 35, Y = v => 196 - v * 180; [0, .5, 1].forEach(v => g.append(line(46, Y(v), 468, Y(v), 'ln', { style: v ? 'opacity:.3' : '' }), txt(41, Y(v) + 4, v * 100 + '%', 'e s'))); [0, 3, 6, 9, 12].forEach(v => g.append(txt(X(v), 216, t('nen', { n: v }), (v === 12 ? 'e' : 'm') + ' s'))); const R = [[GA, 'lnb'], [GB, 'lna']].map(([G, c]) => { let D = mk(G); const cens = D.filter(d => !d[1]).length; if (m === 'nai') D = D.filter(d => d[1]); const P = D.length ? km(D) : []; g.append(path(steps(P, X, Y, obs), c, { 'stroke-width': 3 })); return [med(P), cens]; }); g.append(line(X(obs), 10, X(obs), 196, 'ln dash'));
      const f = v => v === null ? t('mada') : t('nen', { n: v.toFixed(1) }); view.replaceChildren(g, h('div', { class: 'read' }, rd(t('A'), f(R[0][0])), rd(t('B'), f(R[1][0])), rd(t('mikan'), t('dai', { n: R[0][1] + R[1][1] }))), msg(t(m === 'nai' ? (obs <= 5 ? 'm_nai' : 'm_nai2') : R[0][0] === null || R[1][0] === null ? 'm_mada' : n < 40 ? 'm_sukunai' : 'm_ok'))); view.dataset.v = [R[0][0], R[1][0]].join(); if (!u) return; if (m === 'nai' && obs <= 4) api.done(0); if (m === 'km' && obs >= 9 && n >= 100) api.done(1);
    }
    draw();
  });
})();
