/* 技術の紹介「1個ずつ、数える」：放射線測定と数え上げのゆらぎ */
(() => {
  const { add, h, svg, txt, box, line, path, slider, pick, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('poissoncount', (el, t, api) => {
    let byou = 10, u = 0; const view = h('div');
    el.append(slider(t('byou'), 10, 3600, 10, 10, v => v < 60 ? v + t('byou2') : (v / 60).toFixed(0) + t('fun'), v => { byou = +v; u = 1; draw(); }).el, view);
    function draw() {
      const RATE = 1.2, n = RATE * byou, yuragi = Math.sqrt(n), sou = yuragi / n;
      const g = svg(480, 180, { 'data-fit': 1, 'aria-label': t('aria') });
      /* 5回はかったときのばらつき */
      const r = rng(9), X = v => 240 + (v - n) / Math.max(1, yuragi * 4) * 200;
      g.append(line(40, 120, 440, 120, 'ln'), line(X(n), 36, X(n), 124, 'lna'), txt(X(n), 30, t('hontou'), 'm s ac'));
      for (let i = 0; i < 5; i++) { let s = 0; for (let k = 0; k < 12; k++) s += r();
        const v = n + (s - 6) * yuragi, y = 44 + i * 15;
        g.append(box(Math.max(30, Math.min(446, X(v))) - 4, y, 8, 8, 'bxa')); }
      g.append(box(X(n - yuragi), 130, Math.max(2, X(n + yuragi) - X(n - yuragi)), 14, 'bxg'),
        txt(240, 158, '±' + yuragi.toFixed(0) + t('kai') + '（±' + (sou * 100).toFixed(1) + '%）', 'm s'),
        txt(10, 24, t('bara'), 's'), txt(10, 176, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kazu'), n.toFixed(0) + t('kai')), rd(t('yuragi'), '±' + yuragi.toFixed(0) + t('kai')), rd(t('sotai'), (sou * 100).toFixed(1) + '%', sou < .05 ? 'ok' : 'bad')),
        msg(t(sou < .05 ? 's_nagai' : sou > .15 ? 's_mijikai' : 's_futsuu')));
      view.dataset.v = [byou, n.toFixed(0), (sou * 100).toFixed(1)].join(); if (!u) return;
      if (sou < .05) api.done(0); if (byou <= 30) api.done(1);
    }
    draw();
  });

  add('bgsub', (el, t, api) => {
    let haikei = 0.9, u = 0; const view = h('div');
    el.append(slider(t('haikei'), 0, 115, 5, 90, v => (v / 100).toFixed(2) + t('maisec'), v => { haikei = v / 100; u = 1; draw(); }).el, view);
    function draw() {
      const byou = 600, a = 1.2 * byou, b = haikei * byou, shoumi = a - b, gosa = Math.sqrt(a + b);
      const hi = shoumi / gosa;
      const g = svg(480, 170, { 'data-fit': 1, 'aria-label': t('aria') });
      const W = v => Math.max(1, v / 800 * 380);
      [['sokutei', a, 'bxa'], ['haikei2', b, 'bx'], ['shoumi', shoumi, hi >= 3 ? 'bxa' : 'bxr']].forEach(([k, v, cls], i) => {
        const y = 28 + i * 42;
        g.append(txt(10, y + 20, t(k), 's'), box(90, y, W(v), 28, cls), txt(98 + W(v), y + 20, v.toFixed(0) + t('kai'), 's')); });
      g.append(line(90 + W(shoumi) - 0, 112, 90 + W(shoumi), 140, 'lng'),
        txt(90, 164, t('shoumi') + ' = ' + shoumi.toFixed(0) + ' ± ' + gosa.toFixed(0) + t('kai'), 's'), txt(10, 20, '600' + t('byou2') + t('hakaru'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('shoumi'), shoumi.toFixed(0) + ' ± ' + gosa.toFixed(0)), rd(t('hi'), hi.toFixed(1) + t('bai'), hi >= 3 ? 'ok' : 'bad'), rd(t('hantei'), t(hi >= 3 ? 'ieru' : 'ienai'), hi >= 3 ? 'ok' : 'bad')),
        msg(t(hi >= 3 ? 's_wakaru' : hi >= 1 ? 's_bimyou' : 's_muri')));
      view.dataset.v = [haikei.toFixed(2), shoumi.toFixed(0), hi.toFixed(1)].join(); if (!u) return;
      if (hi < 3) api.done(0); if (hi >= 5) api.done(1);
    }
    draw();
  });

  add('hikaku', (el, t, api) => {
    let byou = 60, u = 0; const view = h('div');
    el.append(slider(t('byou'), 30, 3600, 30, 60, v => v < 60 ? v + t('byou2') : (v / 60).toFixed(0) + t('fun'), v => { byou = +v; u = 1; draw(); }).el, view);
    function draw() {
      const RA = 1.00, RB = 1.20;
      const na = RA * byou, nb = RB * byou, sa = nb - na, gosa = Math.sqrt(na + nb), hi = sa / gosa;
      const g = svg(480, 170, { 'data-fit': 1, 'aria-label': t('aria') });
      const X = v => 40 + (v / (RB * byou * 1.35)) * 380;
      [['chiA', na, Math.sqrt(na)], ['chiB', nb, Math.sqrt(nb)]].forEach(([k, v, s], i) => {
        const y = 40 + i * 54;
        g.append(txt(10, y + 18, t(k), 's'), line(X(v - s), y + 14, X(v + s), y + 14, 'lna', { style: 'stroke-width:3' }),
          box(X(v) - 4, y + 10, 8, 8, 'bxa'), txt(X(v), y - 4, v.toFixed(0) + t('kai'), 'm s')); });
      g.append(txt(10, 160, t('setsumei'), 's'), txt(10, 24, t('obi'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('sa'), sa.toFixed(0) + t('kai')), rd(t('hi'), hi.toFixed(1) + t('bai'), hi >= 3 ? 'ok' : 'bad'), rd(t('hantei'), t(hi >= 3 ? 'chigau' : 'ienai'), hi >= 3 ? 'ok' : 'bad')),
        msg(t(hi >= 3 ? 's_ieru' : hi >= 1.5 ? 's_mada' : 's_muri')));
      view.dataset.v = [byou, hi.toFixed(1)].join(); if (!u) return;
      if (hi >= 3) api.done(0); if (byou <= 60) api.done(1);
    }
    draw();
  });
})();
