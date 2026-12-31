/* 技術の紹介「サーバーを冷やす」：データセンターの熱 */
(() => {
  const { add, h, s, svg, txt, line, slider } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, m);
  const GAIKI = [5.8, 6.5, 9.8, 15.0, 19.6, 22.9, 26.9, 28.1, 24.6, 19.1, 13.7, 8.6], IT = 1000, FAN = 60;
  const reitouki = soto => 220 + 9 * Math.max(0, soto - 20);
  const hiyasu = (heikin, settei) => { const w = Math.min(1, Math.max(0, (settei - 5 - (heikin - 5)) / 10)); return [w * FAN + (1 - w) * reitouki(heikin), w]; };

  add('pueview', (el, t, api) => {
    let pue = 1.6, u = 0; const view = h('div');
    el.append(slider(t('pue'), 1.05, 2.2, .05, 1.6, v => (+v).toFixed(2), v => { pue = +v; u = 1; draw(); }).el, view);
    function draw() {
      const soto = IT * (pue - 1), zen = IT + soto, den = zen * 24 * 365 / 1000 * 20000 / 1e4; /* 1kWh=20円、万円 */
      const g = svg(480, 120, { 'data-fit': 1, 'aria-label': t('aria') }), W = 420, sc = W / (IT * 2.2);
      g.append(s('rect', { x: 30, y: 36, width: IT * sc, height: 30, class: 'fa' }), txt(30 + IT * sc / 2, 56, t('server'), 'm s inv'),
        s('rect', { x: 30 + IT * sc, y: 36, width: Math.max(2, soto * sc), height: 30, class: soto > IT * .4 ? 'fr' : 'fg' }),
        txt(30 + IT * sc + soto * sc / 2, 56, soto > 180 ? t('reikyaku') : '', 'm s inv'),
        txt(30, 26, t('zentai'), 's'), txt(30, 92, t('wake', { n: Math.round((1 - 1 / pue) * 100) }), 's'), txt(30, 112, t('reiki', { n: Math.round(soto) }), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('pue'), pue.toFixed(2), pue < 1.3 ? 'ok' : 'bad'), rd(t('denki'), Math.round(den).toLocaleString() + t('manen'), pue > 1.5 ? 'bad' : '')),
        msg(t(pue >= 1.8 ? 's_warui' : pue <= 1.2 ? 's_yoi' : 's_futsuu')));
      view.dataset.v = [pue.toFixed(2), Math.round(soto)].join(); if (!u) return;
      if (pue >= 1.9) api.done(0); if (pue <= 1.15) api.done(1);
    }
    draw();
  });

  add('freecool', (el, t, api) => {
    let settei = 22, u = 0; const view = h('div');
    el.append(slider(t('settei'), 18, 30, 1, 22, v => v + '℃', v => { settei = +v; u = 1; draw(); }).el, view);
    function draw() {
      const tsuki = GAIKI.map(g => hiyasu(g, settei)), hei = tsuki.reduce((a, q) => a + q[0], 0) / 12, wari = tsuki.reduce((a, q) => a + q[1], 0) / 12;
      const g = svg(480, 140, { 'data-fit': 1, 'aria-label': t('aria') });
      tsuki.forEach((q, i) => { const x = 30 + i * 35, hgt = q[0] / 320 * 80;
        g.append(s('rect', { x, y: 104 - hgt, width: 24, height: Math.max(2, hgt), class: q[1] > .6 ? 'fg' : q[1] > .2 ? 'fa' : 'fr' }), txt(x + 12, 120, i + 1, 'm s'), txt(x + 12, 100 - hgt, Math.round(q[0]), 'm s')); });
      g.append(line(30, 104, 450, 104, 'ln'), txt(30, 20, t('tate'), 's'), txt(30, 136, t('tsuki'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('soufuu'), Math.round(wari * 100) + '%', wari > .6 ? 'ok' : ''), rd(t('heikin'), Math.round(hei) + ' kW'), rd(t('pue'), ((IT + hei) / IT).toFixed(2), (IT + hei) / IT < 1.15 ? 'ok' : '')),
        msg(t(settei >= 27 ? 's_takai' : settei <= 19 ? 's_hikui' : 's_futsuu')));
      view.dataset.v = [settei, Math.round(hei), Math.round(wari * 100)].join(); if (!u) return;
      if (settei >= 27 && wari > .65) api.done(0); if (settei <= 19) api.done(1);
    }
    draw();
  });

  add('dcmargin', (el, t, api) => {
    let settei = 22, u = 0; const view = h('div'), C = 20000, GEN = 35;  /* 20000 kJ/K、35℃で危ない */
    el.append(slider(t('settei'), 18, 30, 1, 22, v => v + '℃', v => { settei = +v; u = 1; draw(); }).el, view);
    function draw() {
      const byou = C * (GEN - settei) / IT, kijun = IT + GAIKI.map(g => hiyasu(g, 22)[0]).reduce((a, b) => a + b, 0) / 12;
      const ima = IT + GAIKI.map(g => hiyasu(g, settei)[0]).reduce((a, b) => a + b, 0) / 12, setsu = (1 - ima / kijun) * 100;
      const g = svg(480, 130, { 'data-fit': 1, 'aria-label': t('aria') }), X = q => 30 + q / 360 * 400;
      g.append(s('rect', { x: 30, y: 40, width: 400, height: 26, class: 'bxs' }), s('rect', { x: 30, y: 40, width: Math.min(400, X(byou) - 30), height: 26, class: byou < 180 ? 'fr' : 'fg' }),
        line(X(180), 32, X(180), 74, 'lnr', { style: 'stroke-dasharray:3 3' }), txt(X(180), 28, t('mokuhyou'), 'm s r'),
        txt(30, 92, t('setsumei'), 's'), txt(30, 112, t('setsumei2'), 's'), txt(30, 20, t('tate'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('yoyuu'), Math.round(byou) + t('byou'), byou < 180 ? 'bad' : 'ok'), rd(t('setsuden'), setsu.toFixed(1) + '%', setsu > 0 ? 'ok' : '')),
        msg(t(byou < 180 ? 's_abunai' : settei <= 19 ? 's_muda' : 's_balance')));
      view.dataset.v = [settei, Math.round(byou), setsu.toFixed(1)].join(); if (!u) return;
      if (byou < 180) api.done(0); if (settei >= 20 && byou >= 180 && setsu > 0) api.done(1);
    }
    draw();
  });
})();
