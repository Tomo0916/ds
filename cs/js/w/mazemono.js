/* 技術紹介「ごくわずかな混ぜもので、別の材料になる」 */
(() => {
  const { add, h, s, svg, txt, box, line, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('gokasei', (el, t, api) => {
    let k = 'jun', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['jun', t('p_jun')], ['go', t('p_go')], ['san', t('p_san')]], 'jun', v => { k = v; u = 1; draw(); }).el), view);
    function draw() {
      const g = svg(480, 196, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 18, t('jiku'), 's'));
      const CX = 200, CY = 96, R = 60;
      const nb = [[CX - R, CY - R], [CX + R, CY - R], [CX - R, CY + R], [CX + R, CY + R]];
      for (const [x, y] of nb) { g.append(s('circle', { cx: x, cy: y, r: 16, class: 'bxs' }), txt(x, y + 4, 'Si', 'm s g')); g.append(line(CX, CY, x, y, 'ln')); }
      g.append(s('circle', { cx: CX, cy: CY, r: 20, class: k === 'jun' ? 'bxs' : 'bxa' }), txt(CX, CY + 4, t(k === 'jun' ? 'si' : k === 'go' ? 'rin' : 'hou'), 'm s'));
      if (k === 'go') { g.append(s('circle', { cx: CX + 34, cy: CY - 30, r: 9, class: 'bxb' }), txt(CX + 34, CY - 26, '-', 'm s'), txt(CX + 96, CY - 26, t('amaru'), 's')); }
      if (k === 'san') { g.append(s('circle', { cx: CX + 34, cy: CY - 30, r: 9, class: 'bxr' }), txt(CX + 96, CY - 26, t('ana'), 's')); }
      g.append(txt(20, 168, t('d_' + k), 's ' + (k === 'jun' ? 'g' : 'ac')), txt(20, 190, t('memo'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('r_ugoku'), t('u_' + k), k === 'jun' ? '' : 'ac')),
        msg(t('s_' + k)));
      view.dataset.v = [k].join(); if (!u) return;
      if (k === 'go') api.done(0); if (k === 'san') api.done(1);
    }
    draw();
  });

  add('wariai', (el, t, api) => {
    let e = 15, u = 0; const view = h('div');
    el.append(slider(t('mazeru'), 10, 20, 1, 15, v => '10^' + v, v => { e = +v; u = 1; draw(); }).el, view);
    function draw() {
      const nd = Math.pow(10, e), kikime = e > 10, hitotsu = 5e22 / nd;
      const g = svg(480, 196, { 'data-fit': 1, 'aria-label': t('aria2') });
      g.append(txt(20, 18, t('jiku2'), 's'));
      const X = 150, W = 300, lg = v => Math.log10(v) / 23;
      g.append(txt(20, 52, t('r_si'), 's g'), box(X, 38, W * lg(5e22), 20, 'bx', 3), txt(470, 52, '5x10^22', 's e'));
      g.append(txt(20, 92, t('r_maze'), 's g'), box(X, 78, Math.max(3, W * lg(nd)), 20, kikime ? 'bxa' : 'bxs', 3), txt(470, 92, '10^' + e, 's e ' + (kikime ? 'ac' : 'g')));
      for (let i = 0; i <= 20; i += 5) g.append(line(X + W * i / 23, 100, X + W * i / 23, 105, 'lns'), txt(X + W * i / 23, 118, '10^' + i, 'm s g'));
      g.append(txt(20, 148, t('r_nanko') + ' ' + Math.round(hitotsu).toLocaleString() + t('koni'), 's ac'));
      g.append(txt(20, 172, t(kikime ? 'd_kiku' : 'd_kikanai'), 's ' + (kikime ? 'ac' : 'r')), txt(20, 192, t('memo2'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('r_nanko'), Math.round(hitotsu).toLocaleString() + t('koni'), 'ac')),
        msg(t(!kikime ? 's2_kikanai' : e >= 19 ? 's2_ooi' : 's2_futsuu')));
      view.dataset.v = [e, Math.round(hitotsu)].join(); if (!u) return;
      if (!kikime) api.done(0); if (e >= 19) api.done(1);
    }
    draw();
  });

  add('seki', (el, t, api) => {
    let e = 15, u = 0; const view = h('div');
    el.append(slider(t('denshi'), 0, 20, 1, 15, v => '10^' + v, v => { e = +v; u = 1; draw(); }).el, view);
    function draw() {
      const pe = 20 - e;
      const g = svg(480, 196, { 'data-fit': 1, 'aria-label': t('aria3') });
      g.append(txt(20, 18, t('jiku3'), 's'));
      const X = 150, W = 300, lg = v => v / 21;
      g.append(txt(20, 52, t('r_den'), 's g'), box(X, 38, Math.max(3, W * lg(e)), 20, 'bxb', 3), txt(470, 52, '10^' + e, 's e'));
      g.append(txt(20, 92, t('r_ana'), 's g'), box(X, 78, Math.max(3, W * lg(pe)), 20, 'bxa', 3), txt(470, 92, '10^' + pe, 's e'));
      for (let i = 0; i <= 20; i += 5) g.append(line(X + W * lg(i), 100, X + W * lg(i), 105, 'lns'), txt(X + W * lg(i), 118, '10^' + i, 'm s g'));
      g.append(txt(20, 148, t('r_kake') + ' 10^' + e + ' x 10^' + pe + ' = 10^20', 's ac'));
      g.append(txt(20, 172, t(e === 10 ? 'd_onaji' : e > 10 ? 'd_nkata' : 'd_pkata'), 's g'), txt(20, 192, t('memo3'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('r_den'), '10^' + e), rd(t('r_ana'), '10^' + pe), rd(t('r_kake'), '10^20', 'ac')),
        msg(t(e === 10 ? 's3_onaji' : e >= 18 ? 's3_kiwa' : e > 10 ? 's3_n' : 's3_p')));
      view.dataset.v = [e, pe].join(); if (!u) return;
      if (e >= 18) api.done(0); if (e <= 3) api.done(1);
    }
    draw();
  });
})();
