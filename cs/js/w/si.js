/* 講座「線の中で、信号は形を崩す」：信号完全性 */
(() => {
  const { add, h, svg, txt, box, line, path, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('reflect', (el, t, api) => {
    let R = 10, u = 0; const view = h('div'), Z = 50;
    el.append(slider(t('teitan'), 0, 200, 10, 10, v => v + ' Ω', v => { R = +v; u = 1; draw(); }).el, view);
    function draw() {
      const G = (R - Z) / (R + Z);                 /* 反射係数 */
      const yure = Math.abs(G), yoi = yure < .15;
      const g = svg(480, 160, { 'data-fit': 1, 'aria-label': t('aria') });
      const X = ns => 40 + ns / 8 * 400, Y = v => 110 - v * 60;
      /* 受け側の波形：立ち上がり＋反射の繰り返し */
      let p = 'M40 ' + Y(0);
      for (let ns = 0; ns <= 8; ns += .04) {
        /* 立ち上がったあと、反射が往復するたびに行き過ぎと戻りすぎをくり返す */
        const v = ns < 1 ? 0 : 1 + yure * Math.exp(-(ns - 1) / 1.6) * Math.cos((ns - 1) * Math.PI / 1.3) * (R > Z ? 1 : -1);
        p += 'L' + X(ns).toFixed(1) + ' ' + Y(Math.max(-.4, Math.min(1.7, v))).toFixed(1);
      }
      g.append(line(40, Y(1), 440, Y(1), 'lng', { style: 'stroke-dasharray:3 3' }), txt(44, Y(1) - 6, t('seikai'), 's'),
        line(40, Y(1.25), 440, Y(1.25), 'lnr', { style: 'stroke-dasharray:3 3' }), txt(440, Y(1.25) - 6, t('ue'), 'e s r'),
        line(40, Y(.6), 440, Y(.6), 'lnr', { style: 'stroke-dasharray:3 3' }), txt(440, Y(.6) + 12, t('shita'), 'e s r'),
        path(p, yoi ? 'lna' : 'lnr', { style: 'fill:none;stroke-width:2' }), line(40, 110, 440, 110, 'ln'),
        txt(40, 128, t('jikan'), 's'), txt(40, 16, t('tate'), 's'), txt(40, 150, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('teitan'), R + ' Ω'), rd(t('hansha'), (G * 100).toFixed(0) + '%', yoi ? 'ok' : 'bad'), rd(t('hantei'), t(yoi ? 'yomeru' : 'ayaui'), yoi ? 'ok' : 'bad')),
        msg(t(yoi ? 's_yoi' : R < Z ? 's_hikui' : 's_takai')));
      view.dataset.v = [R, (G * 100).toFixed(0)].join(); if (!u) return;
      if (yoi) api.done(0); if (R <= 10 || R >= 150) api.done(1);
    }
    draw();
  });

  add('crosstalk', (el, t, api) => {
    const KAN = [0.1, 0.2, 0.4, 0.8, 1.6]; let k = 0, u = 0; const view = h('div');
    el.append(slider(t('kankaku'), 0, 4, 1, 0, i => KAN[+i] + ' mm', i => { k = +i; u = 1; draw(); }).el, view);
    function draw() {
      const d = KAN[k], moreru = 42 / (1 + Math.pow(d / 0.1, 1.6)), yoi = moreru < 8;
      const g = svg(480, 170, { 'data-fit': 1, 'aria-label': t('aria') });
      const Y1 = 50, Y2 = 50 + 20 + d * 28;
      g.append(box(100, Y1, 300, 10, 'bxa'), txt(94, Y1 + 9, t('sen1'), 'e s'),
        box(100, Math.min(120, Y2), 300, 10, 'bx'), txt(94, Math.min(120, Y2) + 9, t('sen2'), 'e s'),
        txt(240, (Y1 + Math.min(120, Y2)) / 2 + 6, d + ' mm', 'm s'));
      /* 隣の線に出る電圧 */
      const h2 = moreru / 50 * 36;
      g.append(box(60, 146 - h2, 340, h2, yoi ? 'bxa' : 'bxr'), txt(410, 150, moreru.toFixed(0) + '%', 's' + (yoi ? '' : ' r')),
        line(60, 146 - 8 / 50 * 36, 400, 146 - 8 / 50 * 36, 'lnr', { style: 'stroke-dasharray:3 3' }), txt(400, 128, t('genkai'), 'e s r'),
        txt(60, 166, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kankaku'), d + ' mm'), rd(t('moreru'), moreru.toFixed(0) + '%', yoi ? 'ok' : 'bad'), rd(t('hantei'), t(yoi ? 'daijoubu' : 'gokudoku'), yoi ? 'ok' : 'bad')),
        msg(t(yoi ? 's_yoi' : d <= .1 ? 's_chikasugi' : 's_mada')));
      view.dataset.v = [d, moreru.toFixed(0)].join(); if (!u) return;
      if (yoi) api.done(0); if (d <= .1) api.done(1);
    }
    draw();
  });

  add('edgelen', (el, t, api) => {
    const TR = [5, 2, 1, .5, .2]; let k = 2, u = 0; const view = h('div'), HAYASA = 15;
    el.append(slider(t('tachiagari'), 0, 4, 1, 2, i => TR[+i] + ' ns', i => { k = +i; u = 1; draw(); }).el, view);
    function draw() {
      const tr = TR[k], genkai = tr * HAYASA / 4, taiiki = 0.35 / tr;
      const ANZEN = genkai >= 10;
      const g = svg(480, 150, { 'data-fit': 1, 'aria-label': t('aria') });
      const W = cm => Math.min(380, cm / 20 * 380);
      g.append(txt(30, 34, t('genkai2'), 's'), box(30, 42, Math.max(2, W(genkai)), 24, 'bxa'), txt(30 + Math.max(2, W(genkai)) + 6, 60, genkai.toFixed(1) + ' cm', 's'),
        txt(30, 94, t('kubari'), 's'), box(30, 102, W(10), 24, ANZEN ? 'bxa' : 'bxr'), txt(30 + W(10) + 6, 120, '10 cm', 's' + (ANZEN ? '' : ' r')),
        txt(30, 144, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('tachiagari'), tr + ' ns'), rd(t('taiiki'), (taiiki * 1000).toFixed(0) + ' MHz'), rd(t('hantei'), t(ANZEN ? 'tada' : 'densou'), ANZEN ? 'ok' : 'bad')),
        msg(t(ANZEN ? 's_anzen' : tr <= .2 ? 's_surudoi' : 's_chuui')));
      view.dataset.v = [tr, genkai.toFixed(1)].join(); if (!u) return;
      if (!ANZEN) api.done(0); if (ANZEN) api.done(1);
    }
    draw();
  });
})();
