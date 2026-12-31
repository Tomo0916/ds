/* 講座「電気を、必要な電圧に作り替える」：スイッチング電源 */
(() => {
  const { add, h, svg, txt, box, line, path, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('dcway', (el, t, api) => {
    const NY = 5, SH = 1.8, I = 1;
    let way = 'teikou', u = 0; const view = h('div'), mita = new Set(['teikou']);
    el.append(h('div', { class: 'row' }, pick([['teikou', t('teikou')], ['sw', t('sw')]], way, v => { way = v; u = 1; mita.add(v); draw(); }).el), view);
    function draw() {
      const dasu = SH * I, hairu = way === 'teikou' ? NY * I : dasu / .92, netsu = hairu - dasu, kou = dasu / hairu * 100;
      const g = svg(480, 160, { 'data-fit': 1, 'aria-label': t('aria') });
      const W = p => Math.max(2, p / 5 * 300);
      g.append(txt(30, 36, t('torikomu'), 's'), box(30, 44, W(hairu), 24, 'bx'), txt(30 + W(hairu) + 6, 62, hairu.toFixed(2) + ' W', 's'),
        txt(30, 94, t('dasu'), 's'), box(30, 102, W(dasu), 24, 'bxa'), txt(30 + W(dasu) + 6, 120, dasu.toFixed(1) + ' W', 's ac'),
        box(30 + W(dasu), 102, W(netsu), 24, 'bxr'), txt(30 + W(hairu) + 60, 120, t('netsu') + ' ' + netsu.toFixed(2) + ' W', 's r'),
        txt(30, 150, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kouritsu'), kou.toFixed(0) + '%', kou < 60 ? 'bad' : 'ok'), rd(t('netsu'), netsu.toFixed(2) + ' W', netsu > 1 ? 'bad' : 'ok'), rd(t('nyuuden'), (hairu / NY).toFixed(2) + ' A')),
        msg(t('s_' + way)));
      view.dataset.v = [way, kou.toFixed(0)].join(); if (!u) return;
      if (way === 'sw') api.done(0); if (mita.size >= 2) api.done(1);
    }
    draw();
  });

  add('pwm', (el, t, api) => {
    let duty = 50, u = 0; const view = h('div'), NY = 5;
    el.append(slider(t('duty'), 10, 90, 5, 50, v => v + '%', v => { duty = +v; u = 1; draw(); }).el, view);
    function draw() {
      const shutsu = NY * duty / 100, chikai = Math.abs(shutsu - 1.8) < .15;
      const g = svg(480, 170, { 'data-fit': 1, 'aria-label': t('aria') });
      const Y = v => 100 - v / 6 * 70, T = 80;
      let p = 'M40 ' + Y(0);
      for (let k = 0; k < 5; k++) { const x0 = 40 + k * T, xon = x0 + T * duty / 100;
        p += 'L' + x0 + ' ' + Y(NY) + 'L' + xon.toFixed(1) + ' ' + Y(NY) + 'L' + xon.toFixed(1) + ' ' + Y(0) + 'L' + (x0 + T) + ' ' + Y(0); }
      g.append(path(p, 'lnb', { style: 'fill:none;stroke-width:1.6' }),
        line(40, Y(shutsu), 440, Y(shutsu), 'lna', { style: 'stroke-width:2.4' }), txt(440, Y(shutsu) - 6, t('heikin') + ' ' + shutsu.toFixed(2) + 'V', 'e s ac'),
        line(40, Y(1.8), 440, Y(1.8), 'lnr', { style: 'stroke-dasharray:4 4' }), txt(40, Y(1.8) - 6, t('mokuhyou') + ' 1.8V', 's r'),
        line(40, 100, 440, 100, 'ln'), txt(40, 118, t('jikan'), 's'), txt(40, 16, t('tate'), 's'), txt(40, 142, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('duty'), duty + '%'), rd(t('shutsu'), shutsu.toFixed(2) + ' V', chikai ? 'ok' : ''), rd(t('shiki'), '5V × ' + (duty / 100).toFixed(2))),
        msg(t(chikai ? 's_atari' : duty >= 80 ? 's_takai' : 's_ippan')));
      view.dataset.v = [duty, shutsu.toFixed(2)].join(); if (!u) return;
      if (chikai) api.done(0); if (duty >= 85) api.done(1);
    }
    draw();
  });

  add('namisa', (el, t, api) => {
    const F = [50, 100, 300, 600, 1200, 2400]; let k = 1, u = 0; const view = h('div');
    el.append(slider(t('shuuha'), 0, 5, 1, 1, i => F[+i] + ' kHz', i => { k = +i; u = 1; draw(); }).el, view);
    function draw() {
      const f = F[k], ripple = 300 / f * 1.8, coil = 4700 / f, son = 0.04 + f / 2400 * .9;   /* mV, µH, W */
      const yoi = ripple < 2 && son < .5;
      const g = svg(480, 160, { 'data-fit': 1, 'aria-label': t('aria') });
      /* 出力の波（平均1.8V、リップルの幅） */
      const Y = v => 70 - (v - 1.8) * 9, X = i => 40 + i / 100 * 400;
      let p = ''; for (let i = 0; i <= 100; i++) { const ph = (i / 100 * (f / 50)) % 1;
        p += (p ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(1.8 + (ph < .5 ? ph - .25 : .75 - ph) * ripple / 500).toFixed(1); }
      g.append(path(p, 'lna', { style: 'fill:none;stroke-width:1.8' }), line(40, Y(1.8), 440, Y(1.8), 'lng', { style: 'stroke-dasharray:3 3' }),
        txt(40, 16, t('tate'), 's'), txt(40, 110, t('coil') + ' ' + coil.toFixed(0) + ' µH', 's'),
        box(40, 118, Math.max(3, coil / 94 * 300), 16, 'bxb'), txt(40, 152, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('namisa'), ripple.toFixed(1) + ' mV', ripple >= 2 ? 'bad' : 'ok'), rd(t('coil'), coil.toFixed(0) + ' µH', coil > 50 ? 'bad' : 'ok'), rd(t('son'), son.toFixed(2) + ' W', son >= .5 ? 'bad' : 'ok')),
        msg(t(yoi ? 's_yoi' : ripple >= 2 ? 's_ripple' : 's_son')));
      view.dataset.v = [f, ripple.toFixed(1)].join(); if (!u) return;
      if (yoi) api.done(0); if (son >= .5) api.done(1);
    }
    draw();
  });
})();
