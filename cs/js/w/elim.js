/* 講座「連立方程式を、機械のように解く」 */
(() => {
  const { add, h, s, svg, txt, line, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = (m, c) => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, c ? h('b', { class: c }, m) : m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x), F = v => { const r = Math.round(v * 1000) / 1000; return String(r === 0 ? 0 : r); };

  add('gausstep', (el, t, api) => {
    const PR = [[[1, 1, 1, 6], [2, 3, 1, 11], [1, 2, 3, 14]], [[1, 1, 1, 6], [2, 3, 1, 11], [3, 4, 2, 17]], [[1, 1, 1, 6], [2, 3, 1, 11], [3, 4, 2, 20]]], NM = ['x', 'y', 'z']; let p = 0, k = 0, S; const view = h('div'); el.append(row(t('p'), pick([0, 1, 2].map(i => [i, t('p' + i)]), p, v => { p = +v; k = 0; build(); draw(); }).el), view);
    function build() { const A = PR[p].map(r => [...r]); S = [{ A: A.map(r => [...r]), m: t('s0'), pv: null, ch: null }]; const snap = (m, pv, ch, x) => S.push({ A: A.map(r => [...r]), m, pv, ch, x }); let bad = 0; for (let c = 0; c < 3; c++) { if (Math.abs(A[c][c]) < 1e-9) { bad = Math.abs(A[c][3]) < 1e-9 ? 1 : 2; break; } for (let r = c + 1; r < 3; r++) { const f = A[r][c] / A[c][c]; if (!f) { snap(t('skip', { r: r + 1, v: NM[c] }), c, r); continue; } for (let j = c; j < 4; j++) A[r][j] -= f * A[c][j]; snap(t('sub', { r: r + 1, c: c + 1, f: F(f), v: NM[c] }), c, r); } } if (bad) { snap(t(bad === 1 ? 'inf' : 'none'), null, 2); S[S.length - 1].bad = bad; return; } const X = [0, 0, 0]; for (let r = 2; r >= 0; r--) { let v = A[r][3]; for (let j = r + 1; j < 3; j++) v -= A[r][j] * X[j]; X[r] = v / A[r][r]; snap(t('back', { r: r + 1, v: NM[r], a: F(X[r]) }), null, r, X.map((q, j) => j >= r ? q : null)); } S[S.length - 1].fin = 1; }
    build();
    function draw(u) {
      const q = S[k], g = svg(480, 176, { 'aria-label': t('aria') }); NM.forEach((n, j) => g.append(txt(110 + j * 90, 18, n, 'm b'))); g.append(txt(410, 18, t('rhs'), 'm s')); q.A.forEach((r, i) => { const y = 28 + i * 48, on = q.ch === i, pv = q.pv === i; g.append(s('rect', { x: 54, y, width: 416, height: 42, rx: 7, class: on ? 'bxa' : pv ? 'bxb' : 'bxs' }), txt(44, y + 27, t('gyo', { n: i + 1 }), 'e s')); r.forEach((v, j) => { const z = Math.abs(v) < 1e-9, e = txt(j < 3 ? 110 + j * 90 : 410, y + 27, F(v), 'm mono b'); if (z && j < 3) e.setAttribute('style', 'fill:var(--sub);opacity:.45'); g.append(e); }); g.append(txt(355, y + 27, '=', 'm s')); });
      const nx = btn(t('next'), () => { if (k < S.length - 1) k++; draw(1); }, 'pri'); if (k === S.length - 1) nx.disabled = true; view.replaceChildren(g, h('div', { class: 'row' }, nx, btn(t('prev'), () => { if (k) k--; draw(1); }), btn(t('re'), () => { k = 0; draw(); })), h('div', { class: 'read' }, ...NM.map((n, j) => rd(n, q.x && q.x[j] != null ? F(q.x[j]) : '？', q.x && q.x[j] != null ? 'ok' : ''))), msg(q.m, q.fin ? 'ok' : q.bad ? 'ng' : '')); if (!u) return; if (q.fin) api.done(0); if (q.bad) { draw.b = (draw.b || 0) | q.bad; if (draw.b === 3) api.done(1); }
    }
    draw();
  });

  add('pivotfix', (el, t, api) => {
    let d = 3, w = 0, e = 4; const view = h('div'); el.append(slider(t('e'), 1, 8, 1, e, v => String(+(10 ** -v).toFixed(9)), v => { e = +v; draw(1); }).el, slider(t('d'), 3, 12, 1, d, v => t('keta', { n: v }), v => { d = +v; draw(1); }).el, row(t('w'), pick([0, 1].map(i => [i, t('w' + i)]), w, v => { w = +v; draw(1); }).el), view);
    function draw(u) {
      const f = v => v === 0 ? 0 : Number(v.toPrecision(d)), E = 10 ** -e, sh = v => { const q = f(v); return q !== 0 && (Math.abs(q) >= 1e7 || Math.abs(q) < 1e-4) ? q.toExponential().replace('e+', '×10^').replace('e-', '×10^-') : String(q); }; const A = w ? [[1, 1, 2], [E, 1, 1]] : [[E, 1, 1], [1, 1, 2]], m = f(A[1][0] / A[0][0]), b = f(A[1][1] - f(m * A[0][1])), c = f(A[1][2] - f(m * A[0][2])), y = f(c / b), x = f(f(A[0][2] - f(A[0][1] * y)) / A[0][0]), tx = 1 / (1 - E), er = Math.abs(x - tx) / tx;
      const L = [[t('l1'), `${sh(A[0][0])}x ＋ y ＝ ${A[0][2]}`], ['', `${sh(A[1][0])}x ＋ y ＝ ${A[1][2]}`], [t('l2'), sh(m)], [t('l3'), `${sh(b)}y ＝ ${sh(c)}`], [t('l4'), `y ＝ ${sh(y)}`], [t('l5'), `x ＝ ${sh(x)}`]]; view.replaceChildren(h('div', { style: 'display:grid;grid-template-columns:auto 1fr;gap:.35em 1em;margin:.8em 0;align-items:baseline' }, ...L.flatMap(([a, z]) => [h('span', { class: 'lbl' }, a), h('span', { style: 'font-family:var(--mono);overflow-wrap:anywhere' }, z)])), h('div', { class: 'read' }, rd(t('x'), sh(x), er < .02 ? 'ok' : 'ng'), rd(t('tx'), tx.toFixed(6))), msg(t(er >= .02 ? 's0' : w ? 's2' : 's1'), er >= .02 ? 'ng' : w ? 'ok' : '')); if (!u) return; if (!w && er > .5) api.done(0); if (w && e >= 4 && d === 3 && er < .02) api.done(1);
    }
    draw();
  });

  add('fillin', (el, t, api) => {
    const N = 12; let o = 0; const view = h('div'); el.append(row(t('o'), pick([0, 1].map(i => [i, t('o' + i)]), o, v => { o = +v; draw(1); }).el), view); let k = 0;
    const calc = K => { const H = o ? N - 1 : 0, M = [...Array(N)].map((_, i) => [...Array(N)].map((_, j) => i === j || i === H || j === H ? 1 : 0)); let ops = 0, fill = 0; for (let c = 0; c < K; c++) for (let r = c + 1; r < N; r++) if (M[r][c]) { for (let j = c + 1; j < N; j++) if (M[c][j]) { ops++; if (!M[r][j]) { M[r][j] = 2; fill++; } } M[r][c] = 3; } return { M, ops, fill }; };
    function draw(u) { const { M, ops, fill } = calc(k), g = svg(480, 316, { 'aria-label': t('aria'), 'shape-rendering': 'crispEdges' }); M.forEach((r, i) => r.forEach((v, j) => g.append(s('rect', { x: 84 + j * 26, y: 2 + i * 26, width: 24, height: 24, style: `fill:var(--${v === 1 ? 'blue' : v === 2 ? 'acc' : 'soft'});${v === 3 ? 'opacity:.45' : ''}` })))); if (k < N) g.append(s('rect', { x: 84 + k * 26 - 1, y: 2 + k * 26 - 1, width: 26, height: 26, style: 'fill:none;stroke:var(--ink);stroke-width:2.5' })); const all = N * (N - 1) * (2 * N - 1) / 6; const nx = btn(t('next'), () => { k = Math.min(N - 1, k + 1); draw(1); }, 'pri'); if (k === N - 1) nx.disabled = true;
      view.replaceChildren(g, h('div', { class: 'row' }, nx, btn(t('last'), () => { k = N - 1; draw(1); }), btn(t('re'), () => { k = 0; draw(); })), h('div', { class: 'read' }, rd(t('fill'), t('ko', { n: fill }), fill ? 'ng' : 'ok'), rd(t('ops'), t('kai', { n: ops })), rd(t('all'), t('kai', { n: all }))), msg(t(!k ? 's0' : fill ? 's1' : 's2'), k && !fill ? 'ok' : '')); if (!u) return; if (fill > 50) api.done(0); if (o && k === N - 1) api.done(1); }
    draw();
  });
})();
