/* 講座「流れ作業が、止まるとき」 */
(() => {
  const { add, h, s, svg, txt, box, line, path, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);
  const DAN = ['d0', 'd1', 'd2', 'd3', 'd4'];

  add('forward', (el, t, api) => {
    let saki = 0, u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['0', t('nashi')], ['1', t('ari')]], '0', v => { saki = +v; u = 1; draw(); }).el), view);
    function draw() {
      const machi = saki ? 1 : 3;   // 止まるクロック数
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria') });
      const X = c => 90 + c * 42, Y = i => 46 + i * 40;
      for (let c = 0; c < 9; c++) g.append(txt(X(c) + 18, 36, String(c + 1), 'm s g'));
      [0, 1].forEach(i => {
        const hajime = i === 0 ? 0 : 1 + machi;
        g.append(txt(20, Y(i) + 20, t('mei' + i), 's'));
        DAN.forEach((d, k) => { const c = hajime + k;
          g.append(box(X(c), Y(i), 38, 28, i === 1 && k === 0 && machi ? 'bxr' : 'bxb', 3), txt(X(c) + 19, Y(i) + 19, t(d), 'm s')); });
        if (i === 1 && machi) for (let k = 0; k < machi; k++) g.append(box(X(1 + k), Y(i), 38, 28, 'bxk', 3), txt(X(1 + k) + 19, Y(i) + 19, '—', 'm s g'));
      });
      g.append(txt(20, 152, t('matsu') + '：' + machi + t('kai'), 's' + (machi > 1 ? ' r' : ' ac')),
        txt(20, 176, t(saki ? 'z_ari' : 'z_nashi'), 's'),
        txt(20, 196, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('sakiokuri'), t(saki ? 'ari' : 'nashi')), rd(t('matsu'), machi + t('kai'), machi > 1 ? 'bad' : 'ok')),
        msg(t(saki ? 's_ari' : 's_nashi')));
      view.dataset.v = [saki, machi].join(); if (!u) return;
      if (!saki) api.done(0); if (saki) api.done(1);
    }
    draw();
  });

  add('flush', (el, t, api) => {
    let dan = 5, atari = 1, u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['1', t('atari')], ['0', t('hazure')]], '1', v => { atari = +v; u = 1; draw(); }).el),
      slider(t('dansuu'), 3, 15, 1, 5, v => v + t('dan'), v => { dan = +v; u = 1; draw(); }).el, view);
    function draw() {
      const suteru = atari ? 0 : dan - 1;
      const g = svg(480, 190, { 'data-fit': 1, 'aria-label': t('aria') });
      const W = Math.min(26, 420 / dan);
      g.append(txt(20, 26, t('jiku'), 's'));
      for (let i = 0; i < dan; i++) { const x = 30 + i * (W + 4), sute = !atari && i > 0;
        g.append(box(x, 50, W, 34, sute ? 'bxr' : 'bxa', 3)); }
      g.append(txt(30, 106, t('bunki'), 's ac'),
        txt(20, 134, t('suteru') + '：' + suteru + t('ko'), 's' + (suteru ? ' r' : ' ac')),
        txt(20, 160, t(atari ? 'z_atari' : 'z_hazure'), 's'),
        txt(20, 184, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('dansuu'), dan + t('dan')), rd(t('yosoku'), t(atari ? 'atari' : 'hazure'), atari ? 'ok' : 'bad'), rd(t('suteru'), suteru + t('ko'), suteru > 5 ? 'bad' : '')),
        msg(t(atari ? 's_atari' : dan >= 12 ? 's_fukai' : 's_hazure')));
      view.dataset.v = [dan, atari, suteru].join(); if (!u) return;
      if (!atari && dan >= 12) api.done(0); if (atari) api.done(1);
    }
    draw();
  });

  add('depth', (el, t, api) => {
    let dan = 10, hazure = 10, u = 0; const view = h('div');
    el.append(slider(t('dansuu'), 2, 80, 2, 10, v => v + t('dan'), v => { dan = +v; u = 1; draw(); }).el,
      slider(t('hazure'), 0, 30, 1, 10, v => v + '%', v => { hazure = +v; u = 1; draw(); }).el, view);
    function draw() {
      const B = 0.2, O = 0.02;
      const f = d => 1 / ((1 + B * hazure / 100 * (d - 1)) * (1 / d + O));
      const ima = f(dan);
      let best = 2, bv = 0;
      for (let d = 2; d <= 80; d += 1) { const v = f(d); if (v > bv) { bv = v; best = d; } }
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria') });
      const X = d => 30 + (d - 2) * 5.5;
      const VS = []; for (let d = 2; d <= 80; d += 1) VS.push(f(d));
      const lo = Math.min(...VS), hi = Math.max(...VS);
      const Y = v => 150 - (v - lo) / (hi - lo + 1e-9) * 108;
      let p = '';
      for (let d = 2; d <= 80; d += 1) p += (d === 2 ? 'M' : 'L') + X(d).toFixed(1) + ' ' + Y(f(d)).toFixed(1);
      g.append(line(30, 150, 460, 150, 'ln'), path(p, 'lna', { style: 'fill:none;stroke-width:2.6' }),
        s('circle', { cx: X(dan), cy: Y(ima), r: 6, class: 'fa' }),
        line(X(best), 40, X(best), 150, 'dash'), txt(X(best), 34, t('saikou'), 'm s'),
        txt(20, 26, t('jiku2'), 's'), txt(30, 170, '2' + t('dan'), 's'), txt(450, 170, '80' + t('dan'), 'e s'),
        txt(20, 194, t('hayasa') + '：' + ima.toFixed(1) + '　' + t('saikou') + '：' + best + t('dan'), 's ac'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('dansuu'), dan + t('dan')), rd(t('hayasa'), ima.toFixed(1), ima < bv * 0.8 ? 'bad' : 'ok'), rd(t('saikou'), best + t('dan'))),
        msg(t(hazure === 0 ? 's_zero' : dan > best * 1.6 ? 's_fukasugi' : dan < best * 0.5 ? 's_asasugi' : 's_chikai')));
      view.dataset.v = [dan, hazure, ima.toFixed(1), best].join(); if (!u) return;
      if (dan > best * 1.6) api.done(0); if (hazure === 0) api.done(1);
    }
    draw();
  });
})();
