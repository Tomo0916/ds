/* 技術の紹介「天気予報」：1次元の移流（風上差分）と、ローレンツの3つの式 */
(() => {
  const { add, h, s, svg, txt, line, path, btn, pick, slider, rng } = window.CS;
  const rd = (l, v, c) => h('div', {}, h('span', {}, l), h('b', { class: c || '' }, v));

  add('flow', (el, t, api) => {
    const LEN = 400, V = .6; let B = 20, D = 20, u, n, tm = null, touched = false; const view = h('div'), stop = () => { clearInterval(tm); tm = null; }, init = () => { stop(); n = 0; u = Array.from({ length: LEN / B }, (_, i) => { const x = (i + .5) * B; return x > 40 && x < 120 ? 1 : 0; }); };
    init(); const step = () => { const C = V * D / B; u = u.map((v, i) => { const q = v - C * (v - (i ? u[i - 1] : 0)); return Math.max(-1e6, Math.min(1e6, q)); }); n++; };
    const end = () => { const C = V * D / B; if (C > 1.001) api.done(1); else { if (B === 20 && D === 20) api.done(0); if (B === 5) api.done(2); } };
    el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('box')), pick([40, 20, 10, 5].map(v => [v, t('bv', { n: v })]), B, v => { B = v; init(); draw(); }).el), slider(t('dt'), 2, 60, 2, D, v => t('dv', { n: v }), v => { D = v; init(); draw(); }).el, h('div', { class: 'row' }, btn(t('play'), () => { if (tm) return; if (n * D >= 360) init(); touched = true; const go = () => { step(); draw(); if (n * D >= 360) { stop(); end(); } }; if (!window.CS.anim()) { while (n * D < 360) step(); draw(); end(); return; } tm = setInterval(() => { if (!el.isConnected) return stop(); go(); }, Math.max(16, Math.min(160, D * 5))); }, 'primary'), btn(t('reset'), () => { init(); draw(); }, 'sm')), view);
    function draw() {
      const C = V * D / B, T = n * D, bad = Math.max(...u) > 1.02 || Math.min(...u) < -.02, g = svg(480, 230, { 'aria-label': t('aria') }), X = x => 12 + x / LEN * 456, Y = v => 150 - Math.max(-.62, Math.min(1.25, v)) * 100; g.append(line(12, 150, 468, 150, 'ln'));
      u.forEach((v, i) => g.append(s('rect', { x: (X(i * B) + .6).toFixed(1), y: Math.min(150, Y(v)).toFixed(1), width: (X(B) - X(0) - 1.2).toFixed(1), height: Math.max(.5, Math.abs(Y(v) - 150)).toFixed(1), class: v < -.02 || v > 1.02 ? 'fr' : 'fb', opacity: .8 })));
      const a = 40 + V * T, b = 120 + V * T; g.append(path(`M${X(0)},150L${X(Math.min(LEN, a))},150L${X(Math.min(LEN, a))},50L${X(Math.min(LEN, b))},50L${X(Math.min(LEN, b))},150`, 'ln lna dash', { style: 'fill:none;stroke-width:2.6' })); [0, 100, 200, 300, 400].forEach(x => g.append(txt(X(x), 224, x + ' km', (x ? x === 400 ? 'e' : 'm' : '') + ' s mono')));
      view.replaceChildren(h('div', { class: 'read' }, rd(t('move'), C.toFixed(2), C > 1.001 ? 'ng' : 'ok'), rd(t('steps'), Math.round(LEN / B * 60 / D).toLocaleString()), rd(t('now'), t('hv', { n: (T / 60).toFixed(1) }))), g, h('p', { class: 'msg', 'aria-live': 'polite' }, t(!n ? 'start' : bad ? 'boom' : Math.abs(C - 1) < .001 ? 'exact' : B === 5 ? 'fine' : 'ok')));
    }
    draw();
  });

  const F = (x, y, z) => [10 * (y - x), x * (28 - z) - y, x * y - 8 / 3 * z], rk = (p, q) => { const m = (d, k) => [p[0] + d[0] * k, p[1] + d[1] * k, p[2] + d[2] * k], a = F(...p), b = F(...m(a, q / 2)), c = F(...m(b, q / 2)), d = F(...m(c, q)); return [0, 1, 2].map(i => p[i] + q / 6 * (a[i] + 2 * b[i] + 2 * c[i] + d[i])); }, run = e => { let p = [1 + e, 1, 20]; const o = [p[0]]; for (let i = 0; i < 2000; i++) { p = rk(p, .01); o.push(p[0]); } return o; };
  add('butterfly', (el, t, api) => {
    const E = ['0.1', '0.01', '0.001', '0.0001', '0.000001'], REF = run(0); let e = 1, m = 0, u = false; const seen = new Set(), view = h('div');
    el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('eps')), pick(E.map((x, i) => [i, x]), e, v => { e = v; u = true; draw(); }).el), h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('more')), pick([[0, t('m0')], [1, t('m1')]], 0, v => { m = v; u = true; draw(); }).el), view);
    function draw() {
      const g = svg(480, 300, { 'aria-label': t('aria') }), X = i => 12 + i / 2000 * 456, Y = v => 138 - v / 20 * 122, C = (o, st) => { let d = ''; for (let i = 0; i <= 2000; i += 4) d += (i ? 'L' : 'M') + X(i).toFixed(1) + ',' + Y(o[i]).toFixed(1); g.append(path(d, 'ln', { style: 'fill:none;' + st })); }; g.append(line(12, 138, 468, 138, 'ln lns')); [0, 5, 10, 15, 20].forEach(x => g.append(txt(X(x * 100), 284, x, 'm s mono'))); g.append(txt(468, 298, t('t'), 'e s'));
      const ee = +E[e]; let info; if (!m) { const o = run(ee); let k = o.findIndex((v, i) => Math.abs(v - REF[i]) > 5); if (k > 0) g.append(s('rect', { x: X(k), y: 8, width: 468 - X(k), height: 262, style: 'fill:var(--ngbg)' })); C(REF, 'stroke:var(--blue);stroke-width:2.6'); C(o, 'stroke:var(--acc);stroke-width:2'); info = rd(t('part'), k < 0 ? t('none') : t('tv', { n: (k / 100).toFixed(1) })); seen.add(e); }
      else { const R = rng(8), A = Array.from({ length: 30 }, () => run((R() * 2 - 1) * ee)); A.forEach(o => C(o, 'stroke:var(--blue);stroke-width:1.2;opacity:.45')); info = rd(t('prob'), Math.round(A.filter(o => o[2000] > 0).length / 30 * 100) + '%'); }
      view.replaceChildren(h('div', { class: 'read' }, info), g, h('p', { class: 'msg', 'aria-live': 'polite' }, t(m ? 'many' : 'two'))); if (seen.size >= 3) api.done(0); if (u && m) api.done(1);
    }
    draw();
  });
})();
