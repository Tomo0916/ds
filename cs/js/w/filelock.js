/* 講座「守ると決めた人だけが、守る鍵」 */
(() => {
  const { add, h, svg, txt, box, line, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('joshu', (el, t, api) => {
    let k = 'kakunin', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['kakunin', t('k_kakunin')], ['mushi', t('k_mushi')]], 'kakunin', v => { k = v; u = 1; draw(); }).el), view);
    function draw() {
      const ok = k === 'kakunin';
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 18, t('jiku'), 's'));
      g.append(box(180, 36, 120, 30, 'bxg', 3), txt(240, 56, t('file'), 'm s'));
      g.append(box(30, 96, 110, 28, 'bxb', 3), txt(85, 114, t('p_a'), 'm s'));
      g.append(box(340, 96, 110, 28, 'bxa', 3), txt(395, 114, t('p_b'), 'm s'));
      g.append(line(140, 110, 180, 60, 'lnb'), txt(85, 140, t('kagi'), 'm s ac'));
      g.append(line(340, 110, 300, 60, ok ? 'lns' : 'lnr'));
      g.append(txt(395, 140, t(ok ? 'tomaru' : 'kakeru'), 'm s ' + (ok ? 'ac' : 'r')));
      g.append(txt(20, 172, t(ok ? 'd_kakunin' : 'd_mushi'), 's ' + (ok ? 'ac' : 'r')));
      g.append(txt(20, 196, t('memo'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('p_b'), t(ok ? 'tomaru' : 'kakeru'), ok ? 'ac' : 'r')),
        msg(t(ok ? 's_kakunin' : 's_mushi')));
      view.dataset.v = [k, ok ? 1 : 0].join(); if (!u) return;
      if (!ok) api.done(0); else api.done(1);
    }
    draw();
  });

  add('kuchi', (el, t, api) => {
    let k = 'fork', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['fork', t('k_fork')], ['open', t('k_open')]], 'fork', v => { k = v; u = 1; draw(); }).el), view);
    function draw() {
      const same = k === 'fork';
      const g = svg(480, 204, { 'data-fit': 1, 'aria-label': t('aria2') });
      g.append(txt(20, 18, t('jiku2'), 's'));
      g.append(box(40, 40, 140, 26, 'bxb', 3), txt(110, 58, t('kuchi1'), 'm s'));
      g.append(box(290, 40, 140, 26, same ? 'bxb' : 'bxa', 3), txt(360, 58, t(same ? 'kuchi1' : 'kuchi2'), 'm s'));
      g.append(txt(110, 88, t('a_gawa'), 'm s g'), txt(360, 88, t('b_gawa'), 'm s g'));
      g.append(box(170, 110, 140, 28, 'bxg', 3), txt(240, 128, t('kagi2'), 'm s'));
      g.append(line(110, 70, 200, 110, 'lnb'));
      g.append(line(360, 70, 280, 110, same ? 'lnb' : 'lnr'));
      g.append(txt(20, 164, t(same ? 'd_fork' : 'd_open'), 's ' + (same ? 'ac' : 'r')));
      g.append(txt(20, 186, t(same ? 'd_fork2' : 'd_open2'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kagi2'), t(same ? 'onaji' : 'betsu'), same ? 'ac' : 'r')),
        msg(t(same ? 's2_fork' : 's2_open')));
      view.dataset.v = [k, same ? 1 : 0].join(); if (!u) return;
      if (!same) api.done(0); else api.done(1);
    }
    draw();
  });

  add('amigoshi', (el, t, api) => {
    const E = { furui: 0, ima: 1, local: 0 };
    let k = 'furui', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick(Object.keys(E).map(x => [x, t('e_' + x)]), 'furui', v => { k = v; u = 1; draw(); }).el), view);
    function draw() {
      const todoku = E[k] === 1;
      const g = svg(480, 208, { 'data-fit': 1, 'aria-label': t('aria3') });
      g.append(txt(20, 18, t('jiku3'), 's'));
      g.append(box(30, 44, 130, 30, 'bxb', 3), txt(95, 64, t('m_a'), 'm s'));
      g.append(box(320, 44, 130, 30, 'bxb', 3), txt(385, 64, t('m_b'), 'm s'));
      g.append(box(150, 118, 180, 30, 'bxg', 3), txt(240, 138, t('server'), 'm s'));
      g.append(line(95, 78, 180, 118, 'lna'), line(385, 78, 300, 118, todoku ? 'lna' : 'lnr'));
      g.append(txt(20, 102, t('kagi3'), 's ac'), txt(460, 102, t(todoku ? 'kizuku' : 'kizukanai'), 'e s ' + (todoku ? 'ac' : 'r')));
      g.append(txt(20, 176, t('d_' + k), 's ' + (todoku ? 'ac' : 'r')));
      g.append(txt(20, 200, t('memo3'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('m_b'), t(todoku ? 'kizuku' : 'kizukanai'), todoku ? 'ac' : 'r')),
        msg(t('s3_' + k)));
      view.dataset.v = [k, todoku ? 1 : 0].join(); if (!u) return;
      if (k === 'furui') api.done(0); if (k === 'local') api.done(1);
    }
    draw();
  });
})();
