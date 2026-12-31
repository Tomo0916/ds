/* 技術の紹介「光を、どれだけ当てるか」：植物工場 */
(() => {
  const { add, h, svg, txt, box, line, path, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);
  const TEI = 100, DEN = .5, MAX = 100, HAN = 150;
  const sodatsu = i => MAX * i / (i + HAN);

  add('lightsat', (el, t, api) => {
    let hikari = 100, u = 0; const view = h('div');
    el.append(slider(t('hikari'), 50, 600, 50, 100, v => v + '', v => { hikari = +v; u = 1; draw(); }).el, view);
    function draw() {
      const hayasa = sodatsu(hikari), hiyou = TEI + DEN * hikari, tanka = hiyou / hayasa;
      const yasui = tanka < 3.6;
      const g = svg(480, 160, { 'data-fit': 1, 'aria-label': t('aria') });
      const X = i => 40 + i / 600 * 400, Y = v => 112 - v / 100 * 86, Y2 = v => 112 - (v - 3.3) / 2.2 * 86;
      let p1 = '', p2 = '';
      for (let i = 20; i <= 600; i += 10) { p1 += (p1 ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(sodatsu(i)).toFixed(1);
        const tk = (TEI + DEN * i) / sodatsu(i); p2 += (p2 ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Math.min(130, Y2(tk)).toFixed(1); }
      g.append(path(p1, 'lna', { style: 'fill:none;stroke-width:2.2' }), path(p2, 'lnb', { style: 'fill:none;stroke-width:2' }),
        line(40, 112, 440, 112, 'ln'), line(X(hikari), 24, X(hikari), 118, 'lng', { style: 'stroke-dasharray:3 3' }),
        txt(44, 26, t('sodatsu'), 's ac'), txt(300, 26, t('tanka'), 's'),
        txt(40, 130, t('hikari'), 's'), txt(440, 130, '600', 'e s'), txt(40, 148, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('sodatsu'), hayasa.toFixed(1)), rd(t('hiyou'), hiyou.toFixed(0) + t('en')), rd(t('tanka'), tanka.toFixed(2) + t('en'), yasui ? 'ok' : 'bad')),
        msg(t(yasui ? 's_yasui' : hikari >= 400 ? 's_tsuyosugi' : 's_yowai')));
      view.dataset.v = [hikari, tanka.toFixed(2)].join(); if (!u) return;
      if (yasui) api.done(0); if (hikari >= 500) api.done(1);
    }
    draw();
  });

  add('liebig', (el, t, api) => {
    const YOSO = ['hikari', 'co2', 'ondo'];
    let ageru = 'hikari', u = 0; const view = h('div'), mita = new Set(['hikari']);
    /* はじめの値：光は足りている、CO2が足りない、温度は適正 */
    el.append(h('div', { class: 'row' }, pick(YOSO.map(k => [k, t(k)]), ageru, v => { ageru = v; u = 1; mita.add(v); draw(); }).el), view);
    function draw() {
      const moto = { hikari: 85, co2: 45, ondo: 80 };
      const ima = { ...moto }; ima[ageru] = Math.min(100, moto[ageru] + 35);
      const shuukaku = Math.min(ima.hikari, ima.co2, ima.ondo);
      const nobita = shuukaku - Math.min(moto.hikari, moto.co2, moto.ondo);
      const g = svg(480, 170, { 'data-fit': 1, 'aria-label': t('aria') });
      /* 桶の板のように描く */
      YOSO.forEach((k, i) => { const x = 90 + i * 100, hi = ima[k] / 100 * 110;
        g.append(box(x, 130 - hi, 60, hi, k === ageru ? 'bxa' : 'bx'), txt(x + 30, 146, t(k), 'm s'),
          txt(x + 30, 126 - hi, ima[k] + '', 'm s' + (ima[k] === shuukaku ? ' r' : ''))); });
      const hiY = 130 - shuukaku / 100 * 110;
      g.append(line(80, hiY, 400, hiY, 'lnr', { style: 'stroke-width:2' }), txt(400, hiY - 6, t('mizu'), 'e s r'),
        txt(30, 166, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('ageta'), t(ageru)), rd(t('shuukaku'), shuukaku + ''), rd(t('nobi'), '+' + nobita, nobita > 0 ? 'ok' : 'bad')),
        msg(t(nobita > 0 ? 's_nobita' : 's_kawaranai')));
      view.dataset.v = [ageru, shuukaku].join(); if (!u) return;
      if (nobita > 0) api.done(0); if (mita.size >= 3) api.done(1);
    }
    draw();
  });

  add('harvest', (el, t, api) => {
    let hi = 14, u = 0; const view = h('div');
    el.append(slider(t('hi'), 7, 35, 1, 14, v => v + t('nichi'), v => { hi = +v; u = 1; draw(); }).el, view);
    function draw() {
      const omosa = d => 130 / (1 + Math.exp(-(d - 20) / 4));      /* グラム */
      const ima = omosa(hi), shukka = 100, tekiki = ima >= shukka && ima <= 125;
      const g = svg(480, 160, { 'data-fit': 1, 'aria-label': t('aria') });
      const X = d => 40 + (d - 5) / 32 * 400, Y = g2 => 112 - g2 / 140 * 86;
      let p = ''; for (let d = 5; d <= 37; d += .5) p += (p ? 'L' : 'M') + X(d).toFixed(1) + ' ' + Y(omosa(d)).toFixed(1);
      g.append(path(p, 'lna', { style: 'fill:none;stroke-width:2.2' }), line(40, 112, 440, 112, 'ln'),
        line(40, Y(shukka), 440, Y(shukka), 'lnr', { style: 'stroke-dasharray:4 4' }), txt(44, Y(shukka) - 6, t('shukka'), 's r'),
        box(X(hi) - 5, Y(ima) - 5, 10, 10, tekiki ? 'bxa' : 'bxr'),
        txt(40, 130, '5' + t('nichi'), 's'), txt(440, 130, '37' + t('nichi'), 'e s'), txt(40, 16, t('tate'), 's'), txt(40, 150, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('hi'), hi + t('nichi')), rd(t('omosa'), ima.toFixed(0) + ' g', tekiki ? 'ok' : 'bad'), rd(t('hantei'), t(tekiki ? 'tekiki' : ima < shukka ? 'mada' : 'sugi'), tekiki ? 'ok' : 'bad')),
        msg(t(tekiki ? 's_tekiki' : ima < shukka ? 's_mada' : 's_sugi')));
      view.dataset.v = [hi, ima.toFixed(0)].join(); if (!u) return;
      if (tekiki) api.done(0); if (ima > 125) api.done(1);
    }
    draw();
  });
})();
