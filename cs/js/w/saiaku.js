/* 講座「平均は速い、という約束が破られるとき」 */
(() => {
  const { add, h, s, svg, txt, box, line, arrow, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('hitotsuni', (el, t, api) => {
    let e = 3, u = 0; const view = h('div');
    el.append(slider(t('kosuu'), 2, 5, 1, 3, v => Math.pow(10, +v).toLocaleString() + t('ko'), v => { e = +v; u = 1; draw(); }).el, view);
    function draw() {
      const n = Math.pow(10, e), bara = n, onaji = n * (n - 1) / 2, bai = onaji / bara;
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 18, t('jiku'), 's'));
      const X = 40, W = 400, Y = 36;
      for (let i = 0; i < 6; i++) g.append(box(X + i * 68, Y, 58, 24, 'bxs', 3));
      for (let i = 0; i < 3; i++) g.append(box(X + 2, Y + 30 + i * 9, 54, 7, 'bxa', 2));
      g.append(txt(X + 29, Y + 74, t('zenbu'), 'm s r'), txt(X + 68 * 3 + 29, Y + 42, t('kara'), 'm s g'));
      const BX = 170, BW = 260, lg = v => Math.log10(v) / 10;
      g.append(txt(20, 140, t('r_bara'), 's g'), box(BX, 126, BW * lg(bara), 18, 'bxg', 3), txt(470, 140, bara.toLocaleString(), 's e'));
      g.append(txt(20, 172, t('r_onaji'), 's g'), box(BX, 158, BW * lg(onaji), 18, 'bxr', 3), txt(470, 172, Math.round(onaji).toLocaleString(), 's e r'));
      g.append(txt(20, 196, t('r_bai') + ' ' + Math.round(bai).toLocaleString() + t('bai'), 's r'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('r_onaji'), Math.round(onaji).toLocaleString(), 'r'), rd(t('r_bai'), Math.round(bai).toLocaleString() + t('bai'), 'r')),
        msg(t(e >= 5 ? 's_ooi' : e <= 2 ? 's_sukunai' : 's_futsuu')));
      view.dataset.v = [n, Math.round(onaji)].join(); if (!u) return;
      if (e >= 5) api.done(0); if (e <= 2) api.done(1);
    }
    draw();
  });

  add('kagitsuki', (el, t, api) => {
    const D = { jibun: 6506, hoka: 2 };
    let k = 'jibun', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick(Object.keys(D).map(x => [x, t('p_' + x)]), 'jibun', v => { k = v; u = 1; draw(); }).el), view);
    function draw() {
      const byou = D[k];
      const g = svg(480, 196, { 'data-fit': 1, 'aria-label': t('aria2') });
      g.append(txt(20, 18, t('jiku2'), 's'));
      const LX = 40, RX = 300, BW = 120;
      g.append(box(LX, 36, BW, 26, 'bxb', 3), txt(LX + BW / 2, 54, t('semeru'), 'm s'));
      g.append(box(RX, 36, BW, 26, 'bxb', 3), txt(RX + BW / 2, 54, t('uketoru'), 'm s'));
      g.append(arrow(LX + BW, 49, RX, 49, k === 'jibun' ? 'lnr' : 'lns'));
      g.append(txt(240, 84, t(k === 'jibun' ? 'a_au' : 'a_awanai'), 'm s ' + (k === 'jibun' ? 'r' : 'ac')));
      const BX = 170, BW2 = 260;
      g.append(txt(20, 130, t('r_byou'), 's g'), box(BX, 116, Math.max(3, BW2 * Math.log10(byou) / 4), 18, k === 'jibun' ? 'bxr' : 'bxg', 3),
        txt(470, 130, byou.toLocaleString() + t('byou2'), 's e ' + (k === 'jibun' ? 'r' : 'ac')));
      g.append(txt(20, 160, t('d_' + k), 's g'), txt(20, 192, t('memo2'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('r_byou'), byou.toLocaleString() + t('byou2'), k === 'jibun' ? 'r' : 'ac')),
        msg(t('s2_' + k)));
      view.dataset.v = [k, byou].join(); if (!u) return;
      if (k === 'hoka') api.done(0); if (k === 'jibun') api.done(1);
    }
    draw();
  });

  add('otosu', (el, t, api) => {
    const D = [['k16', 16, 31], ['k16b', 16, 71], ['k64', 64, 75], ['k160', 160, 78]];
    let i = 0, u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick(D.map((x, j) => [j + '', t('p_' + x[0])]), '0', v => { i = +v; u = 1; draw(); }).el), view);
    function draw() {
      const [, kb, pct] = D[i];
      const g = svg(480, 192, { 'data-fit': 1, 'aria-label': t('aria3') });
      g.append(txt(20, 18, t('jiku3'), 's'));
      const X = 40, W = 400, Y = 40, H = 30;
      g.append(box(X, Y, W, H, 'bxs', 3), box(X, Y, W * pct / 100, H, 'bxr', 3));
      g.append(txt(X + W * pct / 100 / 2, Y + 20, t('otita'), 'm s'));
      if (pct < 96) g.append(txt(X + W * pct / 100 + (W - W * pct / 100) / 2, Y + 20, t('tootta'), 'm s g'));
      const BX = 170, BW = 260;
      g.append(txt(20, 112, t('r_hayasa'), 's g'), box(BX, 98, BW * kb / 160, 18, 'bxb', 3), txt(470, 112, kb + t('kbps'), 's e'));
      g.append(txt(20, 144, t('r_otita') + ' ' + pct + '%', 's r'), txt(250, 144, t('d_hikaku'), 's g'));
      g.append(txt(20, 168, t('d_' + D[i][0]), 's g'), txt(20, 188, t('memo3'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('r_hayasa'), kb + t('kbps')), rd(t('r_otita'), pct + '%', 'r')),
        msg(t('s3_' + D[i][0])));
      view.dataset.v = [kb, pct].join(); if (!u) return;
      if (i === 3) api.done(0); if (i === 1) api.done(1);
    }
    draw();
  });
})();
