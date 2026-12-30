/* 単元「行列」 */
(() => {
  const { add, h, s, svg, txt, line, path, arrow, box, pick, slider, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, m), F = [[0, 0], [0, 1.5], [1, 1.5], [1, 1.2], [.3, 1.2], [.3, .9], [.8, .9], [.8, .6], [.3, .6], [.3, 0]], f1 = v => (v < 0 ? '−' : '') + Math.abs(+v.toFixed(1)), poly = (P, st) => s('path', { d: 'M' + P.map(p => p.map(v => v.toFixed(1)).join(',')).join('L') + 'Z', style: st });
  add('mat2d', (el, t, api) => {
    let M = [1, 0, 0, 1], u = false, own = false; const view = h('div'), PR = [[1, 0, 0, 1], [0, -1, 1, 0], [2, 0, 0, 2], [-1, 0, 0, 1], [1, .5, 0, 1], [1, 1, .5, .5]], sl = ['a', 'b', 'c', 'd'].map((k, i) => slider(k, -2, 2, .1, M[i], f1, v => { M[i] = Math.round(v * 10) / 10; u = own = true; draw(); }));
    el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('pre')), ...PR.map((p, i) => btn(t('p' + i), () => { M = [...p]; own = false; sl.forEach((x, j) => x.set(M[j])); u = true; draw(); }, 'sm'))), h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:0 18px' }, ...sl.map(x => x.el)), view);
    function draw() {
      const [a, b, c, d] = M, det = Math.round((a * d - b * c) * 100) / 100, Z = 44, S = svg(480, 340, { 'aria-label': t('aria') }), P = (x, y) => [240 + x * Z, 190 - y * Z], Q = (x, y) => P(a * x + b * y, c * x + d * y); for (let i = -6; i <= 6; i++) { S.append(line(...P(i, -6), ...P(i, 6), 'lns'), line(...P(-6, i), ...P(6, i), 'lns')); } for (let i = -5; i <= 5; i++) [[Q(i, -5), Q(i, 5)], [Q(-5, i), Q(5, i)]].forEach(([p, q]) => { const l = line(...p, ...q, 'ln lnb'); l.style.opacity = i ? .22 : .5; l.style.strokeWidth = 1; S.append(l); });
      S.append(poly(F.map(p => P(...p)), 'fill:var(--sub);opacity:.25'), poly(F.map(p => Q(...p)), 'fill:var(--acc);fill-opacity:.75;stroke:var(--acc);stroke-width:2')); const o = P(0, 0); [[1, 0], [0, 1]].forEach(e => { const q = Q(...e); if (Math.hypot(q[0] - o[0], q[1] - o[1]) > 6) { const r = arrow(o[0], o[1], q[0], q[1], 'lnb'); S.append(r); } }); const w = svgClip(S);
      if (u && own && det < 0) api.done(0); if (u && det === 0) api.done(1); if (own && a === 0 && b === 1 && c === 1 && d === 0) api.done(2);
      view.replaceChildren(h('div', { style: 'display:flex;flex-wrap:wrap;gap:20px;align-items:center;margin:.4em 0' }, h('div', { style: 'display:grid;grid-template-columns:3.2em 3.2em;gap:4px 8px;padding:6px 12px;border-left:3px solid var(--line);border-right:3px solid var(--line);border-radius:10px;font:700 1.25rem var(--mono,monospace);text-align:center' }, ...M.map(v => h('span', {}, f1(v)))), h('div', { class: 'read' }, rd(t('det'), f1(det) === '0' && det ? String(det) : String(det).replace('-', '−'), det < 0 ? 'ng' : ''), rd(t('e1'), `(${f1(a)}, ${f1(c)})`), rd(t('e2'), `(${f1(b)}, ${f1(d)})`))), w, msg(t(det === 0 ? 's3' : det < 0 ? 's2' : M.join() === '1,0,0,1' ? 's0' : 's1')));
    }
    function svgClip(S) { return S; }
    draw();
  });
  add('matorder', (el, t, api) => {
    const OP = [[0, -1, 0, 1, 0, 0], [2, 0, 0, 0, 1, 0], [1, 0, 1.5, 0, 1, 0], [-1, 0, 0, 0, 1, 0], [2, 0, 0, 0, 2, 0]], ml = (A, B) => [A[0] * B[0] + A[1] * B[3], A[0] * B[1] + A[1] * B[4], A[0] * B[2] + A[1] * B[5] + A[2], A[3] * B[0] + A[4] * B[3], A[3] * B[1] + A[4] * B[4], A[3] * B[2] + A[4] * B[5] + A[5]]; let a = 0, b = 1, u = false; const view = h('div'), diff = new Set();
    el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('a')), pick(OP.map((_, i) => [i, t('o' + i)]), 0, v => { a = v; u = true; draw(); }).el), h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('b')), pick(OP.map((_, i) => [i, t('o' + i)]), 1, v => { b = v; u = true; draw(); }).el), view);
    function draw() {
      const L = ml(OP[b], OP[a]), R = ml(OP[a], OP[b]), same = L.every((v, i) => Math.abs(v - R[i]) < 1e-9), S = svg(480, 216, { 'aria-label': t('aria') }); [[L, 0, 'ab', OP[a]], [R, 242, 'ba', OP[b]]].forEach(([M, X, k]) => { const Z = 21, P = (x, y) => [X + 118 + x * Z, 150 - y * Z]; S.append(txt(X + 118, 16, t(k), 'm s b'), box(X + 2, 26, 232, 186, 'bxs', 8), line(X + 2, 150, X + 234, 150, 'lns'), line(X + 118, 26, X + 118, 212, 'lns')); const g = poly(F.map(p => P(...p)), 'fill:none;stroke:var(--sub);stroke-dasharray:3 3'); S.append(g, poly(F.map(([x, y]) => P(M[0] * x + M[1] * y + M[2], M[3] * x + M[4] * y + M[5])), `fill:var(${same ? '--ok' : '--acc'});fill-opacity:.8`)); });
      if (u && !same) { diff.add([a, b].sort().join()); if (diff.size > 1) api.done(0); } if (same && a !== b) api.done(1); view.replaceChildren(S, msg(t(a === b ? 's2' : same ? 's1' : 's0')));
    }
    draw();
  });
  add('chainmul', (el, t, api) => {
    const V = [1, 2, 5, 8, 10, 50, 100, 500, 1000], D = [6, 6, 6, 6]; let u = false, side = {}; const view = h('div'), nf = v => v.toLocaleString('ja-JP'), jp = v => v >= 1e8 ? +(v / 1e8).toFixed(1) + '億' : v >= 1e4 ? nf(Math.round(v / 1e4)) + '万' : nf(v);
    el.append(...['p', 'q', 'r', 's'].map((k, i) => slider(t(k), 0, 8, 1, 6, v => nf(V[v]), v => { D[i] = v; u = true; draw(); }).el), view);
    function draw() {
      const [p, q, r, z] = D.map(i => V[i]), l = p * q * r + p * r * z, rr = q * r * z + p * q * z, x = Math.max(l, rr) / Math.min(l, rr), S = svg(480, 124, { 'aria-label': t('aria') }), w = v => 10 + Math.log10(v) * 30; let X = 24; [['A', p, q], ['B', q, r], ['C', r, z]].forEach(([n, a, b], i) => { const W = w(b), H = w(a); S.append(s('rect', { x: X, y: 60 - H / 2, width: W, height: H, rx: 3, style: 'fill:var(--bluesoft);stroke:var(--blue);stroke-width:1.5' }), txt(X + W / 2, 65, W > 20 && H > 18 ? n : '', 'm b'), txt(X + W / 2, 118, `${n} ${nf(a)}×${nf(b)}`, 'm s mono')); X += W + 54; if (i < 2) S.append(txt(X - 27, 66, '×', 'm l')); });
      if (x >= 100) api.done(0); if (u && x > 1.5) side[l < rr ? 'l' : 'r'] = 1; if (side.l && side.r) api.done(1); const mx = Math.max(l, rr), bar = (k, v, m) => h('div', { style: 'margin:.5em 0' }, h('div', { style: 'display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap' }, h('b', {}, t(k)), h('span', {}, t('cnt', { n: jp(v) }), '　', h('span', { class: 'lbl' }, t('mid', { n: jp(m) })))), h('div', { style: `height:12px;border-radius:6px;margin-top:4px;min-width:3px;width:${Math.max(.6, v / mx * 100)}%;background:var(${v === mx && x > 1.05 ? '--ng' : '--ok'})` }));
      view.replaceChildren(S, bar('l', l, p * r), bar('rr', rr, q * z), h('div', { class: 'read' }, rd(t('rate'), t('x', { n: x < 10 ? x.toFixed(1) : nf(Math.round(x)) }))), msg(t(x < 1.5 ? 'm0' : rr < l ? 'm1' : 'm2')));
    }
    draw();
  });
})();
