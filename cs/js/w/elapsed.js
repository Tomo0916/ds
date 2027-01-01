/* 講座「時計は、2つ持つ」 */
(() => {
  const { add, h, s, svg, txt, box, line, path, slider, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('twoclocks', (el, t, api) => {
    let awase = -3, u = 0; const view = h('div');
    el.append(slider(t('awase'), -5, 5, 1, -3, v => (+v >= 0 ? '+' : '') + v + t('byou'), v => { awase = +v; u = 1; draw(); }).el, view);
    function draw() {
      const shori = 2.4, kabe = Math.round((shori + awase) * 10) / 10;
      const g = svg(480, 196, { 'data-fit': 1, 'aria-label': t('aria') });
      const X = v => 180 + v * 30;
      g.append(txt(20, 44, t('jissai'), 's'), box(180, 30, 30 * shori, 22, 'bxg', 3), txt(186 + 30 * shori, 44, shori + t('byou'), 's'),
        txt(20, 88, t('kabe'), 's'),
        kabe >= 0 ? box(180, 74, Math.max(3, 30 * kabe), 22, 'bxr', 3) : box(180 + 30 * kabe, 74, Math.max(3, -30 * kabe), 22, 'bxr', 3),
        txt(kabe >= 0 ? 186 + 30 * kabe : 174 + 30 * kabe, 88, (kabe >= 0 ? '' : '') + kabe + t('byou'), 's' + (kabe < 0 ? ' r' : ''), kabe < 0 ? { 'text-anchor': 'end' } : {}),
        txt(20, 132, t('tancho'), 's'), box(180, 118, 30 * shori, 22, 'bxa', 3), txt(186 + 30 * shori, 132, shori + t('byou'), 's'),
        line(180, 22, 180, 146, 'lng'),
        txt(20, 162, t('awase') + '：' + (awase >= 0 ? '+' : '') + awase + t('byou'), 's'),
        txt(20, 184, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('jissai'), shori + t('byou')), rd(t('kabe'), kabe + t('byou'), kabe !== shori ? 'bad' : 'ok'), rd(t('tancho'), shori + t('byou'), 'ok')),
        msg(t(awase === 0 ? 's_nashi' : kabe < 0 ? 's_fu' : 's_zure')));
      view.dataset.v = [awase, kabe].join(); if (!u) return;
      if (kabe < 0) api.done(0); if (awase === 0) api.done(1);
    }
    draw();
  });

  add('slew', (el, t, api) => {
    let yarikata = 1, u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['1', t('yoseru')], ['0', t('tobasu')]], '1', v => { yarikata = +v; u = 1; draw(); }).el), view);
    function draw() {
      const zure = 3, jikan = yarikata ? 300 : 0;
      const g = svg(480, 180, { 'data-fit': 1, 'aria-label': t('aria') });
      const X = v => 40 + v * 4, Y = v => 120 - v * 22;
      let d = '';
      for (let k = 0; k <= 100; k++) { const tt = k, zan = yarikata ? zure * Math.max(0, 1 - tt / 60) : (tt < 30 ? zure : 0);
        d += (d ? 'L' : 'M') + X(tt).toFixed(1) + ' ' + Y(zan).toFixed(1); }
      g.append(line(40, Y(0), 450, Y(0), 'lng', { style: 'stroke-dasharray:4 3' }), txt(36, Y(0) + 4, '0', 'e s g'),
        path(d, yarikata ? 'lna' : 'lnr', { style: 'fill:none;stroke-width:2.4' }),
        txt(40, 34, t('zure'), 's'),
        txt(20, 150, t('kakaru') + '：' + (jikan ? jikan + t('byou') : t('sokuji')), 's'),
        txt(20, 172, t(yarikata ? 'z_yoseru' : 'z_tobasu'), 's' + (yarikata ? ' ac' : ' r')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('yarikata'), t(yarikata ? 'yoseru' : 'tobasu')), rd(t('modoru'), t(yarikata ? 'nai' : 'aru'), yarikata ? 'ok' : 'bad'), rd(t('kakaru'), jikan ? jikan + t('byou') : t('sokuji'))),
        msg(t(yarikata ? 's_yoseru' : 's_tobasu')));
      view.dataset.v = [yarikata].join(); if (!u) return;
      if (!yarikata) api.done(0); if (yarikata) api.done(1);
    }
    draw();
  });

  add('resolution', (el, t, api) => {
    const C = [['c0', 1, 0], ['c1', 1, 8], ['c2', 12, 0]];
    let i = 0, u = 0; const view = h('div'), mita = new Set([0]);
    el.append(h('div', { class: 'row' }, pick(C.map((x, j) => [String(j), t(x[0])]), '0', v => { i = +v; u = 1; mita.add(i); draw(); }).el), view);
    function draw() {
      const [na, bunkai, katayori] = C[i], shin = 40;
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria') });
      const X = v => 60 + (v - 34) * 14;
      g.append(line(X(shin), 30, X(shin), 126, 'lng'), txt(X(shin), 24, t('shin'), 'm s g'));
      const SE = 5381; let sd = SE;
      const rnd = () => { sd = (sd * 1103515245 + 12345) & 0x7fffffff; return sd / 0x7fffffff; };
      for (let k = 0; k < 12; k++) { const nama = shin + katayori + (rnd() - 0.5) * 2;
        const yomi = Math.round(nama / bunkai) * bunkai;
        g.append(s('circle', { cx: X(yomi), cy: 40 + k * 7, r: 3.5, class: katayori ? 'fr' : 'fa' })); }
      g.append(txt(20, 144, t('bunkai') + '：' + bunkai + ' ms　' + t('katayori') + '：' + (katayori ? '+' + katayori + ' ms' : t('nashi')), 's'),
        txt(20, 168, t(na === 'c0' ? 'z_c0' : na === 'c1' ? 'z_c1' : 'z_c2'), 's' + (katayori ? ' r' : '')),
        txt(20, 192, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('bunkai'), bunkai + ' ms'), rd(t('katayori'), katayori ? '+' + katayori + ' ms' : t('nashi'), katayori ? 'bad' : 'ok'), rd(t('tsukaeru'), t(katayori ? 'iie' : 'hai'), katayori ? 'bad' : 'ok')),
        msg(t('s_' + na)));
      view.dataset.v = [na, bunkai, katayori].join(); if (!u) return;
      if (i === 1) api.done(0); if (mita.size >= 3) api.done(1);
    }
    draw();
  });
})();
