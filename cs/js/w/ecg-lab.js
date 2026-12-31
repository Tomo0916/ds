/* 技術：心電図の、追加の体験。電気の向きと、測る2か所 */
(() => {
  const { h, svg, txt, line, path, arrow, box, btn, slider, pick, s } = window.CS;
  const read = (a, b) => h('div', { class: 'read' }, h('span', {}, a), h('b', {}, b));
  const rad = d => d * Math.PI / 180;

  window.CS.add('ecglead', (el, t, api) => {
    let ax = 60, L = 0, swap = false, u = false; const view = h('div'), ANG = [0, 60, 120];
    /* 1拍のあいだの電気：時刻、幅、強さ（mV）、R波の向きからのずれ（度） */
    const BEAT = [[.14, .025, .14, 0], [.285, .009, .18, 150], [.31, .013, 1.2, 0], [.338, .01, .22, 170], [.56, .05, .3, -15]];
    const lead = (k, a) => { const q = (kk, x) => BEAT.reduce((y, [m, w, p, d]) => y + p * Math.cos(rad(a + d - ANG[kk])) * Math.exp(-(((x - m) / w) ** 2) / 2), 0); if (!swap) return x => q(k, x); return k === 0 ? x => -q(0, x) : x => q(3 - k, x); };
    const peak = k => { const kk = swap && k ? 3 - k : k; return (swap && !k ? -1 : 1) * 1.2 * Math.cos(rad(ax - ANG[kk])); };
    function draw() {
      const P = [[34, 46], [186, 46], [110, 176]], g = svg(480, 236, { 'data-fit': 1, 'aria-label': t('aria') }), C = [110, 89];
      g.append(path('M34,46 L186,46 L110,176 Z', 'ln dash'));
      const pair = [[0, 1], [0, 2], [1, 2]][L]; g.append(s('line', { x1: P[pair[0]][0], y1: P[pair[0]][1], x2: P[pair[1]][0], y2: P[pair[1]][1], class: 'lna', 'stroke-width': 4 }));
      [t(swap ? 'hl' : 'hr'), t(swap ? 'hr' : 'hl'), t('ft')].forEach((n, i) => { g.append(s('circle', { cx: P[i][0], cy: P[i][1], r: 9, class: swap && i < 2 ? 'fr' : 'fs' }), txt(P[i][0], i < 2 ? 28 : 204, n, 'm s')); });
      const R = 50, ex = C[0] + R * Math.cos(rad(ax)), ey = C[1] + R * Math.sin(rad(ax)); g.append(arrow(C[0], C[1], ex, ey, 'lnr', 'fr'), s('circle', { cx: C[0], cy: C[1], r: 4, class: 'fr' }));
      for (let k = 0; k < 3; k++) { const f = lead(k, ax), y0 = 52 + k * 70, d = []; for (let i = 0; i <= 220; i++) d.push((i ? 'L' : 'M') + (238 + i).toFixed(0) + ',' + (y0 - f(i / 220 * .75) * 26).toFixed(1)); g.append(line(238, y0, 458, y0, 'ln dash'), path(d.join(' '), k === L ? 'lna' : 'ln', { 'stroke-width': k === L ? 2.5 : 1.5 }), txt(238, y0 - 24, t('l' + k), 's' + (k === L ? ' b' : ''))); }
      const v = [0, 1, 2].map(peak), z = x => (Math.abs(x) < .005 ? 0 : x).toFixed(2);
      view.replaceChildren(g, h('div', { class: 'reads' }, ...v.map((x, k) => read(t('r' + k), t('mv', { n: z(x) })))), h('p', { class: 'msg' }, swap ? t(v[0] < 0 ? 's_swap' : 's_swap2') : Math.abs(v[L]) < .12 ? t('s_flat') : v[L] < 0 ? t('s_neg') : t('s0', { a: z(v[0]), b: z(v[2]), c: z(v[1]) })));
      if (u && Math.abs(v[L]) < .12) api.done(0); if (u && swap && L === 0 && v[0] < -.3) api.done(1);
    }
    const sw = btn(t('sw'), () => { u = true; swap = !swap; sw.classList.toggle('on', swap); draw(); }, 'sm');
    el.append(slider(t('muki'), -60, 180, 10, ax, v => t('do', { n: v }), v => { u = true; ax = v; draw(); }).el, h('div', { class: 'row' }, h('span', {}, t('mi')), pick([0, 1, 2].map(k => [k, t('l' + k)]), L, v => { u = true; L = v; draw(); }).el, sw), view); draw();
  });
})();
