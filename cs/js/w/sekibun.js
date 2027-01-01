/* 講座「少しずつ足して、たまった量を出す」 */
(() => {
  const { add, h, s, svg, txt, box, line, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);
  const V = t => 3 * t * t;

  add('daikei', (el, t, api) => {
    let n = 4, u = 0; const view = h('div');
    el.append(slider(t('kosuu'), 1, 32, 1, 4, v => v + t('ko'), v => { n = +v; u = 1; draw(); }).el, view);
    function draw() {
      const hh = 1 / n; let a = V(0) / 2 + V(1) / 2;
      for (let i = 1; i < n; i++) a += V(i * hh);
      a *= hh; const zure = a - 1;
      const g = svg(480, 212, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 18, t('jiku'), 's'));
      const X = 50, W = 360, Y0 = 150, H = 110, sy = v => Y0 - H * v / 3;
      g.append(line(X, Y0, X + W, Y0, 'lns'), line(X, Y0, X, Y0 - H - 6, 'lns'));
      let p = '';
      for (let i = 0; i <= 60; i++) { const tt = i / 60; p += (p ? 'L' : 'M') + (X + W * tt).toFixed(1) + ' ' + sy(V(tt)).toFixed(1) + ' '; }
      for (let i = 0; i < Math.min(n, 32); i++) { const x0 = X + W * i * hh, x1 = X + W * (i + 1) * hh;
        g.append(s('path', { d: `M${x0} ${Y0}L${x0} ${sy(V(i * hh))}L${x1} ${sy(V((i + 1) * hh))}L${x1} ${Y0}Z`, class: 'bxa', 'fill-opacity': '0.18' })); }
      g.append(s('path', { d: p, class: 'lnb', fill: 'none' }));
      g.append(txt(X - 8, Y0 + 4, '0', 'e s g'), txt(X + W, Y0 + 18, '1', 'm s g'), txt(X - 8, sy(3) + 4, '3', 'e s g'));
      g.append(txt(20, 180, t('r_deta') + ' ' + a.toFixed(6), 's ac'), txt(250, 180, t('r_honto') + ' 1.000000', 's g'));
      g.append(txt(20, 202, t('r_zure') + ' ' + (zure >= 0 ? '+' : '') + zure.toFixed(6), 's ' + (Math.abs(zure) < 0.002 ? 'ac' : 'r')));
      g.append(txt(250, 202, t('memo'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kosuu'), n + t('ko')), rd(t('r_zure'), (zure >= 0 ? '+' : '') + zure.toFixed(6), Math.abs(zure) < 0.002 ? 'ac' : 'r')),
        msg(t(n === 1 ? 's_ichi' : n >= 24 ? 's_ooi' : 's_futsuu')));
      view.dataset.v = [n, a.toFixed(6)].join(); if (!u) return;
      if (n >= 24) api.done(0); if (n <= 2) api.done(1);
    }
    draw();
  });

  add('tamaru', (el, t, api) => {
    let tt = 0.6, u = 0; const view = h('div');
    el.append(slider(t('jikan'), 0, 10, 1, 6, v => (v / 10).toFixed(1) + t('byou'), v => { tt = +v / 10; u = 1; draw(); }).el, view);
    function draw() {
      const kyori = tt * tt * tt;
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria2') });
      g.append(txt(20, 18, t('jiku2'), 's'));
      const X = 50, W = 360, Y0 = 140, H = 100, sy = v => Y0 - H * v / 3;
      g.append(line(X, Y0, X + W, Y0, 'lns'), line(X, Y0, X, Y0 - H - 6, 'lns'));
      let p = '', fill = `M${X} ${Y0}`;
      for (let i = 0; i <= 60; i++) { const x = i / 60; p += (p ? 'L' : 'M') + (X + W * x).toFixed(1) + ' ' + sy(V(x)).toFixed(1) + ' '; }
      for (let i = 0; i <= 60; i++) { const x = tt * i / 60; fill += `L${(X + W * x).toFixed(1)} ${sy(V(x)).toFixed(1)}`; }
      fill += `L${(X + W * tt).toFixed(1)} ${Y0}Z`;
      g.append(s('path', { d: fill, class: 'bxa', 'fill-opacity': '0.25' }), s('path', { d: p, class: 'lnb', fill: 'none' }));
      g.append(line(X + W * tt, Y0, X + W * tt, sy(V(tt)), 'lnr'));
      g.append(txt(X - 8, Y0 + 4, '0', 'e s g'), txt(X + W, Y0 + 18, '1.0', 'm s g'), txt(X - 8, sy(3) + 4, '3', 'e s g'));
      g.append(txt(20, 168, t('r_hayasa') + ' ' + V(tt).toFixed(2), 's g'), txt(250, 168, t('r_kyori') + ' ' + kyori.toFixed(3), 's ac'));
      g.append(txt(20, 196, t('memo2'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('jikan'), tt.toFixed(1) + t('byou')), rd(t('r_kyori'), kyori.toFixed(3), 'ac')),
        msg(t(tt === 0 ? 's2_zero' : tt >= 0.9 ? 's2_owari' : 's2_futsuu')));
      view.dataset.v = [tt.toFixed(1), kyori.toFixed(3)].join(); if (!u) return;
      if (tt >= 0.9) api.done(0); if (tt <= 0.2) api.done(1);
    }
    draw();
  });

  add('drift', (el, t, api) => {
    let byou = 20, u = 0; const view = h('div');
    const B = 0.02;
    el.append(slider(t('keika'), 0, 60, 5, 20, v => v + t('byou2'), v => { byou = +v; u = 1; draw(); }).el, view);
    function draw() {
      const zure = 0.5 * B * byou * byou;
      const g = svg(480, 196, { 'data-fit': 1, 'aria-label': t('aria3') });
      g.append(txt(20, 18, t('jiku3'), 's'));
      const X = 50, W = 380, Y0 = 130, H = 90;
      g.append(line(X, Y0, X + W, Y0, 'lns'), line(X, Y0, X, Y0 - H - 6, 'lns'));
      let p = '';
      for (let i = 0; i <= 60; i++) { const tx = i, ee = 0.5 * B * tx * tx;
        p += (p ? 'L' : 'M') + (X + W * tx / 60).toFixed(1) + ' ' + (Y0 - H * ee / 36).toFixed(1) + ' '; }
      g.append(s('path', { d: p, class: 'lnr', fill: 'none' }));
      const PX = X + W * byou / 60, PY = Y0 - H * zure / 36;
      g.append(s('circle', { cx: PX, cy: PY, r: 5, class: 'bxr' }), line(PX, Y0, PX, PY, 'lns'));
      for (let i = 0; i <= 60; i += 20) g.append(txt(X + W * i / 60, Y0 + 18, i + '', 'm s g'));
      g.append(txt(X - 8, Y0 - H + 4, '36', 'e s g'), txt(X - 8, Y0 + 4, '0', 'e s g'));
      g.append(txt(20, 164, t('r_zure2') + ' ' + zure.toFixed(1) + t('m'), 's r'), txt(250, 164, t('d_katamuki'), 's g'));
      g.append(txt(20, 192, t('memo3'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('keika'), byou + t('byou2')), rd(t('r_zure2'), zure.toFixed(1) + t('m'), 'r')),
        msg(t(byou >= 50 ? 's3_nagai' : byou <= 10 ? 's3_mijikai' : 's3_futsuu')));
      view.dataset.v = [byou, zure.toFixed(1)].join(); if (!u) return;
      if (byou >= 50) api.done(0); if (byou <= 10) api.done(1);
    }
    draw();
  });
})();
