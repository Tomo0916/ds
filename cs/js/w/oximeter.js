/* 技術：指先の光で、血の酸素を測る */
(() => {
  const { h, s, svg, txt, line, path, btn, slider, pick, rng } = window.CS;
  const read = (a, b) => h('div', { class: 'read' }, h('span', {}, a), h('b', {}, b));
  const gauss = r => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.2832 * r());
  const beat = p => { p -= Math.floor(p); return Math.exp(-((p - .22) ** 2) / .009) + .35 * Math.exp(-((p - .5) ** 2) / .014); }, toR = o => (110 - o) / 25, toO = r => 110 - 25 * r;

  /* 1. 2つの光の、ゆれの比 */
  window.CS.add('oxpulse', (el, t, api) => {
    let o = 98, th = 10, b = 2, u = false; const seen = new Set(), view = h('div');
    function draw() {
      const R = toR(o), ir = Math.exp(-th * .09) * 100, rd = Math.exp(-th * .13) * 100, ai = b / 100, ar = ai * R, g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria') }), wave = (y, a, cls) => { let d = ''; for (let i = 0; i <= 210; i++) d += (i ? 'L' : 'M') + (40 + i * 2) + ',' + (y + a * 900 * beat(i / 60)).toFixed(1); g.append(path(d, cls, { 'stroke-width': 2.5 })); }; g.append(txt(40, 18, t('aka', { n: rd.toFixed(0) }), 's r'), txt(40, 114, t('sekigai', { n: ir.toFixed(0) }), 's bl'), line(40, 26, 460, 26, 'ln dash'), line(40, 122, 460, 122, 'ln dash')); wave(26, ar, 'lnr'); wave(122, ai, 'lnb');
      if (u) seen.add(th); view.replaceChildren(g, h('div', { class: 'reads' }, read(t('yure_a'), t('pc', { n: (ar * 100).toFixed(2) })), read(t('yure_s'), t('pc', { n: (ai * 100).toFixed(2) })), read(t('hi'), R.toFixed(2)), read(t('kotae'), t('pc', { n: toO(R).toFixed(0) }))), h('p', { class: 'msg' }, t(o < 90 ? 's_hikui' : th >= 16 ? 's_futoi' : 's0'))); if (seen.size >= 3 && Math.max(...seen) - Math.min(...seen) >= 8) api.done(0); if (u && R > 1) api.done(1);
    }
    el.append(slider(t('sanso'), 70, 100, 1, o, v => t('pc', { n: v }), v => { u = true; o = v; draw(); }).el, slider(t('futosa'), 5, 22, 1, th, v => t('mm', { n: v }), v => { u = true; th = v; draw(); }).el, slider(t('chi'), .5, 5, .5, b, v => t('pc', { n: v }), v => { u = true; b = v; draw(); }).el, view); draw();
  });

  /* 2. 手が動くと、85になる */
  window.CS.add('oxmove', (el, t, api) => {
    let m = 0, z = 'zen', u = false; const view = h('div'), O = 97;
    function draw() {
      const R = rng(12), rT = toR(O), n = 24, B = []; let D = '', E = ''; for (let k = 0; k < n; k++) { const mv = R() < .45 ? m * (.35 + R()) : m * .02 * R(); const ai = .02 + mv * .06, ar = .02 * rT + mv * .06; B.push([ar / ai, mv]); }
      const g = svg(480, 190, { 'data-fit': 1, 'aria-label': t('aria') }), X = k => 44 + k * 18, Y = v => 160 - (v - 80) * 6.6; for (const v of [80, 85, 90, 95, 100]) g.append(line(40, Y(v), 470, Y(v), v === 85 ? 'lnr dash' : 'ln dash'), txt(34, Y(v) + 4, v, 'e s')); const ok = B.map(b => b[1] < .12), use = z === 'zen' ? B : B.filter((_, i) => ok[i]), a = use.length ? toO(use.reduce((q, b) => q + b[0], 0) / use.length) : NaN; B.forEach((b, i) => g.append(s('circle', { cx: X(i) + 8, cy: Y(toO(b[0])), r: 5, class: z === 'era' && !ok[i] ? 'fs' : 'fb' }))); if (use.length) g.append(line(40, Y(a), 470, Y(a), 'lna', { 'stroke-width': 3 })); g.append(txt(470, 184, t('yoko'), 'e s'));
      view.replaceChildren(g, h('div', { class: 'reads' }, read(t('hyoji'), t('pc', { n: a.toFixed(0) })), read(t('hontou'), t('pc', { n: O })), read(t('tsukatta'), t('ko', { n: use.length }))), h('p', { class: 'msg' }, t(m < .1 ? 's0' : z === 'zen' ? (a < 94 ? 's_sagaru' : 's_sukoshi') : 's_era'))); if (u && z === 'zen' && a < 93) api.done(0); if (u && z === 'era' && m >= .5 && Math.abs(a - O) <= 1.5) api.done(1);
    }
    el.append(slider(t('ugoki'), 0, 1, .05, m, v => t(v < .1 ? 'u0' : v < .5 ? 'u1' : 'u2'), v => { u = true; m = v; draw(); }).el, pick([['zen', t('zen')], ['era', t('era')]], z, v => { u = true; z = v; draw(); }).el, view); draw();
  });

  /* 3. だれで、線を作ったか */
  window.CS.add('oxbias', (el, t, api) => {
    const R = rng(77), P = Array.from({ length: 360 }, (_, i) => { const o = 80 + 20 * Math.sqrt(R()), d = i % 2; return [o, toR(o) - (d ? .22 : 0) + gauss(R) * .07, d]; }); let w = 0, z = 'hito', u = false; const seen = new Set(), view = h('div');
    function draw() {
      const off = z === 'futa' ? [0, .22] : [w / 100 * .22, w / 100 * .22], rd = P.map(([o, r, d]) => [o, Math.min(100, toO(r + off[d])), d]), g = svg(480, 236, { 'data-fit': 1, 'aria-label': t('aria') }), X = o => 50 + (o - 80) * 20, Y = v => 200 - (v - 78) * 8; g.append(s('rect', { x: X(80), y: Y(100), width: 160, height: Y(92) - Y(100), class: 'bxr' }), txt(X(80) + 6, Y(100) + 14, t('minogashi_l'), 's'), line(X(80), Y(80), X(100), Y(100), 'ln')); for (const v of [80, 85, 90, 95, 100]) g.append(txt(X(v), 218, v, 'm s'), txt(44, Y(v) + 4, v, 'e s')); g.append(txt(450, 233, t('hontou'), 'e s'), txt(50, 14, t('hyoji'), 's')); rd.forEach(([o, v, d]) => g.append(s('circle', { cx: X(o), cy: Y(v), r: 3, class: d ? 'fa' : 'fb' })));
      const M = [0, 1].map(d => { const q = rd.filter(p => p[2] === d && p[0] < 88); return [q.filter(p => p[1] >= 92).length, q.length]; }); if (u) seen.add(z + w); view.replaceChildren(g, h('div', { class: 'reads' }, read(t('m0'), t('nin', { n: M[0][0], m: M[0][1] })), read(t('m1'), t('nin', { n: M[1][0], m: M[1][1] }))), h('p', { class: 'msg' }, t(z === 'futa' ? 's_futa' : w <= 20 ? 's_kata' : w >= 80 ? 's_gyaku' : 's_hanbun'))); if (u && z === 'hito' && seen.size >= 3) api.done(0); if (u && z === 'futa') api.done(1);
    }
    el.append(pick([['hito', t('hito')], ['futa', t('futa')]], z, v => { u = true; z = v; draw(); }).el, slider(t('wari'), 0, 100, 10, w, v => t('pc', { n: v }), v => { u = true; w = v; draw(); }).el, view); draw();
  });
})();
