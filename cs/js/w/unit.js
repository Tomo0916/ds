/* 講座「数に、単位をつけておく」 */
(() => {
  const { add, h, s, svg, txt, box, line, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);
  const dstr = (d, t) => [['m', d[0]], ['kg', d[1]], ['s', d[2]]].filter(x => x[1]).map(([n, e]) => n + (e === 1 ? '' : e)).join('・') || t('nashi');
  const add3 = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];

  add('jigen', (el, t, api) => {
    const SIKI = [
      ['hayasa', [1, 0, -1], [1, 0, -1], 1], ['chikara', [1, 1, -2], [1, 1, -2], 1],
      ['energy', [2, 1, -2], [2, 1, -1], 0], ['menseki', [2, 0, 0], [2, 0, 0], 1],
      ['atsuryoku', [-1, 1, -2], [0, 1, -2], 0]];
    let i = 0, u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick(SIKI.map(([k], n) => [String(n), t('n_' + k)]), '0', v => { i = +v; u = 1; draw(); }).el), view);
    function draw() {
      const [k, hidari, migi, ok] = SIKI[i];
      const g = svg(480, 160, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 22, t('jiku'), 's'), txt(24, 50, t('e_' + k), 's'),
        txt(24, 86, t('sahen') + '：' + dstr(hidari, t), 's'),
        txt(24, 112, t('uhen') + '：' + dstr(migi, t), 's' + (ok ? '' : ' r')),
        box(300, 66, 150, 34, ok ? 'bxg' : 'bxr', 4), txt(375, 88, t(ok ? 'au' : 'awanai'), 'm s'),
        txt(24, 150, t('h_' + k), 's' + (ok ? ' g' : ' r')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('shiki'), t('n_' + k)), rd(t('kekka'), t(ok ? 'au' : 'awanai'), ok ? 'ok' : 'bad')), msg(t('s_' + k)));
      view.dataset.v = [k, ok].join(); if (!u) return;
      if (!ok) api.done(0); if (ok && i > 0) api.done(1);
    }
    draw();
  });

  add('kansan', (el, t, api) => {
    let mode = 'nashi', u = 0; const view = h('div');
    const R = 4.45;
    el.append(h('div', { class: 'row' }, pick([['nashi', t('m_nashi')], ['ichido', t('m_ichido')], ['nijuu', t('m_nijuu')]], 'nashi', v => { mode = v; u = 1; draw(); }).el), view);
    function draw() {
      const bai = mode === 'nashi' ? 1 / R : mode === 'ichido' ? 1 : R;
      const g = svg(480, 180, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 22, t('jiku2'), 's'));
      [[t('chijou'), 60, t('u_lbf')], [t('file'), 240, t('u_ns')], [t('kijou'), 400, t('u_ns')]].forEach(([nm, x, un]) => {
        g.append(box(x - 54, 36, 108, 26, 'bx', 4), txt(x, 53, nm, 'm s'), txt(x, 76, un, 'm s g')); });
      g.append(line(114, 49, 186, 49, 'lna'), line(294, 49, 346, 49, 'lna'),
        txt(150, 36, mode === 'nashi' ? t('sonomama') : '×4.45', 'm s' + (mode === 'nashi' ? ' r' : ' ac')),
        txt(320, 36, mode === 'nijuu' ? '×4.45' : '', 'm s r'),
        txt(24, 108, t('tsutawaru') + '：' + (bai === 1 ? t('tadashii') : bai > 1 ? '4.45' + t('bai') : t('yonbun')), 's' + (bai === 1 ? ' ac' : ' r')),
        txt(24, 134, t('kekkaK') + '：' + t('k_' + mode), 's' + (bai === 1 ? '' : ' r')),
        txt(24, 164, t('h_' + mode), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kansanba'), t('m_' + mode)), rd(t('kekka'), t(bai === 1 ? 'seikou' : 'shippai'), bai === 1 ? 'ok' : 'bad')), msg(t('s_' + mode)));
      view.dataset.v = [mode, bai.toFixed(3)].join(); if (!u) return;
      if (mode === 'nashi') api.done(0); if (mode === 'nijuu') api.done(1);
    }
    draw();
  });

  add('kata', (el, t, api) => {
    const RY = { nagasa: [1, 0, 0], jikan: [0, 0, 1], hayasa: [1, 0, -1], shitsuryou: [0, 1, 0] };
    const KY = Object.keys(RY), OP = ['tasu', 'hiku', 'kakeru', 'waru'];
    let a = 'nagasa', o = 'tasu', b = 'jikan', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick(KY.map(k => [k, t(k)]), 'nagasa', v => { a = v; u = 1; draw(); }).el,
      pick(OP.map(k => [k, t('o_' + k)]), 'tasu', v => { o = v; u = 1; draw(); }).el,
      pick(KY.map(k => [k, t(k)]), 'jikan', v => { b = v; u = 1; draw(); }).el), view);
    function draw() {
      const da = RY[a], db = RY[b], onaji = da.every((x, i) => x === db[i]);
      const tasuhiku = o === 'tasu' || o === 'hiku';
      const ok = tasuhiku ? onaji : true;
      const kekka = tasuhiku ? da : add3(da, db, o === 'kakeru' ? 1 : -1);
      const namae = Object.keys(RY).find(k => RY[k].every((x, i) => x === kekka[i]));
      const g = svg(480, 150, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 22, t('jiku3'), 's'),
        box(24, 36, 120, 28, 'bxb', 4), txt(84, 55, t(a) + '（' + dstr(da, t) + '）', 'm s'),
        txt(160, 55, t('o_' + o), 'm s'),
        box(180, 36, 120, 28, 'bxg', 4), txt(240, 55, t(b) + '（' + dstr(db, t) + '）', 'm s'),
        txt(320, 55, '=', 'm s'),
        box(336, 36, 120, 28, ok ? 'bxa' : 'bxr', 4), txt(396, 55, ok ? dstr(kekka, t) : t('dame'), 'm s'),
        txt(24, 92, ok ? t('kekkaT') + '：' + (namae ? t(namae) : t('nanashi')) + '（' + dstr(kekka, t) + '）' : t('tasenai'), 's' + (ok ? '' : ' r')),
        txt(24, 126, t(ok ? (tasuhiku ? 'h_onaji' : 'h_kake') : 'h_chigau'), 's' + (ok ? ' g' : ' r')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kekka'), t(ok ? 'yurusu' : 'dame'), ok ? 'ok' : 'bad'), rd(t('tani'), ok ? dstr(kekka, t) : '-')),
        msg(t(!ok ? 'p_dame' : tasuhiku ? 'p_onaji' : namae === 'hayasa' ? 'p_hayasa' : 'p_kake')));
      view.dataset.v = [a, o, b, ok].join(); if (!u) return;
      if (!ok) api.done(0); if (ok && namae === 'hayasa') api.done(1);
    }
    draw();
  });
})();
