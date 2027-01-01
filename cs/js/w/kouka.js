/* 講座「差があるのと、差が大きいのは別」 */
(() => {
  const { add, h, s, svg, txt, box, line, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);
  const Phi = x => { const t = 1 / (1 + 0.2316419 * Math.abs(x)), d = 0.3989423 * Math.exp(-x * x / 2);
    const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
    return x > 0 ? 1 - p : p; };

  add('ninzuu', (el, t, api) => {
    const N = [50, 100, 400, 1000, 4000, 10000, 40000];
    let i = 1, u = 0; const view = h('div');
    el.append(slider(t('hito'), 0, 6, 1, 1, v => N[+v].toLocaleString('en-US') + t('nin'), v => { i = +v; u = 1; draw(); }).el, view);
    function draw() {
      const n = N[i], z = 0.5 / (10 * Math.sqrt(2 / n)), p = 2 * (1 - Phi(z)), yuui = p < 0.05;
      const g = svg(480, 196, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 18, t('jiku'), 's'));
      const X = 180, W = 250;
      g.append(txt(20, 52, t('r_sa'), 's g'), txt(X, 52, '0.5', 's'), txt(470, 52, t('kawaranai'), 's e g'));
      g.append(txt(20, 92, t('r_d'), 's g'), txt(X, 92, '0.05', 's'), txt(470, 92, t('kawaranai'), 's e g'));
      g.append(txt(20, 132, t('r_p'), 's g'), box(X, 118, Math.max(3, W * Math.min(1, p)), 20, yuui ? 'bxr' : 'bxb', 3), txt(470, 132, p < 0.0001 ? '0.0001' + t('miman') : p.toFixed(4), 's e ' + (yuui ? 'r' : '')));
      g.append(line(X + W * 0.05, 126, X + W * 0.05, 144, 'lnr'), txt(X + W * 0.05, 158, '5%', 'm s g'));
      g.append(txt(20, 178, t(yuui ? 'd_yuui' : 'd_nashi'), 's ' + (yuui ? 'r' : 'g')));
      g.append(txt(20, 194, t('memo'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('r_p'), p < 0.0001 ? '0.0001' + t('miman') : p.toFixed(4), yuui ? 'r' : ''), rd(t('r_d'), '0.05')),
        msg(t(n >= 10000 ? 's_ooi' : yuui ? 's_sakai' : 's_sukunai')));
      view.dataset.v = [n, p.toFixed(4)].join(); if (!u) return;
      if (n >= 10000) api.done(0); if (n <= 100) api.done(1);
    }
    draw();
  });

  add('kasanari', (el, t, api) => {
    let d = 0.8, u = 0; const view = h('div');
    el.append(slider(t('kouka'), 1, 20, 1, 8, v => (+v / 10).toFixed(1), v => { d = +v / 10; u = 1; draw(); }).el, view);
    function draw() {
      const kasa = 2 * Phi(-d / 2) * 100;
      const nm = d < 0.2 ? 'n_mu' : d < 0.5 ? 'n_sho' : d < 0.8 ? 'n_chu' : d < 1.4 ? 'n_dai' : 'n_kyo';
      const g = svg(480, 192, { 'data-fit': 1, 'aria-label': t('aria2') });
      g.append(txt(20, 18, t('jiku2'), 's'));
      const XM = 240, Y0 = 130, SC = 52, H = 86;
      [[-d / 2, 'lnb'], [d / 2, 'lna']].forEach(([m, cls]) => {
        const pts = []; for (let x = -3.4; x <= 3.4; x += 0.1) pts.push(`${XM + (x) * SC},${Y0 - H * Math.exp(-(x - m) * (x - m) / 2)}`);
        g.append(s('polyline', { points: pts.join(' '), class: cls, style: 'fill:none' })); });
      g.append(line(20, Y0, 460, Y0, 'lns'));
      g.append(txt(20, 152, t('r_kasa') + ' ' + kasa.toFixed(0) + '%', 's ac'), txt(250, 152, t('r_yobi') + ' ' + t(nm), 's'));
      g.append(txt(20, 176, t('memo2'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kouka'), d.toFixed(1)), rd(t('r_kasa'), kasa.toFixed(0) + '%')),
        msg(t(d >= 1.4 ? 's2_kyo' : d >= 0.8 ? 's2_dai' : d < 0.2 ? 's2_mu' : 's2_chu')));
      view.dataset.v = [d.toFixed(1), kasa.toFixed(0)].join(); if (!u) return;
      if (d >= 1.4) api.done(0); if (d < 0.2) api.done(1);
    }
    draw();
  });

  add('futatsu2', (el, t, api) => {
    const S = { a: [0.05, 0.02, 0.08], b: [0.80, -0.10, 1.70] };
    let k = 'a', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['a', t('k_a')], ['b', t('k_b')]], 'a', v => { k = v; u = 1; draw(); }).el), view);
    function draw() {
      const [c, lo, hi] = S[k], yuui = lo > 0;
      const g = svg(480, 192, { 'data-fit': 1, 'aria-label': t('aria3') });
      g.append(txt(20, 18, t('jiku3'), 's'));
      const X = 60, W = 380, MIN = -0.4, MAX = 2.0, sc = v => X + W * (v - MIN) / (MAX - MIN);
      g.append(line(X, 120, X + W, 120, 'lns'));
      [-0.4, 0, 0.5, 1, 1.5, 2].forEach(v => g.append(line(sc(v), 120, sc(v), 126, 'lns'), txt(sc(v), 142, v.toFixed(1), 'm s g')));
      g.append(line(sc(0), 44, sc(0), 120, 'dash'), txt(sc(0), 38, t('zero'), 'm s g'));
      g.append(line(sc(lo), 82, sc(hi), 82, yuui ? 'lna' : 'lnr'));
      g.append(line(sc(lo), 74, sc(lo), 90, yuui ? 'lna' : 'lnr'), line(sc(hi), 74, sc(hi), 90, yuui ? 'lna' : 'lnr'));
      g.append(s('circle', { cx: sc(c), cy: 82, r: 4, class: yuui ? 'bxa' : 'bxr' }));
      g.append(txt(20, 168, t(yuui ? 'd_yuui2' : 'd_nashi2'), 's ' + (yuui ? 'ac' : 'r')));
      g.append(txt(20, 188, t('memo3'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('r_chuu'), c.toFixed(2)), rd(t('r_yuui'), t(yuui ? 'yes' : 'no'), yuui ? 'ac' : 'r')),
        msg(t('s3_' + k)));
      view.dataset.v = [k, yuui ? 1 : 0].join(); if (!u) return;
      if (k === 'b') api.done(0); else api.done(1);
    }
    draw();
  });
})();
