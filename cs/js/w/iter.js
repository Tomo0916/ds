/* 講座「全部そろう前に、使い始める」：イテレータと遅延評価 */
(() => {
  const { add, h, svg, txt, box, line, arrow, btn, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('lazyall', (el, t, api) => {
    const KEN = [100, 10000, 1000000, 10000000]; let k = 0, hoshii = 3, u = 0; const view = h('div');
    el.append(slider(t('kensuu'), 0, 3, 1, 0, i => KEN[+i].toLocaleString('ja-JP') + t('ken'), i => { k = +i; u = 1; draw(); }).el, view);
    function draw() {
      const n = KEN[k], zenbu = n, chikuji = Math.min(n, 231);
      const memZ = n * 8 / 1e6, memC = 0.00008;
      const g = svg(480, 150, { 'data-fit': 1, 'aria-label': t('aria') });
      const W = v => Math.max(2, Math.log10(v + 1) / 7 * 340);
      g.append(txt(30, 34, t('zenbu'), 's'), box(30, 42, W(zenbu), 24, 'bxr'), txt(30 + W(zenbu) + 6, 60, zenbu.toLocaleString('ja-JP') + t('kai'), 's r'),
        txt(30, 94, t('chikuji'), 's'), box(30, 102, W(chikuji), 24, 'bxa'), txt(30 + W(chikuji) + 6, 120, chikuji.toLocaleString('ja-JP') + t('kai'), 's ac'),
        txt(30, 144, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('zenbu'), zenbu.toLocaleString('ja-JP') + t('kai'), n >= 1e6 ? 'bad' : ''), rd(t('chikuji'), chikuji.toLocaleString('ja-JP') + t('kai'), 'ok'), rd(t('memory'), memZ > 1 ? memZ.toFixed(0) + ' MB' : '< 1 MB', memZ > 10 ? 'bad' : '')),
        msg(t(n >= 1e6 ? 's_ookii' : n <= 100 ? 's_chiisai' : 's_ippan')));
      view.dataset.v = [n, chikuji].join(); if (!u) return;
      if (n >= 1e6) api.done(0); if (n <= 100) api.done(1);
    }
    draw();
  });

  add('genstep', (el, t, api) => {
    const ST = ['s0', 's1', 's2', 's3', 's4', 's5', 's6'];
    let i = 0, u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, btn(t('tsugi'), () => { i = Math.min(6, i + 1); u = 1; draw(); }), btn(t('modoru'), () => { i = 0; u = 1; draw(); })), view);
    function draw() {
      const naka = [1, 2, 4, 5].includes(i);        /* 関数の中で動いている段階 */
      const dashita = i >= 2 ? Math.floor((i) / 3) + (i >= 5 ? 1 : 0) : 0;
      const g = svg(480, 170, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(box(20, 24, 180, 110, naka ? 'bxa' : 'bx'), txt(110, 44, t('kansuu'), 'm s'),
        box(280, 24, 180, 110, naka ? 'bx' : 'bxa'), txt(370, 44, t('yobidashi'), 'm s'));
      const LINES = [t('l1'), t('l2'), t('l3')];
      LINES.forEach((na, j) => { const y = 66 + j * 22, koko = naka && ((i === 1 && j === 0) || (i === 2 && j === 1) || (i === 4 && j === 2) || (i === 5 && j === 1));
        g.append(box(30, y - 12, 160, 18, koko ? 'bxa' : 'bx'), txt(36, y + 2, na, 'mono s' + (koko ? ' ac' : ''))); });
      if (i >= 1 && naka) g.append(arrow(206, 50, 274, 50, 'lna'), txt(240, 42, t('yobu'), 'm s'));
      if (i === 3 || i === 6) g.append(arrow(274, 100, 206, 100, 'lna'), txt(240, 118, t('kaesu') + ' ' + (i === 3 ? '77' : '154'), 'm s ac'));
      g.append(txt(20, 160, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('dankai'), i + '/6'), rd(t('ima'), t(ST[i])), rd(t('dashita'), (i >= 6 ? 2 : i >= 3 ? 1 : 0) + t('ko'))),
        msg(t('s_' + i)));
      view.dataset.v = [i].join(); if (!u) return;
      if (i === 6) api.done(0); if (i >= 3) api.done(1);
    }
    draw();
  });

  add('nagare', (el, t, api) => {
    let mode = 'zenbu', u = 0; const view = h('div'), mita = new Set(['zenbu']);
    el.append(h('div', { class: 'row' }, pick([['zenbu', t('zenbu')], ['nagasu', t('nagasu')]], mode, v => { mode = v; u = 1; mita.add(v); draw(); }).el), view);
    function draw() {
      const N = 12, hoshii = 3;
      /* 全部：各段で12件ずつ処理。流す：必要な分だけ */
      const kaisuu = mode === 'zenbu' ? [N, N, N] : [7, 7, 3];
      const g = svg(480, 170, { 'data-fit': 1, 'aria-label': t('aria') });
      ['dan1', 'dan2', 'dan3'].forEach((k, i) => { const x = 40 + i * 150;
        g.append(box(x, 40, 110, 44, 'bxa'), txt(x + 55, 60, t(k), 'm s'), txt(x + 55, 76, kaisuu[i] + t('kai'), 'm s ac'));
        if (i < 2) g.append(arrow(x + 110, 62, x + 150, 62, 'ln')); });
      const goukei = kaisuu.reduce((a, b) => a + b, 0);
      /* 流れる粒 */
      for (let j = 0; j < N; j++) { const tsukau = mode === 'zenbu' || j < 7;
        g.append(box(44 + j * 34, 108, 26, 16, tsukau ? 'bxa' : 'bx'), txt(57 + j * 34, 121, String(j + 1), 'm s' + (tsukau ? '' : ' g'))); }
      g.append(txt(40, 142, t('tsubu'), 's'), txt(40, 162, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('yarikata'), t(mode)), rd(t('goukei'), goukei + t('kai'), mode === 'nagasu' ? 'ok' : 'bad'), rd(t('mita'), mita.size + '/2')),
        msg(t('s_' + mode)));
      view.dataset.v = [mode, goukei].join(); if (!u) return;
      if (mode === 'nagasu') api.done(0); if (mita.size >= 2) api.done(1);
    }
    draw();
  });
})();
