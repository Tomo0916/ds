/* 講座「小さすぎる信号を、どう読むか」 */
(() => {
  const { add, h, svg, txt, box, line, path, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);
  const KB = 1.380649e-23, TT = 300;

  add('ookiku', (el, t, api) => {
    const S = 10, N1 = 1, N2 = 200;   // 信号 10µV、前の雑音 1µV、後ろの雑音 200µV
    let g10 = 1, u = 0; const view = h('div');
    el.append(slider(t('gain'), 0, 4, 1, 0, v => Math.pow(10, v) + ' ' + t('bai'), v => { g10 = Math.pow(10, +v); u = 1; draw(); }).el, view);
    function draw() {
      const shin = S * g10, zat = Math.sqrt(Math.pow(N1 * g10, 2) + N2 * N2);
      const sn = shin / zat, saikou = S / N1;
      const g = svg(480, 204, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 18, t('jiku'), 's'));
      const lg = v => Math.log10(Math.max(v, 0.01)), X = 170, W = 260, sc = v => Math.max(2, W * (lg(v) + 2) / 7);
      [[t('shingou'), shin, 'bxb'], [t('zatsu'), zat, 'bxr']].forEach((r, i) => {
        const y = 32 + i * 34;
        g.append(txt(20, y + 14, r[0], 's g'), box(X, y, sc(r[1]), 18, r[2], 3),
          txt(470, y + 14, r[1] < 1000 ? r[1].toFixed(1) : (r[1] / 1000).toFixed(1) + 'm', 's e'));
      });
      g.append(txt(20, 116, t('snhi'), 's g'), box(X, 102, Math.max(2, 260 * Math.min(sn, 11) / 11), 18, sn > 5 ? 'bxg' : sn > 1 ? 'bxa' : 'bxr', 3),
        txt(470, 116, sn.toFixed(2), 's e'));
      const lx = X + 260 * saikou / 11;
      g.append(line(lx, 98, lx, 126, 'lns dash'), txt(20, 140, t('genkai') + '　' + saikou.toFixed(0), 's g'));
      g.append(txt(20, 168, t('memo'), 's g'), txt(20, 190, t(g10 >= 100 ? 'h_tsuyoi' : g10 <= 1 ? 'h_makeru' : 'h_tochuu'), 's' + (g10 >= 100 ? ' ac' : ' r')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('gain'), g10 + ' ' + t('bai')), rd(t('snhi'), sn.toFixed(2), sn > 5 ? 'ok' : 'bad')),
        msg(t(g10 <= 1 ? 's_makeru' : g10 >= 100 ? 's_tsuyoi' : 's_tochuu')));
      view.dataset.v = [g10, sn.toFixed(2)].join(); if (!u) return;
      if (g10 <= 1) api.done(0); if (g10 >= 100) api.done(1);
    }
    draw();
  });

  add('semaku', (el, t, api) => {
    let re = 4, be = 3, u = 0; const view = h('div');
    const KETA = v => v >= 1e6 ? (v / 1e6) + 'M' : v >= 1e3 ? (v / 1e3) + 'k' : String(v);
    el.append(slider(t('teikou'), 2, 6, 1, 4, v => KETA(Math.pow(10, v)) + ' Ω', v => { re = +v; u = 1; draw(); }).el,
      slider(t('taiiki'), 0, 6, 1, 3, v => KETA(Math.pow(10, v)) + ' Hz', v => { be = +v; u = 1; draw(); }).el, view);
    function draw() {
      const R = Math.pow(10, re), B = Math.pow(10, be);
      const v = Math.sqrt(4 * KB * TT * R * B), uv = v * 1e6, mitsu = Math.sqrt(4 * KB * TT * R) * 1e9;
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria2') });
      g.append(txt(20, 18, t('jiku2'), 's'));
      const X = 40, W = 400, Y = 30, H = 78;
      let d = '';
      for (let x = 0; x <= 6; x += 0.1) { const bb = Math.pow(10, x), vv = Math.sqrt(4 * KB * TT * R * bb) * 1e6;
        const py = Y + H - H * Math.min(Math.max(Math.log10(vv) + 3, 0), 5) / 5;
        d += (x === 0 ? 'M ' : ' L ') + (X + W * x / 6).toFixed(1) + ' ' + py.toFixed(1); }
      g.append(path(d, 'lna'), line(X, Y + H, X + W, Y + H, 'ln'));
      const cx = X + W * be / 6, cy = Y + H - H * Math.min(Math.max(Math.log10(uv) + 3, 0), 5) / 5;
      g.append(line(cx, Y, cx, Y + H, 'lnb'), box(cx - 3, cy - 3, 6, 6, 'bxa', 3));
      [0, 3, 6].forEach(x => g.append(txt(X + W * x / 6, Y + H + 16, KETA(Math.pow(10, x)) + 'Hz', 'm s g')));
      g.append(txt(20, 142, t('mitsudo') + '　' + mitsu.toFixed(1) + ' nV/√Hz', 's g'),
        txt(20, 162, t('yure2') + '　' + (uv < 0.01 ? (uv * 1000).toFixed(1) + ' nV' : uv.toFixed(3) + ' µV'), 's ac'),
        txt(20, 184, t('memo2'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('mitsudo'), mitsu.toFixed(1) + ' nV'), rd(t('yure2'), uv < 0.01 ? (uv * 1000).toFixed(1) + ' nV' : uv.toFixed(2) + ' µV', uv > 5 ? 'bad' : 'ok')),
        msg(t(be <= 1 ? 's2_semai' : be >= 5 ? 's2_hiroi' : 's2_futsuu')));
      view.dataset.v = [re, be, uv.toFixed(3)].join(); if (!u) return;
      if (be <= 1) api.done(0); if (be >= 5) api.done(1);
    }
    draw();
  });

  add('sashihiki', (el, t, api) => {
    let k = 'katahou', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['katahou', t('k_kata')], ['sadou2', t('k_sa')]], 'katahou', v => { k = v; u = 1; draw(); }).el), view);
    function draw() {
      const sa = k === 'sadou2';
      const g = svg(480, 234, { 'data-fit': 1, 'aria-label': t('aria3') });
      g.append(txt(20, 18, t('jiku3'), 's'));
      const X = 118, W = 344, Y = 36, H = 56, A = 0.52;
      const sig = x => 6 * Math.sin(x * 0.9), noi = x => 16 * Math.sin(x * 0.23 + 1.1) + 7 * Math.sin(x * 0.61 + 2.3);
      const draw1 = (y0, f, cls) => { let d = ''; for (let i = 0; i <= 60; i++) d += (i ? ' L ' : 'M ') + (X + W * i / 60).toFixed(1) + ' ' + (y0 - A * f(i)).toFixed(1); g.append(path(d, cls)); };
      [[Y + 16, t('r_a'), 's g'], [Y + H + 16, t('r_b'), 's g'], [Y + 2 * H + 16, t('r_out'), 's' + (sa ? ' ac' : ' r')]]
        .forEach(r => g.append(txt(20, r[0] + 5, r[1], r[2]), line(X - 6, r[0], X, r[0], 'lns')));
      draw1(Y + 16, x => sig(x) + noi(x), 'lnr');
      draw1(Y + H + 16, x => (sa ? -sig(x) : 0) + noi(x), 'lnr');
      draw1(Y + 2 * H + 16, x => sa ? sig(x) * 2 : sig(x) + noi(x), sa ? 'lna' : 'lnr');
      g.append(txt(20, 206, t(sa ? 'h_sa' : 'h_kata'), 's' + (sa ? ' ac' : ' r')), txt(20, 228, t('memo3'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('r_out'), t(sa ? 'kirei' : 'yogoreta'), sa ? 'ok' : 'bad')),
        msg(t(sa ? 's3_sa' : 's3_kata')));
      view.dataset.v = [k].join(); if (!u) return;
      if (sa) api.done(0); else api.done(1);
    }
    draw();
  });
})();
