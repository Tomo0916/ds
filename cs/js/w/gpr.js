/* 技術の紹介「地面の下を、掘らずに見る」：地中レーダー */
(() => {
  const { add, h, svg, txt, box, line, path, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);
  const V = e => 0.3 / Math.sqrt(e);          /* m/ns */

  add('gprhyper', (el, t, api) => {
    let fuka = 0.8, u = 0; const view = h('div'), v = V(4);
    el.append(slider(t('fukasa'), 3, 30, 1, 8, x => (x / 10).toFixed(1) + 'm', x => { fuka = +x / 10; u = 1; draw(); }).el, view);
    function draw() {
      const g = svg(480, 210, { 'data-fit': 1, 'aria-label': t('aria') });
      const X = m => 240 + m / 2 * 200, T = ns => 32 + ns / 46 * 150;       /* 位置 -2〜2m、時間 0〜46ns */
      g.append(line(40, 32, 440, 32, 'ln'), txt(40, 22, t('chijou'), 's'), txt(40, 16, '', 's'));
      let p = '';
      for (let x = -2; x <= 2.001; x += .05) { const ns = 2 * Math.hypot(fuka, x) / v; if (ns > 46) { p = ''; continue; } p += (p ? 'L' : 'M') + X(x).toFixed(1) + ' ' + T(ns).toFixed(1); }
      g.append(path(p, 'lnb', { style: 'fill:none;stroke-width:2.4' }));
      const chou = 2 * fuka / v;
      g.append(box(X(0) - 7, T(chou) - 7, 14, 14, 'bxa'), txt(X(0) + 14, T(chou) + 4, t('chouten'), 's ac'),
        line(40, T(chou), X(0) - 10, T(chou), 'lna', { style: 'stroke-dasharray:3 3' }),
        txt(40, 200, t('yoko'), 's'), txt(440, 200, t('migi'), 'e s'), txt(44, T(chou) - 6, chou.toFixed(1) + 'ns', 's ac'),
        txt(240, 196, t('mannaka'), 'm s'));
      const hiraki = 2 * Math.hypot(fuka, 1) / v - chou;
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('fukasa'), fuka.toFixed(1) + 'm'), rd(t('chouten2'), chou.toFixed(1) + ' ns'), rd(t('hiraki'), '+' + hiraki.toFixed(1) + ' ns', hiraki < 3 ? 'bad' : 'ok')),
        msg(t(fuka >= 2.5 ? 's_fukai' : fuka <= .4 ? 's_asai' : 's_ippan')));
      view.dataset.v = [fuka.toFixed(1), chou.toFixed(1)].join(); if (!u) return;
      if (fuka >= 2.5) api.done(0); if (fuka <= .4) api.done(1);
    }
    draw();
  });

  add('gprsoil', (el, t, api) => {
    const TS = [['4', 'kawaita'], ['9', 'futsuu'], ['20', 'shimetta'], ['81', 'mizu']];
    let e = 4, u = 0; const view = h('div'), mita = new Set([4]), TOKI = 10.7;
    el.append(h('div', { class: 'row' }, pick(TS.map(([k, n]) => [k, t(n)]), '4', x => { e = +x; u = 1; mita.add(e); draw(); }).el), view);
    function draw() {
      const v = V(e), d = TOKI * v / 2, honto = 0.8, zure = Math.abs(d - honto);
      const g = svg(480, 150, { 'data-fit': 1, 'aria-label': t('aria') });
      const Y = m => 30 + m / 1.2 * 96;
      g.append(line(30, 30, 450, 30, 'ln'), txt(30, 22, t('chijou'), 's'),
        box(150, Y(honto) - 9, 180, 18, 'bx'), txt(240, Y(honto) + 5, t('honmono'), 'm s g'),
        box(150, Y(d) - 9, 180, 18, 'bxa'), txt(240, Y(d) + 5, t('keisan'), 'm s ac'),
        txt(30, 140, t('onaji'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('hayasa'), v.toFixed(3) + ' m/ns'), rd(t('fukasa2'), (d * 100).toFixed(0) + ' cm', zure > .2 ? 'bad' : 'ok'), rd(t('zure'), (zure * 100).toFixed(0) + ' cm', zure > .2 ? 'bad' : 'ok')),
        msg(t(e === 4 ? 's_tadashii' : zure > .3 ? 's_ookizure' : 's_sukoshi')));
      view.dataset.v = [e, Math.round(d * 100)].join(); if (!u) return;
      if (zure > .3) api.done(0); if (mita.size >= 3) api.done(1);
    }
    draw();
  });

  add('gprfreq', (el, t, api) => {
    const F = [100, 250, 500, 900, 1500, 2600]; let mhz = 250, u = 0; const view = h('div');
    el.append(slider(t('shuuha'), 0, 5, 1, 1, i => F[+i] + ' MHz', i => { mhz = F[+i]; u = 1; draw(); }).el, view);
    function draw() {
      const v = V(9), atsumi = v * 1000 / mhz / 4, todoku = 1500 / mhz;
      const wakeru = atsumi < .08 && todoku >= .6, mieru = todoku >= 10;
      const g = svg(480, 180, { 'data-fit': 1, 'aria-label': t('aria') });
      const takasa = Math.min(130, Math.log10(todoku + 1) / Math.log10(16) * 130);
      g.append(box(30, 26, 420, takasa, 'bxb'), line(30, 26, 450, 26, 'ln'), txt(30, 18, t('chijou'), 's'),
        txt(446, 26 + takasa - 6, t('todoku'), 'e s'));
      const asa = todoku >= .6;
      [[62, t('kan1')], [82, t('kan2')]].forEach(([y, lab]) => g.append(box(90, y - 8, 120, 16, asa ? 'bxa' : 'bx'), txt(150, y + 5, lab, 'm s' + (asa ? ' ac' : ' g'))));
      g.append(txt(216, 62, '8cm', 's'), txt(216, 80, t('chigai'), 's'));
      if (!wakeru) g.append(box(86, 50, 128, 46, 'bxr'), txt(222, 100, t('kudatsu'), 's r'));
      else g.append(txt(222, 100, t('bunri'), 's ac'));
      g.append(box(300, 132, 130, 16, mieru ? 'bxa' : 'bx'), txt(365, 145, t('fukaikan'), 'm s' + (mieru ? ' ac' : ' g')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('todoku2'), todoku < 1 ? (todoku * 100).toFixed(0) + ' cm' : todoku.toFixed(1) + ' m', mieru ? 'ok' : 'bad'), rd(t('atsumi'), (atsumi * 100).toFixed(0) + ' cm', wakeru ? 'ok' : 'bad'), rd(t('nihon'), t(wakeru ? 'wakeru' : 'wakenai'), wakeru ? 'ok' : 'bad')),
        msg(t(wakeru && !mieru ? 's_takai' : !wakeru && mieru ? 's_hikui' : !asa ? 's_asasugi' : 's_ippan')));
      view.dataset.v = [mhz, Math.round(atsumi * 100), todoku.toFixed(1)].join(); if (!u) return;
      if (wakeru) api.done(0); if (mieru) api.done(1);
    }
    draw();
  });
})();
