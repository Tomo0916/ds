/* 講座「変わり方から、先を知る」 */
(() => {
  const { add, h, s, svg, txt, line, path, slider, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, m), TR = 20 + 70 * Math.exp(-2);

  add('odcool', (el, t, api) => {
    const HS = [.25, .5, 1, 2, 5, 8, 10, 12, 15, 18, 20, 21, 23, 25]; let q = 4, u = 0; const view = h('div'); el.append(slider(t('kizami'), 0, HS.length - 1, 1, q, v => t('fun', { n: HS[v] }), v => { q = +v; u = 1; draw(); }).el, view);
    function draw() {
      const H = HS[q], P = [[0, 90]]; while (P[P.length - 1][0] < 119.99) { const [a, b] = P[P.length - 1]; P.push([a + H, b - .1 * (b - 20) * H]); }
      const i = Math.floor(20 / H + 1e-9), a = P[i], b = P[i + 1], v = a[1] + (b[1] - a[1]) * (20 - a[0]) / H, er = Math.abs(v - TR), g = svg(480, 236, { 'data-fit': 1, 'aria-label': t('aria') }), X = m => 46 + m * 3.5, Y = d => 170 - (Math.max(-75, Math.min(130, d)) - 0) * 1.2;
      [0, 50, 100].forEach(d => g.append(txt(40, Y(d) + 4, d + '°', 'e s'))); g.append(line(46, Y(0), 466, Y(0), 'ln', { opacity: .5 }), line(46, Y(20), 466, Y(20), 'dash'), txt(466, Y(20) - 15, t('shitsuon'), 'e s')); let D = ''; for (let m = 0; m <= 120; m++) D += (m ? 'L' : 'M') + X(m) + ' ' + Y(20 + 70 * Math.exp(-.1 * m)).toFixed(1); g.append(path(D, 'lng', { style: 'fill:none;stroke-width:4', opacity: .7 }));
      const Q = P.filter(p => p[0] <= 120.01); g.append(path(Q.map((p, k) => (k ? 'L' : 'M') + X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1)).join(''), 'lna', { style: 'fill:none;stroke-width:2' })); if (H >= 2) Q.forEach(p => g.append(s('circle', { cx: X(p[0]), cy: Y(p[1]), r: 4, class: 'fa' })));
      g.append(txt(46, 230, t('jikan0'), 's'), txt(466, 230, t('jikan1'), 'e s'));
      const st = H > 20 ? 's_bakuhatsu' : H === 20 ? 's_ittari' : H > 10 ? 's_hiesugi' : H === 10 ? 's_ippatsu' : er < 1 ? 's_yoi' : 's_hikume'; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('nijuu'), v.toFixed(1) + '°', er < 1 ? 'ok' : er > 8 ? 'bad' : ''), rd(t('hontou'), TR.toFixed(1) + '°'), rd(t('kaisuu'), t('kai', { n: Math.ceil(20 / H) }))), msg(t(st))); view.dataset.v = [H, v.toFixed(2), er.toFixed(2), st].join(); if (!u) return; if (er < .5) api.done(0); if (H > 10 && H < 20) api.done(1); if (H > 20) api.done(2);
    }
    draw();
  });

  add('odslope', (el, t, api) => {
    let H = 1.2, m = 'a', u = 0; const seen = new Set(), view = h('div'); el.append(slider(t('kizami'), 4, 16, 1, 12, v => (v / 10).toFixed(1), v => { H = v / 10; u = 1; draw(); }).el, h('div', { class: 'row' }, pick([['a', t('hajime')], ['b', t('mannaka')]], m, v => { m = v; u = 1; draw(); }).el), view);
    function draw() {
      const F = x => Math.exp(x), g = svg(480, 236, { 'data-fit': 1, 'aria-label': t('aria') }), X = x => 44 + x * 250, Y = y => 212 - y * 40; let D = ''; for (let x = 0; x <= 1.7; x += .02) D += (x ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Math.max(4, Y(F(x))).toFixed(1); g.append(path(D, 'lng', { style: 'fill:none;stroke-width:4', opacity: .7 }), line(44, 212, 470, 212, 'ln'));
      const yk = 1 + H, ym = 1 + H / 2, y2 = 1 + H * ym, tr = F(H), y = m === 'a' ? yk : y2, sl = (x0, y0, k, L, c) => line(X(x0 - L), Y(y0 - k * L), X(x0 + L), Y(y0 + k * L), c, { 'stroke-width': 4 }); g.append(line(X(H), 212, X(H), Y(tr), 'dash')); if (m === 'b') g.append(line(X(0), Y(1), X(H / 2), Y(ym), 'dash'), sl(H / 2, ym, ym, .12, 'lnb'), s('circle', { cx: X(H / 2), cy: Y(ym), r: 5, class: 'fb' }), txt(X(H / 2) + 12, Y(ym) + 18, t('tameshi'), 's', { style: 'fill:var(--blue)' })); g.append(line(X(0), Y(1), X(H), Y(y), 'lna', { 'stroke-width': 2.5 }), s('circle', { cx: X(0), cy: Y(1), r: 6, class: 'fk' }), s('circle', { cx: X(H), cy: Y(tr), r: 6, class: 'fg' }), s('circle', { cx: X(H), cy: Y(y), r: 6, class: 'fa' }), txt(X(0) + 6, 230, t('ima'), 's'), txt(X(H), 230, t('saki'), 'm s'));
      const er = Math.abs(tr - y) / tr * 100; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('keisan'), y.toFixed(2)), rd(t('hontou'), tr.toFixed(2)), rd(t('zure'), er.toFixed(1) + '%', er < 5 ? 'ok' : er > 20 ? 'bad' : '')), msg(t(m === 'a' ? 's_a' : 's_b'))); view.dataset.v = [H, m, y.toFixed(3), er.toFixed(1)].join(); if (!u) return; if (H >= 1) { seen.add(m); if (seen.size === 2) api.done(0); } if (er < 3) api.done(1);
    }
    draw();
  });

  const ONE = { a: [1, z => 1 + z], b: [2, z => 1 + z + z * z / 2], c: [4, z => 1 + z + z * z / 2 + z ** 3 / 6 + z ** 4 / 24] }, errOf = (m, e) => { const [c, R] = ONE[m], n = e / c; return Math.abs(20 + 70 * R(-2 / n) ** n - TR); };
  add('odrace', (el, t, api) => {
    let m = 'a', k = 4, u = 0, eu = 0; const view = h('div'), CL = { a: ['lnr', 'fr'], b: ['lnb', 'fb'], c: ['lng', 'fg'] }; el.append(h('div', { class: 'row' }, pick([['a', t('euler')], ['b', t('mannaka')], ['c', t('rk')]], m, v => { m = v; u = 1; draw(); }).el), slider(t('tema'), 2, 11, 1, k, v => t('kai', { n: 2 ** v }), v => { k = +v; u = 1; draw(); }).el, view);
    function draw() {
      const g = svg(480, 250, { 'data-fit': 1, 'aria-label': t('aria') }), X = q => 88 + (q - 2) * 41, Y = e => 26 + (1 - Math.max(-9, Math.log10(e))) * 19; for (const [e, l] of [[1, 'd0'], [.01, 'd2'], [1e-4, 'd4'], [1e-6, 'd6'], [1e-8, 'd8']]) g.append(line(82, Y(e), 466, Y(e), 'ln', { opacity: .25 }), txt(78, Y(e) + 4, t(l), 'e s')); for (const c of 'abc') { let D = '', f = 1; for (let q = 2; q <= 11; q++) { const e = errOf(c, 2 ** q); if (e > 12 || e < 1e-9) continue; D += (f ? 'M' : 'L') + X(q) + ' ' + Y(e).toFixed(1); f = 0; } g.append(path(D, CL[c][0], { style: `fill:none;stroke-width:${c === m ? 4 : 2}`, opacity: c === m ? 1 : .5 })); }
      const e = errOf(m, 2 ** k); g.append(s('circle', { cx: X(k), cy: Y(Math.max(1e-9, Math.min(12, e))), r: 7, class: CL[m][1] })); [2, 5, 8, 11].forEach(q => g.append(txt(X(q), 228, t('kai', { n: 2 ** q }), 'm s'))); g.append(txt(466, 246, t('yoko'), 'e s'));
      const n = 2 ** k / ONE[m][0], sh = e >= .001 ? e.toFixed(3) : e.toExponential(0).replace(/(\d)e-(\d+)/, (_, a, b) => '0.' + '0'.repeat(b - 1) + a); view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kizami'), t('fun', { n: +(20 / n).toPrecision(3) })), rd(t('zure'), e < 1e-8 ? t('chiisai') : sh + '°', e < .1 ? 'ok' : '')), msg(t('s_' + m))); view.dataset.v = [m, 2 ** k, e.toExponential(2), sh].join(); if (!u) return; if (e < .1) { if (m === 'a') api.done(0); if (m === 'c' && k <= 4) api.done(1); }
    }
    draw();
  });

  const acc = ([x, y, vx, vy]) => { const r3 = Math.hypot(x, y) ** 3; return [vx, vy, -x / r3, -y / r3]; }, ad = (a, b, c) => a.map((v, i) => v + b[i] * c), RA = 1.9, V0 = Math.sqrt(2 / RA - 1), PER = 2 * Math.PI;
  const st23 = (y, d) => { const a = acc(y), b = acc(ad(y, a, d / 2)), c = acc(ad(y, b, .75 * d)), z = y.map((v, i) => v + d * (2 * a[i] + 3 * b[i] + 4 * c[i]) / 9), e = acc(z); return [z, Math.hypot(...y.map((_, i) => d * (-5 * a[i] / 72 + b[i] / 12 + c[i] / 9 - e[i] / 8)))]; };
  const fly = (auto, p, max = 6000) => { let y = [RA, 0, 0, V0], T = 0, d = auto ? .01 : PER / p, L = [y], rej = 0; const E = PER; while (T < E - 1e-9 && L.length < max) { d = Math.min(d, E - T); const [z, e] = st23(y, d); if (auto) { const f = Math.max(.2, Math.min(4, .85 * (p / (e + 1e-15)) ** (1 / 3))); if (e > p) { d *= f; rej++; continue; } y = z; T += d; d *= f; } else { y = z; T += d; } L.push(y); } return [L, rej]; };
  window.CSfly = fly;
  add('odcomet', (el, t, api) => {
    let auto = 0, k = 2, u = 0; const N = [40, 80, 160, 320, 640, 1280, 2560], TL = [3e-2, 1e-2, 3e-3, 1e-3, 3e-4, 1e-4, 3e-5], view = h('div'); el.append(h('div', { class: 'row' }, pick([['a', t('onaji')], ['b', t('jidou')]], 'a', v => { auto = v === 'b' ? 1 : 0; u = 1; draw(); }).el), slider(t('komakasa'), 0, 6, 1, k, v => t('dan', { n: +v + 1 }), v => { k = +v; u = 1; draw(); }).el, view);
    function draw() {
      const [L] = fly(auto, auto ? TL[k] : N[k]), n = L.length - 1, z = L[n], er = Math.hypot(z[0] - RA, z[1]), g = svg(480, 220, { 'data-fit': 1, 'aria-label': t('aria') }), X = x => 60 + (x + .1) * 185, Y = y => 110 - y * 185; let D = ''; for (let q = 0; q <= 120; q++) { const a = q / 120 * 6.28319; D += (q ? 'L' : 'M') + X(.9 + Math.cos(a)).toFixed(1) + ' ' + Y(.43589 * Math.sin(a)).toFixed(1); }
      g.append(path(D, 'lng', { style: 'fill:none;stroke-width:4', opacity: .55 }), s('circle', { cx: X(0), cy: Y(0), r: 8, class: 'fa' }), txt(X(0) + 12, Y(0) + 5, t('taiyou'), 's')); const cl = v => Math.max(-200, Math.min(700, v)); g.append(path(L.map((p, i) => (i ? 'L' : 'M') + cl(X(p[0])).toFixed(1) + ' ' + cl(Y(p[1])).toFixed(1)).join(''), 'lnb', { style: 'fill:none;stroke-width:1.5' })); L.forEach((p, i) => { if (n < 700 || i % 4 === 0) g.append(s('circle', { cx: cl(X(p[0])).toFixed(1), cy: cl(Y(p[1])).toFixed(1), r: 2.6, class: 'fb' })); });
      g.append(txt(X(1.9) - 10, Y(0) + 4, t('start'), 'e s')); const out = er > .3; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kaisuu'), t('kai', { n })), rd(t('zure'), (er / 1.9 * 100).toFixed(1) + '%', er < .02 ? 'ok' : out ? 'bad' : '')), msg(t(out ? 's_soreta' : er > .02 ? 's_sukoshi' : auto ? 's_jidou' : 's_onaji'))); view.dataset.v = [auto, k, n, er.toFixed(4)].join(); if (!u) return; if (!auto && out) api.done(0); if (auto && er < .02) api.done(1);
    }
    draw();
  });
})();
