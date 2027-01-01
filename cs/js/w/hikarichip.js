/* 技術紹介「光らない材料で、光を扱う」 */
(() => {
  const { add, h, s, svg, txt, box, line, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('hikaru', (el, t, api) => {
    const M = { si: 1e-6, sanv: 0.5 };
    let k = 'si', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['si', t('m_si')], ['sanv', t('m_sanv')]], 'si', v => { k = v; u = 1; draw(); }).el), view);
    function draw() {
      const e = M[k], lg = (Math.log10(e) + 7) / 7;
      const g = svg(480, 192, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 18, t('jiku'), 's'));
      const X = 150, W = 290;
      g.append(txt(20, 52, t('r_kouritsu'), 's g'), box(X, 38, Math.max(3, W * lg), 20, k === 'si' ? 'bxr' : 'bxa', 3),
        txt(470, 52, k === 'si' ? '0.0001%' : '50%', 's e ' + (k === 'si' ? 'r' : 'ac')));
      for (let i = 0; i <= 7; i++) { const x = X + W * i / 7; g.append(line(x, 60, x, 65, 'lns'), txt(x, 78, '10^-' + (7 - i), 'm s g')); }
      g.append(txt(20, 112, t('d_' + k), 's'), txt(20, 134, t('d2_' + k), 's g'));
      g.append(txt(20, 188, t('memo'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('r_kouritsu'), k === 'si' ? '0.0001%' : '50%', k === 'si' ? 'r' : 'ac')),
        msg(t('s_' + k)));
      view.dataset.v = [k].join(); if (!u) return;
      if (k === 'sanv') api.done(0); else api.done(1);
    }
    draw();
  });

  add('buhin', (el, t, api) => {
    const B = ['michi', 'kaeru', 'ukeru', 'dasu'];
    let k = 'michi', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick(B.map(x => [x, t('b_' + x)]), 'michi', v => { k = v; u = 1; draw(); }).el), view);
    function draw() {
      const i = B.indexOf(k), shitsu = k === 'dasu';
      const g = svg(480, 196, { 'data-fit': 1, 'aria-label': t('aria2') });
      g.append(txt(20, 18, t('jiku2'), 's'));
      const W = 104;
      B.forEach((b, j) => { const x = 20 + j * (W + 8);
        g.append(box(x, 40, W, 30, j === i ? 'bxa' : 'bxs', 3), txt(x + W / 2, 60, t('b_' + b), 'm s'));
        if (j < 3) g.append(line(x + W, 55, x + W + 8, 55, 'lns')); });
      g.append(txt(20, 100, t('r_zairyou'), 's g'), txt(160, 100, t('z_' + k), 's ' + (shitsu ? 'r' : 'ac')));
      g.append(txt(20, 130, t('d_' + k), 's g'), txt(20, 152, t('d2_' + k), 's g'));
      g.append(txt(20, 192, t('memo2'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('b_' + k), t('z_' + k), shitsu ? 'r' : 'ac')),
        msg(t('s2_' + k)));
      view.dataset.v = [k].join(); if (!u) return;
      if (k === 'dasu') api.done(0); if (k === 'ukeru') api.done(1);
    }
    draw();
  });

  add('awase', (el, t, api) => {
    let d = 0.9, u = 0; const view = h('div');
    el.append(slider(t('zure'), 0, 30, 1, 9, v => (+v / 10).toFixed(1) + t('mu'), v => { d = +v / 10; u = 1; draw(); }).el, view);
    function draw() {
      const son = 4.34 * Math.pow(d / 1.875, 2);
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria3') });
      g.append(txt(20, 18, t('jiku3'), 's'));
      const XM = 240, Y = 64, R = 22, SC = 16;
      g.append(s('circle', { cx: XM - 40, cy: Y, r: R, class: 'bxb', style: 'fill:none' }), txt(XM - 40, Y + 44, t('hikari'), 'm s g'));
      g.append(s('circle', { cx: XM + 40 + d * SC, cy: Y, r: R, class: 'bxa', style: 'fill:none' }), txt(XM + 40, Y + 44, t('michi2'), 'm s g'));
      g.append(line(XM + 40, Y - 40, XM + 40, Y - 26, 'lns'), line(XM + 40 + d * SC, Y - 40, XM + 40 + d * SC, Y - 26, 'lnr'));
      g.append(txt(20, 130, t('r_son') + ' ' + son.toFixed(2) + 'dB', 's ' + (son > 1 ? 'r' : 'ac')));
      g.append(txt(250, 130, t('r_zure') + ' ' + d.toFixed(1) + t('mu'), 's'));
      g.append(txt(20, 158, t('d_kijun'), 's g'), txt(20, 180, t('memo3'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('r_son'), son.toFixed(2) + 'dB', son > 1 ? 'r' : 'ac')),
        msg(t(d <= 0.9 ? 's3_ok' : d >= 2 ? 's3_ooi' : 's3_sukoshi')));
      view.dataset.v = [d.toFixed(1), son.toFixed(2)].join(); if (!u) return;
      if (d >= 2) api.done(0); if (d <= 0.9) api.done(1);
    }
    draw();
  });
})();
