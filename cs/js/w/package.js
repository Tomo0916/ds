/* 技術紹介「チップを、外の世界につなぐ」 */
(() => {
  const { add, h, svg, txt, box, line, path, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);
  const KETA = v => v >= 100000000 ? (v / 100000000).toFixed(0) + '億' : v >= 10000 ? (v / 10000).toFixed(0) + '万' : String(Math.round(v));

  add('fuchi', (el, t, api) => {
    let n = 8, u = 0; const view = h('div');
    el.append(slider(t('ichihen'), 4, 24, 1, 8, v => v + ' ' + t('ko'), v => { n = +v; u = 1; draw(); }).el, view);
    function draw() {
      const mawari = 4 * n - 4, men = n * n, bai = men / mawari;
      const g = svg(480, 212, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 18, t('jiku'), 's'));
      const S = 104, P = S / n;
      [[24, t('k_mawari'), 1], [260, t('k_men'), 0]].forEach(([X, lab, only]) => {
        g.append(box(X, 30, S, S, 'bx', 3), txt(X + S / 2, 150, lab, 'm s g'));
        for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
          const fuchi = i === 0 || j === 0 || i === n - 1 || j === n - 1;
          if (only && !fuchi) continue;
          const d = Math.max(1.6, P * 0.34);
          g.append(box(X + P * j + P / 2 - d, 30 + P * i + P / 2 - d, d * 2, d * 2, only ? 'bxa' : 'bxg', d));
        }
        g.append(txt(X + S / 2, 172, (only ? mawari : men) + ' ' + t('ko'), 'm' + (only ? ' ac' : '')));
      });
      g.append(txt(20, 200, t('nanbai') + '　' + bai.toFixed(1) + ' ' + t('bai'), 's' + (bai > 3 ? ' ac' : ' g')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('k_mawari'), mawari + ' ' + t('ko')), rd(t('k_men'), men + ' ' + t('ko'), 'ok')),
        msg(t(n <= 5 ? 's_chiisai' : n >= 18 ? 's_ookii' : 's_futsuu')));
      view.dataset.v = [n, mawari, men].join(); if (!u) return;
      if (n >= 18) api.done(0); if (n <= 5) api.done(1);
    }
    draw();
  });

  add('rento', (el, t, api) => {
    let e = 4, p = 67, u = 0; const view = h('div');
    el.append(slider(t('geto'), 3, 8, 1, 4, v => KETA(Math.pow(10, v)), v => { e = +v; u = 1; draw(); }).el,
      slider(t('p'), 40, 100, 1, 67, v => '0.' + v, v => { p = +v; u = 1; draw(); }).el, view);
    function draw() {
      const g10 = Math.pow(10, e), K = 0.63, pp = p / 100, tan = K * Math.pow(g10, pp);
      const hyaku = Math.pow(100, pp), atari = tan / g10 * 10000;
      const g = svg(480, 212, { 'data-fit': 1, 'aria-label': t('aria2') });
      g.append(txt(20, 18, t('jiku2'), 's'));
      const X = 40, W = 400, Y = 32, H = 86, lg = v => Math.log10(v);
      const py = v => Y + H - H * Math.min(lg(Math.max(v, 1)), 8) / 8;
      let d = '';
      for (let x = 3; x <= 8; x += 0.1) { const gg = Math.pow(10, x), tt = K * Math.pow(gg, pp);
        d += (x === 3 ? 'M ' : ' L ') + (X + W * (x - 3) / 5).toFixed(1) + ' ' + py(tt).toFixed(1); }
      g.append(line(X, Y + H, X + W, Y + H, 'ln'));
      let d2 = '';
      for (let x = 3; x <= 8; x += 0.5) { const gg = Math.pow(10, x);
        d2 += (x === 3 ? 'M ' : ' L ') + (X + W * (x - 3) / 5).toFixed(1) + ' ' + py(gg).toFixed(1); }
      g.append(path(d2, 'lns'), path(d, 'lna'));
      const cx = X + W * (e - 3) / 5;
      g.append(line(cx, Y, cx, Y + H, 'lnb'), box(cx - 3, py(tan) - 3, 6, 6, 'bxa', 3));
      [3, 5, 8].forEach(x => g.append(txt(X + W * (x - 3) / 5, Y + H + 16, KETA(Math.pow(10, x)), 'm s g')));
      g.append(txt(20, 150, t('hikaku'), 's g'), txt(20, 170, t('geto') + ' ' + KETA(g10) + '　→　' + t('tanshi') + ' ' + KETA(tan), 's ac'));
      g.append(txt(20, 192, t('hyakubai') + '　' + hyaku.toFixed(1) + ' ' + t('bai'), 's' + (hyaku < 30 ? ' r' : '')),
        txt(20, 210, t('memo'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('tanshi'), KETA(tan)), rd(t('atari'), atari.toFixed(1), atari < 50 ? 'bad' : 'ok')),
        msg(t(pp >= 0.95 ? 's2_ichi' : pp <= 0.5 ? 's2_hikui' : 's2_futsuu')));
      view.dataset.v = [e, p, Math.round(tan)].join(); if (!u) return;
      if (pp <= 0.5) api.done(0); if (pp >= 0.95) api.done(1);
    }
    draw();
  });

  add('tsumaru', (el, t, api) => {
    const K = ['fuyasu', 'hayaku', 'wakeru'];
    const D = { fuyasu: [2, 3, 2], hayaku: [2, 1, 3], wakeru: [3, 2, 3] };
    let k = 'fuyasu', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick(K.map(x => [x, t('t_' + x)]), 'fuyasu', v => { k = v; u = 1; draw(); }).el), view);
    function draw() {
      const v = D[k], nm = ['deguchi', 'kosuto', 'muzukashisa'];
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria3') });
      g.append(txt(20, 18, t('jiku3'), 's'));
      nm.forEach((x, i) => {
        const y = 34 + i * 42;
        g.append(txt(20, y + 12, t('n_' + x), 's g'));
        for (let j = 0; j < 3; j++) g.append(box(300 + j * 56, y, 48, 18, j < v[i] ? (i === 0 ? 'bxg' : v[i] === 3 ? 'bxr' : 'bxa') : 'bxs', 3));
      });
      g.append(txt(20, 172, t('h_' + k), 's ac'), txt(20, 194, t('memo3'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('n_deguchi'), '★'.repeat(v[0])), rd(t('n_kosuto'), '★'.repeat(v[1]), v[1] === 3 ? 'bad' : '')),
        msg(t('s3_' + k)));
      view.dataset.v = [k, v.join()].join(); if (!u) return;
      if (k === 'wakeru') api.done(0); if (k === 'hayaku') api.done(1);
    }
    draw();
  });
})();
