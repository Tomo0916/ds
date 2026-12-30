/* 講座「線形計画」 */
(() => {
  const { add, h, s, svg, txt, line, pick, slider, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x), yen = n => Math.round(n).toLocaleString('en-US');
  const X = v => 40 + v * 26.5, Y = v => 330 - v * 22.5, C = [[0, 0], [0, 10], [8, 6], [11, 3], [12, 0]], M = [[2, 4, 40, 'f'], [1, 1, 14, 'b'], [3, 1, 36, 'g']];
  const plane = (t, lab, thin) => {
    const g = svg(480, 366, { 'aria-label': t('aria') }); for (let i = 0; i <= 16; i += 2) g.append(s('line', { x1: X(i), y1: Y(0), x2: X(i), y2: Y(14), style: 'stroke:var(--line);stroke-width:1' }), txt(X(i), Y(0) + 17, String(i), 'm s mono')); for (let i = 0; i <= 14; i += 2) g.append(s('line', { x1: X(0), y1: Y(i), x2: X(16), y2: Y(i), style: 'stroke:var(--line);stroke-width:1' }), txt(X(0) - 7, Y(i) + 4, String(i), 'e s mono'));
    g.append(s('polygon', { points: C.map(p => X(p[0]) + ',' + Y(p[1])).join(' '), style: 'fill:var(--bluesoft);stroke:var(--blue);stroke-width:' + (thin ? 1.5 : 2) })); if (lab) [[0, 10, 16, 2, 'f', 13.6, 3.8], [0, 14, 14, 0, 'b', 3.4, 11.4], [12, 0, 22 / 3, 14, 'g', 9, 11.6]].forEach(a => g.append(line(X(a[0]), Y(a[1]), X(a[2]), Y(a[3]), 'ln dash'), txt(X(a[5]), Y(a[6]), lab(a[4]), 'm b s'))); return g;
  };
  const dot = (g, p, st, r) => g.append(s('circle', { cx: X(p[0]), cy: Y(p[1]), r: r || 8, style: st || 'fill:var(--acc);stroke:var(--card);stroke-width:2' }));

  add('lpboard', (el, t, api) => {
    let x = 3, y = 4; const view = h('div'); el.append(slider(t('x'), 0, 16, 1, x, v => t('xu', { n: v }), v => { x = +v; draw(1); }).el, slider(t('y'), 0, 14, 1, y, v => t('yu', { n: v }), v => { y = +v; draw(1); }).el, view);
    function draw(u) {
      const g = plane(t, t), use = M.map(m => m[0] * x + m[1] * y), over = M.filter((m, i) => use[i] > m[2]), full = M.filter((m, i) => use[i] === m[2]), ok = !over.length, P = 300 * x + 400 * y; dot(g, [x, y], ok ? '' : 'fill:var(--ng);stroke:var(--card);stroke-width:2');
      const bar = (m, i) => h('div', { style: 'display:grid;grid-template-columns:4em 1fr 4.6em;gap:8px;align-items:center;margin:5px 0' }, h('span', {}, t(m[3])), h('span', { style: 'display:block;height:12px;border-radius:6px;background:var(--soft);overflow:hidden' }, h('span', { style: `display:block;height:12px;width:${Math.min(100, use[i] / m[2] * 100)}%;background:var(${use[i] > m[2] ? '--ng' : '--blue'})` })), h('span', { class: 'mono' + (use[i] > m[2] ? ' ng' : ''), style: 'text-align:right' }, `${use[i]}/${m[2]}`));
      const nm = a => a.map(m => t(m[3])).join('・'); view.replaceChildren(g, ...M.map(bar), h('div', { class: 'read' }, rd(t('p'), ok ? t('yen', { n: yen(P) }) : '—', ok ? '' : 'ng')), msg(!ok ? t('m2', { n: nm(over) }) : P === 4800 ? t('m3') : full.length ? t('m1', { n: nm(full) }) : t('m0'))); if (!u || !ok) return; if (P > 4500) api.done(0); if (P === 4800) api.done(1);
    }
    draw();
  });

  add('profitline', (el, t, api) => {
    let c = 400, p = 3000; const view = h('div'); el.append(slider(t('c'), 100, 800, 100, c, v => t('yen', { n: v }), v => { c = +v; draw(1); }).el, slider(t('p'), 0, 8500, 100, p, v => t('yen', { n: yen(v) }), v => { p = +v; draw(1); }).el, view);
    function draw(u) {
      const g = plane(t, null), V = C.map(q => 300 * q[0] + c * q[1]), mx = Math.max(...V), at = C.filter((q, i) => V[i] === mx), Q = []; const put = (a, b) => { if (a >= -1e-9 && a <= 16.001 && b >= -1e-9 && b <= 14.001) Q.push([a, b]); }; put(0, p / c); put(p / 300, 0); put(16, (p - 4800) / c); put((p - 14 * c) / 300, 14); if (Q.length > 1) { const a = Q[0], b = Q.reduce((m, q) => Math.hypot(q[0] - a[0], q[1] - a[1]) > Math.hypot(m[0] - a[0], m[1] - a[1]) ? q : m, a); g.append(line(X(a[0]), Y(a[1]), X(b[0]), Y(b[1]), 'ln lna')); }
      const st = p > mx ? 2 : p < mx ? 0 : at.length > 1 ? 3 : 1; if (p === mx) at.forEach(q => dot(g, q)); view.replaceChildren(g, h('div', { class: 'read' }, rd(t('at'), st === 2 ? t('none') : st === 0 ? t('many') : st === 3 ? t('edge') : `(${at[0][0]}, ${at[0][1]})`, st === 2 ? 'ng' : st ? 'ok' : '')), msg(t('m' + st))); if (!u) return; if (st === 1 && c === 400) api.done(0); if (st === 1 && at[0][0] !== 8) api.done(1);
    }
    draw();
  });

  add('cornerwalk', (el, t, api) => {
    let k = 0, path = [0]; const S = new Set(), view = h('div'); el.append(view); const V = C.map(q => 300 * q[0] + 400 * q[1]);
    function draw() {
      const g = plane(t, null), nb = [(k + 1) % 5, (k + 4) % 5], pr = path.length > 1 ? path[path.length - 2] : -1; C.forEach((q, i) => { dot(g, q, 'fill:var(--card);stroke:var(--blue);stroke-width:2', 6); g.append(txt(X(q[0]) + (i === 0 ? 8 : 12), Y(q[1]) - 10, yen(V[i]), 's b mono')); }); for (let i = 1; i < path.length; i++) { const a = C[path[i - 1]], b = C[path[i]]; g.append(line(X(a[0]), Y(a[1]), X(b[0]), Y(b[1]), 'ln lna')); } dot(g, C[k], '', 10);
      const top = nb.every(i => V[i] < V[k]); view.replaceChildren(g, h('div', { class: 'row' }, ...nb.map(i => btn(t('to', { x: C[i][0], y: C[i][1] }), () => { k = i; path.push(i); if (k === 2 && path.every((q, j) => !j || V[q] > V[path[j - 1]])) { S.add(path[1]); api.done(0); if (S.size === 2) api.done(1); } draw(); }, 'pri')), btn(t('re'), () => { k = 0; path = [0]; draw(); }, 'sm')), h('div', { class: 'read' }, rd(t('now'), t('yen', { n: yen(V[k]) }), top ? 'ok' : ''), rd(t('st'), t('ti', { n: path.length - 1 }))), msg(t(top ? 'm2' : pr < 0 ? 'm0' : V[k] < V[pr] ? 'm3' : 'm1')));
    }
    draw();
  });

  const best = L => { let m = 0; const A = [...M.map((q, i) => [q[0], q[1], L[i]]), [-1, 0, 0], [0, -1, 0]]; for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) { const [a, b, c] = A[i], [d, e, f] = A[j], D = a * e - b * d; if (!D) continue; const x = (c * e - b * f) / D, y = (a * f - c * d) / D; if (A.every(q => q[0] * x + q[1] * y <= q[2] + 1e-9)) m = Math.max(m, 300 * x + 400 * y); } return m; };

  add('shadowp', (el, t, api) => {
    let k = 0, v = 40; const R = [[10, 70], [4, 24], [10, 60]], view = h('div'), bx = h('div'); el.append(row(t('k'), pick([0, 1, 2].map(i => [i, t(M[i][3])]), 0, q => { k = +q; v = M[k][2]; mk(); draw(1); }).el), bx, view); const val = (i, a) => best(M.map((m, j) => j === i ? a : m[2]));
    const mk = () => bx.replaceChildren(slider(t('a'), R[k][0], R[k][1], 1, v, q => String(q), q => { v = +q; draw(1); }).el);
    function draw(u) {
      const [a, b] = R[k], g = svg(480, 236, { 'aria-label': t('aria') }), PX = q => 60 + (q - a) / (b - a) * 400, PY = q => 200 - q / 7000 * 180, P = []; for (let q = a; q <= b + 1e-9; q += (b - a) / 100) P.push(PX(q).toFixed(1) + ',' + PY(val(k, q)).toFixed(1)); for (let i = 0; i <= 6000; i += 2000) g.append(s('line', { x1: 60, y1: PY(i), x2: 460, y2: PY(i), style: 'stroke:var(--line);stroke-width:1' }), txt(53, PY(i) + 4, yen(i), 'e s mono')); g.append(line(PX(M[k][2]), 20, PX(M[k][2]), 200, 'ln dash'), txt(PX(M[k][2]), 14, t('now'), 'm s'), s('polyline', { points: P.join(' '), class: 'ln lnb' }), s('circle', { cx: PX(v), cy: PY(val(k, v)), r: 7, style: 'fill:var(--acc);stroke:var(--card);stroke-width:2' }), txt(PX(a), 220, String(a), 'm s mono'), txt(PX(b), 220, String(b), 'm s mono'), txt(PX(M[k][2]), 220, String(M[k][2]), 'm s mono'));
      const up = Math.round(val(k, v + 1) - val(k, v)); view.replaceChildren(g, h('div', { class: 'read' }, rd(t('best'), t('yen', { n: yen(val(k, v)) })), rd(t('up'), t('pl', { n: up }), up ? '' : 'ng')), msg(t(up ? 'm0' : 'm1'))); if (!u) return; if (k === 2 && v === 36) api.done(0); if (k === 1 && !up) api.done(1);
    }
    mk(); draw();
  });

  add('roundlp', (el, t, api) => {
    let k = 0; const S = new Set([0]), view = h('div'), A = [[3, 1.5], [3, 1], [3, 2], [4, 0]], W = [21, 19, 0, 20]; el.append(pick([0, 1, 2, 3].map(i => [i, t('k' + i)]), 0, v => { k = +v; S.add(k); if (S.size === 4) api.done(0); draw(); }).el, view);
    function draw() {
      const g = svg(480, 290, { 'aria-label': t('aria') }), x = v => 60 + v * 76, y = v => 250 - v * 62; for (let i = 0; i <= 5; i++) g.append(s('line', { x1: x(i), y1: y(0), x2: x(i), y2: y(3.6), style: 'stroke:var(--line);stroke-width:1' }), txt(x(i), 270, String(i), 'm s mono')); for (let i = 0; i <= 3; i++) g.append(s('line', { x1: x(0), y1: y(i), x2: x(5), y2: y(i), style: 'stroke:var(--line);stroke-width:1' }), txt(50, y(i) + 4, String(i), 'e s mono')); g.append(txt(x(5) + 12, 270, 'A →', 's b'), txt(50, 22, 'B ↑', 's b'), s('polygon', { points: [[0, 0], [4, 0], [3, 1.5], [0, 3]].map(p => x(p[0]) + ',' + y(p[1])).join(' '), style: 'fill:var(--bluesoft);stroke:var(--blue);stroke-width:2' }));
      for (let a = 0; a <= 5; a++) for (let b = 0; b <= 3; b++) { const ok = 6 * a + 4 * b <= 24 && a + 2 * b <= 6; g.append(s('circle', { cx: x(a), cy: y(b), r: ok ? 5 : 3, style: `fill:var(${ok ? '--blue' : '--sub'})` })); if (k === 3 && ok) g.append(txt(x(a) + 8, y(b) - 8, String(5 * a + 4 * b), 's b mono')); } const q = A[k]; g.append(s('circle', { cx: x(q[0]), cy: y(q[1]), r: 11, style: `fill:none;stroke:var(${k === 2 ? '--ng' : '--acc'});stroke-width:4` }));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('ab'), t('v', { a: q[0], b: q[1] })), rd(t('p'), k === 2 ? t('no') : t('man', { n: W[k] }), k === 2 ? 'ng' : k === 3 ? 'ok' : '')), msg(t('m' + k)));
    }
    draw();
  });
})();
