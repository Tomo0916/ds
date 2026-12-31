/* 技術の紹介「手術を支えるロボット」 */
(() => {
  const { add, h, s, svg, txt, line, path, slider } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);
  const FS = 200, HZ = 9;

  add('tremor', (el, t, api) => {
    let ai = 5, u = 0; const view = h('div');
    const alpha = () => [1, .5, .3, .2, .12, .08, .05, .03, .02][ai];
    el.append(slider(t('tsuyosa'), 0, 8, 1, 5, v => [1, .5, .3, .2, .12, .08, .05, .03, .02][+v], v => { ai = +v; u = 1; draw(); }).el, view);
    function draw() {
      const a = alpha(); let y = 0; const nerai = [], nama = [], deta = [];
      for (let i = 0; i < 3 * FS; i++) { const tt = i / FS, ne = Math.min(1, tt / 1), x = ne + .3 * Math.sin(6.28319 * HZ * tt); y += a * (x - y); nerai.push(ne); nama.push(x); deta.push(y); }
      let zure = 0; for (let i = Math.floor(1.5 * FS); i < deta.length; i++) zure = Math.max(zure, Math.abs(deta[i] - nerai[i]));
      const okure = (1 / a - 1) / FS * 1000;
      const g = svg(480, 150, { 'data-fit': 1, 'aria-label': t('aria') }), X = i => 30 + i / (3 * FS) * 420, Y = v => 120 - v * 70;
      const mk = (arr, cls, w) => { let d = ''; arr.forEach((v, i) => { if (i % 2) return; d += (d ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1); }); return path(d, cls, { style: 'fill:none;stroke-width:' + w }); };
      g.append(mk(nama, 'lns', 1.2), mk(nerai, 'lng', 1.6), mk(deta, 'lnb', 2.2), line(30, 128, 450, 128, 'ln'),
        txt(30, 16, t('aosen'), 's bl'), txt(30, 32, t('hairo'), 's'), txt(30, 146, t('byou'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('nokoru'), Math.round(zure * 1000) + ' µm', zure * 1000 > 100 ? 'bad' : 'ok'), rd(t('okure'), Math.round(okure) + ' ms', okure > 100 ? 'bad' : 'ok')),
        msg(t(zure * 1000 > 100 ? 's_furueru' : okure > 100 ? 's_okureru' : 's_yoi')));
      view.dataset.v = [a, Math.round(zure * 1000), Math.round(okure)].join(); if (!u) return;
      if (zure * 1000 <= 100 && okure <= 100) api.done(0); if (okure > 100) api.done(1);
    }
    draw();
  });

  add('scaling', (el, t, api) => {
    let hi = 5, u = 0; const view = h('div');
    el.append(slider(t('hiritsu'), 1, 10, 1, 5, v => v + ':1', v => { hi = +v; u = 1; draw(); }).el, view);
    function draw() {
      const teugoki = 60, sakitan = teugoki / hi, furue = 300 / hi, hani = 40 * hi;   /* 手の震え300µm、先端の可動域40mm */
      const g = svg(480, 140, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(30, 24, t('tenougoki'), 's'), s('rect', { x: 30, y: 32, width: teugoki * 3, height: 20, class: 'fa' }), txt(34 + teugoki * 3, 48, teugoki + ' mm', 's'),
        txt(30, 78, t('sakitan'), 's'), s('rect', { x: 30, y: 86, width: Math.max(2, sakitan * 3), height: 20, class: 'fg' }), txt(34 + sakitan * 3, 102, sakitan.toFixed(1) + ' mm', 's'),
        txt(30, 132, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('nokoru'), Math.round(furue) + ' µm', furue < 60 ? 'ok' : ''), rd(t('ugokasu'), hani + ' mm', hani > 300 ? 'bad' : 'ok')),
        msg(t(hi === 1 ? 's_ittai' : hani > 300 ? 's_hirosugi' : 's_yoi')));
      view.dataset.v = [hi, Math.round(furue), hani].join(); if (!u) return;
      if (hi >= 5 && furue < 60) api.done(0); if (hani > 300) api.done(1);
    }
    draw();
  });

  add('telelag', (el, t, api) => {
    let km = 300, u = 0; const view = h('div'), C = 299792458, KIKI = 40;
    el.append(slider(t('kyori'), 0, 20000, 500, 300, v => (+v).toLocaleString() + ' km', v => { km = +v; u = 1; draw(); }).el, view);
    function draw() {
      const hikari = km * 1000 / (C * .67) * 2 * 1000, zen = hikari + KIKI;
      const g = svg(480, 120, { 'data-fit': 1, 'aria-label': t('aria') }), W = v => Math.min(400, v / 250 * 400);
      g.append(s('rect', { x: 40, y: 40, width: Math.max(2, W(KIKI)), height: 26, class: 'fa' }), txt(40 + W(KIKI) / 2, 58, W(KIKI) > 50 ? t('kiki') : '', 'm s inv'),
        s('rect', { x: 40 + W(KIKI), y: 40, width: Math.max(2, W(hikari)), height: 26, class: zen > 150 ? 'fr' : 'fg' }), txt(40 + W(KIKI) + W(hikari) / 2, 58, W(hikari) > 50 ? t('hikari') : '', 'm s inv'),
        line(40 + W(150), 32, 40 + W(150), 74, 'lnr', { style: 'stroke-dasharray:3 3' }), txt(40 + W(150), 28, t('genkai'), 'm s r'),
        txt(40, 96, t('setsumei'), 's'), txt(40, 114, t('setsumei2'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('oufuku'), Math.round(zen) + ' ms', zen > 150 ? 'bad' : 'ok'), rd(t('hikariobun'), Math.round(hikari) + ' ms')),
        msg(t(zen > 150 ? 's_muri' : km >= 5000 ? 's_tooi' : 's_chikai')));
      view.dataset.v = [km, Math.round(zen)].join(); if (!u) return;
      if (zen > 150) api.done(0); if (km >= 5000 && zen <= 150) api.done(1);
    }
    draw();
  });
})();
