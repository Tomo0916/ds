/* 講座「装置が、メモリのふりをする」：メモリマップドI/O */
(() => {
  const { add, h, svg, txt, box, line, arrow, btn, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);
  const HEX = n => '0x' + n.toString(16).toUpperCase().padStart(8, '0');

  add('addrmap', (el, t, api) => {
    const A = [[0x00001000, 'rom'], [0x20008000, 'ram'], [0x40000404, 'led'], [0x40000C00, 'nashi']];
    let i = 2, u = 0; const view = h('div'), mita = new Set([2]);
    el.append(h('div', { class: 'row' }, pick(A.map((a, k) => [String(k), HEX(a[0])]), '2', v => { i = +v; u = 1; mita.add(i); draw(); }).el), view);
    function draw() {
      const [adr, who] = A[i];
      const g = svg(480, 190, { 'data-fit': 1, 'aria-label': t('aria') });
      const SOU = [['rom', 0x00000000, 36], ['ram', 0x20000000, 70], ['led', 0x40000400, 104], ['timer', 0x40000000, 138]];
      g.append(box(20, 20, 150, 26, 'bxa'), txt(95, 37, t('cpu'), 'm s'), txt(20, 60, t('kaku') + '：', 's'), txt(20, 78, HEX(adr), 'mono s ac'),
        arrow(172, 33, 230, 33, 'lna'), box(230, 20, 100, 26, 'bx'), txt(280, 37, t('decoder'), 'm s'));
      SOU.forEach(([k, base, y]) => { const hit = k === who;
        g.append(box(340, y - 16, 130, 26, hit ? 'bxa' : 'bx'), txt(405, y + 1, t(k), 'm s' + (hit ? ' ac' : '')),
          hit ? arrow(332, 33, 338, y - 3, 'lna') : line(332, 33, 338, y - 3, 'lng', { style: 'stroke-dasharray:2 3' })); });
      g.append(txt(20, 112, t('kekka') + '：', 's'), txt(20, 130, t(who === 'nashi' ? 'reigai' : who), 's' + (who === 'nashi' ? ' r' : ' ac')),
        txt(20, 184, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('adr'), HEX(adr)), rd(t('kotaeru'), t(who === 'nashi' ? 'reigai' : who), who === 'nashi' ? 'bad' : 'ok'), rd(t('mita'), mita.size + '/4')),
        msg(t('s_' + who)));
      view.dataset.v = [i, who].join(); if (!u) return;
      if (who === 'nashi') api.done(0); if (mita.size >= 4) api.done(1);
    }
    draw();
  });

  add('mmioled', (el, t, api) => {
    let bit = 0, u = 0; const view = h('div');
    const osu = k => { bit ^= (1 << k); u = 1; draw(); };
    el.append(h('div', { class: 'row' }, ...[0, 1, 2, 3].map(k => btn(t('bit') + k, () => osu(k)))), view);
    function draw() {
      const g = svg(480, 150, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 26, t('banchi') + ' 0x40000400', 'mono s'), box(20, 36, 200, 30, 'bx'),
        txt(120, 57, bit.toString(2).padStart(4, '0'), 'm mono b'), txt(20, 86, t('kaita'), 's'));
      [3, 2, 1, 0].forEach((k, j) => { const on = bit >> k & 1, x = 270 + j * 50;
        g.append(box(x, 36, 34, 30, on ? 'bxa' : 'bx'), txt(x + 17, 57, on ? t('on') : t('off'), 'm s' + (on ? ' ac' : '')),
          txt(x + 17, 84, t('bit') + k, 'm s')); });
      g.append(txt(20, 116, t('setsumei'), 's'), txt(20, 138, t('setsumei2'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('atai'), '0b' + bit.toString(2).padStart(4, '0')), rd(t('tsuita'), [0, 1, 2, 3].filter(k => bit >> k & 1).length + t('ko'), bit ? 'ok' : '')),
        msg(t(bit === 15 ? 's_zenbu' : bit === 0 ? 's_zero' : 's_ippan')));
      view.dataset.v = [bit].join(); if (!u) return;
      if (bit === 15) api.done(0); if (bit === 0) api.done(1);
    }
    draw();
  });

  add('volatilebug', (el, t, api) => {
    let mode = 'nashi', u = 0; const view = h('div'), mita = new Set(['nashi']);
    el.append(h('div', { class: 'row' }, pick([['nashi', t('nashi')], ['ari', t('ari')]], mode, v => { mode = v; u = 1; mita.add(v); draw(); }).el), view);
    function draw() {
      const ari = mode === 'ari';
      const g = svg(480, 170, { 'data-fit': 1, 'aria-label': t('aria') });
      const code = ari
        ? ['while (*(volatile int*)0x40000000', '       == 0) { }', '/* 毎回、装置を読みに行く */']
        : ['while (*(int*)0x40000000 == 0) { }', '/* 最適化で、1回読んだ値を使い回す */', ''];
      code.forEach((l, i) => g.append(txt(20, 26 + i * 20, l, 'mono s')));
      for (let i = 0; i < 5; i++) { const x = 30 + i * 90, yomu = ari || i === 0;
        g.append(box(x, 100, 70, 26, yomu ? 'bxa' : 'bx'), txt(x + 35, 117, t(yomu ? 'yomu' : 'tobasu'), 'm s' + (yomu ? ' ac' : '')),
          txt(x + 35, 96, (i + 1) + t('kaime'), 'm s')); }
      g.append(txt(20, 146, t(ari ? 'ok2' : 'ng'), 's' + (ari ? ' ac' : ' r')), txt(20, 164, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('shitei'), t(mode)), rd(t('kekka'), t(ari ? 'nukeru' : 'tomaru'), ari ? 'ok' : 'bad')),
        msg(t('s_' + mode)));
      view.dataset.v = [mode].join(); if (!u) return;
      if (ari) api.done(0); if (mita.size >= 2) api.done(1);
    }
    draw();
  });
})();
