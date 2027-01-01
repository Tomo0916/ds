/* 講座「数を、電圧に戻す」 */
(() => {
  const { add, h, s, svg, txt, box, line, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('omomi2', (el, t, api) => {
    let n = 11, u = 0; const view = h('div');
    el.append(slider(t('atai'), 0, 15, 1, 11, v => v + '', v => { n = +v; u = 1; draw(); }).el, view);
    function draw() {
      const b = [3, 2, 1, 0].map(i => (n >> i) & 1), w = [1 / 2, 1 / 4, 1 / 8, 1 / 16];
      const V = b.reduce((a, x, i) => a + x * w[i], 0);
      const g = svg(480, 212, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 18, t('jiku'), 's'));
      const X = 120, W = 300;
      b.forEach((x, i) => { const y = 36 + i * 30;
        g.append(txt(20, y + 15, t('bit' + i), 's g'), box(X - 34, y, 26, 22, x ? 'bxa' : 'bxs', 3), txt(X - 21, y + 15, x + '', 'm s'));
        g.append(box(X, y, W * w[i], 22, x ? 'bxa' : 'bxs', 3), txt(X + W * w[i] + 10, y + 15, t('w' + i), 's g')); });
      g.append(line(X, 162, X + W, 162, 'lns'));
      g.append(txt(20, 184, t('r_goukei'), 's g'), box(X, 170, W * V, 20, 'bxg', 3), txt(470, 184, (V * 5).toFixed(3) + 'V', 's e ac'));
      g.append(txt(20, 208, t('memo'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('atai'), n + ''), rd(t('r_goukei'), (V * 5).toFixed(3) + 'V', 'ac')),
        msg(t(n === 15 ? 's_max' : n === 0 ? 's_zero' : n >= 8 ? 's_ue' : 's_shita')));
      view.dataset.v = [n, (V * 5).toFixed(3)].join(); if (!u) return;
      if (n >= 14) api.done(0); if (n <= 2) api.done(1);
    }
    draw();
  });

  add('pwmdac', (el, t, api) => {
    let m = 6, u = 0; const view = h('div');
    el.append(slider(t('takai'), 0, 16, 1, 6, v => v + ' / 16', v => { m = +v; u = 1; draw(); }).el, view);
    function draw() {
      const d = m / 16, V = d * 5;
      const g = svg(480, 196, { 'data-fit': 1, 'aria-label': t('aria2') });
      g.append(txt(20, 18, t('jiku2'), 's'));
      const X = 40, W = 400, TOP = 40, BOT = 110, P = W / 2;
      g.append(line(X, BOT, X + W, BOT, 'lns'));
      for (let k = 0; k < 2; k++) { const x0 = X + k * P, xh = x0 + P * d;
        g.append(line(x0, d ? TOP : BOT, xh, d ? TOP : BOT, 'lna'));
        if (d && d < 1) g.append(line(xh, TOP, xh, BOT, 'lna'), line(xh, BOT, x0 + P, BOT, 'lna'), line(x0 + P, BOT, x0 + P, d ? TOP : BOT, 'lna'));
        if (d >= 1) g.append(line(x0, TOP, x0 + P, TOP, 'lna')); }
      const AY = BOT - (BOT - TOP) * d;
      g.append(line(X, AY, X + W, AY, 'lnb'), txt(X + W + 6, AY + 4, t('heikin'), 's ac'));
      g.append(txt(20, TOP + 4, '5V', 'e s g'), txt(20, BOT + 4, '0V', 'e s g'));
      g.append(txt(20, 146, t('r_wariai') + ' ' + m + ' / 16', 's'), txt(250, 146, t('r_deru') + ' ' + V.toFixed(3) + 'V', 's ac'));
      g.append(txt(20, 172, t('d_filter'), 's g'), txt(20, 192, t('memo2'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('r_wariai'), m + ' / 16'), rd(t('r_deru'), V.toFixed(3) + 'V', 'ac')),
        msg(t(m === 0 ? 's2_zero' : m === 16 ? 's2_max' : 's2_futsuu')));
      view.dataset.v = [m, V.toFixed(3)].join(); if (!u) return;
      if (m >= 15) api.done(0); if (m <= 1) api.done(1);
    }
    draw();
  });

  add('kizami', (el, t, api) => {
    let n = 12, u = 0; const view = h('div');
    el.append(slider(t('bitsuu'), 4, 16, 1, 12, v => v + t('bit'), v => { n = +v; u = 1; draw(); }).el, view);
    function draw() {
      const dan = Math.pow(2, n), haba = 12000 / dan, snr = 1.76 + 6.02 * n, clk = dan * 10000 / 1e6;
      const g = svg(480, 196, { 'data-fit': 1, 'aria-label': t('aria3') });
      g.append(txt(20, 18, t('jiku3'), 's'));
      const X = 160, W = 280, sc = v => Math.min(1, Math.max(0.02, (Math.log10(v) + 1) / 4));
      g.append(txt(20, 52, t('r_haba'), 's g'), box(X, 38, W * sc(haba), 20, 'bxa', 3), txt(470, 52, haba.toFixed(3) + 'mV', 's e ac'));
      g.append(txt(20, 92, t('r_clk'), 's g'), box(X, 78, W * sc(clk), 20, 'bxr', 3), txt(470, 92, clk.toFixed(1) + 'MHz', 's e r'));
      g.append(txt(20, 124, t('r_snr') + ' ' + snr.toFixed(1) + 'dB', 's g'), txt(250, 124, t('r_dan') + ' ' + dan.toLocaleString(), 's g'));
      g.append(txt(20, 152, t('d_tore'), 's g'), txt(20, 174, t('d_rei'), 's ac'), txt(20, 192, t('memo3'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('r_haba'), haba.toFixed(3) + 'mV', 'ac'), rd(t('r_clk'), clk.toFixed(1) + 'MHz', 'r')),
        msg(t(n >= 14 ? 's3_ooi' : n <= 6 ? 's3_sukunai' : 's3_futsuu')));
      view.dataset.v = [n, haba.toFixed(3)].join(); if (!u) return;
      if (n >= 14) api.done(0); if (n <= 6) api.done(1);
    }
    draw();
  });
})();
