/* 技術の紹介「牛が、自分で搾られに来る」：搾乳ロボット */
(() => {
  const { add, h, svg, txt, box, line, path, slider, pick, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('teatfind', (el, t, api) => {
    let yure = 2, u = 0; const view = h('div');
    el.append(slider(t('yure'), 0, 10, 1, 2, v => v + '', v => { yure = +v; u = 1; draw(); }).el, view);
    function draw() {
      const r = rng(9), TEAT = [[180, 60], [250, 58], [176, 104], [254, 106]];
      const zure = TEAT.map(([x, y]) => [x + (r() - .5) * yure * 7, y + (r() - .5) * yure * 5]);
      const seikou = yure <= 4, yarinaoshi = Math.max(0, Math.round((yure - 3) * 1.4));
      const g = svg(480, 170, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(box(150, 30, 130, 100, 'bx'), txt(215, 24, t('ushi'), 'm s'));
      zure.forEach(([x, y], i) => { const ok = seikou || i < 2;
        g.append(box(x - 7, y - 7, 14, 14, ok ? 'bxa' : 'bxr'), txt(x, y + 4, ok ? '●' : '×', 'm s' + (ok ? ' ac' : ' r'))); });
      /* レーザーの走査線 */
      for (let i = 0; i < 5; i++) g.append(line(300, 40 + i * 22, 300 + 60, 40 + i * 22, 'lng', { style: 'opacity:.5' }));
      g.append(box(360, 46, 70, 76, 'bxb'), txt(395, 88, t('laser'), 'm s'),
        txt(30, 150, t('setsumei'), 's'), txt(30, 166, t('setsumei2'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('yure'), yure + ''), rd(t('mitsuketa'), (seikou ? 4 : 2) + '/4', seikou ? 'ok' : 'bad'), rd(t('yarinaoshi'), yarinaoshi + t('kai'), yarinaoshi ? 'bad' : 'ok')),
        msg(t(!seikou ? 's_shippai' : yure === 0 ? 's_jitto' : 's_seikou')));
      view.dataset.v = [yure, seikou ? 'o' : 'x'].join(); if (!u) return;
      if (!seikou) api.done(0); if (yure <= 1) api.done(1);
    }
    draw();
  });

  add('cowhealth', (el, t, api) => {
    const SHIKII = [1.08, 1.15, 1.3, 1.5]; let k = 1, u = 0; const view = h('div');
    el.append(slider(t('shikii'), 0, 3, 1, 1, i => '×' + SHIKII[+i].toFixed(2), i => { k = +i; u = 1; draw(); }).el, view);
    function draw() {
      const s = SHIKII[k], r = rng(4);
      /* 30日ぶんの電気伝導率。20日目から、ある牛が上がり始める */
      const nami = [], base = 5.2;
      for (let d = 0; d < 30; d++) { const byouki = d >= 20 ? (d - 19) * .22 : 0, esa = d === 12 ? .45 : 0;
        nami.push(base * (1 + (r() - .5) * .07) + byouki + esa); }
      const keihou = nami.findIndex(v => v > base * s);
      const hayai = keihou >= 20 && keihou <= 24, gohou = keihou >= 0 && keihou < 20;
      const g = svg(480, 160, { 'data-fit': 1, 'aria-label': t('aria') });
      const X = d => 40 + d / 30 * 400, Y = v => 112 - (v - 4.6) / 3.6 * 90;
      let p = ''; nami.forEach((v, d) => p += (p ? 'L' : 'M') + X(d).toFixed(1) + ' ' + Y(v).toFixed(1));
      g.append(line(40, Y(base * s), 440, Y(base * s), 'lnr', { style: 'stroke-dasharray:4 4' }), txt(440, Y(base * s) - 6, t('shikii'), 'e s r'),
        path(p, 'lna', { style: 'fill:none;stroke-width:2' }), line(40, 112, 440, 112, 'ln'),
        txt(40, 130, '0' + t('nichi'), 's'), txt(440, 130, '30' + t('nichi'), 'e s'), txt(40, 16, t('tate'), 's'));
      if (keihou >= 0) g.append(line(X(keihou), 24, X(keihou), 118, 'lnb', { style: 'stroke-width:2' }), txt(X(keihou) + 4, 22, t('keihou'), 's'));
      g.append(txt(40, 152, t('byouki'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('shikii'), '×' + s.toFixed(2)), rd(t('keihou'), keihou < 0 ? t('denai') : keihou + t('nichime'), gohou ? 'bad' : hayai ? 'ok' : 'bad'), rd(t('hantei'), t(gohou ? 'gohou' : hayai ? 'yoi' : keihou < 0 ? 'minogashi' : 'osoi'), hayai ? 'ok' : 'bad')),
        msg(t(gohou ? 's_gohou' : hayai ? 's_yoi' : keihou < 0 ? 's_minogashi' : 's_osoi')));
      view.dataset.v = [s, keihou].join(); if (!u) return;
      if (hayai) api.done(0); if (gohou) api.done(1);
    }
    draw();
  });

  add('milkqueue', (el, t, api) => {
    let tou = 60, u = 0; const view = h('div'), SAKU = 7, KAI = 2.6;
    el.append(slider(t('tousuu'), 30, 90, 10, 60, v => v + t('tou'), v => { tou = +v; u = 1; draw(); }).el, view);
    function draw() {
      const kaisuu = tou * KAI, jikan = kaisuu * SAKU, riyou = jikan / 1440;
      const machi = riyou < 1 ? SAKU * riyou / (1 - riyou) : Infinity;
      const yoi = riyou < .85;
      const g = svg(480, 150, { 'data-fit': 1, 'aria-label': t('aria') });
      const W = v => Math.min(380, v * 380);
      g.append(txt(30, 34, t('kadou'), 's'), box(30, 42, Math.max(2, W(Math.min(1, riyou))), 26, yoi ? 'bxa' : 'bxr'),
        txt(30 + Math.max(2, W(Math.min(1, riyou))) + 6, 60, (riyou * 100).toFixed(0) + '%', 's' + (yoi ? '' : ' r')),
        line(30 + W(.85), 36, 30 + W(.85), 74, 'lnr', { style: 'stroke-dasharray:3 3' }), txt(30 + W(.85) + 4, 32, '85%', 's r'),
        txt(30, 100, t('machi') + '：' + (riyou < 1 ? machi.toFixed(0) + t('fun') : t('matenai')), 'b' + (yoi ? '' : ' r')),
        txt(30, 126, t('setsumei'), 's'), txt(30, 144, t('setsumei2'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('tousuu'), tou + t('tou')), rd(t('kadou'), (riyou * 100).toFixed(0) + '%', yoi ? 'ok' : 'bad'), rd(t('machi'), riyou < 1 ? machi.toFixed(0) + t('fun') : t('matenai'), yoi ? 'ok' : 'bad')),
        msg(t(riyou >= 1 ? 's_mure' : !yoi ? 's_komu' : tou <= 40 ? 's_sukunai' : 's_yoi')));
      view.dataset.v = [tou, (riyou * 100).toFixed(0)].join(); if (!u) return;
      if (riyou >= .95) api.done(0); if (yoi && tou >= 50) api.done(1);
    }
    draw();
  });
})();
