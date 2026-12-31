/* 技術：大きなAIが、小さなAIを育てる（蒸留） */
(() => {
  const { h, s, svg, txt, line, path, btn, slider, pick, rng } = window.CS;
  const read = (a, b) => h('div', { class: 'read' }, h('span', {}, a), h('b', {}, b));
  const dot = (x, y, r, c, o) => s('circle', { cx: x, cy: y, r, class: c, ...o });
  const gauss = R => Math.sqrt(-2 * Math.log(1 - R())) * Math.cos(6.2832 * R());
  const soft = (z, T) => { const m = Math.max(...z), e = z.map(v => Math.exp((v - m) / T)), a = e.reduce((x, y) => x + y); return e.map(v => v / a); };

  /* 1. 温度を上げると、2番目の候補が見えてくる */
  window.CS.add('dstemp', (el, t, api) => {
    const Z = [[14, 8.2, 2.5, .5], [9, 1.5, 6.6, .5], [9, 6.4, 1.2, .8]], TS = [.5, 1, 2, 3, 4, 5, 7, 10, 20, 50]; let k = 0, i = 1, u = false; const view = h('div'), seen = new Set();
    function draw() {
      const p = soft(Z[k], TS[i]), N = t('n' + k).split('/'), g = svg(480, 176, { 'data-fit': 1, 'aria-label': t('aria') });
      p.forEach((v, j) => { const y = 10 + j * 41; g.append(txt(112, y + 20, N[j], 'e'), s('rect', { x: 122, y, width: Math.max(1.5, v * 280), height: 30, rx: 4, class: j === 0 ? 'fa' : 'fb' }), txt(130 + v * 280, y + 20, v >= .995 && v < 1 ? (v * 100).toFixed(2) + '%' : v < .001 ? '0.1%' + t('miman') : (v * 100).toFixed(1) + '%', 's b')); });
      const o = p.slice(1).reduce((a, b) => a + b); view.replaceChildren(g, h('p', { class: 'msg' }, t(o < .02 ? 's_kata' : p[0] < .35 ? 's_hira' : 's_yoi' + k)));
      if (u && o >= .1 && p[0] >= .35) { seen.add(k); api.done(0); if (seen.has(1) && seen.has(2)) api.done(1); }
    }
    el.append(pick([0, 1, 2].map(q => [q, t('e' + q)]), k, v => { u = true; k = v; draw(); }).el, slider(t('ondo'), 0, TS.length - 1, 1, i, v => String(TS[v]), v => { u = true; i = v; draw(); }).el, view); draw();
  });

  /* 3種類の点。先生 = たくさんのデータで学んだ、ほぼ正しい確率 */
  const MU = [[-1.25, -.75], [1.25, -.75], [0, 1.35]], WT = b => MU.map(([a, c], i) => [-(a * a + c * c) / 2 + (i === 2 ? b : 0), a, c]), lg = (W, p) => W.map(w => w[0] + w[1] * p[0] + w[2] * p[1]), arg = z => z.indexOf(Math.max(...z));
  const draws = (R, n, skip) => Array.from({ length: n }, (_, i) => { const c = skip ? i % 2 : i % 3; return { c, p: [MU[c][0] + gauss(R), MU[c][1] + gauss(R)] }; });
  function learn(D, Y, it = 260) { const W = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], n = D.length; for (let k = 0; k < it; k++) { const G = [[0, 0, 0], [0, 0, 0], [0, 0, 0]]; for (let i = 0; i < n; i++) { const q = soft(lg(W, D[i].p), 1); for (let c = 0; c < 3; c++) { const e = q[c] - Y[i][c]; G[c][0] += e; G[c][1] += e * D[i].p[0]; G[c][2] += e * D[i].p[1]; } } for (let c = 0; c < 3; c++) for (let j = 0; j < 3; j++) W[c][j] -= .8 * (G[c][j] / n + .0008 * W[c][j]); } return W; }
  const TEST = draws(rng(4242), 900), acc = W => TEST.filter(d => arg(lg(W, d.p)) === d.c).length / TEST.length * 100, one = c => [0, 1, 2].map(j => +(j === c));

  /* 2. 同じ見本で、2人の生徒を育てる */
  window.CS.add('dstudy', (el, t, api) => {
    const R = rng(Date.now() % 65003), NS = [3, 6, 9, 15, 30, 60]; let k = 1, hide = false, m = 'hard', u = false, D, W; const view = h('div'), T0 = WT(0);
    function fresh() { D = draws(R, NS[k], hide); W = { hard: learn(D, D.map(d => one(d.c))), soft: learn(D, D.map(d => soft(lg(T0, d.p), 1)), 900) }; }
    function draw() {
      const g = svg(480, 268, { 'data-fit': 1, 'aria-label': t('aria') }), z = 8, G = s('g', { 'shape-rendering': 'crispEdges', opacity: .33 }), X = v => 240 + v * 62, Y = v => 142 - v * 40; for (let y = 0; y < 268; y += z) for (let x = 0; x < 480; x += z) G.append(s('rect', { x, y, width: z, height: z, class: ['fb', 'fg', 'fa'][arg(lg(W[m], [(x + z / 2 - 240) / 62, (142 - y - z / 2) / 40]))] })); g.append(G);
      const edge = []; for (let y = 2; y < 268; y += 4) for (let x = 2; x < 480; x += 4) { const f = (a, b) => arg(lg(T0, [(a - 240) / 62, (142 - b) / 40])), c = f(x, y); if (c !== f(x + 4, y) || c !== f(x, y + 4)) edge.push([x, y]); } edge.forEach(([x, y]) => g.append(s('rect', { x, y, width: 2.4, height: 2.4, class: 'fk' })));
      for (const d of D) { const x = X(d.p[0]), y = Y(d.p[1]); if (m === 'hard') g.append(dot(x, y, 7, ['fb', 'fg', 'fa'][d.c], { stroke: 'var(--bg)', 'stroke-width': 1.5 })); else { const q = soft(lg(T0, d.p), 1); let a = -Math.PI / 2; q.forEach((v, c) => { const b = a + Math.min(v, .9999) * 2 * Math.PI, L = v > .5 ? 1 : 0; g.append(s('path', { d: `M${x},${y} L${x + 11 * Math.cos(a)},${y + 11 * Math.sin(a)} A11,11 0 ${L} 1 ${x + 11 * Math.cos(b)},${y + 11 * Math.sin(b)} Z`, class: ['fb', 'fg', 'fa'][c] })); a = b; }); } }
      const A = acc(W.hard), B = acc(W.soft); view.replaceChildren(g, h('p', { class: 's' }, t('hanrei')), h('div', { class: 'reads' }, read(t('ah'), t('pc', { n: A.toFixed(0) })), read(t('as'), t('pc', { n: B.toFixed(0) })), read(t('sen'), t('pc', { n: acc(T0).toFixed(0) }))), h('p', { class: 'msg' }, t(hide ? (m === 'hard' ? 's_hh' : 's_hs') : m === 'hard' ? 's_h' : 's_s')));
      if (u && !hide && m === 'soft' && NS[k] <= 9 && B > A) api.done(0); if (u && hide && m === 'soft') api.done(1);
    }
    fresh(); el.append(pick([['hard', t('hard')], ['soft', t('soft')]], m, v => { u = true; m = v; draw(); }).el, slider(t('mihon'), 0, 5, 1, k, v => t('ko', { n: NS[v] }), v => { u = true; k = v; fresh(); draw(); }).el, view, h('div', { class: 'row' }, btn(t('betsu'), () => { u = true; fresh(); draw(); }), (() => { const b = btn(t('kakusu'), () => { u = true; hide = !hide; b.classList.toggle('on', hide); b.setAttribute('aria-pressed', String(hide)); fresh(); draw(); }, 'sm'); return b; })())); draw();
  });

  /* 3. 先生のくせも、うつる */
  window.CS.add('dsbias', (el, t, api) => {
    const NS = [3, 6, 12, 24, 48, 96, 192], TR = 8, SETS = NS.map((n, i) => Array.from({ length: TR }, (_, q) => draws(rng(900 + i * 50 + q), n))), HARD = SETS.map(S => S.reduce((a, D) => a + acc(learn(D, D.map(d => one(d.c)), 160)), 0) / TR); let b = 0, k = 1, u = false; const view = h('div');
    function draw() {
      const W = WT(b), So = SETS.map(S => S.slice(0, 4).reduce((a, D) => a + acc(learn(D, D.map(d => soft(lg(W, d.p), 1)), 160)), 0) / 4), g = svg(480, 230, { 'data-fit': 1, 'aria-label': t('aria') }), X = i => 60 + i * 64, Y = v => 180 - (v - 50) * 4.4;
      for (const v of [50, 60, 70, 80]) g.append(line(48, Y(v), 460, Y(v), v === 50 ? 'ln' : 'ln dash'), txt(44, Y(v) + 4, v + '%', 'e s')); NS.forEach((n, i) => g.append(txt(X(i), 198, n, 'm s'))); g.append(txt(254, 220, t('yoko'), 'm s'), line(X(k), 30, X(k), 180, 'ln'));
      const pl = a => a.map((v, i) => (i ? 'L' : 'M') + X(i) + ',' + Y(Math.max(50, v)).toFixed(1)).join(' '); g.append(path(pl(HARD), 'lnb', { 'stroke-width': 3 }), path(pl(So), 'lna', { 'stroke-width': 3 }), dot(X(k), Y(HARD[k]), 5.5, 'fb'), dot(X(k), Y(Math.max(50, So[k])), 5.5, 'fa'), txt(56, 18, t('ao'), 's'));
      const A = HARD[k], B = So[k]; view.replaceChildren(g, h('div', { class: 'reads' }, read(t('sen'), t('pc', { n: acc(W).toFixed(0) })), read(t('hito'), t('pc', { n: A.toFixed(0) })), read(t('dash'), t('pc', { n: B.toFixed(0) }))), h('p', { class: 'msg' }, t(B > A + .7 ? 's_sen' : A > B + .7 ? 's_hito' : 's_onaji')));
      if (u && b >= 2 && A > B + .7) api.done(0); if (u && b >= 2 && B > A + .7) api.done(1);
    }
    el.append(slider(t('kuse'), 0, 4, .5, b, v => v.toFixed(1), v => { u = true; b = v; draw(); }).el, slider(t('mihon'), 0, 6, 1, k, v => t('ko', { n: NS[v] }), v => { u = true; k = v; draw(); }).el, view); draw();
  });
})();
