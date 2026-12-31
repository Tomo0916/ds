/* 講座「眠らせて、起こす」：省電力 */
(() => {
  const { add, h, svg, txt, box, line, path, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('cstate', (el, t, api) => {
    const C = [['c0', 1.0, 0], ['c1', .35, .001], ['c3', .12, .05], ['c6', .02, .5]];
    let i = 0, u = 0; const view = h('div'), mita = new Set([0]);
    el.append(h('div', { class: 'row' }, pick(C.map((c, k) => [String(k), t(c[0])]), '0', v => { i = +v; u = 1; mita.add(i); draw(); }).el), view);
    function draw() {
      const [na, w, fukki] = C[i];
      const g = svg(480, 180, { 'data-fit': 1, 'aria-label': t('aria') });
      C.forEach(([k, ww], j) => { const x = 30 + j * 110, hh = ww * 90;
        g.append(box(x, 110 - hh, 80, hh, j === i ? 'bxa' : 'bx'), txt(x + 40, 126, t(k), 'm s' + (j === i ? ' ac' : '')),
          txt(x + 40, 104 - hh, (ww * 100).toFixed(0) + '%', 'm s')); });
      g.append(line(20, 110, 460, 110, 'ln'), txt(20, 20, t('denryoku'), 's'),
        txt(20, 148, t('fukki') + '：' + (fukki < .01 ? t('sugu') : fukki < .1 ? (fukki * 1000).toFixed(0) + t('micro') : (fukki * 1000).toFixed(0) + t('micro')), 's'),
        txt(20, 174, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('jotai'), t(na)), rd(t('denryoku'), (w * 100).toFixed(0) + '%', w < .1 ? 'ok' : 'bad'), rd(t('fukki'), fukki === 0 ? '0' : (fukki * 1000).toFixed(0) + t('micro'), fukki > .1 ? 'bad' : '')),
        msg(t('s_' + na)));
      view.dataset.v = [na, w].join(); if (!u) return;
      if (i === 3) api.done(0); if (mita.size >= 4) api.done(1);
    }
    draw();
  });

  add('coalesce', (el, t, api) => {
    let apps = 6, gattai = 'nashi', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['nashi', t('nashi')], ['ari', t('ari')]], gattai, v => { gattai = v; u = 1; draw(); }).el),
      slider(t('apps'), 1, 12, 1, 6, v => v + t('ko'), v => { apps = +v; u = 1; draw(); }).el, view);
    function draw() {
      const ari = gattai === 'ari';
      const okiru = ari ? 2 : apps;                     /* 1秒あたりに起きる回数 */
      const fukai = Math.max(0, 1 - okiru * .12);       /* 深く眠れた時間の割合 */
      const mochi = (8 + fukai * 20).toFixed(0);
      const g = svg(480, 170, { 'data-fit': 1, 'aria-label': t('aria') });
      const X = s => 30 + s * 410;
      g.append(line(30, 100, 440, 100, 'ln'), txt(20, 24, t('okiru'), 's'));
      const toki = [];
      for (let k = 0; k < apps; k++) toki.push(ari ? (k < apps / 2 ? .25 : .75) : (k + .5) / apps);
      toki.forEach((s, k) => g.append(line(X(s), 40, X(s), 100, 'lna', { style: 'stroke-width:2' })));
      /* 深い眠りの帯 */
      let prev = 0; const seg = [...new Set(toki)].sort((a, b) => a - b);
      seg.forEach(s => { if (s - prev > .18) g.append(box(X(prev) + 2, 104, X(s) - X(prev) - 4, 14, 'bxa')); prev = s; });
      if (1 - prev > .18) g.append(box(X(prev) + 2, 104, X(1) - X(prev) - 4, 14, 'bxa'));
      g.append(txt(20, 134, t('fukai'), 's'), txt(20, 166, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('okiru2'), okiru + t('kai')), rd(t('fukai2'), (fukai * 100).toFixed(0) + '%', fukai > .5 ? 'ok' : 'bad'), rd(t('mochi'), mochi + t('jikan'), fukai > .5 ? 'ok' : 'bad')),
        msg(t(ari ? 's_ari' : apps >= 8 ? 's_ooi' : 's_nashi')));
      view.dataset.v = [gattai, apps, (fukai * 100).toFixed(0)].join(); if (!u) return;
      if (ari) api.done(0); if (!ari && apps >= 8) api.done(1);
    }
    draw();
  });

  add('raceidle', (el, t, api) => {
    let hayasa = 10, shuuhen = 'chiisai', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['chiisai', t('chiisai')], ['ookii', t('ookii')]], shuuhen, v => { shuuhen = v; u = 1; draw(); }).el),
      slider(t('hayasa'), 5, 20, 1, 10, v => (v / 10).toFixed(1) + t('bai'), v => { hayasa = +v; u = 1; draw(); }).el, view);
    function draw() {
      const p = shuuhen === 'ookii' ? 4.0 : 0.3, SHIME = 2.0;
      const E = hz => { const u2 = 1 / hz; return u2 > SHIME ? null : (p + hz ** 3) * u2 + .05 * (SHIME - u2); };
      const hz = hayasa / 10, e = E(hz);
      let best = null; for (let k = 5; k <= 20; k++) { const v = E(k / 10); if (v !== null && (best === null || v < best[1])) best = [k / 10, v]; }
      const g = svg(480, 186, { 'data-fit': 1, 'aria-label': t('aria') });
      const X = v => 30 + (v - .5) / 1.5 * 400, Y = v => 130 - Math.min(1, v / 9) * 100;
      let d = ''; for (let k = 5; k <= 20; k++) { const v = E(k / 10); if (v !== null) d += (d ? 'L' : 'M') + X(k / 10).toFixed(1) + ' ' + Y(v).toFixed(1); }
      g.append(line(30, 130, 440, 130, 'ln'), path(d, 'lna', { style: 'fill:none;stroke-width:2.2' }),
        box(X(hz) - 4, Y(e) - 4, 8, 8, 'bxa'), line(X(best[0]), 30, X(best[0]), 134, 'lng', { style: 'stroke-dasharray:3 3' }),
        txt(Math.max(70, Math.min(410, X(best[0]))), 162, t('saiteki'), 'm s g'),
        txt(30, 146, '0.5' + t('bai'), 's'), txt(440, 146, '2.0' + t('bai'), 'e s'), txt(20, 22, t('denryokuryou'), 's'), txt(20, 182, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('hayasa'), hz.toFixed(1) + t('bai')), rd(t('denryokuryou'), e.toFixed(2) + ' J', Math.abs(hz - best[0]) < .051 ? 'ok' : 'bad'), rd(t('saiteki'), best[0].toFixed(1) + t('bai'))),
        msg(t(Math.abs(hz - best[0]) < .051 ? 's_best' : shuuhen === 'ookii' ? 's_ookii' : 's_chiisai')));
      view.dataset.v = [shuuhen, hz.toFixed(1), e.toFixed(2)].join(); if (!u) return;
      if (shuuhen === 'ookii' && Math.abs(hz - best[0]) < .051) api.done(0);
      if (shuuhen === 'chiisai' && Math.abs(hz - best[0]) < .051) api.done(1);
    }
    draw();
  });
})();
