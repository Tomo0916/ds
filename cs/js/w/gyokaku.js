/* 技術紹介「見えないものを、獲れた量から当てる」 */
(() => {
  const { add, h, svg, txt, box, line, path, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('mikake', (el, t, api) => {
    let s = 100, d = 10, u = 0; const view = h('div');
    el.append(slider(t('shigen'), 5, 100, 5, 100, v => v + ' %', v => { s = +v; u = 1; draw(); }).el,
      slider(t('dougu'), 10, 30, 1, 10, v => (v / 10).toFixed(1) + ' ' + t('bai'), v => { d = +v; u = 1; draw(); }).el, view);
    function draw() {
      const q = d / 10, cp = 100 * q * s / 100;
      const damasu = s <= 50 && cp >= 90;
      const g = svg(480, 190, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 20, t('jiku'), 's'));
      [[t('hontou'), s, 'bxb'], [t('mikake2'), cp, damasu ? 'bxr' : 'bxa']].forEach((r, i) => {
        const y = 42 + i * 44;
        g.append(txt(20, y + 14, r[0], 's g'), box(170, y, Math.max(3, 250 * Math.min(r[1], 300) / 300), 20, r[2], 3),
          txt(470, y + 14, Math.round(r[1]) + ' %', 's e'));
      });
      const lx = 170 + 250 * 100 / 300;
      g.append(line(lx, 36, lx, 120, 'lns dash'), txt(lx, 134, t('moto'), 'm s g'));
      g.append(txt(20, 160, t(damasu ? 'h_damasu' : s <= 50 ? 'h_ochita' : 'h_futsuu'), 's' + (damasu ? ' r' : ' g')),
        txt(20, 184, t('memo'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('hontou'), s + ' %', s <= 50 ? 'bad' : 'ok'), rd(t('mikake2'), Math.round(cp) + ' %', damasu ? 'bad' : '')),
        msg(t(damasu ? 's_damasu' : s <= 50 ? 's_ochita' : 's_futsuu')));
      view.dataset.v = [s, d, Math.round(cp)].join(); if (!u) return;
      if (damasu) api.done(0); if (s <= 50 && cp < 60) api.done(1);
    }
    draw();
  });

  add('gunshuu', (el, t, api) => {
    let s = 100, u = 0; const view = h('div');
    el.append(slider(t('shigen'), 5, 100, 5, 100, v => v + ' %', v => { s = +v; u = 1; draw(); }).el, view);
    function draw() {
      const hira = 100 * s / 100, mure = 100 * Math.pow(s / 100, 0.3);
      const sa = mure - hira, ooi = sa > 25;
      const g = svg(480, 196, { 'data-fit': 1, 'aria-label': t('aria2') });
      g.append(txt(20, 20, t('jiku2'), 's'));
      const X = 40, W = 400, Y = 34, H = 80, px = v => X + W * v / 100, py = v => Y + H - H * v / 100;
      let d1 = '', d2 = '';
      for (let v = 5; v <= 100; v += 1) { d1 += (v === 5 ? 'M ' : ' L ') + px(v).toFixed(1) + ' ' + py(v).toFixed(1);
        d2 += (v === 5 ? 'M ' : ' L ') + px(v).toFixed(1) + ' ' + py(100 * Math.pow(v / 100, 0.3)).toFixed(1); }
      g.append(path(d1, 'lns'), path(d2, 'lna'), line(X, Y + H, X + W, Y + H, 'ln'));
      g.append(box(px(s) - 3, py(mure) - 3, 6, 6, 'bxa', 3), line(px(s), Y, px(s), Y + H, 'lnb'));
      [0, 25, 50, 75, 100].forEach(v => g.append(txt(px(v), Y + H + 16, String(v), 'm s g')));
      g.append(txt(20, 146, t('hirataku') + '：' + Math.round(hira) + '%　' + t('mureru') + '：' + Math.round(mure) + '%', 's' + (ooi ? ' r' : '')),
        txt(20, 170, t(ooi ? 'h_kakureru' : 'h_chikai'), 's' + (ooi ? ' r' : ' g')),
        txt(20, 192, t('memo2'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('shigen'), s + ' %'), rd(t('mureru'), Math.round(mure) + ' %', ooi ? 'bad' : 'ok')),
        msg(t(ooi ? 's2_kakureru' : 's2_chikai')));
      view.dataset.v = [s, Math.round(mure)].join(); if (!u) return;
      if (ooi) api.done(0); else api.done(1);
    }
    draw();
  });

  add('nukeru', (el, t, api) => {
    const K = ['dougu', 'suteta', 'mure', 'koe'];
    const D = { dougu: [1, 'kadai'], suteta: [1, 'kashou'], mure: [1, 'kadai'], koe: [1, 'kadai'] };
    let k = 'dougu', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick(K.map(x => [x, t('n_' + x)]), 'dougu', v => { k = v; u = 1; draw(); }).el), view);
    function draw() {
      const muki = D[k][1];
      const g = svg(480, 196, { 'data-fit': 1, 'aria-label': t('aria3') });
      g.append(txt(20, 20, t('jiku3'), 's'));
      K.forEach((x, i) => {
        const y = 36 + i * 30, on = x === k;
        g.append(box(20, y, 292, 24, on ? 'bxa' : 'bx', 4), txt(28, y + 17, t('n_' + x), 's' + (on ? '' : ' g')),
          txt(470, y + 17, t(D[x][1] === 'kadai' ? 'm_kadai' : 'm_kashou'), 's e' + (on ? ' r' : ' g')));
      });
      g.append(txt(20, 172, t(muki === 'kadai' ? 'h_kadai' : 'h_kashou'), 's r'),
        txt(20, 192, t('memo3'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('n_' + k), t(muki === 'kadai' ? 'm_kadai' : 'm_kashou'), 'bad')),
        msg(t('s3_' + k)));
      view.dataset.v = [k, muki].join(); if (!u) return;
      if (k === 'dougu') api.done(0); if (k === 'koe') api.done(1);
    }
    draw();
  });
})();
