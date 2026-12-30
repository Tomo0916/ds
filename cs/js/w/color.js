/* 講座「ぶつかるものを、分ける：グラフの色分け」 */
(() => {
  const { add, h, s, svg, txt, line, box, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = (m, c) => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, c ? h('b', { class: c }, m) : m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x);
  /* 色は番号でも示す */
  const PAL = ['var(--acc)', 'var(--blue)', 'var(--ok)', '#b48cf2', '#d9a514', '#e88', '#7bb', '#999'], ink = 'fill:#101114;font-weight:700';
  const dot = (g, x, y, r, c, n) => { g.append(s('circle', { cx: x, cy: y, r, style: `fill:${c === undefined ? 'var(--card)' : PAL[c]};stroke:var(--${c === undefined ? 'sub' : 'card'});stroke-width:2` })); if (n) { const q = txt(x, y + 6, n, 'm'); if (c !== undefined) q.setAttribute('style', ink); g.append(q); } };

  add('examcolor', (el, t, api) => {
    const P = [[80, 62], [240, 36], [225, 120], [325, 152], [52, 206], [165, 268], [330, 268], [432, 196]], E = [[0, 1], [0, 2], [1, 2], [2, 3], [1, 3], [3, 4], [4, 0], [4, 5], [5, 2], [5, 6], [6, 7], [7, 1], [7, 3], [6, 0]]; let C = Array(8).fill(0); const view = h('div'); el.append(view);
    function draw(u, foc) {
      const g = svg(480, 306, { 'aria-label': t('aria') }), bad = E.filter(([a, b]) => C[a] === C[b]).length, K = new Set(C).size; E.forEach(([a, b]) => { const l = line(...P[a], ...P[b], C[a] === C[b] ? 'lnr' : 'lns'); l.style.strokeWidth = C[a] === C[b] ? 4 : 2; g.append(l); }); let F;
      P.forEach(([x, y], i) => { const q = s('g', { role: 'button', tabindex: 0, 'aria-label': `${t('x' + i)} ${C[i] + 1}`, style: 'cursor:pointer' }), go = () => { C[i] = (C[i] + 1) % 5; draw(1, i); }; dot(q, x, y, 23, C[i]); const a = txt(x, y + 1, t('x' + i), 'm'), b = txt(x, y + 16, C[i] + 1, 'm mono'); a.setAttribute('style', ink); b.setAttribute('style', ink + ';font-size:13px'); q.append(a, b); q.addEventListener('click', go); q.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } }); g.append(q); if (i === foc) F = q; });
      view.replaceChildren(g, h('div', { class: 'row' }, btn(t('re'), () => { C.fill(0); draw(); }, 'sm')), h('div', { class: 'read' }, rd(t('bad'), t('kumi', { n: bad }), bad ? 'ng' : 'ok'), rd(t('use'), t('ko', { n: K }))), msg(t(bad ? 's0' : K > 3 ? 's1' : 's2'), bad ? '' : 'ok')); if (F && F.focus) F.focus(); if (!u || bad) return; api.done(0); if (K === 3) api.done(1);
    }
    draw();
  });

  add('greedycol', (el, t, api) => {
    const mk = (n, f) => { const A = Array.from({ length: n }, () => []); for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) if (f(i, j)) { A[i].push(j); A[j].push(i); } return A; }, r = rng(5), G = [mk(10, (i, j) => i % 2 !== j % 2 && (i >> 1) !== (j >> 1)), mk(12, () => r() < .42)], POS = [[...Array(10)].map((_, i) => [60 + (i >> 1) * 90, i % 2 ? 232 : 48]), [...Array(12)].map((_, i) => { const a = i / 12 * 2 * Math.PI - Math.PI / 2; return [240 + 200 * Math.cos(a), 140 + 118 * Math.sin(a)]; })];
    const best = A => { for (let k = 1; ; k++) { const C = [], go = i => { if (i === A.length) return true; for (let c = 0; c < k; c++) if (!A[i].some(j => C[j] === c)) { C[i] = c; if (go(i + 1)) return true; C[i] = undefined; } return false; }; if (go(0)) return k; } }, B = G.map(best); let g0 = 0, o = 0, C = [], seq = []; const view = h('div'), re = () => { C = []; seq = []; draw(); };
    const next = () => { const A = G[g0], L = [...A.keys()].filter(i => C[i] === undefined), sat = i => new Set(A[i].map(j => C[j]).filter(c => c !== undefined)).size; if (o === 1) L.sort((a, b) => A[b].length - A[a].length || a - b); if (o === 2) L.sort((a, b) => sat(b) - sat(a) || A[b].length - A[a].length || a - b); const i = L[0]; let c = 0; while (A[i].some(j => C[j] === c)) c++; C[i] = c; seq.push(i); };
    el.append(row(t('g'), pick([0, 1].map(i => [i, t('g' + i)]), g0, v => { g0 = +v; re(); }).el), row(t('o'), pick([0, 1, 2].map(i => [i, t('o' + i)]), o, v => { o = +v; re(); }).el), view);
    function draw(u) {
      const A = G[g0], P = POS[g0], g = svg(480, 280, { 'aria-label': t('aria') }), last = seq[seq.length - 1], end = seq.length === A.length, K = new Set(seq.map(i => C[i])).size; A.forEach((L, i) => L.forEach(j => { if (j < i) { const on = i === last || j === last, l = line(...P[i], ...P[j], on && !end ? 'lna' : 'lns'); l.style.strokeWidth = on && !end ? 3 : 1.5; g.append(l); } })); P.forEach(([x, y], i) => { dot(g, x, y, 19, C[i], String(C[i] === undefined ? '' : C[i] + 1)); g.append(txt(x + (g0 ? (x - 240) * .13 : 0), g0 ? y + (y - 140) * .13 + (y < 140 ? -10 : 24) : i % 2 ? 272 : 22, i + 1, 'm s')); });
      const a = btn(t('go'), () => { next(); draw(1); }, ''), b = btn(t('all'), () => { while (seq.length < A.length) next(); draw(1); }, 'primary'); a.disabled = b.disabled = end; view.replaceChildren(g, h('div', { class: 'row' }, a, b, btn(t('re'), re, 'sm')), h('div', { class: 'read' }, rd(t('use'), t('ko', { n: K }), end ? (K === B[g0] ? 'ok' : 'ng') : ''), rd(t('min'), t('ko', { n: B[g0] }))), msg(t(!seq.length ? 's0' : !end ? 's1' : K === B[g0] ? 's2' : 's3'), end ? (K === B[g0] ? 'ok' : 'ng') : '')); if (!u || !end || g0) return; if (K === 5) api.done(0); if (K === 2) api.done(1);
    }
    draw();
  });

  add('regcolor', (el, t, api) => {
    /* [作る値, 使う値…] */
    const O = [[['a'], ['b'], ['c'], ['d'], ['p', 'a', 'b'], ['q', 'c', 'd'], ['r', 'p', 'q'], [null, 'r']], [['a'], ['b'], ['p', 'a', 'b'], ['c'], ['d'], ['q', 'c', 'd'], ['r', 'p', 'q'], [null, 'r']]]; let k = 2, o = 0; const view = h('div'); el.append(slider(t('k'), 1, 5, 1, k, v => t('ko', { n: v }), v => { k = +v; draw(1); }).el, row(t('o'), pick([0, 1].map(i => [i, t('o' + i)]), o, v => { o = +v; draw(1); }).el), view);
    function draw(u) {
      const I = O[o], V = []; I.forEach(([d], i) => { if (d) V.push({ d, a: i, b: I.reduce((m, q, j) => q.slice(1).includes(d) ? j : m, i) }); }); /* 始まる順に、空いた置き場へ。足りなければ、いちばん遠くまで使う値をよける */
      const live = i => V.filter(v => v.a <= i && v.b > i).length, mx = Math.max(...I.map((_, i) => live(i))); let on = []; V.forEach(v => { on = on.filter(x => x.b > v.a); if (on.length >= k) { const w = [...on, v].sort((p, q) => q.b - p.b)[0]; if (w !== v) { v.r = w.r; on = on.filter(x => x !== w); on.push(v); } w.r = -1; } else { const used = on.map(x => x.r); let r = 0; while (used.includes(r)) r++; v.r = r; on.push(v); } });
      const g = svg(480, 300, { 'aria-label': t('aria') }), Y = i => 44 + i * 33; I.forEach(([d, x, y], i) => { g.append(line(8, Y(i) + 12, 472, Y(i) + 12, 'lns'), txt(12, Y(i) + 4, d ? t(x ? (d === 'r' ? 'sum' : 'mul') : 'rd', { v: d, a: x, b: y }) : t('use', { v: x }), 'mono')); }); V.forEach((v, i) => { const x = 196 + i * 42, q = s('rect', { x: x - 13, y: Y(v.a) - 8, width: 26, height: Y(v.b) - Y(v.a) + 8, rx: 7, style: v.r < 0 ? 'fill:var(--soft);stroke:var(--sub);stroke-dasharray:4 3' : `fill:${PAL[v.r]}` }); const n = txt(x, Y(v.a) + 11, v.r < 0 ? '×' : v.r + 1, 'm'); if (v.r >= 0) n.setAttribute('style', ink); g.append(txt(x, 24, v.d, 'm mono'), q, n); });
      const S = V.filter(v => v.r < 0); view.replaceChildren(g, h('div', { class: 'read' }, rd(t('max'), t('ko', { n: mx })), rd(t('sp'), S.length ? S.map(v => v.d).join('・') : t('none'), S.length ? 'ng' : 'ok')), msg(t(S.length ? 's1' : 's0'), S.length ? 'ng' : 'ok')); if (!u || S.length) return; if (!o && k === mx) api.done(0); if (o && k === 3) api.done(1);
    }
    draw();
  });
})();
