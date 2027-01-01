/* 講座「対数は、けたを数えている」 */
(() => {
  const { add, h, svg, txt, box, line, path, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);
  const KETA = v => v >= 1e8 ? (v / 1e8) + '億' : v >= 1e4 ? (v / 1e4) + '万' : String(v);

  add('keta', (el, t, api) => {
    let e = 3, u = 0; const view = h('div');
    el.append(slider(t('kazu'), 0, 9, 1, 3, v => KETA(Math.pow(10, v)), v => { e = +v; u = 1; draw(); }).el, view);
    function draw() {
      const n = Math.pow(10, e), l10 = e, l2 = e * Math.log2(10), keta = e + 1;
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 18, t('jiku'), 's'));
      const X = 150, W = 300;
      g.append(txt(20, 46, t('futsuu'), 's g'), box(X, 32, Math.max(2, W * n / 1e9), 18, 'bxb', 3), txt(470, 46, KETA(n), 's e'));
      g.append(txt(20, 88, t('taisuu'), 's g'), box(X, 74, Math.max(2, W * e / 9), 18, 'bxa', 3), txt(470, 88, l10.toFixed(0), 's e'));
      for (let i = 0; i <= 9; i++) g.append(line(X + W * i / 9, 94, X + W * i / 9, 99, 'lns'));
      const rows = [[t('r_keta'), String(keta)], [t('r_10'), l10.toFixed(0)], [t('r_2'), l2.toFixed(1)]];
      rows.forEach((r, i) => g.append(txt(20, 130 + i * 22, r[0], 's g'), txt(300, 130 + i * 22, r[1], 's e ac')));
      g.append(txt(20, 196, t('memo'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('r_10'), l10.toFixed(0)), rd(t('r_2'), l2.toFixed(1))),
        msg(t(e === 0 ? 's_ichi' : e >= 8 ? 's_ookii' : 's_futsuu')));
      view.dataset.v = [e, l2.toFixed(1)].join(); if (!u) return;
      if (e >= 8) api.done(0); if (e === 0) api.done(1);
    }
    draw();
  });

  add('memori', (el, t, api) => {
    const V = [3, 25, 180, 2400, 31000, 420000];
    let k = 'futsuu', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['futsuu', t('k_futsuu')], ['log', t('k_log')]], 'futsuu', v => { k = v; u = 1; draw(); }).el), view);
    function draw() {
      const lg = k === 'log';
      const g = svg(480, 212, { 'data-fit': 1, 'aria-label': t('aria2') });
      g.append(txt(20, 18, t('jiku2'), 's'));
      const X = 120, W = 330, mx = 500000;
      const sc = v => lg ? W * Math.log10(v) / Math.log10(mx) : W * v / mx;
      V.forEach((v, i) => {
        const y = 32 + i * 26;
        g.append(txt(20, y + 12, KETA(v), 's g'), box(X, y, Math.max(2, sc(v)), 14, lg ? 'bxg' : 'bxb', 3));
      });
      if (lg) [1, 10, 100, 1000, 10000, 100000].forEach(v => g.append(line(X + sc(v), 28, X + sc(v), 190, 'lns dash'), txt(X + sc(v), 204, KETA(v), 'm s g')));
      else [0, 250000, 500000].forEach(v => g.append(txt(X + sc(Math.max(v, 1)), 204, KETA(v), 'm s g')));
      g.append(txt(20, 200, t(lg ? 'h_log' : 'h_futsuu'), 's' + (lg ? ' ac' : ' r')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('mieru'), t(lg ? 'zenbu' : 'ue3'), lg ? 'ok' : 'bad')),
        msg(t(lg ? 's2_log' : 's2_futsuu')));
      view.dataset.v = [k].join(); if (!u) return;
      if (lg) api.done(0); else api.done(1);
    }
    draw();
  });

  add('magaru', (el, t, api) => {
    const K = ['tashi', 'kake', 'beki'];
    const F = { tashi: x => 40 + 60 * x, kake: x => 40 * Math.pow(2.6, x), beki: x => 40 * Math.pow(x + 1, 2.2) };
    let k = 'tashi', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick(K.map(x => [x, t('f_' + x)]), 'tashi', v => { k = v; u = 1; draw(); }).el), view);
    function draw() {
      const f = F[k], mx = f(6), massugu = k === 'kake';
      const g = svg(480, 212, { 'data-fit': 1, 'aria-label': t('aria3') });
      g.append(txt(20, 18, t('jiku3'), 's'));
      const H = 110, Y = 34;
      [[20, 0], [260, 1]].forEach(([X0, lg]) => {
        const W = 190;
        const py = v => Y + H - H * (lg ? Math.log10(Math.max(v, 1)) / Math.log10(mx) : v / mx);
        let d = '';
        for (let x = 0; x <= 6; x += 0.1) d += (x ? ' L ' : 'M ') + (X0 + W * x / 6).toFixed(1) + ' ' + py(f(x)).toFixed(1);
        g.append(line(X0, Y + H, X0 + W, Y + H, 'ln'), line(X0, Y, X0, Y + H, 'ln'),
          path(d, lg && massugu ? 'lna' : lg ? 'lnr' : 'lns'),
          txt(X0 + W / 2, Y + H + 20, t(lg ? 'g_log' : 'g_futsuu'), 'm s' + (lg && massugu ? ' ac' : ' g')));
      });
      g.append(txt(20, 190, t('h_' + k), 's' + (massugu ? ' ac' : '')), txt(20, 208, t('memo3'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('g_log'), t(massugu ? 'massugu' : 'magaru2'), massugu ? 'ok' : '')),
        msg(t('s3_' + k)));
      view.dataset.v = [k].join(); if (!u) return;
      if (k === 'kake') api.done(0); if (k === 'beki') api.done(1);
    }
    draw();
  });
})();
