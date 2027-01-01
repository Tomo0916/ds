/* 技術紹介「読ませた文章が、命令になる」 */
(() => {
  const { add, h, svg, txt, box, line, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('hitosuji', (el, t, api) => {
    let k = 'hito', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['hito', t('k_hito')], ['model', t('k_model')]], 'hito', v => { k = v; u = 1; draw(); }).el), view);
    function draw() {
      const hito = k === 'hito';
      const P = [[t('p_sys'), 'bxb'], [t('p_user'), 'bxa'], [t('p_page'), 'bxr']];
      const g = svg(480, 192, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 18, t(hito ? 'jiku_h' : 'jiku_m'), 's'));
      if (hito) P.forEach((p, i) => { const y = 40 + i * 38;
        g.append(box(20, y, 300, 28, p[1], 3), txt(170, y + 18, p[0], 'm s'), txt(470, y + 18, t('w_' + i), 's e g')); });
      else { let x = 20; P.forEach((p, i) => { const w = 140;
        g.append(box(x, 56, w - 4, 28, 'bxs', 3), txt(x + w / 2 - 2, 74, p[0], 'm s')); x += w; });
        g.append(txt(240, 36, t('ichi'), 'm s g'), txt(20, 120, t('d_model'), 's r'), txt(20, 144, t('d_model2'), 's g')); }
      g.append(txt(20, 186, t(hito ? 'memo_h' : 'memo_m'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('r_kugiri'), t(hito ? 'aru' : 'nai'), hito ? 'ac' : 'r')),
        msg(t(hito ? 's_hito' : 's_model')));
      view.dataset.v = [k].join(); if (!u) return;
      if (!hito) api.done(0); else api.done(1);
    }
    draw();
  });

  add('kansetsu', (el, t, api) => {
    let k = 'futsuu', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['futsuu', t('k_futsuu')], ['shikake', t('k_shikake')]], 'futsuu', v => { k = v; u = 1; draw(); }).el), view);
    function draw() {
      const waru = k === 'shikake';
      const g = svg(480, 208, { 'data-fit': 1, 'aria-label': t('aria2') });
      g.append(txt(20, 18, t('jiku2'), 's'));
      g.append(box(20, 40, 130, 30, 'bxb', 3), txt(85, 60, t('n_page'), 'm s'));
      g.append(box(180, 40, 120, 30, 'bxg', 3), txt(240, 60, t('n_ai'), 'm s'));
      g.append(box(330, 40, 130, 30, waru ? 'bxr' : 'bxa', 3), txt(395, 60, t(waru ? 'n_soto' : 'n_user'), 'm s'));
      g.append(line(150, 55, 180, 55, 'lna'), line(300, 55, 330, 55, waru ? 'lnr' : 'lna'));
      g.append(txt(20, 96, t('p_naka'), 's g'), txt(20, 118, t(waru ? 'naka_waru' : 'naka_futsuu'), 's ' + (waru ? 'r' : '')));
      g.append(line(20, 134, 460, 134, 'lns'));
      g.append(txt(20, 156, t('p_kekka'), 's g'), txt(20, 178, t(waru ? 'kekka_waru' : 'kekka_futsuu'), 's ' + (waru ? 'r' : 'ac')));
      g.append(txt(20, 204, t('memo2'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('p_kekka'), t(waru ? 'r_moreru' : 'r_futsuu'), waru ? 'r' : 'ac')),
        msg(t(waru ? 's2_shikake' : 's2_futsuu')));
      view.dataset.v = [k, waru ? 1 : 0].join(); if (!u) return;
      if (waru) api.done(0); else api.done(1);
    }
    draw();
  });

  add('teate', (el, t, api) => {
    const D = { mushi: [0, 0], kengen: [1, 0], kakunin: [1, 1], wakeru: [1, 0] };
    let k = 'mushi', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick(Object.keys(D).map(x => [x, t('t_' + x)]), 'mushi', v => { k = v; u = 1; draw(); }).el), view);
    function draw() {
      const [tome, kizuku] = D[k];
      const g = svg(480, 196, { 'data-fit': 1, 'aria-label': t('aria3') });
      g.append(txt(20, 18, t('jiku3'), 's'));
      const rows = [[t('q_ugoku'), tome], [t('q_kizuku'), kizuku]];
      rows.forEach((r, i) => { const y = 50 + i * 36;
        g.append(box(20, y - 16, 18, 18, r[1] ? 'bxg' : 'bxr', 3), txt(50, y, r[0], 's'), txt(470, y, t(r[1] ? 'yes' : 'no'), 's e ' + (r[1] ? 'ac' : 'r'))); });
      g.append(line(20, 112, 460, 112, 'lns'));
      g.append(txt(20, 136, t('d_' + k), 's g'), txt(20, 158, t('d2_' + k), 's g'));
      g.append(txt(20, 192, t('memo3'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('q_ugoku'), t(tome ? 'yes' : 'no'), tome ? 'ac' : 'r'), rd(t('q_kizuku'), t(kizuku ? 'yes' : 'no'), kizuku ? 'ac' : 'r')),
        msg(t('s3_' + k)));
      view.dataset.v = [k, tome, kizuku].join(); if (!u) return;
      if (k === 'mushi') api.done(0); if (k === 'kakunin') api.done(1);
    }
    draw();
  });
})();
