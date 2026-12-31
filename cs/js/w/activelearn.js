/* 講座「次に、どれを教える？」 */
(() => {
  const { add, h, s, svg, txt, line, path, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, m);

  // 100枚のカードの中の、境目をさがす
  add('alline', (el, t, api) => {
    const N = 100; let sec, K, u = 0, rd0 = rng(41), auto; const view = h('div'); el.append(view);
    function reset() { sec = 8 + Math.floor(rd0() * 84); K = {}; auto = 0; draw(); }
    const lohi = () => { let lo = -1, hi = N; Object.keys(K).forEach(i => { i = +i; if (K[i]) hi = Math.min(hi, i); else lo = Math.max(lo, i); }); return [lo, hi]; };
    function ask(i, a) { if (i < 0 || i >= N || i in K) return; K[i] = +(i >= sec); u = 1; if (a) auto = a; draw(); }
    function draw() {
      const [lo, hi] = lohi(), n = Object.keys(K).length, ok = hi - lo === 1, g = svg(480, 176, { 'data-fit': 1, 'aria-label': t('aria') }); for (let i = 0; i < N; i++) { const x = 12 + i % 20 * 23, y = 8 + Math.floor(i / 20) * 33, on = i in K, sure = i <= lo ? 0 : i >= hi ? 1 : -1, r = s('rect', { x, y, width: 20, height: 28, rx: 4, class: on ? (K[i] ? 'fa' : 'fb') : sure < 0 ? 'bx' : sure ? 'bxa' : 'bxb', style: 'cursor:pointer' }); r.addEventListener('click', () => { if (!ok) ask(i, 0); }); g.append(r); if (on) g.append(s('text', { x: x + 10, y: y + 19, class: 'm s b', style: 'fill:var(--card);pointer-events:none' }, K[i] ? '○' : '×')); }
      view.replaceChildren(g, h('div', { class: 'row' }, btn(t('mannaka'), () => { const [a, b] = lohi(); if (b - a > 1) ask(Math.floor((a + b) / 2), 0); }, 'pri'), btn(t('kuji'), () => { const L = [...Array(N).keys()].filter(i => !(i in K)); if (hi - lo > 1) ask(L[Math.floor(rd0() * L.length)], 1); }), btn(t('hajime'), reset)), h('div', { class: 'read' }, rd(t('kiita'), t('mai', { n }), ok ? 'ok' : ''), rd(t('nokori'), t('mai', { n: hi - lo - 1 }))), msg(t(ok ? n <= 7 ? 's_hayai' : 's_mitsuketa' : n ? 's_totyu' : 's_hajime'))); view.dataset.v = [n, lo, hi, auto].join(); if (!u) return; if (ok && n <= 7) api.done(0); if (auto && n >= 12) api.done(1);
    }
    reset();
  });

  // いちばん近い例にならう機械。どれに名前をつけるかを選ぶ
  const NP = 260, make = (sd, isl) => { const r = rng(sd), P = []; while (P.length < NP) { let x = r(), y = r(); if (isl && P.length < 26) { x = .86 + r() * .1; y = .86 + r() * .1; P.push([x, y, 0]); continue; } if (isl && x > .72 && y > .72) continue; P.push([x, y, isl ? +(y > .45 + .1 * Math.sin(x * 6.5)) : +(y > .5 + .22 * Math.sin(x * 6.5))]); } return P; };
  const start = (P, sd) => { const M = { P, r: rng(sd), K: [], d0: Array(NP).fill(9), d1: Array(NP).fill(9), used: Array(NP).fill(0) }; put(M, P.findIndex((p, i) => p[2] === 0 && i >= 26)); put(M, P.findIndex(p => p[2] === 1)); return M; };
  function put(M, i) { M.used[i] = 1; M.K.push(i); const D = M.P[i][2] ? M.d1 : M.d0; M.P.forEach((p, j) => { const q = Math.hypot(p[0] - M.P[i][0], p[1] - M.P[i][1]); if (q < D[j]) D[j] = q; }); }
  const more = (M, mode, eps) => { let b = -1; if (mode === 'ran' || M.r() < eps) { do { b = Math.floor(M.r() * NP); } while (M.used[b]); } else { let m = 9; for (let j = 0; j < NP; j++) if (!M.used[j]) { const q = Math.abs(M.d0[j] - M.d1[j]) / (M.d0[j] + M.d1[j]); if (q < m) { m = q; b = j; } } } put(M, b); }, acc = (M, L) => { const A = L || M.P.map((_, i) => i); return A.filter(j => (M.d1[j] < M.d0[j] ? 1 : 0) === M.P[j][2]).length / A.length; };
  const MEMO = {}, avg = (mode, eps, isl, n) => { const k = [mode, eps, isl].join(); if (!MEMO[k]) { const o = Array(61).fill(0), q = Array(61).fill(0), I = [...Array(26).keys()]; for (let sd = 1; sd <= 20; sd++) { const M = start(make(sd, isl), sd); for (let i = 2; i <= 60; i++) { o[i] += acc(M) / 20; q[i] += acc(M, I) / 20; if (i < 60) more(M, mode, eps); } } MEMO[k] = [o, q]; } return MEMO[k]; };
  const cloud = (g, M, x0, w, hh) => { const X = x => x0 + x * w, Y = y => 8 + (1 - y) * hh; M.P.forEach((p, j) => { const v = M.d1[j] < M.d0[j]; if (!M.used[j]) g.append(s('circle', { cx: X(p[0]), cy: Y(p[1]), r: 3, class: v ? 'fa' : 'fb', opacity: .5 })); }); M.K.forEach((i, k) => { const p = M.P[i]; g.append(s('circle', { cx: X(p[0]), cy: Y(p[1]), r: 6.5, class: p[2] ? 'fa' : 'fb', style: `stroke:var(--ink);stroke-width:${k >= M.K.length - 5 && k > 1 ? 3 : 1.2}` })); }); };

  add('alpool', (el, t, api) => {
    let md = 'unc', M = start(make(8, 0), 8), u = 0; const seen = {}, view = h('div'); el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('erabi')), pick([['unc', t('unc')], ['ran', t('ran')]], md, v => { md = v; M = start(make(8, 0), 8); draw(); }).el), view);
    function draw() {
      const n = M.K.length, a = acc(M), g = svg(480, 236, { 'data-fit': 1, 'aria-label': t('aria') }); g.append(s('rect', { x: 8, y: 2, width: 228, height: 228, rx: 8, class: 'bx' })); cloud(g, M, 18, 208, 212); const X = v => 284 + v / 60 * 184, Y = v => 200 - (v - .6) / .4 * 170; g.append(line(284, 200, 470, 200, 'ln'), line(284, 26, 284, 200, 'ln')); [.6, .8, 1].forEach(v => g.append(txt(278, Y(v) + 4, (v * 100).toFixed(0) + '%', 'e s'))); [0, 30, 60].forEach(v => g.append(txt(X(v), 216, String(v), 'm s'))); g.append(txt(376, 232, t('jiku'), 'm s'), txt(290, 18, t('jiku2'), 's')); [['ran', 'ln'], ['unc', 'lna']].forEach(([q, c]) => { if (!seen[q]) return; const A = avg(q, 0, 0)[0]; g.append(path('M' + A.map((v, i) => [X(i), Y(Math.max(.6, v))]).slice(2, seen[q] + 1).map(z => z.map(v => v.toFixed(1)).join(' ')).join('L'), c, { style: 'fill:none;stroke-width:3' })); }); g.append(s('circle', { cx: X(n), cy: Y(Math.max(.6, a)), r: 5, class: 'fg' }));
      view.replaceChildren(g, h('div', { class: 'row' }, btn(t('oshieru'), () => { if (n >= 60) return; u = 1; for (let i = 0; i < 5 && M.K.length < 60; i++) more(M, md, 0); seen[md] = Math.max(seen[md] || 0, M.K.length); draw(); }, 'pri'), btn(t('hajime'), () => { M = start(make(8, 0), 8); draw(); })), h('div', { class: 'read' }, rd(t('oshieta'), t('ko', { n })), rd(t('seikai'), (a * 100).toFixed(0) + '%', a >= .95 ? 'ok' : '')), msg(t(n === 2 ? 's_hajime' : md === 'unc' ? a >= .95 ? 's_unc2' : 's_unc' : 's_ran'))); view.dataset.v = [md, n, (a * 100).toFixed(1)].join(); if (!u) return; if (md === 'unc' && a >= .95) api.done(0); if (seen.ran >= 30 && seen.unc >= 30) api.done(1);
    }
    draw();
  });

  add('altrap', (el, t, api) => {
    let ep = 0, n = 30, u = 0; const view = h('div'), I = [...Array(26).keys()]; el.append(slider(t('kuji'), 0, 100, 10, ep, v => v + '%', v => { ep = +v; u = 1; draw(); }).el, slider(t('kazu'), 5, 60, 5, n, v => t('ko', { n: v }), v => { n = +v; u = 1; draw(); }).el, view);
    function draw() {
      const M = start(make(2, 1), 2); while (M.K.length < n) more(M, 'unc', ep / 100); const [A, B] = avg('unc', ep / 100, 1), g = svg(480, 236, { 'data-fit': 1, 'aria-label': t('aria') }); g.append(s('rect', { x: 126, y: 2, width: 228, height: 228, rx: 8, class: 'bx' })); cloud(g, M, 136, 208, 212); g.append(s('circle', { cx: 136 + .91 * 208, cy: 8 + .09 * 212, r: 21, class: 'lnr', style: 'fill:none;stroke-width:2.5;stroke-dasharray:5 4' }), txt(362, 24, t('sima'), 's')); const got = M.K.some(i => i < 26);
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('zentai'), (A[n] * 100).toFixed(0) + '%'), rd(t('simano'), (B[n] * 100).toFixed(0) + '%', B[n] >= .8 ? 'ok' : B[n] < .5 ? 'bad' : '')), msg(t(got ? 's_got' : 's_no') + t(B[n] < .5 ? 's_bad' : B[n] < .8 ? 's_mid' : 's_good'))); view.dataset.v = [ep, n, (A[n] * 100).toFixed(1), (B[n] * 100).toFixed(1), got].join(); if (!u) return; if (ep === 0 && B[n] < .5) api.done(0); if (n <= 30 && B[n] >= .8) api.done(1);
    }
    draw();
  });
})();
