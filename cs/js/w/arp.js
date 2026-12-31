/* 講座「名前は知っているが、どこにいるか知らない」 */
(() => {
  const { add, h, s, svg, txt, box, line, slider, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('arpask', (el, t, api) => {
    const P = [['a0', '192.168.10.50', 1], ['a1', '192.168.10.77', 1], ['a2', '8.8.8.8', 0]];
    let k = 0, u = 0; const view = h('div'), mita = new Set([0]);
    el.append(h('div', { class: 'row' }, pick(P.map((x, j) => [String(j), t(x[0])]), '0', v => { k = +v; u = 1; mita.add(k); draw(); }).el), view);
    function draw() {
      const [na, aite, onaji] = P[k], sen = onaji ? aite : '192.168.10.1';
      const g = svg(480, 236, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(box(20, 24, 130, 46, 'bxa', 4), txt(85, 44, t('watashi'), 'm s'), txt(85, 62, '192.168.10.20', 'm s g'),
        box(330, 24, 130, 46, onaji ? 'bxb' : 'bxk', 4), txt(395, 44, t('aite'), 'm s' + (onaji ? '' : ' g')), txt(395, 62, aite, 'm s g'),
        box(175, 96, 130, 46, onaji ? 'bxk' : 'bxb', 4), txt(240, 116, t('rt'), 'm s' + (onaji ? ' g' : '')), txt(240, 134, '192.168.10.1', 'm s g'));
      if (onaji) g.append(line(150, 47, 330, 47, 'lna'), txt(240, 38, t('chokusetsu'), 'm s ac'));
      else g.append(line(100, 70, 200, 96, 'lna'), line(280, 96, 400, 70, 'lng', { style: 'stroke-dasharray:4 3' }), txt(370, 92, t('tsugi'), 'm s g'));
      g.append(txt(20, 168, t('ipsaki') + '：' + aite, 's'),
        txt(20, 192, t('sensaki') + '：' + sen + t('nobangou'), 's ac'),
        txt(20, 216, t(onaji ? 'z_onaji' : 'z_soto'), 's'),
        txt(20, 236, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('okuru'), aite), rd(t('sensaki'), sen), rd(t('kiku'), t(na === 'a1' ? 'sakebu' : 'shitteru'), na === 'a1' ? '' : 'ok')),
        msg(t('s_' + na)));
      view.dataset.v = [na, sen].join(); if (!u) return;
      if (k === 2) api.done(0); if (mita.size >= 3) api.done(1);
    }
    draw();
  });

  add('arpcache', (el, t, api) => {
    let oboeru = 1, kai = 0, u = 0; const view = h('div');
    const LOG = [];
    el.append(h('div', { class: 'row' }, pick([['1', t('ari')], ['0', t('nashi')]], '1', v => { oboeru = +v; kai = 0; LOG.length = 0; u = 1; draw(); }).el,
      btn(t('okuru'), () => { kai++; u = 1; LOG.push(!oboeru || kai === 1 || kai % 6 === 1); draw(); if (kai >= 6) api.done(oboeru ? 1 : 0); }, 'primary'),
      btn(t('modosu'), () => { kai = 0; LOG.length = 0; u = 1; draw(); }, 'sm')), view);
    function draw() {
      const sakebi = LOG.filter(Boolean).length;
      const g = svg(480, 170, { 'data-fit': 1, 'aria-label': t('aria') });
      LOG.slice(0, 12).forEach((sk, i) => { const x = 20 + i * 37;
        g.append(box(x, 40, 32, 28, sk ? 'bxr' : 'bxa', 3), txt(x + 16, 59, String(i + 1), 'm s')); });
      g.append(txt(20, 32, t('kaisuu'), 's'),
        txt(20, 92, t('akai'), 's r'), txt(20, 112, t('aoi'), 's ac'),
        txt(20, 142, t('sakebi') + '：' + sakebi + t('kai') + ' / ' + LOG.length + t('kai'), 's'),
        txt(20, 166, t(oboeru ? 'z_ari' : 'z_nashi'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('oboeru'), t(oboeru ? 'ari' : 'nashi')), rd(t('okutta'), LOG.length + t('kai')), rd(t('sakebi'), sakebi + t('kai'), sakebi > 3 ? 'bad' : 'ok')),
        msg(t(!LOG.length ? 's_mae' : oboeru ? 's_ari' : 's_nashi')));
      view.dataset.v = [oboeru, LOG.length, sakebi].join();
    }
    draw();
  });

  add('spoof', (el, t, api) => {
    let kotei = 0, nise = 1, u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['1', t('niseari')], ['0', t('nisenashi')]], '1', v => { nise = +v; u = 1; draw(); }).el,
      pick([['0', t('koteinashi')], ['1', t('koteiari')]], '0', v => { kotei = +v; u = 1; draw(); }).el), view);
    function draw() {
      const nusumu = nise && !kotei;
      const g = svg(480, 190, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(box(20, 36, 110, 40, 'bxa', 4), txt(75, 60, t('watashi'), 'm s'),
        box(350, 36, 110, 40, 'bxb', 4), txt(405, 60, t('rt'), 'm s'),
        box(185, nusumu ? 110 : 36, 110, 40, nise ? 'bxr' : 'bxk', 4), txt(240, nusumu ? 134 : 60, t(nise ? 'nisemono' : 'inai'), 'm s'));
      if (nusumu) g.append(line(130, 56, 240, 110, 'lnr'), line(240, 110, 350, 56, 'lnr'), txt(240, 162, t('keiyu'), 'm s r'));
      else g.append(line(130, 56, 350, 56, 'lna'), txt(240, 96, t('chokusetsu'), 'm s ac'));
      g.append(txt(20, 186, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('nise'), t(nise ? 'iru' : 'inai')), rd(t('kotei'), t(kotei ? 'ari' : 'nashi')), rd(t('tsuushin'), t(nusumu ? 'nozokareru' : 'anzen'), nusumu ? 'bad' : 'ok')),
        msg(t(nusumu ? 's_nusumu' : nise ? 's_fusegu' : 's_futsuu')));
      view.dataset.v = [nise, kotei, nusumu ? 1 : 0].join(); if (!u) return;
      if (nusumu) api.done(0); if (nise && kotei) api.done(1);
    }
    draw();
  });
})();
