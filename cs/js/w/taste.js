/* 技術の紹介「味を、数で表す」：味覚センサー */
(() => {
  const { add, h, svg, txt, box, line, path, pick, slider } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);
  const SHOKU = {
    coffee: { maku: [-2, 18, 41, 12, 35, 8, 22, 5] },
    tea: { maku: [-1, 16, 38, 11, 20, 24, 19, 6] },
    tomato: { maku: [14, 9, 12, 26, 6, 31, 10, 28] },
  };
  const AJI = { ama: [.42, .05, -.03, .10, -.02, .04, .06, .12], shio: [.06, .40, .02, .08, .03, .05, .11, .09], san: [.03, .07, .05, .44, .02, .06, .08, .10], nigami: [-.02, .04, .46, .03, .38, .02, .09, .03], umami: [.05, .08, .02, .06, .03, .45, .07, .33] };
  const henkan = v => Object.fromEntries(Object.entries(AJI).map(([k, ws]) => [k, ws.reduce((s, w, i) => s + w * v[i], 0)]));

  add('tastevec', (el, t, api) => {
    let sel = 'coffee', u = 0; const view = h('div'), mita = new Set(['coffee']);
    el.append(h('div', { class: 'row' }, pick(['coffee', 'tea', 'tomato'].map(k => [k, t(k)]), sel, v => { sel = v; u = 1; mita.add(v); draw(); }).el), view);
    function draw() {
      const v = SHOKU[sel].maku, aji = henkan(v), tsuyoi = Object.keys(aji).reduce((a, b) => aji[a] > aji[b] ? a : b);
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(10, 14, t('maku'), 's'));
      v.forEach((x, i) => { const hh = Math.max(2, x * 1.6), y = 96 - hh;
        g.append(box(14 + i * 26, y, 18, hh, 'bx'), txt(23 + i * 26, 110, String(i + 1), 'm s')); });
      line(10, 96, 230, 96, 'ln');
      g.append(line(10, 96, 228, 96, 'ln'), txt(248, 56, '→', 'm b'));
      g.append(txt(276, 14, t('aji'), 's'));
      Object.entries(aji).forEach(([k, x], i) => { const y = 24 + i * 28;
        g.append(txt(276, y + 13, t(k), 's'), box(330, y, Math.max(2, x * 3.4), 18, k === tsuyoi ? 'bxa' : 'bx')); });
      g.append(txt(10, 134, t('setsumei'), 's'), txt(10, 156, t('setsumei2'), 's'), txt(10, 192, t('setsumei3'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('shokuhin'), t(sel)), rd(t('tsuyoi'), t(tsuyoi), 'ok'), rd(t('mita'), mita.size + '/3')),
        msg(t('s_' + sel)));
      view.dataset.v = [sel, tsuyoi].join(); if (!u) return;
      if (sel === 'tomato') api.done(0); if (mita.size >= 3) api.done(1);
    }
    draw();
  });

  add('cpastep', (el, t, api) => {
    const S = { coffee: { vs: 35, cpa: 22 }, shio: { vs: 28, cpa: 1 } };
    let sel = 'coffee', dan = 0, u = 0; const view = h('div'), mita = new Set();
    el.append(h('div', { class: 'row' }, pick(['coffee', 'shio'].map(k => [k, t(k)]), sel, v => { sel = v; u = 1; draw(); }).el),
      slider(t('dan'), 0, 3, 1, 0, v => ['kijun1', 'shiryo', 'senjou', 'kijun2'][v] ? t(['kijun1', 'shiryo', 'senjou', 'kijun2'][v]) : v, v => { dan = +v; u = 1; draw(); }).el, view);
    function draw() {
      const { vs, cpa } = S[sel];
      const V = [0, vs, 0, cpa], NA = ['kijun1', 'shiryo', 'senjou', 'kijun2'];
      const g = svg(480, 180, { 'data-fit': 1, 'aria-label': t('aria') });
      const X = i => 60 + i * 120, Y = v => 120 - v * 2.2;
      g.append(line(40, 120, 460, 120, 'ln'), txt(30, 124, '0', 'e s'));
      let d = '';
      for (let i = 0; i <= dan; i++) { d += (i ? 'L' : 'M') + (X(i) - 40) + ' ' + Y(V[i]) + 'L' + (X(i) + 40) + ' ' + Y(V[i]); if (i < dan) d += 'L' + (X(i + 1) - 40) + ' ' + Y(V[i + 1]); }
      g.append(path(d, 'lna', { style: 'fill:none;stroke-width:2.4' }));
      NA.forEach((k, i) => g.append(txt(X(i), 160, t(k), 'm s' + (i === dan ? ' ac' : '')), line(X(i), 30, X(i), 128, 'lng', { style: 'stroke-dasharray:2 4' })));
      if (dan >= 3) g.append(line(X(3) - 40, Y(0), X(3) + 40, Y(0), 'lng', { style: 'stroke-dasharray:3 3' }),
        txt(X(3) + 46, Y(cpa / 2) + 4, t('cpa') + ' ' + cpa, 'e s ac'));
      g.append(txt(40, 20, t('den'), 's'), txt(40, 176, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('shiryo'), t(sel)), rd(t('ima'), t(NA[dan])), rd(t('cpa'), dan >= 3 ? cpa + ' mV' : t('mada'), dan >= 3 && cpa > 10 ? 'ok' : '')),
        msg(t(dan < 3 ? 's_' + NA[dan] : 's_' + sel)));
      if (dan >= 3) mita.add(sel);
      view.dataset.v = [sel, dan].join(); if (!u) return;
      if (dan >= 3 && sel === 'coffee') api.done(0); if (mita.size >= 2) api.done(1);
    }
    draw();
  });

  add('panel', (el, t, api) => {
    let nin = 3, u = 0; const view = h('div');
    el.append(slider(t('nin'), 1, 30, 1, 3, v => v + t('mei'), v => { nin = +v; u = 1; draw(); }).el, view);
    function draw() {
      const BARA = 1.4, gosa = BARA / Math.sqrt(nin), hiyou = nin * 8000, jikan = Math.ceil(nin / 6) * 40;
      const g = svg(480, 130, { 'data-fit': 1, 'aria-label': t('aria') });
      const X = v => 30 + v / 2 * 420;
      g.append(line(30, 70, 450, 70, 'ln'), box(X(0) - 1, 40, 2, 60, 'bxr'), txt(30, 36, t('kikai'), 's'));
      g.append(box(X(-gosa), 56, X(gosa) - X(-gosa), 28, 'bxa'), txt(240, 74, '±' + gosa.toFixed(2), 'm s'),
        txt(30, 114, t('setsumei'), 's'), txt(30, 128, t('setsumei2'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('nin'), nin + t('mei')), rd(t('gosa'), '±' + gosa.toFixed(2), gosa < .4 ? 'ok' : 'bad'), rd(t('hiyou'), '約' + (hiyou / 10000).toFixed(1) + t('man'))),
        msg(t(gosa < .4 ? 's_ooi' : gosa > .7 ? 's_sukunai' : 's_futsuu')));
      view.dataset.v = [nin, gosa.toFixed(2)].join(); if (!u) return;
      if (gosa < .4) api.done(0); if (nin <= 3) api.done(1);
    }
    draw();
  });
})();
