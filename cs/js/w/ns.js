/* 講座「同じ機械が、別のコンピュータに見える」：マウントと名前空間 */
(() => {
  const { add, h, svg, txt, box, line, arrow, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('mounttree', (el, t, api) => {
    const M = ['nashi', 'usb', 'tmpfs'];
    let mode = 'nashi', u = 0; const view = h('div'), mita = new Set(['nashi']);
    el.append(h('div', { class: 'row' }, pick(M.map(k => [k, t(k)]), mode, v => { mode = v; u = 1; mita.add(v); draw(); }).el), view);
    function draw() {
      const g = svg(480, 180, { 'data-fit': 1, 'aria-label': t('aria') });
      const EDA = [['/', 20, 0], ['/etc', 44, 1], ['/home', 68, 1], ['/home/sato', 92, 2], ['/home/sato/写真', 116, 3], ['/tmp', 140, 1]];
      EDA.forEach(([na, y, d]) => {
        const betsu = (mode === 'usb' && na === '/home/sato/写真') || (mode === 'tmpfs' && na === '/tmp');
        g.append(box(40 + d * 26, y, 190 - d * 26, 20, betsu ? 'bxa' : 'bx'), txt(46 + d * 26, y + 14, na, 'mono s' + (betsu ? ' ac' : '')));
        if (betsu) g.append(arrow(236, y + 10, 290, y + 10, 'lna'), box(290, y - 2, 130, 24, 'bxa'), txt(355, y + 14, t(mode === 'usb' ? 'usbsouchi' : 'memory'), 'm s ac'));
      });
      g.append(box(290, 18, 130, 24, 'bx'), txt(355, 34, t('disk1'), 'm s'), arrow(236, 30, 290, 30, 'ln'),
        txt(40, 172, t('setsumei'), 's'));

      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('mount'), t(mode)), rd(t('shashin'), mode === 'usb' ? t('usbsouchi') : t('disk1'), mode === 'usb' ? 'ok' : ''), rd(t('mita'), mita.size + '/3')),
        msg(t('s_' + mode)));
      view.dataset.v = [mode].join(); if (!u) return;
      if (mode === 'usb') api.done(0); if (mita.size >= 3) api.done(1);
    }
    draw();
  });

  add('nsview', (el, t, api) => {
    const M = ['nashi', 'pid', 'zenbu'];
    let mode = 'nashi', u = 0; const view = h('div'), mita = new Set(['nashi']);
    el.append(h('div', { class: 'row' }, pick(M.map(k => [k, t(k)]), mode, v => { mode = v; u = 1; mita.add(v); draw(); }).el), view);
    function draw() {
      const PROC = mode === 'nashi'
        ? [['1', 'systemd'], ['842', 'sshd'], ['1503', 'mysql'], ['2201', 'app.py']]
        : [['1', 'app.py']];
      const ip = mode === 'zenbu' ? '172.17.0.3' : '192.168.1.20';
      const g = svg(480, 170, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(box(30, 20, 420, 130, mode === 'nashi' ? 'bx' : 'bxa'), txt(240, 16, t(mode === 'nashi' ? 'soto' : 'naka'), 'm s'));
      PROC.forEach(([pid, na], i) => { const y = 40 + i * 24;
        g.append(box(50, y, 80, 20, 'bx'), txt(90, y + 14, pid, 'm mono s'), box(140, y, 180, 20, 'bx'), txt(150, y + 14, na, 'mono s')); });
      g.append(txt(50, 140, t('ipaddr') + '：' + ip, 'mono s'), txt(30, 166, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('namespace'), t(mode)), rd(t('mieru'), PROC.length + t('ko'), mode === 'nashi' ? '' : 'ok'), rd(t('ipaddr'), ip)),
        msg(t('s_' + mode)));
      view.dataset.v = [mode, PROC.length].join(); if (!u) return;
      if (mode === 'zenbu') api.done(0); if (mita.size >= 3) api.done(1);
    }
    draw();
  });

  add('vmct', (el, t, api) => {
    let mode = 'vm', u = 0; const view = h('div'), mita = new Set(['vm']);
    el.append(h('div', { class: 'row' }, pick([['vm', t('vm')], ['ct', t('ct')]], mode, v => { mode = v; u = 1; mita.add(v); draw(); }).el), view);
    function draw() {
      const vm = mode === 'vm';
      const g = svg(480, 180, { 'data-fit': 1, 'aria-label': t('aria') });
      const SOU = vm
        ? [[t('app'), 'bxa'], [t('lib'), 'bx'], [t('guestos'), 'bxr'], [t('hyper'), 'bx'], [t('hostos'), 'bx'], [t('hw2'), 'bx']]
        : [[t('app'), 'bxa'], [t('lib'), 'bx'], [t('hostos'), 'bx'], [t('hw2'), 'bx']];
      SOU.forEach(([na, cls], i) => { const y = 20 + i * 26;
        g.append(box(90, y, 300, 22, cls), txt(240, y + 16, na, 'm s')); });
      g.append(txt(30, 174, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kata'), t(mode)), rd(t('kidou'), vm ? t('fun') : t('byou'), vm ? 'bad' : 'ok'), rd(t('bunri'), t(vm ? 'tsuyoi' : 'yowai'), vm ? 'ok' : 'bad')),
        msg(t('s_' + mode)));
      view.dataset.v = [mode].join(); if (!u) return;
      if (mode === 'ct') api.done(0); if (mita.size >= 2) api.done(1);
    }
    draw();
  });
})();
