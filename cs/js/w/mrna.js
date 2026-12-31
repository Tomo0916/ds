/* 技術の紹介「同じ指示を、どう書くか」：mRNAの配列設計 */
(() => {
  const { add, h, s, svg, txt, line, path, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, m);
  const COD = { L: [['UUA', .08], ['UUG', .13], ['CUU', .13], ['CUC', .20], ['CUA', .07], ['CUG', .40]], R: [['CGU', .08], ['CGC', .19], ['CGA', .11], ['CGG', .21], ['AGA', .20], ['AGG', .21]], S: [['UCU', .19], ['UCC', .22], ['UCA', .15], ['UCG', .05], ['AGU', .15], ['AGC', .24]], G: [['GGU', .16], ['GGC', .34], ['GGA', .25], ['GGG', .25]], V: [['GUU', .18], ['GUC', .24], ['GUA', .11], ['GUG', .47]], A: [['GCU', .26], ['GCC', .40], ['GCA', .23], ['GCG', .11]] };
  const P = 'LRSGVA', MX = {}; for (const a in COD) MX[a] = Math.max(...COD[a].map(q => q[1]));
  const PR = { AU: 1, UA: 1, GC: 1, CG: 1, GU: 1, UG: 1 }, ok = (a, b) => !!PR[a + b];
  const cai = q => Math.exp(P.split('').map((a, i) => Math.log(COD[a].find(c => c[0] === q.slice(i * 3, i * 3 + 3))[1] / MX[a])).reduce((x, y) => x + y, 0) / P.length);
  /* 1本の配列の、組める最大のペア（ヌシノフ法）と、その組み方 */
  function nus(q) {
    const n = q.length, M = Array.from({ length: n + 1 }, () => new Int32Array(n + 1));
    for (let L = 5; L <= n; L++) for (let i = 0; i + L <= n; i++) { const j = i + L; let b = M[i + 1][j]; for (let k = i + 4; k < j; k++) if (ok(q[i], q[k])) b = Math.max(b, 1 + M[i + 1][k] + M[k + 1][j]); M[i][j] = b; }
    const PS = [], st = [[0, n]]; while (st.length) { const [i, j] = st.pop(); if (j - i < 5) continue; if (M[i][j] === M[i + 1][j]) { st.push([i + 1, j]); continue; } for (let k = i + 4; k < j; k++) if (ok(q[i], q[k]) && M[i][j] === 1 + M[i + 1][k] + M[k + 1][j]) { PS.push([i, k]); st.push([i + 1, k], [k + 1, j]); break; } }
    return { n: M[0][n], P: PS };
  }
  /* 候補ぜんぶを、いちどに折りたたむ（格子の上の動的計画法） */
  function best(lam) {
    const N = [{ d: 0, out: [] }], S = [0], IN = [];
    P.split('').forEach((a, k) => { const nx = N.push({ d: (k + 1) * 3, out: [] }) - 1; COD[a].forEach(([c, w]) => { const n1 = N.push({ d: k * 3 + 1, out: [] }) - 1, n2 = N.push({ d: k * 3 + 2, out: [] }) - 1; N[S[k]].out.push([c[0], n1, 0]); N[n1].out.push([c[1], n2, 0]); N[n2].out.push([c[2], nx, lam * Math.log(w / MX[a])]); }); S.push(nx); });
    const n = N.length; for (let u = 0; u < n; u++) for (const [x, v, w] of N[u].out) (IN[v] = IN[v] || []).push([x, u, w]);
    const memo = new Map(), NEG = -1e9;
    const f = (u, v) => {
      if (N[u].d >= N[v].d) return u === v ? [0, ''] : [NEG, ''];
      const k = u * n + v; if (memo.has(k)) return memo.get(k);
      let b = [NEG, '']; memo.set(k, b);
      for (const [x, u2, w] of N[u].out) { const r = f(u2, v); if (r[0] + w > b[0]) b = [r[0] + w, x + r[1]]; }
      if (N[v].d - N[u].d >= 5) for (const [x, u2, w] of N[u].out) for (const [y, v2, w2] of (IN[v] || [])) if (ok(x, y)) { const r = f(u2, v2); if (r[0] > NEG / 2 && 1 + r[0] + w + w2 > b[0]) b = [1 + r[0] + w + w2, x + r[1] + y]; }
      for (let m = 0; m < n; m++) if (N[m].d > N[u].d && N[m].d < N[v].d) { const a = f(u, m), c = f(m, v); if (a[0] > NEG / 2 && c[0] > NEG / 2 && a[0] + c[0] > b[0]) b = [a[0] + c[0], a[1] + c[1]]; }
      memo.set(k, b); return b;
    };
    return f(0, S[P.length])[1];
  }
  const TOTAL = P.split('').reduce((a, c) => a * COD[c].length, 1), NM = { L: 'ロイシン', R: 'アルギニン', S: 'セリン', G: 'グリシン', V: 'バリン', A: 'アラニン' };
  const arc = (q, t, lab) => { const { n, P: PS } = nus(q), g = svg(480, 112, { 'data-fit': 1, 'aria-label': t('aria') }), X = i => 22 + i * 25.3; [...q].forEach((c, i) => { g.append(txt(X(i), 96, c, 'm s mono'), s('circle', { cx: X(i), cy: 90, r: 9, class: 'fb', opacity: .12 })); if (i % 3 === 0 && lab) g.append(txt(X(i) + 25, 20, t('aa' + P[i / 3]), 'm s')); }); PS.forEach(([i, j]) => { const r = (X(j) - X(i)) / 2; g.append(path(`M${X(i)} 80A${r} ${r * .72} 0 0 1 ${X(j)} 80`, 'lna', { style: 'fill:none;stroke-width:2' })); }); return [g, n]; };

  add('mrpick', (el, t, api) => {
    let C = P.split('').map(a => COD[a][0][0]), u = 0; const view = h('div'), D = new Set();
    el.append(h('div', {}, ...P.split('').map((a, k) => h('div', { class: 'row', style: 'flex-wrap:wrap' }, h('span', { class: 'lbl' }, t('aa' + a)), pick(COD[a].map(([c]) => [c, c]), C[k], v => { C = C.slice(); C[k] = v; u = 1; draw(); }).el))), view);
    function draw() {
      const q = C.join(''), [g, n] = arc(q, t, 1), ca = cai(q);
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('pea'), t('ko', { n })), rd(t('tsukai'), ca.toFixed(2), ca > .9 ? 'ok' : ca < .5 ? 'bad' : '')), msg(t(n >= 7 && ca >= .7 ? 's_ryou' : n >= 7 ? 's_pea' : ca >= .9 ? 's_cai' : 's0'))); view.dataset.v = [q, n, ca.toFixed(2)].join(); if (!u) return; if (n >= 7) D.add(1); if (ca >= .95) D.add(2); if (D.size === 2) api.done(0); if (n >= 7 && ca >= .7) api.done(1);
    }
    draw();
  });

  add('mrsearch', (el, t, api) => {
    let m = 'random', k = 20, u = 0, sd = 0; const view = h('div'), D = new Set(), KS = [5, 20, 100, 500, 2000];
    const sl = slider(t('kaisu'), 0, 4, 1, 1, v => t('kai', { n: KS[v] }), v => { k = KS[+v]; u = 1; draw(); });
    el.append(h('div', { class: 'row' }, pick([['random', t('random')], ['greedy', t('greedy')], ['dp', t('dp')]], m, v => { m = v; u = 1; draw(); }).el), sl.el, h('div', { class: 'row' }, btn(t('mou'), () => { sd++; u = 1; draw(); })), view);
    function draw() {
      let q, tries, ms = performance.now();
      if (m === 'dp') { q = best(0); tries = TOTAL; }
      else if (m === 'greedy') { let cur = P.split('').map(a => COD[a][0][0]); tries = 0; for (let i = 0; i < P.length; i++) { let bq = cur[i], bn = -1; for (const [c] of COD[P[i]]) { const z = cur.slice(); z[i] = c; const v = nus(z.join('')).n; tries++; if (v > bn) { bn = v; bq = c; } } cur[i] = bq; } q = cur.join(''); }
      else { const r = rng(7 + sd * 13); let bn = -1; q = ''; for (let i = 0; i < k; i++) { const z = P.split('').map(a => COD[a][Math.floor(r() * COD[a].length)][0]).join(''), v = nus(z).n; if (v > bn) { bn = v; q = z; } } tries = k; }
      ms = performance.now() - ms; const [g, n] = arc(q, t, 0);
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('mita'), tries >= TOTAL ? t('zenbu', { n: TOTAL.toLocaleString('en-US') }) : t('hon', { n: tries })), rd(t('pea'), t('ko', { n }), n >= 7 ? 'ok' : 'bad'), rd(t('byou'), t('ms', { n: ms.toFixed(0) }))), msg(t(m === 'dp' ? 's_dp' : m === 'greedy' ? 's_greedy' : n >= 7 ? 's_atari' : 's_random'))); view.dataset.v = [m, k, tries, n].join(); if (!u) return; if (m === 'random' && n < 7) D.add(1); if (m === 'greedy') D.add(2); if (m === 'dp') D.add(3); if (D.size === 3) api.done(0);
    }
    draw();
  });

  add('mrbal', (el, t, api) => {
    let lam = 0, u = 0; const view = h('div'), LS = [0, .15, .3, .5, .8, 1.2, 2];
    el.append(slider(t('omomi'), 0, 6, 1, 0, v => LS[v].toFixed(2), v => { lam = LS[+v]; u = 1; draw(); }).el, view);
    function draw() {
      const Q = LS.map(z => best(z)), q = Q[LS.indexOf(lam)], n = nus(q).n, ca = cai(q), g = svg(480, 180, { 'data-fit': 1, 'aria-label': t('aria') }), X = v => 60 + (v - .4) / .65 * 380, Y = v => 150 - (v - 4) / 4 * 128;
      g.append(line(50, 150, 468, 150, 'ln'), line(60, 10, 60, 158, 'ln'), txt(240, 176, t('yoko'), 'm s'), txt(8, 20, t('tate'), 's')); for (let v = 4; v <= 8; v++) g.append(txt(52, Y(v) + 4, v, 'e s'), line(57, Y(v), 468, Y(v), 'dash', { opacity: .3 })); [.4, .6, .8, 1].forEach(v => g.append(txt(X(v), 166, v.toFixed(1), 'm s')));
      const seen = new Set(); Q.forEach((z, i) => { const p = nus(z).n, c = cai(z), on = LS[i] === lam, key = p + ':' + c.toFixed(2); g.append(s('circle', { cx: X(c), cy: Y(p) + (seen.has(key) ? 7 : 0), r: on ? 9 : 5, class: on ? 'fa' : 'fs', opacity: on ? 1 : .55 })); seen.add(key); });
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('pea'), t('ko', { n }), n >= 7 ? 'ok' : ''), rd(t('tsukai'), ca.toFixed(2), ca >= .7 ? 'ok' : 'bad')), h('p', { class: 'mono', style: 'word-break:break-all;margin:.3em 0' }, q), msg(t(lam === 0 ? 's_0' : n >= 7 && ca >= .7 ? 's_ii' : ca >= .95 ? 's_dai' : 's_naka'))); view.dataset.v = [lam, n, ca.toFixed(2)].join(); if (!u) return; if (n >= 7 && ca >= .7) api.done(0);
    }
    draw();
  });
})();
