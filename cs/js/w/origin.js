/* 技術紹介「読むのは止める、送るのは止めない」 */
(() => {
  const { add, h, s, svg, txt, box, line, arrow, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('onajimoto', (el, t, api) => {
    const D = [['michi', 'https', 'example.com', 443, 1], ['host', 'https', 'www.example.com', 443, 0],
               ['houshiki', 'http', 'example.com', 80, 0], ['port', 'https', 'example.com', 81, 0]];
    let i = 0, u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick(D.map((x, j) => [j + '', t('p_' + x[0])]), '0', v => { i = +v; u = 1; draw(); }).el), view);
    function draw() {
      const [key, ho, hs, pt, same] = D[i];
      const g = svg(480, 196, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 18, t('jiku'), 's'));
      const X = 30, W = 130, CW = [110, 180, 80];
      const row = (y, lab, vals, hi) => { g.append(txt(20, y + 17, lab, 's g'));
        let x = 110; vals.forEach((v2, j) => { g.append(box(x, y, CW[j], 26, hi[j] ? 'bxr' : 'bxb', 3), txt(x + CW[j] / 2, y + 17, v2, 'm s')); x += CW[j] + 6; }); };
      const hi = [key === 'houshiki', key === 'host', key === 'port'];
      row(40, 'A', ['https', 'example.com', '443'], [0, 0, 0]);
      row(80, 'B', [ho, hs, String(pt)], hi);
      g.append(txt(110, 34, t('h_ho'), 's g'), txt(226, 34, t('h_host'), 's g'), txt(412, 34, t('h_port'), 's g'));
      g.append(txt(20, 136, t('r_kekka') + ' ' + t(same ? 'onaji' : 'chigau'), 's ' + (same ? 'ac' : 'r')));
      g.append(txt(20, 164, t('d_' + key), 's g'), txt(20, 190, t('memo'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('r_kekka'), t(same ? 'onaji' : 'chigau'), same ? 'ac' : 'r')),
        msg(t('s_' + key)));
      view.dataset.v = [key, same].join(); if (!u) return;
      if (i === 3) api.done(0); if (i === 1 || i === 2) api.done(1);
    }
    draw();
  });

  add('yomukaku', (el, t, api) => {
    const D = { umeru: 1, okuru: 1, yomu: 0 };
    let k = 'umeru', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick(Object.keys(D).map(x => [x, t('p2_' + x)]), 'umeru', v => { k = v; u = 1; draw(); }).el), view);
    function draw() {
      const ok = D[k];
      const g = svg(480, 196, { 'data-fit': 1, 'aria-label': t('aria2') });
      g.append(txt(20, 18, t('jiku2'), 's'));
      const LX = 40, RX = 300, BW = 140, Y = 40;
      g.append(box(LX, Y, BW, 28, 'bxb', 3), txt(LX + BW / 2, Y + 19, t('kougeki'), 'm s'));
      g.append(box(RX, Y, BW, 28, 'bxa', 3), txt(RX + BW / 2, Y + 19, t('ginkou'), 'm s'));
      const AY = 96;
      g.append(arrow(LX + BW, AY, RX, AY, 'lnb'), txt(240, AY - 10, t('okuru2'), 'm s g'));
      if (k === 'yomu') { g.append(arrow(RX, AY + 34, LX + BW, AY + 34, 'lnr'), txt(240, AY + 58, t('yamerareru'), 'm s r')); }
      else g.append(txt(240, AY + 34, t(k === 'umeru' ? 'u_umeru' : 'u_okuru'), 'm s ac'));
      g.append(txt(20, 172, t('d2_' + k), 's ' + (ok ? 'ac' : 'r')), txt(20, 192, t('memo2'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('r_dekiru'), t(ok ? 'dekiru' : 'dekinai'), ok ? 'ac' : 'r')),
        msg(t('s2_' + k)));
      view.dataset.v = [k, ok].join(); if (!u) return;
      if (k === 'yomu') api.done(0); if (k === 'okuru') api.done(1);
    }
    draw();
  });

  add('nisemono2', (el, t, api) => {
    const D = { nashi: 0, token: 1, samesite: 1 };
    let k = 'nashi', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick(Object.keys(D).map(x => [x, t('p3_' + x)]), 'nashi', v => { k = v; u = 1; draw(); }).el), view);
    function draw() {
      const fusegu = D[k];
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria3') });
      g.append(txt(20, 18, t('jiku3'), 's'));
      const X = 36, BW = 116, Y = 40;
      const names = ['wana', 'burausa', 'server'];
      names.forEach((n2, j) => { const x = X + j * 144;
        g.append(box(x, Y, BW, 28, j === 2 ? 'bxa' : 'bxb', 3), txt(x + BW / 2, Y + 19, t(n2), 'm s')); });
      g.append(arrow(X + BW, Y + 14, X + 144, Y + 14, 'lnb'));
      g.append(arrow(X + 144 + BW, Y + 14, X + 288, Y + 14, fusegu ? 'lnr' : 'lnb'));
      g.append(txt(X + BW + 30, Y + 42, t('a_kiru'), 'm s g'), txt(X + 144 + BW + 30, Y + 42, t(fusegu ? 'a_tomaru' : 'a_tsuku'), 'm s ' + (fusegu ? 'r' : 'ac')));
      g.append(txt(20, 124, t('r_seikou') + ' ' + t(fusegu ? 'fusegu' : 'tooru'), 's ' + (fusegu ? 'ac' : 'r')));
      g.append(txt(20, 152, t('d3_' + k), 's g'), txt(20, 174, t('d3b_' + k), 's g'), txt(20, 198, t('memo3'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('r_seikou'), t(fusegu ? 'fusegu' : 'tooru'), fusegu ? 'ac' : 'r')),
        msg(t('s3_' + k)));
      view.dataset.v = [k, fusegu].join(); if (!u) return;
      if (k === 'token' || k === 'samesite') api.done(0); if (k === 'nashi') api.done(1);
    }
    draw();
  });
})();
