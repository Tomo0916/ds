/* 技術紹介「書き直しても、前の字が残る」 */
(() => {
  const { add, h, svg, txt, box, line, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('jiyuu', (el, t, api) => {
    let k = 'jiyuu', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['jiyuu', t('k_jiyuu')], ['code', t('k_code')]], 'jiyuu', v => { k = v; u = 1; draw(); }).el), view);
    function draw() {
      const cd = k === 'code';
      const R = t('hyouki').split('・'), hit = [1, 1, 0, 0, 1, 0];
      const atari = cd ? 6 : hit.reduce((a, b) => a + b, 0);
      const g = svg(480, 212, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 18, t('jiku'), 's'));
      R.forEach((r, i) => { const y = 42 + i * 24, ok = cd || hit[i];
        g.append(box(20, y - 14, 18, 18, ok ? 'bxg' : 'bx', 3), txt(46, y, r, 's'),
          txt(300, y, cd ? t('c_onaji') : (hit[i] ? t('c_atari') : t('c_hazure')), 's ' + (ok ? 'ac' : 'g'))); });
      g.append(line(20, 192, 460, 192, 'lns'), txt(20, 208, t('mitsuketa') + ' ' + atari + ' / 6', 's ac'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('mitsuketa'), atari + ' / 6')),
        msg(t(cd ? 's_code' : 's_jiyuu')));
      view.dataset.v = [k, atari].join(); if (!u) return;
      if (cd) api.done(0); else api.done(1);
    }
    draw();
  });

  add('kesanai', (el, t, api) => {
    let k = 'uwagaki', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['uwagaki', t('k_uwa')], ['tsuiki', t('k_tsui')]], 'uwagaki', v => { k = v; u = 1; draw(); }).el), view);
    function draw() {
      const tsui = k === 'tsuiki';
      const rows = tsui
        ? [[t('r_1'), t('v_old'), t('hito_a'), '0'], [t('r_2'), t('v_new'), t('hito_b'), '1']]
        : [[t('r_1'), t('v_new'), t('hito_b'), '1']];
      const g = svg(480, 212, { 'data-fit': 1, 'aria-label': t('aria2') });
      g.append(txt(20, 18, t('jiku2'), 's'));
      g.append(txt(20, 42, t('h_no'), 's g'), txt(90, 42, t('h_atai'), 's g'), txt(220, 42, t('h_dare'), 's g'), txt(370, 42, t('h_itsu'), 's g'));
      rows.forEach((r, i) => { const y = 70 + i * 28;
        g.append(box(20, y - 18, 440, 24, r[3] === '1' ? 'bxa' : 'bx', 3),
          txt(28, y, r[0], 's'), txt(98, y, r[1], 's'), txt(228, y, r[2], 's'), txt(378, y, r[3] === '1' ? t('ato') : t('mae'), 's g')); });
      g.append(txt(20, 150, t('kansa'), 's g'));
      g.append(txt(20, 174, t(tsui ? 'q_ok' : 'q_ng'), 's ' + (tsui ? 'ac' : 'r')));
      g.append(txt(20, 204, t('memo2'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('nokotta'), String(rows.length)), rd(t('moto'), t(tsui ? 'r_aru' : 'r_nai'), tsui ? 'ac' : 'r')),
        msg(t(tsui ? 's2_tsuiki' : 's2_uwagaki')));
      view.dataset.v = [k, rows.length].join(); if (!u) return;
      if (tsui) api.done(0); else api.done(1);
    }
    draw();
  });

  add('awaseru', (el, t, api) => {
    const K = ['ketsuatsu', 'taion', 'kusuri', 'tabako'];
    let k = 'ketsuatsu', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick(K.map(x => [x, t('n_' + x)]), 'ketsuatsu', v => { k = v; u = 1; draw(); }).el), view);
    function draw() {
      const ochiru = k === 'tabako' || k === 'kusuri';
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria3') });
      g.append(txt(20, 18, t('jiku3'), 's'));
      g.append(txt(20, 44, t('byouin_a'), 's g'), txt(300, 44, t('byouin_b'), 's g'));
      g.append(box(20, 56, 180, 30, 'bxb', 3), txt(110, 76, t('a_' + k), 'm s'));
      g.append(box(280, 56, 180, 30, 'bxb', 3), txt(370, 76, t('b_' + k), 'm s'));
      g.append(line(200, 71, 280, 71, ochiru ? 'lnr' : 'lna'));
      g.append(txt(240, 62, ochiru ? '?' : '=', 'm ' + (ochiru ? 'r' : 'ac')));
      g.append(txt(20, 116, t(ochiru ? 'l_ochiru' : 'l_onaji'), 's ' + (ochiru ? 'r' : 'ac')));
      g.append(txt(20, 146, t('d_' + k), 's g'), txt(20, 168, t('d2_' + k), 's g'));
      g.append(txt(20, 196, t('memo3'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('n_' + k), t(ochiru ? 'r_ochiru' : 'r_onaji'), ochiru ? 'r' : 'ac')),
        msg(t('s3_' + k)));
      view.dataset.v = [k, ochiru ? 1 : 0].join(); if (!u) return;
      if (k === 'tabako') api.done(0); if (k === 'kusuri') api.done(1);
    }
    draw();
  });
})();
