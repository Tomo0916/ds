/* 単元「少しずつよくする：山登りと焼きなまし」 */
(() => {
  const { add, h, s, svg, txt, line, path, pick, slider, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x);

  add('seatplan', (el, t, api) => {
    const W = 4, H = 3, N = 12, NR = ['AB', 'AC', 'BD', 'CE', 'DF', 'EG', 'FH', 'GI', 'HJ', 'IK', 'JL', 'KL', 'AF', 'CH', 'EK'], FR = ['AL', 'BC', 'DG', 'FI'], A = [], V = {}, R = rng(17), nm = i => String.fromCharCode(65 + i); for (let i = 0; i < N; i++) { if (i % W < W - 1) A.push([i, i + 1]); if (i + W < N) A.push([i, i + W]); }
    const put = (p, v) => { const a = p.charCodeAt(0) - 65, b = p.charCodeAt(1) - 65; V[a + ',' + b] = V[b + ',' + a] = v; }; NR.forEach(p => put(p, 1)); FR.forEach(p => put(p, -2));
    const val = (S, i, j) => V[S[i] + ',' + S[j]] || 0, sc = S => A.reduce((a, [i, j]) => a + val(S, i, j), 0), mix = () => { const a = [...Array(N).keys()]; for (let i = N - 1; i; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    let S = mix(), sel = -1, hi = sc(S), note = t('s0'); const view = h('div'); el.append(view); const swap = (i, j) => { [S[i], S[j]] = [S[j], S[i]]; };
    const bestSwap = () => { let c = sc(S), m = null; for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) { swap(i, j); const v = sc(S); swap(i, j); if (v > c) { c = v; m = [i, j]; } } return m; };
    const after = d => { const c = sc(S); hi = Math.max(hi, c); if (c === 14) { note = t('best'); api.done(1); } else if (!bestSwap()) { note = t('top'); api.done(0); } else note = d > 0 ? t('up', { n: d }) : d < 0 ? t('dn', { n: -d }) : t('eq'); draw(); };
    const tap = i => { if (sel < 0) { sel = i; note = t('sel', { a: nm(S[i]) }); draw(); } else if (sel === i) { sel = -1; note = t('s0'); draw(); } else { const c = sc(S); swap(sel, i); sel = -1; after(sc(S) - c); } };
    function draw() {
      const g = svg(480, 292, { 'aria-label': t('aria') }), X = i => 62 + i % W * 118, Y = i => 46 + (i / W | 0) * 98; A.forEach(([i, j]) => { const v = val(S, i, j); if (v) g.append(s('line', { x1: X(i), y1: Y(i), x2: X(j), y2: Y(j), style: `stroke:var(${v > 0 ? '--ok' : '--ng'});stroke-width:${v > 0 ? 9 : 7}${v > 0 ? '' : ';stroke-dasharray:9 5'}` })); });
      S.forEach((p, i) => { const b = s('g', { role: 'button', tabindex: 0, 'aria-label': nm(p), style: 'cursor:pointer' }, s('circle', { cx: X(i), cy: Y(i), r: 28, style: `fill:var(${sel === i ? '--accsoft' : '--card'});stroke:var(${sel === i ? '--acc' : '--sub'});stroke-width:2.4` }), txt(X(i), Y(i) + 8, nm(p), 'm b xl')); b.addEventListener('click', () => tap(i)); b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(i); } }); g.append(b); });
      const on = (p, bad) => { const a = S.indexOf(p.charCodeAt(0) - 65), b = S.indexOf(p.charCodeAt(1) - 65), k = A.some(([i, j]) => (i === a && j === b) || (i === b && j === a)); return h('span', { class: 'mono', style: `display:inline-block;margin:0 9px 2px 0;${k ? `color:var(${bad ? '--ng' : '--ok'});font-weight:700` : 'color:var(--sub)'}` }, p[0] + '–' + p[1]); };
      view.replaceChildren(g, h('p', { class: 'lbl', style: 'margin:6px 0 2px' }, t('near') + ' ', ...NR.map(p => on(p))), h('p', { class: 'lbl', style: 'margin:0 0 6px' }, t('far') + ' ', ...FR.map(p => on(p, 1))), h('div', { class: 'row' }, btn(t('b1'), () => { sel = -1; const m = bestSwap(), c = sc(S); if (m) swap(m[0], m[1]); after(sc(S) - c); }, 'sm'), btn(t('b2'), () => { S = mix(); sel = -1; note = t('s0'); hi = Math.max(hi, sc(S)); draw(); }, 'sm')), h('div', { class: 'read' }, rd(t('p'), t('pt', { n: sc(S) }), sc(S) === 14 ? 'ok' : ''), rd(t('hi'), t('pt', { n: hi }))), msg(note));
    }
    draw();
  });

  add('accept', (el, t, api) => {
    let d = 5, T = 5; const view = h('div'), R = rng(3), Z = Array.from({ length: 100 }, () => R()); let mark = 0;
    el.append(slider(t('d'), 1, 20, 1, d, v => v, v => { d = +v; mark = 0; draw(1); }).el, slider(t('t'), 1, 40, 1, T, v => v, v => { T = +v; mark = 1; draw(1); }).el, view);
    function draw(u) {
      const p = Math.exp(-d / T), g = svg(480, 196, { 'aria-label': t('aria') }); Z.forEach((z, i) => g.append(s('circle', { cx: 23 + i % 20 * 22.8, cy: 22 + (i / 20 | 0) * 38, r: 9, style: z < p ? 'fill:var(--blue)' : 'fill:none;stroke:var(--sub);stroke-width:1.6' })));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('r'), t('pc', { n: p < .01 ? (p * 100).toFixed(2) : Math.round(p * 100) }))), msg(t(p > .75 ? 'm0' : p > .03 ? 'm1' : 'm2'))); if (!u) return; if (p >= .295 && p < .455) api.done(0); if (p < .01 && mark) api.done(1);
    }
    draw();
  });

  add('annealtsp', (el, t, api) => {
    const N = 30, K = 20000, R0 = rng(11), P = Array.from({ length: N }, () => [R0(), R0()]), dist = (a, b) => Math.hypot(P[a][0] - P[b][0], P[a][1] - P[b][1]), len = o => o.reduce((a, x, i) => a + dist(x, o[(i + N - 1) % N]), 0), HOT = [0, .2, 3], START = (() => { const a = [...Array(N).keys()]; for (let i = N - 1; i; i--) { const j = Math.floor(R0() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; })(), memo = {}; let hi = 0, k = 0, sd = 1;
    const run = () => { const key = hi + ',' + sd; if (memo[key]) return memo[key]; const R = rng(40 + sd * 7), o = [...START]; let c = len(o); const F = [[...o]], L = [c]; for (let q = 0; q < K; q++) { const T = HOT[hi] * (1 - q / K) + 1e-9, i = Math.floor(R() * N); let j = Math.floor(R() * (N - 1)); if (j >= i) j++; [o[i], o[j]] = [o[j], o[i]]; const n = len(o), d = n - c; if (d < 0 || R() < Math.exp(-d / T)) c = n; else [o[i], o[j]] = [o[j], o[i]]; if ((q + 1) % 200 === 0) { F.push([...o]); L.push(c); } } return (memo[key] = { F, L }); };
    const view = h('div'), sl = slider(t('k'), 0, 100, 1, 0, v => t('kn', { n: (v * 200).toLocaleString('en') }), v => { k = +v; draw(1); }); el.append(row(t('h'), pick([0, 1, 2].map(i => [i, t('h' + i)]), 0, v => { hi = +v; draw(1); }).el), h('div', { class: 'row' }, btn(t('nw'), () => { sd++; draw(1); }, 'sm')), sl.el, view);
    function draw(u) {
      const { F, L } = run(), o = F[k], g = svg(480, 390, { 'aria-label': t('aria') }), X = a => 90 + P[a][0] * 300, Y = a => 14 + P[a][1] * 240; g.append(s('path', { d: 'M' + o.map(a => X(a).toFixed(1) + ',' + Y(a).toFixed(1)).join('L') + 'Z', style: 'fill:none;stroke:var(--acc);stroke-width:2.4;stroke-linejoin:round' })); P.forEach((_, a) => g.append(s('circle', { cx: X(a), cy: Y(a), r: 5, class: 'fb' })));
      const gx = i => 40 + i / 100 * 432, gy = v => 370 - v / 20 * 92; [0, 10, 20].forEach(v => g.append(s('line', { x1: 40, y1: gy(v), x2: 472, y2: gy(v), style: 'stroke:var(--line);stroke-width:1' }), txt(34, gy(v) + 5, String(v), 'e s mono'))); g.append(path('M' + L.map((v, i) => gx(i).toFixed(1) + ',' + gy(Math.min(20, v)).toFixed(1)).join('L'), 'ln lnb', { style: 'fill:none;stroke-width:2' }), s('circle', { cx: gx(k), cy: gy(Math.min(20, L[k])), r: 6, class: 'fa' }), txt(472, 387, t('x'), 'e s'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('l'), L[k].toFixed(2)), rd(t('le'), Math.min(...L.slice(0, k + 1)).toFixed(2))), msg(t('m' + hi))); if (!u) return; if (!hi && k === 100) api.done(0); if (hi === 1 && L[k] < 5.4) api.done(1); if (hi === 2 && k >= 45 && k <= 55) api.done(2);
    }
    draw();
  });
})();
