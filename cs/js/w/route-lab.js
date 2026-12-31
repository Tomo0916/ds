/* 技術の紹介「地図アプリの道案内」：近道を作る手順、走っている道を当てる */
(() => {
  const { add, h, s, svg, txt, line, path, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = (m, c) => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, c ? h('b', { class: c }, m) : m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x), ink = 'fill:#101114;font-weight:700';

  const P = [[110, 140], [240, 140], [370, 140], [50, 50], [50, 230], [200, 40], [290, 235], [430, 50]], N = 'ABCDEFGH', E0 = [[0, 1, 2], [1, 2, 2], [0, 3, 3], [3, 5, 4], [5, 7, 4], [7, 2, 3], [0, 4, 3], [4, 6, 4], [6, 2, 3]];
  /* 点 x をはずす。残った点どうしの最短が変わるなら、近道を足す */
  const contract = (E, x) => { const nb = E.filter(e => e[0] === x || e[1] === x).map(e => [e[0] === x ? e[1] : e[0], e[2]]), R = E.filter(e => e[0] !== x && e[1] !== x), sh = [], dist = (a, b, G) => { const D = Array(8).fill(1e9); D[a] = 0; for (let k = 0; k < 8; k++) G.forEach(([u, v, w]) => { D[v] = Math.min(D[v], D[u] + w); D[u] = Math.min(D[u], D[v] + w); }); return D[b]; }; nb.forEach(([u, a], i) => nb.slice(i + 1).forEach(([v, b]) => { if (dist(u, v, R) > a + b) sh.push([u, v, a + b, 1]); })); return { E: R.filter(e => !sh.some(q => (q[0] === e[0] && q[1] === e[1]) || (q[0] === e[1] && q[1] === e[0]))).concat(sh), sh }; };

  add('chsteps', (el, t, api) => {
    const MIN = 1; let E = E0, out = [], n = 0, last = null, H = []; const view = h('div'), re = () => { E = E0; out = []; n = 0; last = null; H = []; draw(); }; el.append(view);
    const lab = (g, a, b, w, sc) => { const x = P[a][0] * .56 + P[b][0] * .44, y = P[a][1] * .56 + P[b][1] * .44; g.append(s('rect', { x: x - 13, y: y - 12, width: 26, height: 22, rx: 5, style: `fill:var(--card);stroke:var(--${sc ? 'acc' : 'line'})` }), txt(x, y + 5, w, 'm s mono')); };
    function draw(u, foc) {
      const g = svg(480, 286, { 'aria-label': t('aria') }); let F; E0.forEach(([a, b]) => { if (out.includes(a) || out.includes(b)) { const l = line(...P[a], ...P[b], 'lns'); l.setAttribute('stroke-dasharray', '3 5'); g.append(l); } }); E.forEach(([a, b, , sc]) => { const l = line(...P[a], ...P[b], sc ? 'lna' : 'ln'); l.style.strokeWidth = sc ? 4 : 2.5; g.append(l); }); E.forEach(([a, b, w, sc]) => lab(g, a, b, w, sc));
      P.forEach(([x, y], i) => { const k = out.indexOf(i), go = () => { if (k >= 0) return; H.push([E, out, n, last]); const r = contract(E, i); E = r.E; out = [...out, i]; n += r.sh.length; last = r.sh; draw(1, i); }, q = s('g', k >= 0 ? {} : { role: 'button', tabindex: 0, 'aria-label': t('ten', { n: N[i] }), style: 'cursor:pointer' }, s('circle', { cx: x, cy: y, r: 19, style: k >= 0 ? 'fill:var(--soft);stroke:var(--line);stroke-dasharray:3 3' : 'fill:var(--card);stroke:var(--ink);stroke-width:2.5' }), txt(x, y + 6, k >= 0 ? k + 1 : N[i], k >= 0 ? 'm s' : 'm b')); if (k < 0) { q.addEventListener('click', go); q.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } }); } g.append(q); if (i === foc) F = q; });
      const end = out.length === 8, bk = btn(t('back'), () => { [E, out, n, last] = H.pop(); draw(); }, 'sm'); bk.disabled = !H.length; const m = end ? t(n === MIN ? 's4' : n > 6 ? 's5' : 's3', { n }) : !last ? t('s0') : last.length ? t('s2', { x: N[out[out.length - 1]], l: last.map(q => `${N[q[0]]}–${N[q[1]]}`).join('、') }) : t('s1', { x: N[out[out.length - 1]] }); view.replaceChildren(g, h('div', { class: 'row' }, bk, btn(t('re'), re, 'sm')), h('div', { class: 'read' }, rd(t('n'), t('hon', { n }), end ? (n === MIN ? 'ok' : 'ng') : ''), rd(t('out'), `${out.length}／8`)), msg(m, end ? (n === MIN ? 'ok' : 'ng') : '')); if (!u || !end) return; if (n === MIN) api.done(0); if (n > 6) api.done(1);
    }
    draw();
  });

  add('mapmatch', (el, t, api) => {
    /* 上が高速道路、下が一般道。出口は x=0.62 の所 */
    const M = 24, EX = 15, truth = i => i < EX ? 0 : 1, Y = [90, 142], r0 = rng(8), g0 = () => { let u = 0; while (!u) u = r0(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r0()); }, Z = [...Array(M)].map(() => g0()), Zx = [...Array(M)].map(() => g0() * .3); let sd = 5, m = 0; const seen = new Set(), view = h('div'), px = 2.6; /* 1m = 2.6px */
    el.append(slider(t('sd'), 0, 25, 1, sd, v => t('m', { n: v }), v => { sd = +v; draw(1); }).el, row(t('how'), pick([0, 1].map(i => [i, t('m' + i)]), m, v => { m = +v; draw(1); }).el), view);
    function draw(u) {
      const X = i => 26 + i * 18.6, pt = Z.map((z, i) => [X(i) + Zx[i] * sd * px * .4, Y[truth(i)] + z * sd * px]), cost = (i, k) => ((pt[i][1] - Y[k]) / px) ** 2 / (2 * Math.max(3, sd) ** 2); let A;
      if (!m) A = pt.map((_, i) => cost(i, 0) <= cost(i, 1) ? 0 : 1); else { const D = [[cost(0, 0), cost(0, 1)]], B = []; for (let i = 1; i < M; i++) { const d = [], b = []; for (const k of [0, 1]) { const o = [0, 1].map(j => D[i - 1][j] + (j === k ? 0 : Math.abs(i - EX) <= 1 && j === 0 ? 1.5 : 60)); const j = o[0] <= o[1] ? 0 : 1; d.push(o[j] + cost(i, k)); b.push(j); } D.push(d); B.push(b); } let k = D[M - 1][0] <= D[M - 1][1] ? 0 : 1; A = [k]; for (let i = M - 2; i >= 0; i--) { k = B[i][k]; A.unshift(k); } }
      const g = svg(480, 236, { 'aria-label': t('aria') }), xe = X(EX) - 9; g.append(s('rect', { x: 8, y: Y[0] - 8, width: 464, height: 16, rx: 4, style: 'fill:var(--soft);stroke:var(--blue)' }), s('rect', { x: 8, y: Y[1] - 6, width: 464, height: 12, rx: 4, style: 'fill:var(--soft);stroke:var(--sub)' }), line(xe - 24, Y[0] + 8, xe + 8, Y[1] - 6, 'lns'), txt(12, 20, t('l0'), 's'), txt(12, 228, t('l1'), 's')); let bad = 0; pt.forEach(([x, y], i) => { const ng = A[i] !== truth(i), c = ng ? 'var(--ng)' : A[i] ? 'var(--ok)' : 'var(--blue)', yy = Math.max(30, Math.min(210, y)); if (ng) bad++; const l = line(x, yy, X(i), Y[A[i]], 'lns'); l.style.stroke = c; g.append(l, s('circle', { cx: x, cy: yy, r: 5.5, style: `fill:${c};stroke:var(--card)` })); });
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('bad'), t('ko', { n: bad, m: M }), bad ? 'ng' : 'ok')), msg(t(bad ? (m ? 's3' : 's1') : m && sd >= 8 ? 's2' : 's0'), bad ? '' : 'ok')); if (!u) return; if (!m && bad >= 5) api.done(0); if (m && sd >= 12 && bad <= 1) api.done(1);
    }
    draw();
  });
})();
