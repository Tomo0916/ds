/* 技術の紹介「間に合うかどうかを、動かさずに確かめる」 */
(() => {
  const { add, h, s, svg, txt, box, line, slider, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);
  const CLKQ = 80, SETUP = 50;   /* ピコ秒 */

  add('slack', (el, t, api) => {
    let dan = 4, ghz = 2, u = 0; const view = h('div');
    el.append(slider(t('dan'), 1, 10, 1, 4, v => v + t('dan2'), v => { dan = +v; u = 1; draw(); }).el,
      slider(t('ghz'), 0.5, 4, 0.5, 2, v => v + ' GHz', v => { ghz = +v; u = 1; draw(); }).el, view);
    function draw() {
      const ronri = dan * 120, okure = CLKQ + ronri + SETUP, shuuki = Math.round(1000 / ghz), yoyuu = shuuki - okure;
      const g = svg(480, 192, { 'data-fit': 1, 'aria-label': t('aria') });
      const X = v => Math.min(440, v * 0.34);
      g.append(txt(20, 30, t('shuuki') + '：' + shuuki + ' ps', 's'), box(20, 38, X(shuuki), 20, 'bx', 3),
        txt(20, 86, t('okure') + '：' + okure + ' ps', 's'),
        box(20, 94, X(CLKQ), 20, 'bxs', 3), box(20 + X(CLKQ), 94, X(ronri), 20, 'bxa', 3), box(20 + X(CLKQ + ronri), 94, X(SETUP), 20, 'bxb', 3),
        txt(20, 136, t('uchiwake'), 's g'),
        txt(20, 160, t('yoyuu') + '：' + (yoyuu >= 0 ? '+' : '') + yoyuu + ' ps　' + t(yoyuu >= 0 ? 'maniau' : 'maniawanai'), 's' + (yoyuu >= 0 ? ' ac' : ' r')),
        txt(20, 180, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('shuuki'), shuuki + ' ps'), rd(t('okure'), okure + ' ps'), rd(t('yoyuu'), (yoyuu >= 0 ? '+' : '') + yoyuu + ' ps', yoyuu >= 0 ? 'ok' : 'bad')),
        msg(t(yoyuu < 0 ? 's_dame' : yoyuu < 100 ? 's_girigiri' : 's_yoyuu')));
      view.dataset.v = [dan, ghz, yoyuu].join(); if (!u) return;
      if (yoyuu < 0) api.done(0); if (yoyuu >= 0 && dan >= 3) api.done(1);
    }
    draw();
  });

  add('longest', (el, t, api) => {
    const K = [['k0', 3], ['k1', 5], ['k2', 6]];
    let pipe = 0, u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['0', t('sonomama')], ['1', t('wakeru')]], '0', v => { pipe = +v; u = 1; draw(); }).el), view);
    function draw() {
      const D = K.map(([na, d]) => [na, pipe ? Math.ceil(d / 2) : d]);
      const saidai = Math.max(...D.map(x => x[1])), okure = CLKQ + saidai * 120 + SETUP, ghz = Math.round(1000 / okure * 100) / 100;
      const g = svg(480, 170, { 'data-fit': 1, 'aria-label': t('aria') });
      D.forEach(([na, d], j) => { const y = 34 + j * 34, w = d * 46, saicho = d === saidai;
        g.append(txt(20, y + 17, t(na), 's'), box(150, y, w, 22, saicho ? 'bxr' : 'bxa', 3), txt(156 + w, y + 17, (d * 120) + ' ps', 's' + (saicho ? ' r' : ' g'))); });
      g.append(txt(20, 26, t('keiro'), 's'),
        txt(20, 150, t('saicho') + '：' + (saidai * 120) + ' ps　' + t('jougen') + '：' + ghz.toFixed(2) + ' GHz', 's ac'),
        txt(20, 170, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('saicho'), (saidai * 120) + ' ps'), rd(t('jougen'), ghz.toFixed(2) + ' GHz', pipe ? 'ok' : ''), rd(t('dankai'), pipe ? '2' : '1')),
        msg(t(pipe ? 's_wake' : 's_sono')));
      view.dataset.v = [pipe, saidai, ghz].join(); if (!u) return;
      if (pipe) api.done(0); if (!pipe) api.done(1);
    }
    draw();
  });

  add('corner', (el, t, api) => {
    let ondo = 25, denatsu = 1.0, u = 0; const view = h('div');
    el.append(slider(t('ondo'), -20, 110, 10, 25, v => v + ' ℃', v => { ondo = +v; u = 1; draw(); }).el,
      slider(t('denatsu'), 0.8, 1.2, 0.05, 1.0, v => (+v).toFixed(2) + ' V', v => { denatsu = +v; u = 1; draw(); }).el, view);
    function draw() {
      const base = 650, k = (1 + (ondo - 25) * 0.0012) * Math.pow(1.0 / denatsu, 1.6);
      const okure = Math.round(base * k), shuuki = 800, yoyuu = shuuki - okure;
      const g = svg(480, 190, { 'data-fit': 1, 'aria-label': t('aria') });
      const X = v => Math.min(420, v * 0.45);
      g.append(txt(20, 30, t('shuuki') + '：' + shuuki + ' ps', 's'), box(20, 38, X(shuuki), 18, 'bx', 3),
        txt(20, 80, t('okure') + '：' + okure + ' ps', 's'), box(20, 88, X(okure), 18, yoyuu >= 0 ? 'bxa' : 'bxr', 3),
        line(20 + X(shuuki), 32, 20 + X(shuuki), 112, 'lnr', { style: 'stroke-dasharray:3 3' }),
        txt(20, 136, t('jouken') + '：' + ondo + ' ℃　' + denatsu.toFixed(2) + ' V', 's'),
        txt(20, 158, t('yoyuu') + '：' + (yoyuu >= 0 ? '+' : '') + yoyuu + ' ps　' + t(yoyuu >= 0 ? 'maniau' : 'maniawanai'), 's' + (yoyuu >= 0 ? ' ac' : ' r')),
        txt(20, 178, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('ondo'), ondo + ' ℃'), rd(t('denatsu'), denatsu.toFixed(2) + ' V'), rd(t('yoyuu'), (yoyuu >= 0 ? '+' : '') + yoyuu + ' ps', yoyuu >= 0 ? 'ok' : 'bad')),
        msg(t(ondo >= 85 && denatsu <= 0.9 ? 's_saiaku' : yoyuu < 0 ? 's_dame' : 's_futsuu')));
      view.dataset.v = [ondo, denatsu, yoyuu].join(); if (!u) return;
      if (yoyuu < 0) api.done(0); if (ondo >= 85 && denatsu <= 0.9) api.done(1);
    }
    draw();
  });
})();
