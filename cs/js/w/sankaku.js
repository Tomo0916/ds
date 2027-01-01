/* 講座「まわる位置を、2つの数で書く」 */
(() => {
  const { add, h, s, svg, txt, box, line, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);
  const R2 = Math.PI / 180;

  add('marui', (el, t, api) => {
    let a = 30, u = 0; const view = h('div');
    el.append(slider(t('kaku'), 0, 360, 15, 30, v => v + t('do'), v => { a = +v; u = 1; draw(); }).el, view);
    function draw() {
      const co = Math.cos(a * R2), si = Math.sin(a * R2);
      const g = svg(480, 212, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 18, t('jiku'), 's'));
      const CX = 240, CY = 116, R = 76, PX = CX + R * co, PY = CY - R * si;
      g.append(s('circle', { cx: CX, cy: CY, r: R, class: 'bx' }));
      g.append(line(CX - R - 14, CY, CX + R + 14, CY, 'lns'), line(CX, CY - R - 14, CX, CY + R + 14, 'lns'));
      g.append(line(CX, CY, PX, PY, 'lna'));
      g.append(line(PX, PY, PX, CY, 'lnb'), line(CX, CY, PX, CY, 'lnb'));
      g.append(s('circle', { cx: PX, cy: PY, r: 5, class: 'bxa' }));
      g.append(txt(CX + R + 26, CY + 4, t('yoko'), 's g'), txt(CX, CY - R - 22, t('tate'), 'm s g'));
      g.append(txt(20, 168, t('r_yoko') + ' ' + co.toFixed(3) + '   ' + t('r_tate') + ' ' + si.toFixed(3), 's ac'));
      g.append(txt(20, 192, t('shiki') + ' ' + (co * co + si * si).toFixed(3), 's'));
      g.append(txt(20, 210, t('memo'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('r_yoko'), co.toFixed(3)), rd(t('r_tate'), si.toFixed(3))),
        msg(t(a === 0 || a === 360 ? 's_zero' : a === 90 ? 's_ku' : a > 90 && a < 270 ? 's_hidari' : 's_futsuu')));
      view.dataset.v = [a, co.toFixed(3), si.toFixed(3)].join(); if (!u) return;
      if (a > 90 && a < 270) api.done(0); if (a >= 270) api.done(1);
    }
    draw();
  });

  add('nami', (el, t, api) => {
    let a = 90, u = 0; const view = h('div');
    el.append(slider(t('kaku2'), 0, 720, 15, 90, v => v + t('do'), v => { a = +v; u = 1; draw(); }).el, view);
    function draw() {
      const si = Math.sin(a * R2);
      const g = svg(480, 196, { 'data-fit': 1, 'aria-label': t('aria2') });
      g.append(txt(20, 18, t('jiku2'), 's'));
      const X = 40, W = 400, CY = 96, H = 52;
      g.append(line(X, CY, X + W, CY, 'lns'));
      for (let d = 0; d <= 720; d += 180) g.append(line(X + W * d / 720, CY - 3, X + W * d / 720, CY + 3, 'lns'), txt(X + W * d / 720, CY + 22, d + '', 'm s g'));
      let p = '';
      for (let d = 0; d <= a; d += 5) p += (p ? 'L' : 'M') + (X + W * d / 720).toFixed(1) + ' ' + (CY - H * Math.sin(d * R2)).toFixed(1) + ' ';
      if (p) g.append(s('path', { d: p, class: 'lna', fill: 'none' }));
      const PX = X + W * a / 720, PY = CY - H * si;
      g.append(s('circle', { cx: PX, cy: PY, r: 5, class: 'bxa' }), line(PX, CY, PX, PY, 'lnb'));
      g.append(txt(20, 158, t('r_takasa') + ' ' + si.toFixed(3), 's ac'), txt(250, 158, t(a >= 360 ? 'd_mawatta' : 'd_ichi'), 's g'));
      g.append(txt(20, 190, t('memo2'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('r_kaku'), a + t('do')), rd(t('r_takasa'), si.toFixed(3), 'ac')),
        msg(t(a >= 360 ? 's2_mawatta' : a >= 180 ? 's2_shita' : 's2_ue')));
      view.dataset.v = [a, si.toFixed(3)].join(); if (!u) return;
      if (a >= 360) api.done(0); if (a >= 180 && a < 360) api.done(1);
    }
    draw();
  });

  add('radian', (el, t, api) => {
    let r = 40, u = 0; const view = h('div');
    el.append(slider(t('hankei'), 20, 70, 5, 40, v => v + '', v => { r = +v; u = 1; draw(); }).el, view);
    function draw() {
      const rad = 1, ko = r * rad;
      const g = svg(480, 196, { 'data-fit': 1, 'aria-label': t('aria3') });
      g.append(txt(20, 18, t('jiku3'), 's'));
      const CX = 150, CY = 112;
      g.append(s('circle', { cx: CX, cy: CY, r: r, class: 'bx' }));
      g.append(line(CX, CY, CX + r, CY, 'lnb'), line(CX, CY, CX + r * Math.cos(1), CY - r * Math.sin(1), 'lnb'));
      g.append(s('path', { d: 'M' + (CX + r) + ' ' + CY + ' A' + r + ' ' + r + ' 0 0 0 ' + (CX + r * Math.cos(1)).toFixed(1) + ' ' + (CY - r * Math.sin(1)).toFixed(1), class: 'lna', fill: 'none' }));
      g.append(txt(CX, CY + r + 22, t('hankei') + ' ' + r, 'm s g'));
      const BX = 260, BW = 190;
      g.append(txt(BX, 52, t('r_hankei') + ' ' + r, 's g'), box(BX, 60, BW * r / 70, 16, 'bxb', 3));
      g.append(txt(BX, 104, t('r_ko') + ' ' + ko, 's ac'), box(BX, 112, BW * ko / 70, 16, 'bxa', 3));
      g.append(txt(20, 164, t('d_onaji'), 's ac'), txt(20, 192, t('memo3'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('r_hankei'), r + ''), rd(t('r_ko'), ko + '', 'ac')),
        msg(t(r >= 65 ? 's3_ookii' : r <= 25 ? 's3_chiisai' : 's3_futsuu')));
      view.dataset.v = [r, ko].join(); if (!u) return;
      if (r >= 65) api.done(0); if (r <= 25) api.done(1);
    }
    draw();
  });
})();
