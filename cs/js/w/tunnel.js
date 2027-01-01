/* 講座「通信を、別の通信で包む」 */
(() => {
  const { add, h, s, svg, txt, box, line, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('tsutsumi', (el, t, api) => {
    let ver = 4, u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['4', 'IPv4'], ['6', 'IPv6']], '4', v => { ver = +v; u = 1; draw(); }).el), view);
    function draw() {
      const ip = ver === 4 ? 20 : 40, sotogawa = ip + 8 + 16 + 16, naka = 1500 - sotogawa;
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria') });
      const W = b => b / 1500 * 420, X0 = 30;
      const P = [['gaiip', ip], ['udp', 8], ['mida', 16], ['shirushi', 16]];
      let x = X0;
      P.forEach(([k, b]) => { const w = Math.max(10, W(b) * 4);
        g.append(box(x, 50, w, 30, 'bxr', 3)); x += w + 2; });
      g.append(box(x, 50, X0 + 420 - x, 30, 'bxb', 3), txt((x + X0 + 420) / 2, 70, t('nakami'), 'm s'),
        txt(20, 30, t('jiku'), 's'),
        txt(20, 110, t('sotogawa') + '：' + sotogawa + t('baito'), 's r'),
        txt(20, 136, t('hairu') + '：' + naka + t('baito'), 's ac'),
        txt(20, 164, t('uchiwake') + '：' + t('gaiip') + ' ' + ip + ' / ' + t('udp') + ' 8 / ' + t('mida') + ' 16 / ' + t('shirushi') + ' 16', 's'),
        txt(20, 192, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('gaiwa'), 'IPv' + ver), rd(t('sotogawa'), sotogawa + t('baito'), ver === 6 ? 'bad' : ''), rd(t('hairu'), naka + t('baito'))),
        msg(t(ver === 4 ? 's_v4' : 's_v6')));
      view.dataset.v = [ver, sotogawa, naka].join(); if (!u) return;
      if (ver === 6) api.done(0); if (ver === 4) api.done(1);
    }
    draw();
  });

  add('ooki', (el, t, api) => {
    let size = 1400, u = 0; const view = h('div');
    const GEN = 1420;
    el.append(slider(t('ookisa'), 200, 1500, 20, 1400, v => v + t('baito'), v => { size = +v; u = 1; draw(); }).el, view);
    function draw() {
      const tsutsumi = size + 80, toru = tsutsumi <= 1500;
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria') });
      const W = b => b / 1600 * 420, X0 = 30;
      g.append(txt(20, 30, t('jiku2'), 's'),
        box(X0, 44, W(size), 28, 'bxb', 3), txt(X0 + 8, 63, t('nakami') + ' ' + size, 's'),
        box(X0 + W(size), 44, W(80), 28, 'bxr', 3),
        line(X0 + W(1500), 36, X0 + W(1500), 112, 'dash'), txt(X0 + W(1500), 126, '1500', 'm s'),
        txt(20, 158, t('tsutsumigo') + '：' + tsutsumi + t('baito'), 's' + (toru ? ' ac' : ' r')),
        txt(20, 180, t(toru ? 'z_toru' : 'z_tomaru'), 's' + (toru ? '' : ' r')),
        txt(20, 198, t('setsumei2'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('ookisa'), size + t('baito')), rd(t('tsutsumigo'), tsutsumi + t('baito'), toru ? 'ok' : 'bad'), rd(t('kekka'), t(toru ? 'toru' : 'tomaru'), toru ? 'ok' : 'bad')),
        msg(t(!toru ? 's_tomaru' : size <= 400 ? 's_chiisai' : size > GEN - 60 ? 's_giri' : 's_ok')));
      view.dataset.v = [size, tsutsumi, toru ? 1 : 0].join(); if (!u) return;
      if (!toru) api.done(0); if (size <= 400) api.done(1);
    }
    draw();
  });

  add('kukan', (el, t, api) => {
    let made = 'iriguchi', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['iriguchi', t('iriguchi')], ['tan', t('tan')]], 'iriguchi', v => { made = v; u = 1; draw(); }).el), view);
    function draw() {
      const tan = made === 'tan';
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria') });
      const NODE = [['jibun', 40], ['keiro', 180], ['kaisha', 300], ['saki', 410]];
      NODE.forEach(([k, x]) => g.append(box(x - 32, 60, 70, 34, 'bx', 4), txt(x + 3, 82, t(k), 'm s')));
      const owari = tan ? 410 : 300;
      g.append(line(40, 116, owari, 116, 'lna'), txt((40 + owari) / 2, 136, t('mamoru'), 'm s ac'));
      if (!tan) g.append(line(owari, 116, 410, 116, 'lnr'), txt((owari + 410) / 2, 136, t('hadaka'), 'm s r'));
      g.append(txt(20, 36, t('jiku3'), 's'),
        txt(20, 166, t(tan ? 'z_tan' : 'z_iriguchi'), 's' + (tan ? ' ac' : ' r')),
        txt(20, 192, t('setsumei3'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('doko'), t(made)), rd(t('mieru'), t(tan ? 'nai' : 'ari'), tan ? 'ok' : 'bad')),
        msg(t(tan ? 's_tan' : 's_iriguchi')));
      view.dataset.v = [made].join(); if (!u) return;
      if (!tan) api.done(0); if (tan) api.done(1);
    }
    draw();
  });
})();
