/* 技術の紹介「刺したままで、ずっと測る」 */
(() => {
  const { add, h, s, svg, txt, box, line, path, slider, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('enzyme', (el, t, api) => {
    let nodo = 100, u = 0; const view = h('div');
    el.append(slider(t('nodo'), 40, 400, 20, 100, v => v + ' ' + t('tani'), v => { nodo = +v; u = 1; draw(); }).el, view);
    function draw() {
      const denryuu = Math.round(nodo * 0.18 * 10) / 10;
      const g = svg(480, 204, { 'data-fit': 1, 'aria-label': t('aria') });
      const n = Math.max(2, Math.round(nodo / 40));
      for (let i = 0; i < n; i++) { const x = 30 + (i % 10) * 42, y = 40 + Math.floor(i / 10) * 26;
        g.append(s('circle', { cx: x, cy: y, r: 7, class: 'fa' })); }
      g.append(txt(20, 26, t('tsubu'), 's'),
        box(20, 96, 140, 30, 'bxb', 4), txt(90, 116, t('kouso'), 'm s'),
        line(160, 111, 230, 111, 'lna'), txt(195, 102, t('hannou'), 'm s g'),
        box(230, 96, 140, 30, 'bxa', 4), txt(300, 116, t('denkyoku'), 'm s'),
        txt(20, 152, t('denryuu') + '：' + denryuu.toFixed(1) + ' nA', 's ac'),
        txt(20, 176, t('setsumei'), 's'), txt(20, 196, t('setsumei2'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('nodo'), nodo + ' ' + t('tani')), rd(t('denryuu'), denryuu.toFixed(1) + ' nA'), rd(t('hirei'), t('hai'), 'ok')),
        msg(t(nodo <= 70 ? 's_hikui' : nodo >= 250 ? 's_takai' : 's_futsuu')));
      view.dataset.v = [nodo, denryuu].join(); if (!u) return;
      if (nodo >= 300) api.done(0); if (nodo <= 60) api.done(1);
    }
    draw();
  });

  add('lagtime', (el, t, api) => {
    let okure = 5, u = 0; const view = h('div');
    el.append(slider(t('okure'), 0, 15, 1, 5, v => v + t('fun'), v => { okure = +v; u = 1; draw(); }).el, view);
    function draw() {
      const K = [], S = []; let ketsu = 180, sen = 180;
      for (let f = 0; f <= 30; f++) { if (f > 0) { ketsu = Math.max(70, ketsu - 6); sen = okure === 0 ? ketsu : sen + (ketsu - sen) * (1 - Math.exp(-1 / okure)); } K.push(ketsu); S.push(sen); }
      const sa = Math.round(S[15] - K[15]);
      const g = svg(480, 208, { 'data-fit': 1, 'aria-label': t('aria') });
      const X = i => 40 + i * 13.5, Y = v => 150 - (v - 60) / 140 * 110;
      let d1 = '', d2 = '';
      K.forEach((v, i) => { d1 += (d1 ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1); });
      S.forEach((v, i) => { d2 += (d2 ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1); });
      g.append(line(40, Y(70), 450, Y(70), 'lng', { style: 'stroke-dasharray:4 3' }), txt(36, Y(70) + 4, '70', 'e s g'),
        path(d1, 'lnb', { style: 'fill:none;stroke-width:2' }), path(d2, 'lna', { style: 'fill:none;stroke-width:2' }),
        txt(40, 26, t('ao'), 's bl'), txt(200, 26, t('daidai'), 's ac'),
        txt(20, 178, t('sa15') + '：' + (sa >= 0 ? '+' : '') + sa, 's' + (Math.abs(sa) > 15 ? ' r' : '')),
        txt(20, 202, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('okure'), okure + t('fun')), rd(t('sa15'), (sa >= 0 ? '+' : '') + sa, Math.abs(sa) > 15 ? 'bad' : 'ok'), rd(t('itsu'), t(okure === 0 ? 'doji' : 'okureru'))),
        msg(t(okure === 0 ? 's_nashi' : okure >= 10 ? 's_ooi' : 's_futsuu')));
      view.dataset.v = [okure, sa].join(); if (!u) return;
      if (okure >= 10) api.done(0); if (okure === 0) api.done(1);
    }
    draw();
  });

  add('arrow', (el, t, api) => {
    const C = [['c0', 0], ['c1', -3], ['c2', 3]];
    let i = 0, u = 0; const view = h('div'), mita = new Set([0]);
    el.append(h('div', { class: 'row' }, pick(C.map((x, j) => [String(j), t(x[0])]), '0', v => { i = +v; u = 1; mita.add(i); draw(); }).el), view);
    function draw() {
      const [na, keikou] = C[i], ima = 110, gofun = ima + keikou * 30;
      const g = svg(480, 194, { 'data-fit': 1, 'aria-label': t('aria') });
      const X = k => 60 + k * 70, Y = v => 130 - (v - 40) / 120 * 90;
      let d = '';
      for (let k = 0; k <= 5; k++) { const v = ima - keikou * (5 - k) * 6; d += (d ? 'L' : 'M') + X(k) + ' ' + Y(v).toFixed(1); }
      g.append(path(d, 'lna', { style: 'fill:none;stroke-width:2.4' }),
        s('circle', { cx: X(5), cy: Y(ima), r: 7, class: 'fa' }),
        line(40, Y(70), 450, Y(70), 'lng', { style: 'stroke-dasharray:4 3' }), txt(36, Y(70) + 4, '70', 'e s g'),
        txt(20, 26, t('ima') + '：' + ima + '　' + t('keikou') + '：' + t(na), 's ac'),
        txt(20, 156, t('gofun') + '：' + t(keikou === 0 ? 'kawaranai' : keikou < 0 ? 'sagaru' : 'agaru'), 's'),
        txt(20, 188, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('ima'), String(ima)), rd(t('keikou'), t(na)), rd(t('handan'), t(keikou < 0 ? 'chuui' : 'futsuu'), keikou < 0 ? 'bad' : 'ok')),
        msg(t('s_' + na)));
      view.dataset.v = [na, ima].join(); if (!u) return;
      if (i === 1) api.done(0); if (mita.size >= 3) api.done(1);
    }
    draw();
  });
})();
