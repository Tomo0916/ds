/* 講座「線を減らすと、速くなる」 */
(() => {
  const { add, h, s, svg, txt, box, line, path, slider, pick, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);
  const HAYASA = 15.0;

  add('skew', (el, t, api) => {
    let mhz = 100, u = 0; const view = h('div'), SA = [0, 0.3, 0.7, 0.2, 1.0, 0.5, 0.1, 0.8];
    el.append(slider(t('shuuhasuu'), 0, 4, 1, 0, v => [100, 500, 1000, 5000, 10000][+v] + ' MHz', v => { mhz = [100, 500, 1000, 5000, 10000][+v]; u = 1; draw(); }).el, view);
    function draw() {
      const hito = 1e6 / mhz, maxZure = 1.0 / HAYASA * 1000, wari = maxZure / hito * 100;
      const g = svg(480, 190, { 'data-fit': 1, 'aria-label': t('aria') });
      const X0 = 60, W = 300;
      SA.forEach((sa, i) => { const y = 30 + i * 16, zure = sa / HAYASA * 1000, dx = Math.min(100, zure / hito * 300);
        g.append(txt(20, y + 5, t('sen') + (i + 1), 's g'), line(X0, y, X0 + W, y, 'ln'),
          box(X0 + W + dx - 6, y - 5, 12, 10, wari > 50 ? 'bxr' : 'bxa')); });
      g.append(line(X0 + W, 22, X0 + W, 160, 'lng', { style: 'stroke-dasharray:3 3' }), txt(X0 + W, 18, t('yomu'), 'm s g'),
        txt(20, 22, t('parallel'), 's'),
        box(20, 166, 440, 0, 'bx'), txt(20, 178, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('shuuhasuu'), mhz + ' MHz'), rd(t('hito'), Math.round(hito) + ' ps'), rd(t('wari'), Math.round(wari) + '%', wari > 50 ? 'bad' : wari > 20 ? '' : 'ok')),
        msg(t(wari < 10 ? 's_yoyuu' : wari < 50 ? 's_kiwadoi' : 's_dame')));
      view.dataset.v = [mhz, Math.round(wari)].join(); if (!u) return;
      if (wari > 50) api.done(0); if (mhz <= 100) api.done(1);
    }
    draw();
  });

  add('embedclk', (el, t, api) => {
    let on = 0, u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['0', t('nashi')], ['1', t('ari')]], '0', v => { on = +v; u = 1; draw(); }).el), view);
    function draw() {
      const nama = [1, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1];
      const okuru = on ? [1, 0, 1, 1, 0, 1, 0, 0, 1, 0, 0, 1, 0, 1] : nama;
      let saidai = 0, ima = 1; for (let i = 1; i < okuru.length; i++) { if (okuru[i] === okuru[i - 1]) ima++; else ima = 1; saidai = Math.max(saidai, ima); }
      const zure = saidai >= 5;
      const g = svg(480, 190, { 'data-fit': 1, 'aria-label': t('aria') });
      const X0 = 20, W = 440 / okuru.length;
      let p = ''; okuru.forEach((b, i) => { const x = X0 + i * W, y = b ? 48 : 84;
        p += (i ? `L${x} ${y}` : `M${x} ${y}`) + `L${x + W} ${y}`; });
      g.append(path(p, 'lna', { style: 'fill:none;stroke-width:2' }), txt(20, 40, t('shingou'), 's'));
      okuru.forEach((b, i) => { const x = X0 + i * W; g.append(txt(x + W / 2, 104, String(b), 'm s mono g')); });
      /* 受信側の読み取り時刻 */
      for (let i = 0; i < okuru.length; i++) { const x = X0 + (i + 0.5) * W + (zure && i > 7 ? 10 : 0);
        g.append(line(x, 112, x, 126, zure && i > 7 ? 'lnr' : 'lng')); }
      g.append(txt(20, 140, t('yomu2'), 's'),
        box(20, 148, 440, 28, zure ? 'bxr' : 'bxg'), txt(240, 167, t(zere()), 'm s' + (zure ? ' r' : ' g')),
        txt(20, 188, t('setsumei'), 's'));
      function zere() { return zure ? 'zureru' : 'tamotsu'; }
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('fugou'), t(on ? 'ari' : 'nashi')), rd(t('renzoku'), saidai + t('ko'), zure ? 'bad' : 'ok'), rd(t('douki'), t(zere()), zure ? 'bad' : 'ok')),
        msg(t(on ? 's_ari' : 's_nashi')));
      view.dataset.v = [on, saidai].join(); if (!u) return;
      if (!on) api.done(0); if (on) api.done(1);
    }
    draw();
  });

  add('lanes', (el, t, api) => {
    const G = [['g1', 2.5], ['g3', 8], ['g4', 16], ['g5', 32], ['g6', 64]];
    let lane = 1, gi = 2, u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick(G.map((g, i) => [String(i), t(g[0])]), '2', v => { gi = +v; u = 1; draw(); }).el),
      slider(t('lane'), 0, 4, 1, 0, v => '×' + [1, 2, 4, 8, 16][+v], v => { lane = [1, 2, 4, 8, 16][+v]; u = 1; draw(); }).el, view);
    function draw() {
      const gts = G[gi][1], gbps = gts * lane * (128 / 130), gbs = gbps / 8;
      const g = svg(480, 180, { 'data-fit': 1, 'aria-label': t('aria') });
      const sp = Math.min(8, 56 / lane);
      for (let i = 0; i < lane; i++) { const y = 34 + i * sp;
        g.append(line(60, y, 400, y, 'lna', { style: 'stroke-width:' + (lane > 8 ? 2 : 3) })); }
      g.append(txt(20, 40, t('lane'), 's'), txt(440, 40, '×' + lane, 'e s ac'),
        box(20, 108, Math.max(4, Math.min(440, gbs / 128 * 440)), 26, gbs > 60 ? 'bxa' : 'bxk'),
        txt(20, 100, t('goukei'), 's'), txt(28 + Math.max(4, Math.min(430, gbs / 128 * 440)), 126, gbs.toFixed(1) + ' GB/s', 's'),
        txt(20, 158, t('setsumei'), 's'), txt(20, 174, t('setsumei2'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('sedai'), t(G[gi][0])), rd(t('lane'), '×' + lane), rd(t('goukei'), gbs.toFixed(1) + ' GB/s', gbs > 30 ? 'ok' : '')),
        msg(t(gbs > 60 ? 's_ooi' : gbs > 10 ? 's_chuu' : 's_sukunai')));
      view.dataset.v = [gi, lane, gbs.toFixed(1)].join(); if (!u) return;
      if (lane >= 16) api.done(0); if (gi >= 4) api.done(1);
    }
    draw();
  });
})();
