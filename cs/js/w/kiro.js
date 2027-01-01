/* 技術紹介「重さのもとが、金属の塊でなくなった日」 */
(() => {
  const { add, h, s, svg, txt, box, line, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('genki', (el, t, api) => {
    let y = 0, u = 0; const view = h('div');
    el.append(slider(t('toshi'), 0, 100, 5, 0, v => v + t('nen'), v => { y = +v; u = 1; draw(); }).el, view);
    function draw() {
      const sa = 50 * y / 100;
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 18, t('jiku'), 's'));
      const Y0 = 110, SC = 1.4;
      g.append(line(20, Y0, 460, Y0, 'dash'), txt(470, Y0 + 4, t('kijun'), 'e s g'));
      g.append(box(60, Y0 - 16, 90, 32, 'bxb', 3), txt(105, Y0 + 4, t('honmono'), 'm s'));
      g.append(box(300, Y0 - 16 - sa * SC, 90, 32, 'bxa', 3), txt(345, Y0 + 4 - sa * SC, t('utsushi'), 'm s'));
      g.append(line(345, Y0, 345, Y0 - sa * SC, 'lna'));
      g.append(txt(20, 160, t('r_sa') + ' ' + sa.toFixed(0) + t('mu'), 's ac'), txt(250, 160, t('r_toshi') + ' ' + y + t('nen'), 's'));
      g.append(txt(20, 182, t('d_dochira'), 's g'), txt(20, 198, t('memo'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('r_sa'), sa.toFixed(0) + t('mu'))),
        msg(t(y === 0 ? 's_zero' : y >= 80 ? 's_hyaku' : 's_tochuu')));
      view.dataset.v = [y, sa.toFixed(0)].join(); if (!u) return;
      if (y >= 80) api.done(0); if (y <= 20) api.done(1);
    }
    draw();
  });

  add('tenbin', (el, t, api) => {
    let k = 'omosa', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['omosa', t('k_omosa')], ['ugokasu', t('k_ugokasu')], ['awaseru', t('k_awaseru')]], 'omosa', v => { k = v; u = 1; draw(); }).el), view);
    function draw() {
      const aw = k === 'awaseru';
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria2') });
      g.append(txt(20, 18, t('jiku2'), 's'));
      g.append(box(20, 40, 440, 34, aw ? 'bxg' : 'bxs', 3), txt(240, 62, t('f_' + k), 'm s'));
      const R = [[t('l_hakaru'), t('h_' + k)], [t('l_kieru'), t('ki_' + k)], [t('l_nokoru'), t('no_' + k)]];
      R.forEach((r, i) => { const y = 104 + i * 26;
        g.append(txt(20, y, r[0], 's g'), txt(160, y, r[1], 's ' + (i === 2 && aw ? 'ac' : ''))); });
      g.append(txt(20, 194, t('memo2'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('l_nokoru'), t('no_' + k), aw ? 'ac' : '')),
        msg(t('s2_' + k)));
      view.dataset.v = [k].join(); if (!u) return;
      if (aw) api.done(0); if (k === 'ugokasu') api.done(1);
    }
    draw();
  });

  add('tsunagari', (el, t, api) => {
    const U = ['byou', 'metre', 'kiro'];
    let k = 'byou', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick(U.map(x => [x, t('u_' + x)]), 'byou', v => { k = v; u = 1; draw(); }).el), view);
    function draw() {
      const i = U.indexOf(k);
      const g = svg(480, 196, { 'data-fit': 1, 'aria-label': t('aria3') });
      g.append(txt(20, 18, t('jiku3'), 's'));
      U.forEach((x, j) => { const y = 40 + j * 40;
        g.append(box(20, y, 120, 30, j === i ? 'bxa' : 'bxs', 3), txt(80, y + 20, t('u_' + x), 'm s'));
        g.append(box(170, y, 290, 30, j === i ? 'bxb' : 'bxs', 3), txt(315, y + 20, t('c_' + x), 'm s'));
        g.append(line(140, y + 15, 170, y + 15, 'lns'));
        if (j > 0) g.append(line(80, y - 10, 80, y, 'lna')); });
      g.append(txt(20, 180, t('d_' + k), 's g'), txt(20, 194, t('memo3'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('u_' + k), t('c_' + k))),
        msg(t('s3_' + k)));
      view.dataset.v = [k].join(); if (!u) return;
      if (k === 'kiro') api.done(0); if (k === 'metre') api.done(1);
    }
    draw();
  });
})();
