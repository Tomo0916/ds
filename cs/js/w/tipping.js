/* 講座「急につながる：境目のふしぎ」 */
(() => {
  const { add, h, s, svg, txt, line, path, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = (m, c) => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, c ? h('b', { class: c }, m) : m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x);
  /* 仲間分け（素集合データ構造） */
  const uf = n => { const p = new Int32Array(n).map((_, i) => i), z = new Int32Array(n).fill(1), find = i => { while (p[i] !== i) { p[i] = p[p[i]]; i = p[i]; } return i; }; return { find, z, join(a, b) { a = find(a); b = find(b); if (a === b) return; if (z[a] < z[b]) [a, b] = [b, a]; p[b] = a; z[a] += z[b]; } }; };
  const grid = (n, v, p) => { const U = uf(n * n + 2), T = n * n, B = T + 1; for (let i = 0; i < T; i++) { if (v[i] >= p) continue; const x = i % n, y = Math.floor(i / n); if (!y) U.join(i, T); if (y === n - 1) U.join(i, B); if (x && v[i - 1] < p) U.join(i, i - 1); if (y && v[i - n] < p) U.join(i, i - n); } return { U, T, B, ok: U.find(T) === U.find(B) }; };
  const curve = (P, c, w) => { const q = path('M' + P.map(a => a.map(v => v.toFixed(1)).join(' ')).join('L'), 'ln'); q.setAttribute('style', `fill:none;stroke:${c};stroke-width:${w || 3};stroke-linejoin:round`); return q; };

  add('seepgrid', (el, t, api) => {
    const N = 40; let p = 45, seed = 1, V; const mk = () => { const r = rng(seed * 31 + 5); V = Float64Array.from({ length: N * N }, () => r()); }; mk(); const view = h('div'); el.append(slider(t('p'), 0, 100, 1, p, v => `${v}%`, v => { p = +v; draw(1); }).el, view);
    function draw(u) {
      const G = grid(N, V, p / 100), g = svg(480, 408, { 'aria-label': t('aria'), 'shape-rendering': 'crispEdges' }), W = 10, x0 = 40, y0 = 4, top = G.U.find(G.T); let wet = 0, dO = '', dW = ''; for (let i = 0; i < N * N; i++) if (V[i] < p / 100) { const q = `M${x0 + (i % N) * W} ${y0 + Math.floor(i / N) * W}h${W}v${W}h-${W}z`; if (G.U.find(i) === top) { wet++; dW += q; } else dO += q; } g.append(s('rect', { x: x0, y: y0, width: N * W, height: N * W, style: 'fill:var(--sub);opacity:.55' }), s('path', { d: dO, style: 'fill:var(--card)' }), s('path', { d: dW, style: 'fill:var(--blue)' }));
      view.replaceChildren(g, h('div', { class: 'row' }, btn(t('re'), () => { seed++; mk(); draw(1); }, 'sm')), h('div', { class: 'read' }, rd(t('wet'), `${Math.round(100 * wet / N / N)}%`), rd(t('ok'), t(G.ok ? 'yes' : 'no'), G.ok ? 'ok' : 'ng')), msg(t(G.ok ? 's1' : p > 54 ? 's2' : 's0'))); if (!u) return; if (G.ok) api.done(0);
    }
    draw();
  });

  add('seepcurve', (el, t, api) => {
    const NS = [5, 20, 80], C = ['var(--ok)', 'var(--blue)', 'var(--acc)'], K = [400, 200, 50]; let D = [], n = 0; const seen = new Set(), view = h('div'); /* 1回の実験で「何%で初めて通るか」を、はさみうちで求める */
    const run = i => { const N = NS[i], r = rng(77 + i), A = []; for (let k = 0; k < K[i]; k++) { const V = Float64Array.from({ length: N * N }, () => r()); let a = 0, b = 1; for (let j = 0; j < 9; j++) { const m = (a + b) / 2; if (grid(N, V, m).ok) b = m; else a = m; } A.push((a + b) / 2); } return A.sort((a, b) => a - b); }; el.append(row(t('n'), pick(NS.map((v, i) => [i, `${v}×${v}`]), n, v => { n = +v; draw(1); }).el), view);
    function draw(u) {
      if (!D[n]) D[n] = run(n); seen.add(n); const g = svg(480, 236, { 'aria-label': t('aria') }), X = v => 44 + v * 4.2, Y = v => 200 - v * 1.8; [0, 50, 100].forEach(v => g.append(line(44, Y(v), 464, Y(v), 'lns'), txt(38, Y(v) + 5, v, 'e s mono'))); g.append(line(X(59.27), 20, X(59.27), 200, 'ln dash')); D.forEach((A, i) => { if (!A) return; const P = []; for (let v = 0; v <= 100; v++) { let c = 0; while (c < A.length && A[c] * 100 <= v) c++; P.push([X(v), Y(100 * c / A.length)]); } g.append(curve(P, C[i], i === n ? 4 : 2)); }); [0, 20, 40, 60, 80, 100].forEach(v => g.append(txt(X(v), 218, v, 'm s mono'))); g.append(txt(464, 234, t('x'), 'e s'), txt(48, 14, t('y'), 's'));
      const A = D[n], q = f => A[Math.floor((A.length - 1) * f)] * 100; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('mid'), `${q(.5).toFixed(1)}%`), rd(t('wid'), `${q(.1).toFixed(0)}〜${q(.9).toFixed(0)}%`)), msg(t('s' + n))); if (u && seen.size === 3) api.done(0);
    }
    draw();
  });

  add('giantgroup', (el, t, api) => {
    const N = 220, r = rng(9), E = [], P = []; while (E.length < N * 2) { const a = Math.floor(r() * N), b = Math.floor(r() * N); if (a !== b) E.push([a, b]); } for (let i = 0; i < N; i++) { const q = Math.sqrt((i + .5) / N), a = i * 2.39996; P.push([240 + 222 * q * Math.cos(a), 132 + 122 * q * Math.sin(a)]); } let m = 40; const H = (() => { const U = uf(N), o = [1]; E.forEach(([a, b]) => { U.join(a, b); let mx = 0; for (let i = 0; i < N; i++) if (U.find(i) === i) mx = Math.max(mx, U.z[i]); o.push(mx); }); return o; })(), view = h('div'); el.append(slider(t('m'), 0, N * 2, 5, m, v => t('hon', { n: v }), v => { m = +v; draw(1); }).el, view);
    function draw(u) {
      const U = uf(N); E.slice(0, m).forEach(([a, b]) => U.join(a, b)); let big = 0; for (let i = 0; i < N; i++) if (U.z[U.find(i)] > U.z[U.find(big)]) big = i; big = U.find(big); const g = svg(480, 268, { 'aria-label': t('aria') }); let d0 = '', d1 = ''; E.slice(0, m).forEach(([a, b]) => { const q = `M${P[a].map(v => v.toFixed(1)).join(' ')}L${P[b].map(v => v.toFixed(1)).join(' ')}`; if (U.find(a) === big) d1 += q; else d0 += q; }); g.append(s('path', { d: d0 || 'M0 0', style: 'stroke:var(--sub);stroke-width:1;fill:none;opacity:.8' }), s('path', { d: d1 || 'M0 0', style: 'stroke:var(--acc);stroke-width:1.4;fill:none;opacity:.75' })); P.forEach(([x, y], i) => g.append(s('circle', { cx: x.toFixed(1), cy: y.toFixed(1), r: 3.4, style: `fill:${U.find(i) === big ? 'var(--acc)' : 'var(--sub)'}` })));
      const g2 = svg(480, 150, { 'aria-label': t('aria2') }), X = v => 44 + v / (N * 2) * 420, Y = v => 116 - v; [0, 50, 100].forEach(v => g2.append(line(44, Y(v), 464, Y(v), 'lns'), txt(38, Y(v) + 5, v, 'e s mono'))); g2.append(curve(H.map((v, i) => [X(i), Y(100 * v / N)]), 'var(--acc)', 3), line(X(m), 12, X(m), 116, 'ln'), s('circle', { cx: X(m), cy: Y(100 * H[m] / N), r: 7, style: 'fill:var(--acc);stroke:var(--card);stroke-width:2' })); [0, 1, 2, 3, 4].forEach(v => g2.append(txt(X(v * N / 2), 134, v, 'm s mono'))); g2.append(txt(464, 148, t('x'), 'e s'));
      const c = 2 * m / N, f = 100 * H[m] / N; view.replaceChildren(g, g2, h('div', { class: 'read' }, rd(t('avg'), t('hon', { n: c.toFixed(1) })), rd(t('big'), `${Math.round(f)}%`)), msg(t(c < .9 ? 's0' : c < 1.5 ? 's1' : 's2'))); if (!u) return; if (c >= .6 && c <= .85 && f < 25) api.done(0); if (f >= 80) api.done(1);
    }
    draw();
  });

  /* 3つのうち1つが成り立てばよい条件を、でたらめに作り、残り1つになった条件は従い、なければ前から仮に決め、だめなら引き返す */
  const sat = (n, C) => { let steps = 0; const val = new Int8Array(n), solve = () => { if (steps > 2e5) return false; steps++; const tr = []; for (;;) { let unit = 0, open = false; for (const c of C) { let ok = false, fr = 0, l = 0; for (const x of c) { const v = val[Math.abs(x) - 1]; if (!v) { fr++; l = x; } else if ((v > 0) === (x > 0)) { ok = true; break; } } if (ok) continue; if (!fr) { tr.forEach(i => { val[i] = 0; }); return false; } open = true; if (fr === 1) { unit = l; break; } } if (!open) return true; if (!unit) break; val[Math.abs(unit) - 1] = unit > 0 ? 1 : -1; tr.push(Math.abs(unit) - 1); } let k = 0; while (val[k]) k++; for (const v of [1, -1]) { val[k] = v; if (solve()) return true; val[k] = 0; } tr.forEach(i => { val[i] = 0; }); return false; }; return { ok: solve(), steps }; };
  add('satcliff', (el, t, api) => {
    const N = 40, K = 24, RS = [...Array(15)].map((_, i) => 1 + i * .5), DAT = [null]; let k = 4; const calc = () => RS.map((r, j) => { const g = rng(100 + j); let ok = 0; const S = []; for (let q = 0; q < K; q++) { const C = [...Array(Math.round(r * N))].map(() => { const a = new Set(); while (a.size < 3) a.add(1 + Math.floor(g() * N)); return [...a].map(x => g() < .5 ? -x : x); }), z = sat(N, C); if (z.ok) ok++; S.push(z.steps); } return { ok: 100 * ok / K, st: S.reduce((a, b) => a + b, 0) / K }; }); const view = h('div'), SL = slider(t('r'), 0, RS.length - 1, 1, k, v => t('ko', { n: RS[v] * N }), v => { k = +v; draw(1); }); el.append(SL.el, view);
    function draw(u) {
      const D = DAT[0] || (DAT[0] = calc()), mx = Math.max(...D.map(d => d.st)), g = svg(480, 250, { 'aria-label': t('aria') }), X = i => 44 + i * 30, Y = v => 200 - v * 1.75; [0, 50, 100].forEach(v => g.append(line(44, Y(v), 464, Y(v), 'lns'), txt(38, Y(v) + 5, v, 'e s mono'))); D.forEach((d, i) => g.append(s('rect', { x: X(i) - 9, y: Y(100 * d.st / mx), width: 18, height: Math.max(1.5, 200 - Y(100 * d.st / mx)), class: 'fa', style: `opacity:${i === k ? 1 : .45}` }))); g.append(curve(D.map((d, i) => [X(i), Y(d.ok)]), 'var(--blue)', 3)); D.forEach((d, i) => g.append(s('circle', { cx: X(i), cy: Y(d.ok), r: i === k ? 7 : 3.5, class: 'fb' }))); RS.forEach((r, i) => { if (!(i % 2)) g.append(txt(X(i), 218, r, 'm s mono')); }); g.append(txt(464, 236, t('x'), 'e s')); const d = D[k];
      view.replaceChildren(g, h('div', { class: 'row', style: 'gap:1em' }, ...[['var(--blue)', 'l0'], ['var(--acc)', 'l1']].map(([c, q]) => h('span', { style: 'display:inline-flex;gap:.4em;align-items:center' }, h('i', { style: `width:12px;height:12px;background:${c}` }), t(q)))), h('div', { class: 'read' }, rd(t('ok'), `${Math.round(d.ok)}%`), rd(t('st'), t('kai', { n: Math.round(d.st) }))), msg(t(d.st >= mx * .7 ? 's1' : d.ok > 50 ? 's0' : 's2'))); if (!u) return; if (d.st >= mx * .7) api.done(0);
    }
    draw();
  });
})();
