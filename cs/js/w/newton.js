/* 単元「答えに近づく計算」 */
(() => {
  const { add, h, s, svg, txt, line, path, pick, slider, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = (m, c) => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:5em' }, c ? h('b', { class: c }, m) : m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x), sm = v => v === 0 ? '0' : Math.abs(v) >= .001 ? v.toFixed(Math.abs(v) < 1 ? 4 : 2) : v.toExponential(0).replace(/e-(\d+)/, (_, a) => '×10' + [...('-' + a)].map(c => c === '-' ? '⁻' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]).join(''));
  const loan = r => { let d = 10; for (let i = 0; i < 11; i++) d = d * (1 + r / 100) - 1; return d; };
  const plot = (S, f, x0, x1, y0, y1, X, Y) => { let d = '', up = true; for (let i = 0; i <= 160; i++) { const x = x0 + (x1 - x0) * i / 160, y = f(x); if (y > y1 * 1.6 || y < y0 * 1.6) { up = true; continue; } d += (up ? 'M' : 'L') + X(x).toFixed(1) + ',' + Math.max(-20, Math.min(400, Y(y))).toFixed(1); up = false; } const p = path(d, 'ln'); p.style.cssText = 'stroke:var(--blue);stroke-width:2.6;fill:none'; S.append(p); };

  const Q = [{ f: x => x * x - 2, a: 1, b: 2, u: v => v.toFixed(7) }, { f: loan, a: 0, b: 5, u: v => v.toFixed(5) + '%' }, { f: x => x - Math.cos(x), a: 0, b: 1.5, u: v => v.toFixed(7) }];
  add('rootbisect', (el, t, api) => {
    let q = 0, a = 1, b = 2, n = 0, run = 0, m = 's0'; const view = h('div'); const rs = () => { a = Q[q].a; b = Q[q].b; n = 0; run = 0; m = 's0'; draw(); };
    const go = left => { const c = (a + b) / 2, right = Q[q].f(c) < 0; if (left === right) { m = 's2'; run = 0; return false; } if (right) a = c; else b = c; n++; run++; m = n >= 45 ? 's4' : n === 10 ? 's3' : 's1'; return true; };
    el.append(row(t('q'), pick([0, 1, 2].map(i => [i, t('q' + i)]), 0, v => { q = v; rs(); }).el), h('div', { class: 'row' }, btn(t('lb'), () => { go(true); if (run >= 5) api.done(0); draw(); }, 'primary'), btn(t('rb'), () => { go(false); if (run >= 5) api.done(0); draw(); }, 'primary')), h('div', { class: 'row' }, btn(t('au'), () => { for (let i = 0; i < 10 && n < 45; i++) go(Q[q].f((a + b) / 2) >= 0); run = 0; draw(); }, 'sm'), btn(t('rs'), rs, 'sm')), view);
    function draw() {
      const { f } = Q[q], w = b - a, c = (a + b) / 2, z = Math.max(w * 1.6, 1e-13), x0 = c - z / 2, x1 = c + z / 2, mx = Math.max(Math.abs(f(a)), Math.abs(f(b)), 1e-15) * 1.35, S = svg(480, 220, { 'aria-label': t('aria') }), X = v => 10 + (v - x0) / (x1 - x0) * 460, Y = v => 105 - v / mx * 88; S.append(s('rect', { x: X(a), y: 8, width: X(b) - X(a), height: 194, style: 'fill:var(--accsoft);stroke:var(--acc)' }), line(4, 105, 476, 105, 'lns')); plot(S, f, x0, x1, -mx, mx, X, Y); S.append(line(X(c), 8, X(c), 202, 'dash'), txt(8, 100, '0', 's')); [[a, '--blue'], [b, '--blue'], [c, '--acc']].forEach(([v, k]) => S.append(s('circle', { cx: X(v), cy: Y(f(v)), r: 6, style: `fill:var(${k})` })));
      if (q === 1 && w <= .1 && n) api.done(1); if (w / (Q[q].b - Q[q].a) < 1e-6) api.done(2); view.replaceChildren(h('div', { class: 'read' }, rd(t('mid'), Q[q].u(c)), rd(t('w'), sm(w)), rd(t('n'), t('nn', { n }))), S, msg(t(m), m === 's2' ? 'ng' : ''));
    }
    draw();
  });

  const at = Math.atan, F = [{ f: x => x * x - 2, d: x => 2 * x, r: x => x < 0 ? -Math.SQRT2 : Math.SQRT2, v: [-3, 4, -4, 9], x: 3.5 }, { f: x => Math.cos(x) - x, d: x => -Math.sin(x) - 1, r: () => .7390851332151607, v: [-3, 4, -4, 4], x: 2.5 }, { f: x => x * x * x - 2 * x + 2, d: x => 3 * x * x - 2, r: () => -1.7692923542386314, v: [-3, 3, -5, 9], x: 0 }, { f: at, d: x => 1 / (1 + x * x), r: () => 0, v: [-6, 6, -2, 2], x: 1 }];
  add('tangent', (el, t, api) => {
    let q = 0, H = [3.5], slot = h('div'); const view = h('div'); const mk = () => { const [a, b] = F[q].v; slot.replaceChildren(slider(t('x0'), a, b, .1, F[q].x, v => v.toFixed(1), v => { H = [Math.round(v * 10) / 10]; draw(); }).el); }, st0 = () => { H = [H[0]]; draw(); };
    el.append(row(t('q'), pick([0, 1, 2, 3].map(i => [i, t('q' + i)]), 0, v => { q = v; H = [F[q].x]; mk(); draw(); }).el), slot, h('div', { class: 'row' }, btn(t('go'), () => { const x = H[H.length - 1], d = F[q].d(x); if (Math.abs(d) < 1e-9 || Math.abs(x) > 1e6 || H.length > 14) return; H.push(x - F[q].f(x) / d); draw(); }, 'primary'), btn(t('rs'), st0, 'sm')), view); mk();
    function draw() {
      const { f, d, r, v: [x0, x1, y0, y1] } = F[q], n = H.length - 1, x = H[n], e = Math.abs(x - r(x)), S = svg(480, 260, { 'aria-label': t('aria') }), X = v => 6 + (v - x0) / (x1 - x0) * 468, Y = v => 252 - (v - y0) / (y1 - y0) * 244, cl = v => Math.max(-300, Math.min(800, v)); S.append(line(4, Y(0), 476, Y(0), 'lns')); plot(S, f, x0, x1, y0 * 2, y1 * 2, X, Y); H.forEach((p, i) => { const o = i === n ? 1 : i === n - 1 ? .85 : .3; if (i < n) { const l = line(cl(X(p)), cl(Y(f(p))), cl(X(H[i + 1])), Y(0), 'lna'); l.style.opacity = o; const u = line(cl(X(p)), Y(0), cl(X(p)), cl(Y(f(p))), 'dash'); u.style.opacity = o; S.append(u, l); } if (X(p) > -10 && X(p) < 490) S.append(s('circle', { cx: X(p), cy: Y(f(p)), r: i === n ? 7 : 4, style: `fill:var(${i === n ? '--acc' : '--sub'});opacity:${o}` })); });
      const flat = Math.abs(d(x)) < 1e-3 * (q === 3 ? 0 : 1) , loop = n >= 4 && Math.abs(H[n] - H[n - 2]) < .04 && e > .5, far = n >= 2 && Math.abs(x) > 20, ok = e < 1e-9; if (ok && q === 0 && n) api.done(0); if (loop && q === 2) api.done(1); if (far && q === 3) api.done(2);
      view.replaceChildren(h('div', { class: 'read' }, rd(t('x'), Math.abs(x) > 1e5 ? x.toExponential(1) : x.toFixed(9)), rd(t('e'), Math.abs(e) > 1e5 ? e.toExponential(1) : sm(e), ok ? 'ok' : ''), rd(t('n'), t('nn', { n }))), S, msg(t(ok ? 's2' : flat ? 's5' : !n ? 's0' : far ? 's4' : loop ? 's3' : e < .3 ? 's1' : 's6'), ok ? 'ok' : loop || far ? 'ng' : ''));
    }
    draw();
  });

  const G = x => .06 * x ** 4 - .5 * x * x + .22 * x + 1.55, D = x => .24 * x ** 3 - x + .22;
  add('slope', (el, t, api) => {
    let x0 = 3.6, lr = .3, H = [x0]; const view = h('div'), rs = () => { H = [x0]; draw(); }, st = n => { for (let i = 0; i < n; i++) { const x = H[H.length - 1]; H.push(Math.max(-3.4, Math.min(3.9, x - lr * D(x)))); } draw(); };
    el.append(slider(t('x0'), -3.2, 3.8, .2, 3.6, v => v.toFixed(1), v => { x0 = v; rs(); }).el, slider(t('lr'), .05, 1.6, .05, .3, v => v.toFixed(2), v => { lr = v; rs(); }).el, h('div', { class: 'row' }, btn(t('go'), () => st(1), 'primary'), btn(t('g10'), () => st(20), 'primary'), btn(t('rs'), rs, 'sm')), view);
    function draw() {
      const S = svg(480, 230, { 'aria-label': t('aria') }), X = v => 240 + v * 62 - 14, Y = v => 200 - v * 46 - 40, n = H.length - 1, x = H[n]; let d = ''; for (let i = 0; i <= 120; i++) { const v = -3.5 + 7.5 * i / 120; d += (i ? 'L' : 'M') + X(v).toFixed(1) + ',' + Y(G(v)).toFixed(1); } const g = path(d + 'L476,226L4,226Z', ''); g.style.cssText = 'fill:var(--bluesoft);stroke:none'; const c = path(d, 'ln'); c.style.cssText = 'stroke:var(--blue);stroke-width:3;fill:none'; S.append(g, c); H.slice(-40).forEach((v, i, A) => { if (i) { const l = line(X(A[i - 1]), Y(G(A[i - 1])) - 7, X(v), Y(G(v)) - 7, 'lna'); l.style.opacity = .5; l.style.strokeWidth = 1.4; S.append(l); } }); H.forEach((v, i) => S.append(s('circle', { cx: X(v), cy: Y(G(v)) - 7, r: i === n ? 9 : 3.5, style: `fill:var(--acc);opacity:${i === n ? 1 : .45}` })));
      const still = n >= 3 && Math.abs(D(x)) < .02, osc = n >= 8 && !still && Math.abs(x - H[n - 1]) > .2; if (still && x < 0) api.done(0); if (still && x > 0) api.done(1); if (osc) api.done(2); view.replaceChildren(h('div', { class: 'read' }, rd(t('y'), G(x).toFixed(3), still && x < 0 ? 'ok' : ''), rd(t('n'), t('nn', { n }))), S, msg(t(!n ? 's0' : still ? x < 0 ? 's2' : 's3' : osc ? 's4' : 's1')));
    }
    draw();
  });
})();
