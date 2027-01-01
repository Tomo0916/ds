/* 講座「変化の速さを、どう測るか」 */
(() => {
  const { add, h, svg, txt, box, line, path, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('katamuki', (el, t, api) => {
    const F = x => Math.sin(x), X0 = 1, SEIKAI = Math.cos(X0);
    let hh = 150, u = 0; const view = h('div');
    el.append(slider(t('haba2'), 1, 150, 1, 150, v => (v / 100).toFixed(2), v => { hh = +v; u = 1; draw(); }).el, view);
    function draw() {
      const H2 = hh / 100, k = (F(X0 + H2) - F(X0)) / H2, gosa = Math.abs(k - SEIKAI);
      const g = svg(480, 212, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 18, t('jiku'), 's'));
      const X = 40, W = 400, Y = 30, HH = 110, x0 = -0.3, x1 = 3.0;
      const px = x => X + W * (x - x0) / (x1 - x0), py = v => Y + HH - HH * (v + 0.4) / 1.6;
      let d = '';
      for (let x = x0; x <= x1; x += 0.02) d += (x === x0 ? 'M ' : ' L ') + px(x).toFixed(1) + ' ' + py(F(x)).toFixed(1);
      g.append(path(d, 'lns'), line(X, py(0), X + W, py(0), 'ln'));
      const ax = px(X0), ay = py(F(X0)), bx = px(X0 + H2), by = py(F(X0 + H2));
      const dx = bx - ax, dy = by - ay, mm = dx ? dy / dx : 0;
      const lx = X, rx = X + W, ly = ay + mm * (lx - ax), ry = ay + mm * (rx - ax);
      const cl = (x2, y2) => { const lo = Y - 6, hi = Y + HH + 6;
        if (y2 < lo && mm) return [ax + (lo - ay) / mm, lo]; if (y2 > hi && mm) return [ax + (hi - ay) / mm, hi]; return [x2, y2]; };
      const p1 = cl(lx, ly), p2 = cl(rx, ry);
      g.append(line(p1[0], p1[1], p2[0], p2[1], 'lna'));
      g.append(box(ax - 3, ay - 3, 6, 6, 'bxb', 3), box(bx - 3, by - 3, 6, 6, 'bxa', 3));
      g.append(line(ax, ay, bx, ay, 'lns dash'), line(bx, ay, bx, by, 'lns dash'));
      g.append(txt(ax, py(-0.4) + 18, 'x', 'm s g'), txt(bx, py(-0.4) + 18, 'x+h', 'm s g'));
      g.append(txt(20, 172, t('motometa') + '　' + k.toFixed(6), 's ac'),
        txt(20, 192, t('tadashii') + '　' + SEIKAI.toFixed(6) + '　' + t('gosa') + '　' + gosa.toExponential(1), 's' + (gosa < 0.01 ? ' g' : ' r')),
        txt(20, 210, t('memo'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('haba2'), H2.toFixed(2)), rd(t('gosa'), gosa.toExponential(1), gosa < 0.01 ? 'ok' : 'bad')),
        msg(t(H2 >= 1 ? 's_ookii' : H2 <= 0.05 ? 's_chiisai' : 's_futsuu')));
      view.dataset.v = [hh, gosa.toExponential(1)].join(); if (!u) return;
      if (H2 >= 1) api.done(0); if (H2 <= 0.05) api.done(1);
    }
    draw();
  });

  add('haba', (el, t, api) => {
    const X0 = 1, SEIKAI = Math.cos(X0);
    const gosa = e => { const hv = Math.pow(10, e); return Math.abs((Math.sin(X0 + hv) - Math.sin(X0)) / hv - SEIKAI); };
    let e = -4, u = 0; const view = h('div');
    el.append(slider(t('keta2'), -16, 0, 1, -4, v => '10^' + v, v => { e = +v; u = 1; draw(); }).el, view);
    function draw() {
      const gg = gosa(e), saiteki = -8;
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria2') });
      g.append(txt(20, 18, t('jiku2'), 's'));
      const X = 40, W = 400, Y = 30, HH = 90;
      const py = v => Y + HH - HH * (Math.log10(Math.max(v, 1e-12)) + 12) / 13;
      let d = '';
      for (let k = -16; k <= 0; k += 0.25) d += (k === -16 ? 'M ' : ' L ') + (X + W * (k + 16) / 16).toFixed(1) + ' ' + py(gosa(k)).toFixed(1);
      g.append(path(d, 'lnr'), line(X, Y + HH, X + W, Y + HH, 'ln'));
      const cx = X + W * (e + 16) / 16;
      g.append(line(cx, Y, cx, Y + HH, 'lnb'), box(cx - 3, py(gg) - 3, 6, 6, 'bxa', 3));
      const sx = X + W * (saiteki + 16) / 16;
      g.append(line(sx, Y, sx, Y + HH, 'lns dash'), txt(sx, Y - 6, t('saiteki'), 'm s g'));
      [-16, -8, 0].forEach(k => g.append(txt(X + W * (k + 16) / 16, Y + HH + 16, '10^' + k, 'm s g')));
      g.append(txt(20, 150, t('gosa') + '　' + gg.toExponential(1), 's' + (gg > 1e-5 ? ' r' : ' ac')),
        txt(20, 172, t(e >= -2 ? 'h_ookii' : e <= -13 ? 'h_chiisai' : e <= -6 && e >= -10 ? 'h_yoi' : 'h_futsuu'), 's'),
        txt(20, 196, t('memo2'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('keta2'), '10^' + e), rd(t('gosa'), gg.toExponential(1), gg < 1e-5 ? 'ok' : 'bad')),
        msg(t(e >= -2 ? 's2_ookii' : e <= -13 ? 's2_chiisai' : e <= -6 && e >= -10 ? 's2_yoi' : 's2_futsuu')));
      view.dataset.v = [e, gg.toExponential(1)].join(); if (!u) return;
      if (e <= -13) api.done(0); if (e <= -6 && e >= -10) api.done(1);
    }
    draw();
  });

  add('kudaru', (el, t, api) => {
    const F = x => 0.35 * (x - 2.2) * (x - 2.2) + 0.4, D = x => 0.7 * (x - 2.2);
    let x = 5.0, step = 0.55, u = 0; const view = h('div');
    el.append(slider(t('ima2'), -10, 90, 5, 50, v => (v / 10).toFixed(1), v => { x = +v / 10; u = 1; draw(); }).el,
      slider(t('hohaba'), 10, 400, 10, 55, v => (v / 100).toFixed(2), v => { step = +v / 100; u = 1; draw(); }).el, view);
    function draw() {
      const k = D(x), tsugi = x - step * k, ikisugi = Math.abs(tsugi - 2.2) > Math.abs(x - 2.2);
      const g = svg(480, 204, { 'data-fit': 1, 'aria-label': t('aria3') });
      g.append(txt(20, 18, t('jiku3'), 's'));
      const X = 40, W = 400, Y = 30, HH = 100, x0 = -1.5, x1 = 6.0;
      const px = v => X + W * (v - x0) / (x1 - x0), py = v => Y + HH - HH * v / 5.5;
      let d = '';
      for (let v = x0; v <= x1; v += 0.05) d += (v === x0 ? 'M ' : ' L ') + px(v).toFixed(1) + ' ' + py(F(v)).toFixed(1);
      g.append(path(d, 'lns'), line(X, Y + HH, X + W, Y + HH, 'ln'));
      const ax = px(x), ay = py(F(x)), bx = px(tsugi), by = py(F(tsugi));
      g.append(line(ax, ay, ax + (k > 0 ? -26 : 26), ay, 'lna arr'));
      g.append(box(ax - 4, ay - 4, 8, 8, 'bxb', 4), box(bx - 3, by - 3, 6, 6, ikisugi ? 'bxr' : 'bxg', 3));
      g.append(line(px(2.2), Y, px(2.2), Y + HH, 'lns dash'), txt(px(2.2), Y + HH + 16, t('soko'), 'm s g'));
      g.append(txt(20, 160, t('katamuki2') + '　' + k.toFixed(2) + '　' + t(Math.abs(k) < 0.15 ? 'taira' : k > 0 ? 'migiagari' : 'hidariagari'), 's g'),
        txt(20, 180, t('tsugi') + '　' + tsugi.toFixed(2), 's' + (ikisugi ? ' r' : ' ac')),
        txt(20, 200, t(ikisugi ? 'h_ikisugi' : 'h_chikadzuku'), 's' + (ikisugi ? ' r' : ' g')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('katamuki2'), k.toFixed(2)), rd(t('tsugi'), tsugi.toFixed(2), ikisugi ? 'bad' : 'ok')),
        msg(t(ikisugi ? 's3_ikisugi' : Math.abs(k) < 0.15 ? 's3_soko' : 's3_kudaru')));
      view.dataset.v = [x.toFixed(1), step.toFixed(2), tsugi.toFixed(2)].join(); if (!u) return;
      if (ikisugi) api.done(0); if (!ikisugi && Math.abs(k) > 0.5) api.done(1);
    }
    draw();
  });
})();
