/* 技術の紹介「シリコンに、機械を作る」：MEMSセンサー */
(() => {
  const { add, h, svg, txt, box, line, path, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);
  const W0 = 2 * Math.PI * 5000;

  add('combcap', (el, t, api) => {
    let a = 10, u = 0; const view = h('div');
    el.append(slider(t('kasoku'), -20, 20, 2, 10, v => (v / 10).toFixed(1) + ' G', v => { a = +v; u = 1; draw(); }).el, view);
    function draw() {
      const kasoku = a / 10 * 9.8, x = kasoku / (W0 * W0), nm = x * 1e9, pct = x / 2e-6 * 100;
      const g = svg(480, 170, { 'data-fit': 1, 'aria-label': t('aria') });
      const zure = Math.max(-26, Math.min(26, nm * 2.4));
      /* 固定の櫛と、動く櫛 */
      for (let i = 0; i < 5; i++) { const x0 = 90 + i * 70;
        g.append(box(x0, 40, 10, 50, 'bx'), box(x0 + 30, 80, 10, 50, 'bx')); }
      g.append(box(60, 90, 340, 14, 'bx'), txt(66, 101, t('kotei'), 's'));
      const omori = box(70 + zure, 26, 320, 16, 'bxa');
      g.append(omori, txt(230 + zure, 22, t('omori'), 'm s ac'));
      for (let i = 0; i < 5; i++) { const x0 = 120 + i * 70 + zure; g.append(box(x0, 42, 10, 46, 'bxa')); }
      /* ばね */
      g.append(path('M40 34L' + (70 + zure) + ' 34', 'lns', { style: 'stroke-dasharray:4 3' }), txt(36, 38, t('bane'), 'e s'),
        txt(60, 150, t('setsumei'), 's'), txt(60, 166, t('setsumei2'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kasoku'), (a / 10).toFixed(1) + ' G'), rd(t('zure'), nm.toFixed(2) + ' nm'), rd(t('henka'), pct.toFixed(3) + '%', Math.abs(pct) > 0.4 ? 'ok' : '')),
        msg(t(Math.abs(a) >= 18 ? 's_ookii' : a === 0 ? 's_zero' : 's_ippan')));
      view.dataset.v = [a, nm.toFixed(2)].join(); if (!u) return;
      if (a === 0) api.done(0); if (Math.abs(a) >= 18) api.done(1);
    }
    draw();
  });

  add('coriolis', (el, t, api) => {
    let kaiten = 0, u = 0; const view = h('div');
    el.append(slider(t('kaiten'), -300, 300, 50, 0, v => v + ' °/s', v => { kaiten = +v; u = 1; draw(); }).el, view);
    function draw() {
      const yoko = kaiten / 300 * 34, kanjiru = Math.abs(kaiten) >= 100;
      const g = svg(480, 160, { 'data-fit': 1, 'aria-label': t('aria') });
      /* 振動する錘：左右に振れる。回転すると、上下にも振れる */
      g.append(box(60, 50, 360, 70, 'bx'), txt(240, 42, t('waku'), 'm s'));
      const p = [];
      for (let i = 0; i <= 60; i++) { const ph = i / 60 * Math.PI * 4;
        p.push([240 + Math.sin(ph) * 120, 85 + Math.cos(ph) * yoko]); }
      let d = ''; p.forEach(([x, y], i) => d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1));
      g.append(path(d, kanjiru ? 'lnr' : 'lna', { style: 'fill:none;stroke-width:1.8' }),
        box(236, 81, 10, 10, 'bxa'), line(60, 85, 420, 85, 'lng', { style: 'stroke-dasharray:3 3' }),
        txt(60, 136, t('setsumei'), 's'), txt(60, 152, t('setsumei2'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kaiten'), kaiten + ' °/s'), rd(t('yoko'), Math.abs(yoko / 34 * 8).toFixed(1) + ' nm', kanjiru ? 'ok' : ''), rd(t('hantei'), t(kanjiru ? 'wakaru' : 'chiisai'), kanjiru ? 'ok' : '')),
        msg(t(kaiten === 0 ? 's_zero' : kanjiru ? 's_kanjiru' : 's_chiisai')));
      view.dataset.v = [kaiten, yoko.toFixed(1)].join(); if (!u) return;
      if (kanjiru) api.done(0); if (kaiten === 0) api.done(1);
    }
    draw();
  });

  add('biasdrift', (el, t, api) => {
    let byou = 5, hosei = 'nashi', u = 0; const view = h('div'), BIAS = 0.02;
    el.append(h('div', { class: 'row' }, pick([['nashi', t('nashi')], ['ari', t('ari')]], hosei, v => { hosei = v; u = 1; draw(); }).el),
      slider(t('byou'), 1, 60, 1, 5, v => v + t('byou2'), v => { byou = +v; u = 1; draw(); }).el, view);
    function draw() {
      const b = hosei === 'ari' ? BIAS * .05 : BIAS, zure = .5 * b * byou * byou;
      const warui = zure > 1;
      const g = svg(480, 150, { 'data-fit': 1, 'aria-label': t('aria') });
      const X = s => 40 + s / 60 * 400, Y = v => 112 - Math.min(1, v / 40) * 90;
      let p = ''; for (let s = 0; s <= 60; s++) p += (p ? 'L' : 'M') + X(s).toFixed(1) + ' ' + Y(.5 * b * s * s).toFixed(1);
      g.append(path(p, warui ? 'lnr' : 'lna', { style: 'fill:none;stroke-width:2.2' }), line(40, 112, 440, 112, 'ln'),
        line(40, Y(1), 440, Y(1), 'lng', { style: 'stroke-dasharray:3 3' }), txt(444, Y(1) + 4, '1 m', 's'),
        box(X(byou) - 5, Y(zure) - 5, 10, 10, warui ? 'bxr' : 'bxa'),
        txt(40, 130, '0' + t('byou2'), 's'), txt(440, 130, '60' + t('byou2'), 'e s'), txt(40, 16, t('tate'), 's'), txt(40, 146, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('byou'), byou + t('byou2')), rd(t('zure'), zure < 1 ? (zure * 100).toFixed(0) + ' cm' : zure.toFixed(1) + ' m', warui ? 'bad' : 'ok'), rd(t('hosei'), t(hosei === 'ari' ? 'ari' : 'nashi'))),
        msg(t(warui ? 's_warui' : hosei === 'ari' ? 's_hosei' : 's_mijikai')));
      view.dataset.v = [hosei, byou, zure.toFixed(1)].join(); if (!u) return;
      if (warui) api.done(0); if (hosei === 'ari' && byou >= 30) api.done(1);
    }
    draw();
  });
})();
