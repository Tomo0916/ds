/* 講座「ならべた数に、向きがある」 */
(() => {
  const { add, h, svg, txt, box, line, path, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('naraberu', (el, t, api) => {
    const A = [3, 1];
    let bx = 1, by = 3, u = 0; const view = h('div');
    el.append(slider(t('b_yoko'), -4, 4, 1, 1, v => String(v), v => { bx = +v; u = 1; draw(); }).el,
      slider(t('b_tate'), -4, 4, 1, 3, v => String(v), v => { by = +v; u = 1; draw(); }).el, view);
    function draw() {
      const S = [A[0] + bx, A[1] + by], D = [A[0] - bx, A[1] - by];
      const g = svg(480, 212, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 18, t('jiku'), 's'));
      const CX = 170, CY = 112, U = 18;
      const px = v => CX + U * v, py = v => CY - U * v;
      for (let i = -5; i <= 5; i++) { g.append(line(px(i), py(-4.5), px(i), py(4.5), 'lns'), line(px(-5), py(i > 4.5 ? 4.5 : i), px(5), py(i > 4.5 ? 4.5 : i), 'lns')); }
      g.append(line(px(-5), py(0), px(5), py(0), 'ln'), line(px(0), py(-4.5), px(0), py(4.5), 'ln'));
      const ya = (v, cls, nm) => { g.append(line(px(0), py(0), px(v[0]), py(v[1]), cls + ' arr'));
        g.append(txt(px(v[0]) + (v[0] >= 0 ? 8 : -8), py(v[1]) - 6, nm, (v[0] >= 0 ? '' : 'e ') + 's')); };
      ya(S, 'lng', 'a+b'); ya(D, 'lnr', 'a-b'); ya(A, 'lnb', 'a'); ya([bx, by], 'lna', 'b');
      const rows = [['a', A], ['b', [bx, by]], ['a+b', S], ['a-b', D]];
      rows.forEach((r, i) => g.append(txt(330, 46 + i * 26, r[0], 's g'), txt(470, 46 + i * 26, '[ ' + r[1].join(' , ') + ' ]', 's e')));
      g.append(txt(20, 200, t('memo'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd('a+b', '[ ' + S.join(', ') + ' ]'), rd('a-b', '[ ' + D.join(', ') + ' ]')),
        msg(t(bx === A[0] && by === A[1] ? 's_onaji' : D[0] === 0 && D[1] === 0 ? 's_onaji' : bx * A[1] - by * A[0] === 0 ? 's_heikou' : 's_futsuu')));
      view.dataset.v = [bx, by, S.join(), D.join()].join(); if (!u) return;
      if (bx * A[1] - by * A[0] === 0) api.done(0); if (bx * A[0] + by * A[1] === 0) api.done(1);
    }
    draw();
  });

  add('uchiseki', (el, t, api) => {
    const A = [4, 0], LB = 3.2;
    let deg = 50, u = 0; const view = h('div');
    el.append(slider(t('muki'), 0, 180, 5, 50, v => v + '°', v => { deg = +v; u = 1; draw(); }).el, view);
    function draw() {
      const r = deg * Math.PI / 180, B = [LB * Math.cos(r), LB * Math.sin(r)];
      const ip = A[0] * B[0] + A[1] * B[1], cos = Math.cos(r);
      const g = svg(480, 206, { 'data-fit': 1, 'aria-label': t('aria2') });
      g.append(txt(20, 18, t('jiku2'), 's'));
      const CX = 130, CY = 120, U = 22;
      const px = v => CX + U * v, py = v => CY - U * v;
      g.append(line(px(-1), py(0), px(5), py(0), 'ln'), line(px(0), py(-1), px(0), py(4), 'ln'));
      g.append(line(px(0), py(0), px(A[0]), py(A[1]), 'lnb arr'), txt(px(A[0]) + 8, py(0) - 6, 'a', 's'));
      g.append(line(px(0), py(0), px(B[0]), py(B[1]), 'lna arr'), txt(px(B[0]) + 8, py(B[1]) - 8, 'b', 's'));
      g.append(line(px(B[0]), py(B[1]), px(B[0]), py(0), 'lns dash'));
      g.append(line(px(0), py(-0.6), px(B[0]), py(-0.6), 'lnr'), txt(px(B[0] / 2), py(-0.6) + 18, t('kage'), 'm s r'));
      const bars = [[t('naiseki'), ip, 13, ip >= 0 ? 'bxg' : 'bxr'], [t('cos'), cos, 1, cos >= 0 ? 'bxg' : 'bxr']];
      bars.forEach((r2, i) => {
        const y = 40 + i * 44, X = 300, W = 160;
        g.append(txt(300, y + 10, r2[0], 's g'), line(X + W / 2, y + 14, X + W / 2, y + 36, 'lns'),
          box(r2[1] >= 0 ? X + W / 2 : X + W / 2 + W / 2 * r2[1] / r2[2], y + 18, Math.max(2, Math.abs(W / 2 * r2[1] / r2[2])), 14, r2[3], 2),
          txt(470, y + 46, r2[1].toFixed(2), 's e'));
      });
      g.append(txt(20, 178, t(deg === 90 ? 'h_chokkaku' : deg > 90 ? 'h_gyaku' : 'h_onaji'), 's' + (deg > 90 ? ' r' : ' ac')),
        txt(20, 200, t('memo2'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('naiseki'), ip.toFixed(2), ip < 0 ? 'bad' : 'ok'), rd(t('cos'), cos.toFixed(2))),
        msg(t(deg === 90 ? 's2_chokkaku' : deg > 90 ? 's2_gyaku' : deg <= 10 ? 's2_pittari' : 's2_futsuu')));
      view.dataset.v = [deg, ip.toFixed(2)].join(); if (!u) return;
      if (deg === 90) api.done(0); if (deg > 90) api.done(1);
    }
    draw();
  });

  add('omomi', (el, t, api) => {
    const T = [82, 64, 91], NM = ['kokugo', 'suugaku', 'eigo'];
    let w = [20, 50, 30], u = 0; const view = h('div');
    const mk = i => slider(t(NM[i]) + t('noomomi'), 0, 100, 5, w[i], v => v + ' %', v => { w[i] = +v; u = 1; draw(); }).el;
    el.append(mk(0), mk(1), mk(2), view);
    function draw() {
      const goukei = w[0] + w[1] + w[2];
      const ten = goukei ? T.reduce((a, v, i) => a + v * w[i] / goukei, 0) : 0;
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria3') });
      g.append(txt(20, 18, t('jiku3'), 's'));
      let acc = 0;
      NM.forEach((nm, i) => {
        const y = 32 + i * 34, wr = goukei ? w[i] / goukei : 0;
        g.append(txt(20, y + 13, t(nm), 's g'), txt(110, y + 13, String(T[i]), 's e'),
          txt(150, y + 13, '×', 's g'), txt(210, y + 13, (wr * 100).toFixed(0) + ' %', 's e'),
          txt(240, y + 13, '=', 's g'), txt(320, y + 13, (T[i] * wr).toFixed(1), 's e ac'),
          box(340, y, Math.max(2, 120 * T[i] * wr / 95), 16, 'bxb', 3));
        acc += T[i] * wr;
      });
      g.append(line(20, 140, 460, 140, 'lns'));
      g.append(txt(20, 160, t('goukei'), 's g'), txt(320, 160, ten.toFixed(1), 's e ac'), box(340, 148, Math.max(2, 120 * ten / 95), 16, 'bxg', 3));
      g.append(txt(20, 194, t('memo3'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('goukei'), ten.toFixed(1), ten >= 80 ? 'ok' : '')),
        msg(t(w[0] >= 80 ? 's3_kokugo' : w[1] >= 80 ? 's3_suugaku' : w[2] >= 80 ? 's3_eigo' : 's3_futsuu')));
      view.dataset.v = [w.join(), ten.toFixed(1)].join(); if (!u) return;
      if (w[1] >= 80) api.done(0); if (w[2] >= 80) api.done(1);
    }
    draw();
  });
})();
