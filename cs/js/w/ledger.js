/* 技術紹介「帳簿を、2か所に書く理由」 */
(() => {
  const { add, h, svg, txt, box, line, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);
  const Y = n => n.toLocaleString() + ' 円';

  add('ryouhou', (el, t, api) => {
    const T = ['uru', 'shiire', 'yachin', 'kaishuu'];
    const D = { uru: ['genkin', 12000, 'uriage', 12000], shiire: ['shiirek', 7000, 'ginkou', 7000],
      yachin: ['yachink', 30000, 'genkin', 30000], kaishuu: ['ginkou', 50000, 'urikake', 50000] };
    let k = 'uru', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick(T.map(x => [x, t('t_' + x)]), 'uru', v => { k = v; u = 1; draw(); }).el), view);
    function draw() {
      const [a, av, b, bv] = D[k];
      const g = svg(480, 190, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 20, t('jiku'), 's'));
      g.append(txt(130, 46, t('kari'), 'm s g'), txt(350, 46, t('kashi'), 'm s g'));
      g.append(box(20, 56, 220, 44, 'bxa', 4), txt(130, 76, t('k_' + a), 'm s'), txt(130, 94, Y(av), 'm s'));
      g.append(box(250, 56, 220, 44, 'bxb', 4), txt(360, 76, t('k_' + b), 'm s'), txt(360, 94, Y(bv), 'm s'));
      g.append(line(240, 78, 250, 78, 'ln'));
      g.append(txt(130, 130, t('goukei') + ' ' + Y(av), 'm s'), txt(360, 130, t('goukei') + ' ' + Y(bv), 'm s'));
      g.append(txt(240, 158, '＝', 'm s ac'));
      g.append(txt(20, 184, t('h_au'), 's ac'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kari'), t('k_' + a)), rd(t('kashi'), t('k_' + b))),
        msg(t('s_' + k)));
      view.dataset.v = [k].join(); if (!u) return;
      if (k === 'yachin') api.done(0); if (k === 'kaishuu') api.done(1);
    }
    draw();
  });

  add('machigai', (el, t, api) => {
    const M = ['seikai', 'katahou', 'ryouhou2', 'gyakku'];
    const BASE = 99000;
    let m = 'seikai', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick(M.map(x => [x, t('m_' + x)]), 'seikai', v => { m = v; u = 1; draw(); }).el), view);
    function draw() {
      const kari = m === 'katahou' ? BASE + 108000 : m === 'ryouhou2' ? BASE + 108000 : BASE;
      const kashi = m === 'ryouhou2' ? BASE + 108000 : BASE;
      const au = kari === kashi, mitsukaru = !au;
      const g = svg(480, 192, { 'data-fit': 1, 'aria-label': t('aria2') });
      g.append(txt(20, 20, t('jiku2'), 's'));
      const mx = Math.max(kari, kashi);
      [[t('kari'), kari], [t('kashi'), kashi]].forEach((r, i) => {
        const y = 42 + i * 40;
        g.append(txt(20, y + 14, r[0], 's g'), box(90, y, Math.max(3, 280 * r[1] / mx), 20, au ? 'bxg' : 'bxr', 3),
          txt(470, y + 14, Y(r[1]), 's e'));
      });
      g.append(txt(20, 140, t('sa') + '：' + Y(Math.abs(kari - kashi)), 's' + (au ? ' g' : ' r')),
        txt(20, 166, au ? t('h_sorotta') : t('h_zureta'), 's' + (au ? ' ac' : ' r')),
        txt(20, 188, mitsukaru ? t('h_mitsukaru') : m === 'seikai' ? t('h_tadashii') : t('h_nogareru'), 's' + (mitsukaru ? ' ac' : m === 'seikai' ? ' g' : ' r')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('shiken'), au ? t('sorotta') : t('zureta'), au ? 'ok' : 'bad'), rd(t('kizuku'), t(m === 'seikai' ? 'n_nashi' : mitsukaru ? 'n_hai' : 'n_iie'), mitsukaru || m === 'seikai' ? 'ok' : 'bad')),
        msg(t('s2_' + m)));
      view.dataset.v = [m, au].join(); if (!u) return;
      if (m === 'katahou') api.done(0); if (m === 'ryouhou2' || m === 'gyakku') api.done(1);
    }
    draw();
  });

  add('torikeshi', (el, t, api) => {
    let k = 'kesu', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['kesu', t('y_kesu')], ['uwagaki', t('y_uwagaki')], ['akaden', t('y_akaden')]], 'kesu', v => { k = v; u = 1; draw(); }).el), view);
    function draw() {
      const rows = k === 'akaden' ? [['r1', 0], ['rrev', 2], ['r1b', 1], ['r2', 1]]
        : [[k === 'kesu' ? 'g_kesu' : 'g_uwa', 3], ['g_nai', 3], ['r1b', 1], ['r2', 1]];
      const nokoru = k === 'akaden';
      const g = svg(480, 212, { 'data-fit': 1, 'aria-label': t('aria3') });
      g.append(txt(20, 20, t('jiku3'), 's'));
      rows.forEach((r, i) => {
        const y = 36 + i * 32;
        g.append(box(20, y, 440, 26, r[1] === 0 ? 'bxs' : r[1] === 2 ? 'bxr' : r[1] === 3 ? 'bx' : 'bxa', 4),
          txt(30, y + 18, t(r[0]), 's' + (r[1] === 3 ? ' g' : '')));
      });
      g.append(txt(20, 184, t('ato') + '：' + t(nokoru ? 'a_wakaru' : 'a_wakaranai'), 's' + (nokoru ? ' ac' : ' r')),
        txt(20, 208, t(nokoru ? 'h_nokoru' : 'h_kieru'), 's' + (nokoru ? ' g' : ' r')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('yarikata'), t('y_' + k)), rd(t('ato'), t(nokoru ? 'a_wakaru' : 'a_wakaranai'), nokoru ? 'ok' : 'bad')),
        msg(t('s3_' + k)));
      view.dataset.v = [k, nokoru].join(); if (!u) return;
      if (!nokoru) api.done(0); else api.done(1);
    }
    draw();
  });
})();
