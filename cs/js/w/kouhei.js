/* 講座「切る人と、選ぶ人を分ける」 */
(() => {
  const { add, h, svg, txt, box, line, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('kiruerabu', (el, t, api) => {
    let p = 50, u = 0; const view = h('div');
    const v2 = x => x <= 50 ? x / 200 : (50 + (x - 50) * 3) / 200;
    el.append(slider(t('kiru'), 10, 90, 5, 50, v => v + '%', v => { p = +v; u = 1; draw(); }).el, view);
    function draw() {
      const l1 = p / 100, r1 = 1 - l1, l2 = v2(p), r2 = 1 - l2, hidari = l2 > r2;
      const toru = hidari ? r1 : l1;
      const g = svg(480, 212, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 18, t('jiku'), 's'));
      const X = 20, W = 440;
      g.append(txt(20, 44, t('h_a'), 's g'));
      g.append(box(X, 52, W * l1, 26, hidari ? 'bxs' : 'bxb', 3), box(X + W * l1, 52, W * r1, 26, hidari ? 'bxb' : 'bxs', 3));
      g.append(txt(X + W * l1 / 2, 70, (l1 * 100).toFixed(0) + '%', 'm s'), txt(X + W * l1 + W * r1 / 2, 70, (r1 * 100).toFixed(0) + '%', 'm s'));
      g.append(txt(20, 108, t('h_b'), 's g'));
      g.append(box(X, 116, W * l2, 26, hidari ? 'bxa' : 'bxs', 3), box(X + W * l2, 116, W * r2, 26, hidari ? 'bxs' : 'bxa', 3));
      g.append(txt(X + W * l2 / 2, 134, (l2 * 100).toFixed(0) + '%', 'm s'), txt(X + W * l2 + W * r2 / 2, 134, (r2 * 100).toFixed(0) + '%', 'm s'));
      g.append(line(X + W * l1, 48, X + W * l1, 82, 'lnr'));
      g.append(txt(20, 172, t('r_erabu') + ' ' + t(hidari ? 'migi' : 'hidari'), 's'));
      g.append(txt(20, 196, t('r_toru') + ' ' + (toru * 100).toFixed(0) + '%', 's ' + (toru >= 0.5 ? 'ac' : 'r')));
      g.append(txt(250, 196, t('memo'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('r_toru'), (toru * 100).toFixed(0) + '%', toru >= 0.5 ? 'ac' : 'r')),
        msg(t(p === 50 ? 's_choudo' : p < 50 ? 's_chiisai' : 's_ookii')));
      view.dataset.v = [p, (toru * 100).toFixed(0)].join(); if (!u) return;
      if (p !== 50) api.done(0); if (p === 50) api.done(1);
    }
    draw();
  });

  add('ugokasu2', (el, t, api) => {
    let n = 4, u = 0; const view = h('div');
    el.append(slider(t('ninzuu2'), 2, 8, 1, 4, v => v + t('nin'), v => { n = +v; u = 1; draw(); }).el, view);
    function draw() {
      const wari = 100 / n;
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria2') });
      g.append(txt(20, 18, t('jiku2'), 's'));
      const X = 20, W = 440;
      g.append(box(X, 44, W, 30, 'bxs', 3));
      for (let i = 0; i < n; i++) { const x = X + W * i / n;
        g.append(box(x + 1, 45, W / n - 2, 28, 'bxa', 3), txt(x + W / n / 2, 64, (i + 1) + '', 'm s'));
        if (i) g.append(line(x, 38, x, 78, 'lnr')); }
      g.append(txt(20, 104, t('r_hito') + ' ' + wari.toFixed(1) + '%', 's ac'), txt(250, 104, t('r_kai') + ' ' + (n - 1) + t('kai'), 's'));
      g.append(txt(20, 136, t('d_hirei'), 's ac'), txt(20, 158, t('d_netami'), 's r'));
      g.append(txt(20, 194, t('memo2'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('r_hito'), wari.toFixed(1) + '%'), rd(t('r_kai'), (n - 1) + t('kai'))),
        msg(t(n === 2 ? 's2_futari' : n >= 6 ? 's2_ooi' : 's2_futsuu')));
      view.dataset.v = [n, wari.toFixed(1)].join(); if (!u) return;
      if (n >= 6) api.done(0); if (n === 2) api.done(1);
    }
    draw();
  });

  add('tesuu', (el, t, api) => {
    const D = { futari: ['1', '1'], sannin: ['2', '5'], yonin: ['3', '?'] };
    let k = 'futari', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick(Object.keys(D).map(x => [x, t('p_' + x)]), 'futari', v => { k = v; u = 1; draw(); }).el), view);
    function draw() {
      const [hi, ne] = D[k], fumei = ne === '?';
      const g = svg(480, 180, { 'data-fit': 1, 'aria-label': t('aria3') });
      g.append(txt(20, 18, t('jiku3'), 's'));
      const rows = [[t('g_hirei'), hi, 'ac'], [t('g_netami'), ne, fumei ? 'r' : 'ac']];
      rows.forEach((r, i) => { const y = 54 + i * 34;
        g.append(txt(20, y, r[0], 's g'), txt(260, y, r[1] + (r[1] === '?' ? '' : t('kai')), 's ' + r[2])); });
      g.append(line(20, 128, 460, 128, 'lns'));
      g.append(txt(20, 150, t('d_' + k), 's g'), txt(20, 172, t('memo3'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('g_hirei'), hi + t('kai')), rd(t('g_netami'), fumei ? t('fumei') : ne + t('kai'), fumei ? 'r' : 'ac')),
        msg(t('s3_' + k)));
      view.dataset.v = [k, ne].join(); if (!u) return;
      if (k === 'yonin') api.done(0); if (k === 'sannin') api.done(1);
    }
    draw();
  });
})();
