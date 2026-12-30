/* 講座「どれだけ流せるか：最大流」 */
(() => {
  const { add, h, s, svg, txt, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x);
  /* 矢印つきの管。g に、a から b への線と、まん中の少し手前に文字を置く */
  const pipe = (g, a, b, w, col, label, off) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / d, uy = (b[1] - a[1]) / d, x1 = a[0] + ux * 24, y1 = a[1] + uy * 24, x2 = b[0] - ux * 30, y2 = b[1] - uy * 30; g.append(s('line', { x1, y1, x2, y2, style: `stroke:var(${col});stroke-width:${w}` }), s('path', { d: `M${b[0] - ux * 23} ${b[1] - uy * 23}L${x2 - uy * 7} ${y2 + ux * 7}L${x2 + uy * 7} ${y2 - ux * 7}z`, style: `fill:var(${col})` })); const q = off || .5; g.append(txt(a[0] + (b[0] - a[0]) * q - uy * 15, a[1] + (b[1] - a[1]) * q + ux * 15 + (Math.abs(uy) > .9 ? 4 : -4 + 6 * (ux < 0)), label, 'm b hl')); };
  const node = (g, p, name, col, fill, on) => { const c = s('g', on ? { tabindex: 0, role: 'button', 'aria-label': on[0], style: 'cursor:pointer', onclick: on[1], onkeydown: e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); on[1](); } } } : {}); c.append(s('circle', { cx: p[0], cy: p[1], r: 22, style: `fill:var(${fill});stroke:var(${col});stroke-width:3` }), txt(p[0], p[1] + 5, name, 'm b')); g.append(c); };

  add('flowplay', (el, t, api) => {
    const P = { S: [40, 130], A: [240, 40], B: [240, 220], T: [440, 130] }, E = [['S', 'A', 8], ['S', 'B', 6], ['A', 'B', 5], ['A', 'T', 5], ['B', 'T', 8]], nm = v => v === 'S' ? t('s') : v === 'T' ? t('t') : v; let F, way, back = 0, m; const view = h('div'), reset = () => { F = [0, 0, 0, 0, 0]; way = ['S']; m = t('m0'); draw(); };
    const next = v => E.flatMap(([a, b, c], i) => a === v && c > F[i] ? [[b, c - F[i], i, 1]] : b === v && F[i] > 0 && back ? [[a, F[i], i, -1]] : []).filter(x => x[0] !== 'S'), reach = () => { const q = ['S'], S = new Set(q); while (q.length) next(q.pop()).forEach(([b]) => { if (!S.has(b)) { S.add(b); q.push(b); } }); return S.has('T'); }, total = () => F[0] + F[1];
    let used = []; const go = ([b, n, i, d]) => { used.push([i, d, n]); way.push(b); if (b === 'T') { const q = Math.min(...used.map(x => x[2])); used.forEach(([i, d]) => { F[i] += d * q; }); used = []; way = ['S']; m = t('m1', { n: q }); fin(); } else if (!next(b).some(x => !way.includes(x[0]))) { used = []; way = ['S']; m = t('m4'); } else m = t('m0'); draw(); };
    const fin = () => { if (total() === 13) { m = t('m3'); if (back) api.done(1); } else if (!reach()) { m = t('m2', { n: total() }); if (!back) api.done(0); } };
    el.append(row(t('r'), pick([[0, t('r0')], [1, t('r1')]], 0, v => { back = +v; used = []; way = ['S']; m = t('m0'); if (F.some(x => x)) fin(); draw(); }).el), view);
    function draw() {
      const g = svg(480, 260, { 'aria-label': t('aria') }), on = i => used.some(x => x[0] === i); E.forEach(([a, b, c], i) => pipe(g, P[a], P[b], F[i] ? 3 + F[i] * .9 : 2.5, on(i) ? '--acc' : F[i] >= c ? '--ng' : F[i] ? '--blue' : '--line', F[i] + ' / ' + c)); const cur = way[way.length - 1]; ['S', 'A', 'B', 'T'].forEach(v => node(g, P[v], nm(v), v === cur ? '--acc' : '--line', v === cur ? '--accsoft' : '--card'));
      const N = next(cur).filter(x => !way.includes(x[0]));
      view.replaceChildren(g, row(t('nx'), ...N.map(x => btn(t(x[3] > 0 ? 'go' : 'bk', { v: nm(x[0]), n: x[1] }), () => go(x), x[3] > 0 ? '' : 'primary')), h('span', { style: 'min-height:44px' })), h('div', { class: 'read' }, rd(t('sum'), total(), total() === 13 ? 'ok' : '')), msg(m), h('div', { class: 'row' }, btn(t('re'), () => { used = []; reset(); }, 'sm')));
    }
    reset();
  });

  add('mincut', (el, t, api) => {
    const P = { S: [36, 130], A: [160, 44], B: [160, 216], C: [320, 44], D: [320, 216], T: [444, 130] }, E = [['S', 'A', 10], ['S', 'B', 5], ['A', 'C', 4], ['A', 'D', 8], ['B', 'D', 10], ['C', 'T', 10], ['D', 'C', 3], ['D', 'T', 7]], side = { S: 1, A: 0, B: 0, C: 0, D: 0, T: 0 }; let best = 99; const view = h('div'); el.append(view);
    function draw(u) {
      const g = svg(480, 260, { 'aria-label': t('aria') }); let c = 0; E.forEach(([a, b, w]) => { const cut = side[a] && !side[b]; if (cut) c += w; pipe(g, P[a], P[b], cut ? 6 : 2.5, cut ? '--ng' : '--line', w, a === 'A' && b === 'D' ? .4 : .5); }); best = Math.min(best, c);
      Object.keys(P).forEach(v => node(g, P[v], v === 'S' ? t('s') : v === 'T' ? t('t') : v, side[v] ? '--acc' : '--blue', side[v] ? '--accsoft' : '--bluesoft', 'ABCD'.includes(v) ? [t('node', { v }), () => { side[v] = 1 - side[v]; draw(1); }] : 0));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('c'), c, c === 14 ? 'ok' : ''), rd(t('b'), best), rd(t('o'), 14)), msg(t(c === 14 ? 'm1' : c < 18 ? 'm2' : 'm0', { n: c }))); if (!u) return; if (c === 14) api.done(0); if (c >= 25) api.done(1);
    }
    draw();
  });

  add('cutphoto', (el, t, api) => {
    const W = 20, H = 12, N = W * H, r = rng(23), truth = Array.from({ length: N }, (_, i) => { const x = i % W, y = Math.floor(i / W); return Math.hypot(x - 9.5, y - 3.2) < 2.7 || (y > 5 && Math.abs(x - 9.5) < 2 + (y - 5) * .95) ? 1 : 0; }), dark = truth.map(v => Math.max(0, Math.min(1, (v ? .72 : .28) + (r() + r() + r() - 1.5) * .5))); let k = 0; const view = h('div'), memo = {};
    /* 最小の切り口。入口＝人、出口＝背景。水位を使わない、幅優先の道探しをくり返す（240点なら十分に速い） */
    const cut = L => {
      if (memo[L]) return memo[L]; const S = N, T = N + 1, to = [], cap = [], adj = Array.from({ length: N + 2 }, () => []), e = (a, b, c, d) => { adj[a].push(to.length); to.push(b); cap.push(c); adj[b].push(to.length); to.push(a); cap.push(d || 0); }; dark.forEach((v, i) => { e(S, i, Math.round(v * 20)); e(i, T, Math.round((1 - v) * 20)); if (i % W < W - 1) e(i, i + 1, L, L); if (i + W < N) e(i, i + W, L, L); });
      let flow = 0, lev; const bfs = () => { lev = new Int16Array(N + 2).fill(-1); lev[S] = 0; const q = [S]; for (let i = 0; i < q.length; i++) adj[q[i]].forEach(x => { if (cap[x] && lev[to[x]] < 0) { lev[to[x]] = lev[q[i]] + 1; q.push(to[x]); } }); return lev[T] >= 0; }, dfs = (v, f, it) => { if (v === T) return f; for (; it[v] < adj[v].length; it[v]++) { const x = adj[v][it[v]]; if (cap[x] && lev[to[x]] === lev[v] + 1) { const d = dfs(to[x], Math.min(f, cap[x]), it); if (d) { cap[x] -= d; cap[x ^ 1] += d; return d; } } } return 0; }; while (bfs()) { const it = new Int32Array(N + 2); for (let f; (f = dfs(S, 1e9, it));) flow += f; }
      return memo[L] = [Array.from({ length: N }, (_, i) => lev[i] >= 0 ? 1 : 0), flow];
    };
    el.append(slider(t('l'), 0, 30, 1, k, v => v, v => { k = +v; draw(1); }).el, view);
    function draw(u) {
      const [R, flow] = cut(k), bad = R.filter((v, i) => v !== truth[i]).length, C = 11, g = svg(480, 176, { 'aria-label': t('aria') }); g.append(txt(115, 16, t('a'), 'm s'), txt(365, 16, t('b'), 'm s')); dark.forEach((v, i) => { const x = i % W * C, y = 26 + Math.floor(i / W) * C, q = Math.round((1 - v) * 225 + 20); g.append(s('rect', { x: 5 + x, y, width: C, height: C, style: `fill:rgb(${q},${q},${q})` }), s('rect', { x: 255 + x, y, width: C - .6, height: C - .6, style: `fill:var(${R[i] ? '--acc' : '--soft'})` })); });
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('w'), t('ko', { n: bad }), bad <= 10 ? 'ok' : bad > 25 ? 'ng' : ''), rd(t('f'), flow)), msg(t(k < 2 ? 'm0' : bad > 25 && k > 8 ? 'm2' : 'm1'))); if (!u) return; if (k === 0) api.done(0); if (bad <= 10) api.done(1);
    }
    draw();
  });
})();
