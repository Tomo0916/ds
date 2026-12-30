/* 単元「波と周波数」：標本化と化ける波、まるい波の足し算、かけて足して見つける */
(() => {
  const { add, h, s, svg, txt, line, path, btn, pick, slider } = window.CS, P2 = 2 * Math.PI;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), poly = (n, X, Y) => 'M' + Array.from({ length: n + 1 }, (_, i) => `${X(i / n).toFixed(1)},${Y(i / n).toFixed(1)}`).join('L');

  add('aliasing', (el, t, api) => {
    let f = 3, r = 4, u = false; const view = h('div'), hz = v => t('hz', { n: v });
    el.append(slider(t('f'), 1, 24, 1, f, hz, v => { f = v; u = true; draw(); }).el, slider(t('r'), 2, 60, 1, r, hz, v => { r = v; u = true; draw(); }).el, view);
    function draw() {
      const m = f % r, st = m === 0 ? 'stop' : m * 2 === r ? 'edge' : f * 2 < r ? 'ok' : 'ng', a = m * 2 > r ? m - r : m, S = svg(480, 220, { 'aria-label': t('aria') }), X = u => 14 + u * 452, Y = v => 104 - v * 78; S.append(line(14, 104, 466, 104, 'lns')); for (let q = 0; q <= 4; q++) S.append(txt(X(q / 4), 212, (q / 2).toFixed(1), 'm s mono'));
      S.append(path(poly(960, X, u => Y(Math.sin(P2 * f * u * 2))), 'ln lnb')); if (st !== 'edge') { S.append(path(poly(480, X, u => Y(st === 'stop' ? 0 : Math.sin(P2 * a * u * 2))), 'ln lna')); S.lastChild.style.strokeWidth = 5; S.lastChild.style.opacity = .75; }
      for (let i = 0; i <= 2 * r; i++) S.append(s('circle', { cx: X(i / r / 2), cy: Y(Math.sin(P2 * f * i / r)), r: r > 34 ? 4 : 5.5, style: 'fill:var(--ink);stroke:var(--card);stroke-width:1.5' }));
      if (u && st === 'ok' && f === 3) api.done(0); if (u && st === 'ng') api.done(1); if (st === 'stop') api.done(2);
      view.replaceChildren(h('div', { class: 'read' }, rd(t('real'), hz(f)), rd(t('seen'), st === 'edge' ? '？' : hz(Math.abs(a)), st === 'ok' ? 'ok' : 'ng')), S, h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, t(st, { n: Math.abs(a) })));
    }
    draw();
  });

  const SH = [
    [u => u % 1 < .5 ? 1 : -1, i => { const k = 2 * i + 1; return [k, 4 / Math.PI / k]; }],
    [u => { const x = u % 1; return x < .5 ? 2 * x : 2 * x - 2; }, i => [i + 1, 2 / Math.PI / (i + 1) * (i % 2 ? -1 : 1)]],
    [u => { const x = u % 1; return x < .25 ? 4 * x : x < .75 ? 2 - 4 * x : 4 * x - 4; }, i => { const k = 2 * i + 1; return [k, 8 / Math.PI ** 2 / k / k * (i % 2 ? -1 : 1)]; }]];
  add('synth', (el, t, api) => {
    let n = 1, q = 0; const view = h('div'), seen = {};
    el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('shape')), pick([0, 1, 2].map(i => [i, t('q' + i)]), 0, v => { q = v; draw(); }).el), slider(t('n'), 1, 20, 1, 1, v => t('nn', { n: v }), v => { n = v; draw(); }).el, view);
    function draw() {
      const [F, C] = SH[q], W = Array.from({ length: n }, (_, i) => C(i)), sum = u => W.reduce((a, [k, c]) => a + c * Math.sin(P2 * k * u), 0), S = svg(480, 250, { 'aria-label': t('aria') }), X = u => 14 + u * 452, Y = v => 122 - v * 86; let e = 0, z = 0; for (let i = 0; i < 1000; i++) { const u = (i + .5) / 1000; e += Math.abs(F(u) - sum(u)); z += Math.abs(F(u)); } const er = e / z * 100;
      S.append(line(14, 122, 466, 122, 'lns')); W.slice(0, 8).forEach(([k, c]) => { S.append(path(poly(400, X, u => Y(c * Math.sin(P2 * k * u * 2))), 'ln lnb')); S.lastChild.style.strokeWidth = 1; S.lastChild.style.opacity = .55; });
      S.append(path(poly(960, X, u => Y(F(Math.min(1.9999, u * 2 + 1e-6)))), 'ln dash'), path(poly(960, X, u => Y(sum(u * 2))), 'ln lna')); S.lastChild.style.strokeWidth = 3.5;
      if (q === 0 && er <= 10) api.done(0); (seen[n] = seen[n] || new Set()).add(q); if (n > 1 && seen[n].has(0) && seen[n].has(2)) api.done(1);
      view.replaceChildren(h('div', { class: 'read' }, rd(t('err'), t('pc', { n: er.toFixed(1) }), er <= 10 ? 'ok' : '')), S, h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, t(n === 1 ? 's0' : q === 2 ? 's2' : 's1')));
    }
    draw();
  });

  add('detect', (el, t, api) => {
    const SET = [[3, 7], [2, 9], [5, 11], [4, 6]], N = 480; let g = 0, k = 1, m = 0, ph = 0, tried = new Set([1]), got = new Set(); const view = h('div');
    const x = u => { const [a, b] = SET[g], p = ph / 180 * Math.PI; return Math.sin(P2 * a * u + p) + .7 * Math.sin(P2 * b * u + p); }, amp = q => { let a = 0, b = 0; for (let i = 0; i < N; i++) { const v = x(i / N); a += v * Math.sin(P2 * q * i / N); b += v * Math.cos(P2 * q * i / N); } return m ? [Math.hypot(a, b) * 2 / N, Math.atan2(b, a)] : [Math.abs(a) * 2 / N, 0]; };
    const sk = slider(t('k'), 1, 12, 1, 1, v => t('hz', { n: v }), v => { k = v; tried.add(v); draw(); });
    el.append(sk.el, h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('use')), pick([[0, t('m0')], [1, t('m1')]], 0, v => { m = v; draw(); }).el), slider(t('ph'), 0, 90, 10, 0, v => t('deg', { n: v }), v => { ph = v; draw(); }).el, h('div', { class: 'row' }, btn(t('new'), () => { g = (g + 1) % SET.length; tried = new Set(); got = new Set(); k = 1; tried.add(1); sk.set(1); }, 'sm')), view);
    function draw() {
      const [a, p] = amp(k), inn = SET[g].includes(k), S = svg(480, 420, { 'aria-label': t('aria') }), X = u => 14 + u * 452; if (a > .3) got.add(k); if (got.size === 2) api.done(0); if (inn && !m && a < .25) api.done(1); if (inn && m && ph >= 60) api.done(2);
      S.append(txt(14, 14, t('r0'), 's'), line(14, 70, 466, 70, 'lns'), path(poly(N, X, u => 70 - x(u) * 27), 'ln')); const w = u => x(u) * Math.sin(P2 * k * u + p), Y = v => 194 - v * 30;
      S.append(txt(14, 136, t('r1'), 's')); [[1, '--blue'], [-1, '--ng']].forEach(([sg, c]) => S.append(path(poly(N, X, u => Y(sg > 0 ? Math.max(0, w(u)) : Math.min(0, w(u)))) + `L466,194L14,194Z`, '', { style: `fill:var(${c});opacity:.75` }))); S.append(line(14, 194, 466, 194, 'ln'));
      S.append(txt(14, 270, t('r2'), 's'), line(14, 396, 466, 396, 'ln')); for (let q = 1; q <= 12; q++) { const cx = 14 + (q - .5) * 37.6; if (tried.has(q)) { const v = amp(q)[0]; S.append(s('rect', { x: cx - 12, y: 396 - v * 104 - 2, width: 24, height: v * 104 + 2, rx: 3, style: `fill:var(${q === k ? '--acc' : '--blue'})` })); } S.append(txt(cx, 414, q, 'm s mono' + (q === k ? ' b' : ''))); }
      view.replaceChildren(h('div', { class: 'read' }, rd(t('sum'), a.toFixed(2), a > .3 ? 'ok' : ''), rd(t('found'), t('of', { a: got.size }))), S, h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, t(a > .3 ? 's1' : inn ? 's2' : 's0')));
    }
    draw();
  });
})();
