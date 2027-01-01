/* 技術紹介「聞きに行かずに、届くのを待つ」 */
(() => {
  const { add, h, s, svg, txt, box, line, slider, pick, arrow} = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('kikini', (el, t, api) => {
    let sec = 30, u = 0; const view = h('div');
    el.append(slider(t('byou'), 5, 120, 5, 30, v => v + t('s'), v => { sec = +v; u = 1; draw(); }).el, view);
    function draw() {
      const kaisuu = Math.round(sec / 2), hed = kaisuu * 500, ws = 500 + kaisuu * 6;
      const g = svg(480, 196, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 18, t('jiku'), 's'));
      const X = 40, W = 400, Y = 44;
      g.append(txt(X, Y, t('h_kiku'), 's g'));
      for (let i = 0; i < Math.min(kaisuu, 30); i++) g.append(box(X + i * 13, Y + 8, 9, 18, 'bxr', 2));
      g.append(txt(X, Y + 54, t('h_matsu'), 's g'), box(X, Y + 62, 9, 18, 'bxg', 2), txt(X + 20, Y + 76, t('ikkai'), 's g'));
      const BX = 150, BW = 240, mx = Math.max(hed, ws);
      g.append(txt(20, 146, t('r_hed'), 's g'), box(BX, 132, BW * hed / mx, 16, 'bxr', 3), txt(470, 146, (hed / 1000).toFixed(1) + 'KB', 's e r'));
      g.append(txt(20, 176, t('r_ws'), 's g'), box(BX, 162, BW * ws / mx, 16, 'bxg', 3), txt(470, 176, (ws / 1000).toFixed(1) + 'KB', 's e ac'));
      g.append(txt(20, 194, t('memo'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('r_kai'), kaisuu + t('kai')), rd(t('r_hed'), (hed / 1000).toFixed(1) + 'KB', 'r')),
        msg(t(sec <= 10 ? 's_mijikai' : sec >= 100 ? 's_nagai' : 's_futsuu')));
      view.dataset.v = [sec, kaisuu].join(); if (!u) return;
      if (sec >= 100) api.done(0); if (sec <= 10) api.done(1);
    }
    draw();
  });

  add('akushu', (el, t, api) => {
    const S = ['tanomu', 'tsunagu', 'kaesu'];
    let i = 0, u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick(S.map((x, j) => [j + '', t('p_' + x)]), '0', v => { i = +v; u = 1; draw(); }).el), view);
    function draw() {
      const g = svg(480, 196, { 'data-fit': 1, 'aria-label': t('aria2') });
      g.append(txt(20, 18, t('jiku2'), 's'));
      const LX = 50, RX = 330, BW = 100;
      g.append(box(LX, 34, BW, 26, 'bxb', 3), txt(LX + BW / 2, 52, t('kyaku'), 'm s'));
      g.append(box(RX, 34, BW, 26, 'bxb', 3), txt(RX + BW / 2, 52, t('mise'), 'm s'));
      const AY = 86;
      if (i === 0) { g.append(arrow(LX + BW, AY, RX, AY, 'arr'), txt(240, AY - 10, t('a_tanomu'), 'm s ac'), txt(240, AY + 20, t('a_kagi'), 'm s g')); }
      if (i === 1) { g.append(arrow(RX, AY, LX + BW, AY, 'arr'), txt(240, AY - 10, t('a_101'), 'm s ac'), txt(240, AY + 20, t('a_accept'), 'm s g')); }
      if (i === 2) { g.append(arrow(LX + BW, AY - 10, RX, AY - 10, 'arr'), arrow(RX, AY + 16, LX + BW, AY + 16, 'arr'), txt(240, AY + 42, t('a_ryouhou'), 'm s ac')); }
      g.append(txt(20, 150, t('d_' + S[i]), 's g'), txt(20, 172, t('d2_' + S[i]), 's g'));
      g.append(txt(20, 192, t('memo2'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('r_dankai'), t('p_' + S[i]), 'ac')),
        msg(t('s2_' + S[i])));
      view.dataset.v = [S[i]].join(); if (!u) return;
      if (i === 2) api.done(0); if (i === 1) api.done(1);
    }
    draw();
  });

  add('waku', (el, t, api) => {
    let e = 2, u = 0; const view = h('div');
    el.append(slider(t('nagasa'), 1, 7, 1, 2, v => Math.pow(10, +v).toLocaleString() + t('byte'), v => { e = +v; u = 1; draw(); }).el, view);
    function draw() {
      const n = Math.pow(10, e);
      const katachi = n <= 125 ? 0 : n <= 65535 ? 1 : 2, oku = [0, 2, 8][katachi], zen = 2 + oku + 4 + n;
      const g = svg(480, 196, { 'data-fit': 1, 'aria-label': t('aria3') });
      g.append(txt(20, 18, t('jiku3'), 's'));
      const X = 30, Y = 38, H = 26;
      const parts = [[t('f_atama'), 2, 'bxa'], [t('f_nagasa'), oku, 'bxr'], [t('f_kagi'), 4, 'bxb'], [t('f_honbun'), Math.min(n, 24), 'bxg']];
      let x = X;
      for (const [lab, w, cls] of parts) { if (!w) continue; const px = Math.max(24, w * 9);
        g.append(box(x, Y, px, H, cls, 3), txt(x + px / 2, Y + 17, w + '', 'm s')); g.append(txt(x + px / 2, Y + 44, lab, 'm s g')); x += px + 6; }
      g.append(txt(20, 112, t('r_katachi') + ' ' + t('k' + katachi), 's ac'));
      g.append(txt(20, 138, t('r_oku') + ' ' + oku + t('byte'), 's g'), txt(250, 138, t('r_zen') + ' ' + zen.toLocaleString() + t('byte'), 's g'));
      g.append(txt(20, 166, t('d_shikumi'), 's g'), txt(20, 192, t('memo3'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('nagasa'), n.toLocaleString() + t('byte')), rd(t('r_oku'), oku + t('byte'), 'ac')),
        msg(t(katachi === 0 ? 's3_chiisai' : katachi === 1 ? 's3_chuu' : 's3_ookii')));
      view.dataset.v = [n, oku].join(); if (!u) return;
      if (katachi === 2) api.done(0); if (katachi === 0) api.done(1);
    }
    draw();
  });
})();
