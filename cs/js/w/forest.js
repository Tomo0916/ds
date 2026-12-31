/* 講座「質問の木と、木の森」（決定木とランダムフォレスト） */
(() => {
  const { add, h, s, svg, txt, line, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = (m, c) => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, c ? h('b', { class: c }, m) : m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x);
  /* 点：[甘さ, 重さ, 種類]。本当の境目は曲線。1割ほど、種類が入れかわっている */
  const truth = (x, y) => y > 50 + 30 * Math.sin(x / 50 * Math.PI) ? 1 : 0, make = (n, seed, z) => { const r = rng(seed); return [...Array(n)].map(() => { const x = r() * 100, y = r() * 100; return [x, y, r() < z ? 1 - truth(x, y) : truth(x, y)]; }); };
  const TR = make(160, 13, .1), TE = make(1500, 99, .1), gini = (a, n) => n ? 2 * a / n * (1 - a / n) : 0;
  const best = (D, dims) => { const n = D.length, a = D.reduce((q, d) => q + d[2], 0), g0 = gini(a, n); let B = null; for (const k of dims) { const S = [...D].sort((p, q) => p[k] - q[k]); let l = 0; for (let i = 1; i < n; i++) { l += S[i - 1][2]; if (S[i][k] === S[i - 1][k]) continue; const g = g0 - (i * gini(l, i) + (n - i) * gini(a - l, n - i)) / n; if (!B || g > B.g + 1e-12) B = { k, t: (S[i][k] + S[i - 1][k]) / 2, g }; } } return B; };
  const grow = (D, dep, r) => { const a = D.reduce((q, d) => q + d[2], 0), leaf = { p: a / D.length }; if (!dep || !a || a === D.length) return leaf; const b = best(D, r ? [r() < .5 ? 0 : 1] : [0, 1]); if (!b) return leaf; const L = D.filter(d => d[b.k] < b.t), R = D.filter(d => d[b.k] >= b.t); return { k: b.k, t: b.t, l: grow(L, dep - 1, r), r: grow(R, dep - 1, r) }; }, ask = (T, x, y) => { while (T.p === undefined) T = (T.k ? y : x) < T.t ? T.l : T.r; return T.p > .5 ? 1 : 0; }, leaves = T => T.p !== undefined ? 1 : leaves(T.l) + leaves(T.r), acc = (f, D) => D.filter(d => f(d[0], d[1]) === d[2]).length / D.length;
  const X = v => 44 + v * 4.2, Y = v => 262 - v * 2.4, plot = (t, f, D) => { const g = svg(480, 300, { 'aria-label': t('aria') }); if (f) { const W = 50, H = 30, bg = s('g', { 'shape-rendering': 'crispEdges' }); for (let j = 0; j < H; j++) { let from = 0, c = null; for (let i = 0; i <= W; i++) { const v = i < W ? Math.round(f((i + .5) * 2, (j + .5) * 100 / H) * 10) : null; if (v !== c) { if (c !== null) bg.append(s('rect', { x: X(from * 2), y: Y((j + 1) * 100 / H), width: (i - from) * 8.4, height: 8.1, style: `fill:var(--${c >= 5 ? 'acc' : 'blue'});opacity:${(.1 + Math.abs(c - 5) * .06).toFixed(2)}` })); from = i; c = v; } } } g.append(bg); } g.append(line(44, 262, 466, 262, 'ln'), line(44, 262, 44, 20, 'ln'), txt(466, 290, t('xl'), 'e s'), txt(6, 14, t('yl'), 's')); D.forEach(d => g.append(d[2] ? s('circle', { cx: X(d[0]), cy: Y(d[1]), r: 4.5, class: 'fa' }) : s('rect', { x: X(d[0]) - 4, y: Y(d[1]) - 4, width: 8, height: 8, class: 'fb' }))); return g; };

  add('splitline', (el, t, api) => {
    const D = TR.slice(0, 60); let k = 0, th = 50; const B = best(D, [0, 1]), view = h('div'), sl = slider(t('th'), 5, 95, 1, th, v => v, v => { th = +v; draw(1); }), ax = pick([[0, t('k0')], [1, t('k1')]], 0, v => { k = v; draw(1); }); el.append(row(t('k'), ax.el), sl.el, view);
    function draw(u) {
      const L = D.filter(d => d[k] < th), R = D.filter(d => d[k] >= th), a = Q => Q.filter(d => d[2]).length, g0 = gini(a(D), D.length), g = g0 - (L.length * gini(a(L), L.length) + R.length * gini(a(R), R.length)) / D.length, pc = g / B.g * 100, G = plot(t, null, D), l = k ? line(44, Y(th), 466, Y(th), 'lng') : line(X(th), 20, X(th), 262, 'lng'); l.style.strokeWidth = 4; G.append(l); const side = (Q, n) => h('div', {}, h('span', {}, n), h('b', {}, t('mix', { a: a(Q), b: Q.length - a(Q) }))); view.replaceChildren(G, h('div', { class: 'read' }, side(L, t(k ? 'lo' : 'le')), side(R, t(k ? 'hi' : 'ri')), rd(t('sc'), Math.round(pc) + t('ten'), pc >= 95 ? 'ok' : '')), msg(t(pc >= 95 ? 's2' : pc >= 50 ? 's1' : 's0'), pc >= 95 ? 'ok' : '')); if (!u) return; if (pc >= 95) api.done(0);
    }
    draw();
  });

  add('treedepth', (el, t, api) => {
    let d = 1; const memo = [], view = h('div'), seen = new Set(); el.append(slider(t('d'), 1, 12, 1, d, v => t('dan', { n: v }), v => { d = +v; draw(1); }).el, view); const get = q => memo[q] = memo[q] || (() => { const T = grow(TR, q), f = (x, y) => ask(T, x, y); return { f, tr: acc(f, TR), te: acc(f, TE), n: leaves(T) }; })();
    function draw(u) {
      const m = get(d), g = svg(480, 120, { 'aria-label': t('aria2') }), x = q => 40 + (q - 1) * 38, y = v => 98 - (v - .6) * 220; [.6, .8, 1].forEach(v => g.append(line(36, y(v), 466, y(v), 'lns'), txt(32, y(v) + 4, v * 100, 'e s'))); for (const [k, c, f] of [['tr', 'lnb', 'fb'], ['te', 'lna', 'fa']]) { g.append(s('path', { d: 'M' + [...Array(12)].map((_, i) => `${x(i + 1)} ${y(get(i + 1)[k])}`).join('L'), class: 'ln ' + c, style: 'fill:none;stroke-width:3' }), s('circle', { cx: x(d), cy: y(m[k]), r: 6, class: f })); } for (let q = 1; q <= 12; q++) g.append(txt(x(q), 116, q, 'm s'));
      const bt = Math.max(...[...Array(12)].map((_, i) => get(i + 1).te)); view.replaceChildren(plot(t, m.f, TR), h('div', { class: 'read' }, rd(t('tr'), (m.tr * 100).toFixed(0) + '%'), rd(t('te'), (m.te * 100).toFixed(1) + '%', m.te === bt ? 'ok' : ''), rd(t('n'), t('ko', { n: m.n }))), g, msg(t(m.tr > .97 ? 's2' : m.te >= bt - .012 ? 's1' : d < 3 ? 's0' : 's3'))); if (!u) return; if (m.te === bt) api.done(0); if (m.tr >= .995) api.done(1);
    }
    draw();
  });

  add('forestvote', (el, t, api) => {
    const NS = [1, 3, 10, 30, 100]; let i = 0, mode = 1; const memo = {}, view = h('div'), seen = new Set(); el.append(slider(t('n'), 0, 4, 1, 0, v => t('hon', { n: NS[v] }), v => { i = +v; draw(1); }).el, row(t('m'), pick([[1, t('m1')], [0, t('m0')]], 1, v => { mode = v; draw(1); }).el), view);
    const trees = m => memo[m] = memo[m] || (() => { const r = rng(5); return [...Array(m ? 100 : 1)].map(() => m ? grow(TR.map(() => TR[Math.floor(r() * TR.length)]), 20, r) : grow(TR, 20)); })(), SC = {};
    function draw(u) {
      const n = NS[i], T = mode ? trees(1).slice(0, n) : trees(0), f = (x, y) => T.reduce((q, a) => q + ask(a, x, y), 0) / T.length, key = mode + '-' + n, q = SC[key] = SC[key] || [acc((x, y) => f(x, y) > .5 ? 1 : 0, TE), T.reduce((z, a) => z + acc((x, y) => ask(a, x, y), TE), 0) / T.length]; view.replaceChildren(plot(t, f, TR), h('div', { class: 'read' }, rd(t('te'), (q[0] * 100).toFixed(1) + '%', mode && n >= 30 ? 'ok' : ''), rd(t('one'), (q[1] * 100).toFixed(1) + '%')), msg(t(!mode ? 's0' : n >= 30 ? 's2' : n > 1 ? 's1' : 'z'), mode && n >= 30 ? 'ok' : '')); if (!u) return; if (mode && n === 100) api.done(0); if (!mode && n >= 30) api.done(1);
    }
    draw();
  });
})();
