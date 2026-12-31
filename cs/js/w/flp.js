/* 講座「止まったのか、遅いのか、見分けられない」 */
(() => {
  const { add, h, s, svg, txt, box, line, path, slider, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('timeout', (el, t, api) => {
    let ms = 150, u = 0; const view = h('div');
    el.append(slider(t('timeout'), 50, 2000, 50, 150, v => v + ' ms', v => { ms = +v; u = 1; draw(); }).el, view);
    function draw() {
      const gokai = Math.exp(-ms / 120) * 100;
      const g = svg(480, 210, { 'data-fit': 1, 'aria-label': t('aria') });
      /* 遅れの分布 */
      const X = v => 30 + v / 800 * 400, Y0 = 110;
      let p = ''; for (let v = 0; v <= 800; v += 10) { const y = Y0 - Math.exp(-v / 120) * 70; p += (p ? 'L' : 'M') + X(v).toFixed(1) + ' ' + y.toFixed(1); }
      g.append(path(p, 'lna', { style: 'fill:none;stroke-width:2' }), line(30, Y0, 440, Y0, 'ln'),
        line(X(Math.min(ms, 800)), 28, X(Math.min(ms, 800)), Y0 + 6, 'lnr', { style: 'stroke-dasharray:4 3' }),
        txt(X(Math.min(ms, 800)), 24, t('koko'), 'm s r'),
        txt(30, 126, t('okure'), 's'), txt(30, 40, t('bunpu'), 's g'));
      /* 2つの損 */
      const W1 = Math.max(3, gokai / 100 * 130), W2 = Math.max(3, ms / 2000 * 130);
      g.append(txt(20, 150, t('gokai'), 's'), box(210, 136, W1, 18, gokai > 20 ? 'bxr' : 'bxa'), txt(218 + W1, 150, gokai.toFixed(1) + '%', 's'),
        txt(20, 176, t('kizuku'), 's'), box(210, 162, W2, 18, ms > 800 ? 'bxr' : 'bxa'), txt(218 + W2, 176, ms + ' ms', 's'),
        txt(20, 202, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('timeout'), ms + ' ms'), rd(t('gokai'), gokai.toFixed(1) + '%', gokai > 20 ? 'bad' : 'ok'), rd(t('kizuku'), ms + ' ms', ms > 800 ? 'bad' : 'ok')),
        msg(t(ms <= 100 ? 's_mijikai' : ms >= 1000 ? 's_nagai' : 's_chuu')));
      view.dataset.v = [ms, gokai.toFixed(1)].join(); if (!u) return;
      if (ms <= 100) api.done(0); if (ms >= 1500) api.done(1);
    }
    draw();
  });

  add('bivalent', (el, t, api) => {
    let jun = 'none', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, btn(t('a_first'), () => { jun = 'a'; u = 1; draw(); api.done(0); }, 'primary'),
      btn(t('b_first'), () => { jun = 'b'; u = 1; draw(); api.done(1); }, 'primary'),
      btn(t('modosu'), () => { jun = 'none'; u = 1; draw(); }, 'sm')), view);
    function draw() {
      const kettei = jun === 'none' ? null : jun === 'a' ? 0 : 1;
      const g = svg(480, 190, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(box(170, 20, 140, 32, kettei === null ? 'bxk' : 'bx'), txt(240, 41, t('ima'), 'm s' + (kettei === null ? '' : ' g')));
      [['a', 0, 60], ['b', 1, 260]].forEach(([k, v, x]) => { const sel = (jun === 'a' && v === 0) || (jun === 'b' && v === 1);
        g.append(line(240, 54, x + 80, 86, sel ? 'lna' : 'lng', sel ? { style: 'stroke-width:2' } : { style: 'stroke-dasharray:3 3' }),
          box(x, 88, 160, 40, sel ? 'bxa' : 'bx'), txt(x + 80, 106, t('msg_' + k), 'm s' + (sel ? ' ac' : ' g')),
          txt(x + 80, 122, t('kime') + v, 'm s mono' + (sel ? ' ac' : ' g'))); });
      g.append(txt(20, 150, t(kettei === null ? 'z_nimo' : 'z_kimatta'), 's' + (kettei === null ? ' r' : ' g')),
        txt(20, 174, t('setsumei'), 's'), txt(20, 188, t('setsumei2'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('joutai'), t(kettei === null ? 'nichi' : 'ichi')), rd(t('kekka'), kettei === null ? t('mada') : t('kime') + kettei, kettei === null ? 'bad' : 'ok')),
        msg(t(kettei === null ? 's_none' : jun === 'a' ? 's_a' : 's_b')));
      view.dataset.v = [jun].join();
    }
    draw();
  });

  add('safelive', (el, t, api) => {
    let bundan = 0, u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['0', t('tsuujou')], ['1', t('bundan')]], '0', v => { bundan = +v; u = 1; draw(); }).el), view);
    function draw() {
      const g = svg(480, 206, { 'data-fit': 1, 'aria-label': t('aria') });
      const N = [[70, 50], [240, 40], [410, 50], [130, 120], [340, 120]];
      N.forEach(([x, y], i) => { const hidari = i === 0 || i === 3;
        g.append(s('circle', { cx: x, cy: y, r: 18, class: bundan && !hidari ? 'fk' : 'fa' }), txt(x, y + 5, String(i + 1), 'm s mono')); });
      if (bundan) g.append(line(185, 20, 185, 150, 'lnr', { style: 'stroke-dasharray:5 4;stroke-width:2' }), txt(185, 16, t('kireta'), 'm s r'));
      else N.slice(1).forEach(([x, y]) => g.append(line(70, 50, x, y, 'lng')));
      g.append(box(20, 156, 212, 26, 'bxg'), txt(126, 174, t('anzen') + '：' + t('mamoru'), 'm s g'),
        box(248, 156, 212, 26, bundan ? 'bxr' : 'bxg'), txt(354, 174, t('shinkou') + '：' + t(bundan ? 'tomaru' : 'susumu'), 'm s' + (bundan ? ' r' : ' g')),
        txt(20, 148, t(bundan ? 'z_bundan' : 'z_tsuujou'), 's'), txt(20, 200, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('joukyou'), t(bundan ? 'bundan' : 'tsuujou')), rd(t('anzen'), t('mamoru'), 'ok'), rd(t('shinkou'), t(bundan ? 'tomaru' : 'susumu'), bundan ? 'bad' : 'ok')),
        msg(t(bundan ? 's_bundan' : 's_tsuujou')));
      view.dataset.v = [bundan].join(); if (!u) return;
      if (bundan) api.done(0); if (!bundan) api.done(1);
    }
    draw();
  });
})();
