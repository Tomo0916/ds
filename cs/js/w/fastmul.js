/* 講座「かけ算を、もっと速く」 */
(() => {
  const { add, h, s, svg, txt, line, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = (m, c) => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, c ? h('b', { class: c }, m) : m), J = v => Math.round(v).toLocaleString('ja-JP');

  add('threemul', (el, t, api) => {
    let x = 47, y = 36, three = false, seen = { false: 1 }; const view = h('div'); el.append(slider(t('x'), 10, 99, 1, x, v => v, v => { x = +v; draw(1); }).el, slider(t('y'), 10, 99, 1, y, v => v, v => { y = +v; draw(1); }).el, h('div', { class: 'row' }, pick([['0', t('m0')], ['1', t('m1')]], '0', v => { three = v === '1'; draw(1); }).el), view);
    function draw(u) {
      const a = x / 10 | 0, b = x % 10, c = y / 10 | 0, d = y % 10, g = svg(480, 214, { 'data-fit': 1, 'aria-label': t('aria', { x, y, r: x * y }) }), W = 170, H = 130, x0 = 44, y0 = 40, wa = W * .62, ha = H * .6, cell = (X, Y, w, q, v, cl) => g.append(s('rect', { x: X, y: Y, width: w - 3, height: q - 3, rx: 4, class: cl }), txt(X + w / 2 - 1, Y + q / 2 + 5, v, 'm s b')); g.append(txt(x0 + wa / 2, 30, a + '0', 'm s'), txt(x0 + wa + (W - wa) / 2, 30, b, 'm s'), txt(x0 - 6, y0 + ha / 2 + 5, c + '0', 'e s'), txt(x0 - 6, y0 + ha + (H - ha) / 2 + 5, d, 'e s'));
      cell(x0, y0, wa, ha, `${a}×${c}`, 'bxa'); cell(x0 + wa, y0, W - wa, ha, `${b}×${c}`, three ? 'bxg' : 'bxb'); cell(x0, y0 + ha, wa, H - ha, `${a}×${d}`, three ? 'bxg' : 'bxb'); cell(x0 + wa, y0 + ha, W - wa, H - ha, `${b}×${d}`, 'bxr');
      const L = three ? [['①', `${a}×${c} = ${a * c}`], ['②', `${b}×${d} = ${b * d}`], ['③', `(${a}+${b})×(${c}+${d}) = ${(a + b) * (c + d)}`], ['', `③−①−② = ${a * d + b * c}`]] : [['①', `${a}×${c} = ${a * c}`], ['②', `${b}×${c} = ${b * c}`], ['③', `${a}×${d} = ${a * d}`], ['④', `${b}×${d} = ${b * d}`]]; L.forEach(([n, v], i) => g.append(txt(240, 58 + i * 28, n, 'b'), txt(264, 58 + i * 28, v, three && i === 3 ? 'b' : ''))); g.append(txt(240, 200, `${a * c}×100 + ${a * d + b * c}×10 + ${b * d} = ${J(x * y)}`, 'm b'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('cnt'), t('kai', { n: three ? 3 : 4 }), three ? 'ok' : '')), msg(t(three ? 's1' : 's0', { v: a * d + b * c }))); if (!u) return; seen[three] = 1; if (seen.true && seen.false) api.done(0); if (three) { (seen.n = seen.n || new Set()).add(x + ',' + y); if (seen.n.size >= 3) api.done(1); }
    }
    draw();
  });

  add('cutover', (el, t, api) => {
    /* 筆算 n²、3回の方法 3T(n/2)+20n。どこで筆算にもどすか */
    let k = 10, c = 0; const K = (n, th) => n <= th ? n * n : 3 * K(n / 2, th) + 20 * n, view = h('div'); el.append(slider(t('n'), 3, 16, 1, k, v => t('keta', { n: J(2 ** v) }), v => { k = +v; draw(1); }).el, slider(t('c'), 0, 12, 1, c, v => t('keta', { n: J(2 ** v) }), v => { c = +v; draw(1); }).el, view);
    function draw(u) {
      const n = 2 ** k, th = 2 ** c, S = n * n, T = K(n, th), best = Math.min(...[...Array(17)].map((_, i) => K(n, 2 ** i))), R = T / S, g = svg(480, 122, { 'data-fit': 1, 'aria-label': t('aria', { r: R.toFixed(2) }) }), mx = Math.max(S, T); [['sc', S, 'sub'], ['ka', T, 'fa']].forEach(([nm, v, cl], i) => { const y = 8 + i * 44; g.append(txt(112, y + 20, t(nm), 'e s'), s('rect', { x: 120, y, width: Math.max(1, 230 * v / mx), height: 28, rx: 4, ...(cl === 'sub' ? { style: 'fill:var(--sub)' } : { class: cl }) }), txt(126 + 230 * v / mx, y + 20, J(v), 's b')); }); g.append(txt(120, 112, t('unit'), 's'));
      const near = T <= best * 1.02 && n > th; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('ratio'), R === 1 ? t('same') : R < 1 ? t('bai', { n: (1 / R).toFixed(1) }) : t('slow', { n: R.toFixed(1) }), R < 1 ? 'ok' : R > 1 ? 'ng' : '')), msg(t(n <= th ? 's0' : R > 1 ? 's1' : near ? 's3' : 's2'), near ? 'ok' : R > 1 ? 'ng' : '')); if (!u) return; if (R > 1) api.done(0); if (near && k >= 10) api.done(1);
    }
    draw();
  });

  add('threepoints', (el, t, api) => {
    let a = 2, b = 3, c = 1, d = 4, three = false, bend = 0, seen = {}; const view = h('div'), bs = slider(t('bend'), -6, 6, 1, 0, v => (v > 0 ? '+' : '') + v, v => { bend = +v; draw(1); }); el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('pts')), pick([['0', t('p2')], ['1', t('p3')]], '0', v => { three = v === '1'; bend = 0; bs.set(0); draw(1); }).el), bs.el, slider(t('d'), 1, 6, 1, d, v => `x+${v}`, v => { d = +v; bend = 0; bs.set(0); draw(1); }).el, view);
    function draw(u) {
      /* (2x+3)(x+d) */ const P = x => (a * x + b) * (c * x + d), Q = x => P(x) + bend * x * (x - 1), hit = bend === 0, g = svg(480, 236, { 'data-fit': 1, 'aria-label': t('aria') }), X = x => 90 + x * 130, mx = 72, Y = v => 206 - Math.max(-6, Math.min(mx, v)) / mx * 184; g.append(line(40, Y(0), 460, Y(0), 'ln')); [0, 1, 2].forEach(x => g.append(txt(X(x), 226, 'x=' + x, 'm s'), s('line', { x1: X(x), y1: 16, x2: X(x), y2: Y(0), class: 'ln dash', opacity: .5 }))); const L = [...Array(61)].map((_, i) => -.3 + i * .05), pth = (f, cl, w) => s('path', { d: 'M' + L.filter(x => f(x) <= mx && f(x) > -6).map(x => `${X(x).toFixed(1)} ${Y(f(x)).toFixed(1)}`).join('L'), class: 'ln ' + cl, style: `fill:none;stroke-width:${w}` });
      g.append(pth(x => a * x + b, 'lnb', 2), pth(x => c * x + d, 'lnb', 2), pth(Q, three && !hit ? 'lnr' : 'lna', 3)); (three ? [0, 1, 2] : [0, 1]).forEach(x => g.append(s('circle', { cx: X(x), cy: Y(P(x)), r: 7, class: 'fg' }), txt(X(x) + 12, Y(P(x)) - 8, `${a * x + b}×${c * x + d}=${P(x)}`, 's b')));
      const q2 = a * c + bend, q1 = a * d + b * c - bend, q0 = b * d; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('cur'), `${q2 === 0 ? '' : (q2 < 0 ? '−' : '') + (Math.abs(q2) === 1 ? '' : Math.abs(q2)) + 'x²'}${q1 < 0 ? '−' : q2 ? '+' : ''}${Math.abs(q1)}x+${q0}`, three ? (hit ? 'ok' : 'ng') : '')), msg(t(!three ? (bend ? 's1' : 's0') : hit ? 's2' : 's3'), three ? (hit ? 'ok' : 'ng') : '')); if (!u) return; if (!three && bend) api.done(0); if (three && !hit) seen.x = 1; if (seen.x && three && hit) api.done(1);
    }
    draw();
  });
})();
