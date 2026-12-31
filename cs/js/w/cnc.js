/* 技術の紹介「図面から、削る道のりを作る」 */
(() => {
  const { add, h, s, svg, txt, box, line, path, slider, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('offset', (el, t, api) => {
    let hosei = 1, kei = 6, u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['1', t('ari')], ['0', t('nashi')]], '1', v => { hosei = +v; u = 1; draw(); }).el),
      slider(t('kei'), 2, 16, 2, 6, v => v + ' mm', v => { kei = +v; u = 1; draw(); }).el, view);
    function draw() {
      const r = kei * 2.4, X0 = 150, Y0 = 50, W = 180, H = 90;
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(box(X0, Y0, W, H, 'bxa', 2), txt(X0 + W / 2, Y0 + H / 2 + 5, t('hoshii'), 'm s'));
      const d = hosei ? r / 2 : -r / 2;
      g.append(box(X0 - d, Y0 - d, W + d * 2, H + d * 2, 'bxb', 2));
      [[X0 - d, Y0 - d], [X0 + W + d, Y0 - d], [X0 - d, Y0 + H + d], [X0 + W + d, Y0 + H + d]].forEach(([x, y]) =>
        g.append(s('circle', { cx: x, cy: y, r: r / 2, class: 'fs', style: 'fill-opacity:.35' })));
      g.append(txt(20, 36, t('aoi'), 's bl'), txt(20, 170, t('orange'), 's ac'),
        txt(20, 192, t(hosei ? 'z_ari' : 'z_nashi'), 's' + (hosei ? ' ac' : ' r')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('hosei'), t(hosei ? 'ari' : 'nashi')), rd(t('kei'), kei + ' mm'), rd(t('dekiru'), t(hosei ? 'tadashii' : 'chiisai'), hosei ? 'ok' : 'bad')),
        msg(t(hosei ? 's_ari' : 's_nashi')));
      view.dataset.v = [hosei, kei].join(); if (!u) return;
      if (!hosei) api.done(0); if (hosei && kei >= 12) api.done(1);
    }
    draw();
  });

  add('arcseg', (el, t, api) => {
    let n = 8, u = 0; const view = h('div');
    el.append(slider(t('bunkatsu'), 4, 64, 4, 8, v => v + t('hon'), v => { n = +v; u = 1; draw(); }).el, view);
    function draw() {
      const R = 20, gosa = Math.round(R * (1 - Math.cos(Math.PI / n)) * 1000);
      const g = svg(480, 190, { 'data-fit': 1, 'aria-label': t('aria') });
      const cx = 150, cy = 100, rr = 70;
      g.append(s('circle', { cx, cy, r: rr, class: 'lng', style: 'fill:none;stroke-dasharray:3 3' }));
      let d = '';
      for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2 - Math.PI / 2;
        d += (d ? 'L' : 'M') + (cx + Math.cos(a) * rr).toFixed(1) + ' ' + (cy + Math.sin(a) * rr).toFixed(1); }
      g.append(path(d, 'lna', { style: 'fill:none;stroke-width:2' }),
        txt(260, 60, t('tenn') + '：' + t('mezasu'), 's g'),
        txt(260, 84, t('jissai') + '：' + n + t('hon'), 's ac'),
        txt(260, 112, t('gosa') + '：' + gosa + ' μm', 's' + (gosa > 300 ? ' r' : '')),
        txt(260, 136, t('meirei') + '：' + n + t('ko'), 's'),
        txt(20, 186, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('bunkatsu'), n + t('hon')), rd(t('gosa'), gosa + ' μm', gosa > 300 ? 'bad' : 'ok'), rd(t('meirei'), n + t('ko'), n > 40 ? 'bad' : '')),
        msg(t(gosa > 300 ? 's_arai' : n >= 40 ? 's_komakai' : 's_chuu')));
      view.dataset.v = [n, gosa].join(); if (!u) return;
      if (gosa <= 30) api.done(0); if (n <= 8) api.done(1);
    }
    draw();
  });

  add('feedrate', (el, t, api) => {
    let okuri = 2000, u = 0; const view = h('div');
    el.append(slider(t('okuri'), 200, 6000, 200, 2000, v => v + ' mm/min', v => { okuri = +v; u = 1; draw(); }).el, view);
    function draw() {
      const dare = Math.min(1.4, Math.round(Math.pow(okuri / 1000, 1.6) * 12) / 100), VD = dare * 30;
      const jikan = Math.round(60000 / okuri * 10) / 10;
      const g = svg(480, 180, { 'data-fit': 1, 'aria-label': t('aria') });
      const X = 150, Y = 40, L = 120;
      g.append(path(`M${X} ${Y}L${X + L} ${Y}L${X + L} ${Y + L}`, 'lng', { style: 'fill:none;stroke-dasharray:4 3;stroke-width:2' }));
      g.append(path(`M${X} ${Y}L${X + L - VD} ${Y}Q${X + L} ${Y} ${X + L} ${Y + VD}L${X + L} ${Y + L}`, 'lna', { style: 'fill:none;stroke-width:2.4' }));
      g.append(txt(X - 6, Y + 5, t('kado'), 'e s g'),
        txt(20, 190 - 10, t('setsumei'), 's'),
        txt(272, 70, t('dare') + '：' + dare.toFixed(2) + ' mm', 's' + (dare > 0.4 ? ' r' : ' ac')),
        txt(272, 96, t('jikan') + '：' + jikan.toFixed(1) + t('byou'), 's'),
        txt(272, 122, t('tenn'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('okuri'), okuri + ' mm/min'), rd(t('dare'), dare.toFixed(2) + ' mm', dare > 0.4 ? 'bad' : 'ok'), rd(t('jikan'), jikan.toFixed(1) + ' ' + t('byou'), okuri >= 4000 ? 'ok' : '')),
        msg(t(dare > 0.4 ? 's_hayai' : okuri <= 600 ? 's_osoi' : 's_chuu')));
      view.dataset.v = [okuri, dare].join(); if (!u) return;
      if (dare > 0.4) api.done(0); if (okuri <= 600) api.done(1);
    }
    draw();
  });
})();
