/* 講座「別々に作ったのに、つながる理由」 */
(() => {
  const { add, h, s, svg, txt, box, line, slider, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('interop', (el, t, api) => {
    let hyoujun = 1, u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['1', t('ari')], ['0', t('nashi')]], '1', v => { hyoujun = +v; u = 1; draw(); }).el), view);
    function draw() {
      const N = 4, ugoku = hyoujun ? N * N : N;   /* 標準なしなら、同じ会社同士だけ */
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria') });
      const W = 72, H = 30;
      for (let i = 0; i < N; i++) { g.append(txt(96 + i * W + W / 2, 44, t('kaisha') + (i + 1), 'm s g'), txt(80, 72 + i * H + 20, t('kaisha') + (i + 1), 'e s g')); }
      for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const ok = hyoujun || i === j;
        g.append(box(96 + j * W, 72 + i * H, W - 4, H - 4, ok ? 'bxa' : 'bxr', 3), txt(96 + j * W + W / 2 - 2, 72 + i * H + 18, ok ? '○' : '×', 'm s')); }
      g.append(txt(20, 30, t('kumiawase'), 's'),
        txt(20, 212 - 18, t('ugoku') + '：' + ugoku + ' / ' + (N * N) + t('toori'), 's' + (hyoujun ? ' ac' : ' r')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('hyoujun'), t(hyoujun ? 'ari' : 'nashi')), rd(t('ugoku'), ugoku + t('toori'), hyoujun ? 'ok' : 'bad'), rd(t('tsunagu'), t(hyoujun ? 'dokodemo' : 'onajikaisha'))),
        msg(t(hyoujun ? 's_ari' : 's_nashi')));
      view.dataset.v = [hyoujun, ugoku].join(); if (!u) return;
      if (!hyoujun) api.done(0); if (hyoujun) api.done(1);
    }
    draw();
  });

  add('negotiate', (el, t, api) => {
    let a = 3, b = 3, u = 0; const view = h('div');
    el.append(slider(t('awa'), 1, 3, 1, 3, v => t('ban') + v, v => { a = +v; u = 1; draw(); }).el,
      slider(t('bwa'), 1, 3, 1, 3, v => t('ban') + v, v => { b = +v; u = 1; draw(); }).el, view);
    function draw() {
      const kyou = Math.min(a, b);
      const g = svg(480, 190, { 'data-fit': 1, 'aria-label': t('aria') });
      [[a, 36, t('awa'), 'bxa'], [b, 86, t('bwa'), 'bxb']].forEach(([v, y, na, cls]) => {
        g.append(txt(20, y + 20, na, 's'));
        for (let i = 1; i <= 3; i++) g.append(box(140 + (i - 1) * 100, y, 92, 28, i <= v ? cls : 'bxk', 3), txt(186 + (i - 1) * 100, y + 19, t('ban') + i, 'm s' + (i <= v ? '' : ' g')));
      });
      g.append(line(140 + (kyou - 1) * 100 + 46, 28, 140 + (kyou - 1) * 100 + 46, 124, 'lnr', { style: 'stroke-dasharray:3 3' }),
        txt(20, 148, t('kimaru') + '：' + t('ban') + kyou, 's ac'),
        txt(20, 170, t(kyou === 3 ? 'z_shinki' : 'z_furui'), 's'),
        txt(20, 192, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('awa'), t('ban') + a), rd(t('bwa'), t('ban') + b), rd(t('kimaru'), t('ban') + kyou, kyou === 3 ? 'ok' : '')),
        msg(t(kyou === 3 ? 's_onaji' : 's_ochiru')));
      view.dataset.v = [a, b, kyou].join(); if (!u) return;
      if (kyou === 1) api.done(0); if (a !== b) api.done(1);
    }
    draw();
  });

  add('mustshould', (el, t, api) => {
    const K = [['must', 100, 'k_must'], ['should', 70, 'k_should'], ['may', 35, 'k_may']];
    let i = 0, u = 0; const view = h('div'), mita = new Set([0]);
    el.append(h('div', { class: 'row' }, pick(K.map((x, j) => [String(j), t(x[0])]), '0', v => { i = +v; u = 1; mita.add(i); draw(); }).el), view);
    function draw() {
      const [na, wari, setsu] = K[i];
      const g = svg(480, 190, { 'data-fit': 1, 'aria-label': t('aria') });
      for (let k = 0; k < 10; k++) { const taiou = k < Math.round(wari / 10);
        g.append(box(20 + k * 44, 40, 38, 30, taiou ? 'bxa' : 'bxk', 3), txt(39 + k * 44, 60, taiou ? '○' : '×', 'm s' + (taiou ? '' : ' g'))); }
      g.append(txt(20, 32, t('jissou'), 's'),
        txt(20, 96, t('tsuyosa') + '：' + t(na), 's ac'),
        txt(20, 122, t(setsu), 's'),
        txt(20, 150, t('taiouritsu') + '：' + wari + '%', 's'),
        txt(20, 176, t(wari === 100 ? 'z_anshin' : 'z_tashikame'), 's' + (wari === 100 ? ' ac' : ' r')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('tsuyosa'), t(na)), rd(t('taiouritsu'), wari + '%', wari === 100 ? 'ok' : 'bad'), rd(t('tayoreru'), t(wari === 100 ? 'hai' : 'iie'), wari === 100 ? 'ok' : 'bad')),
        msg(t('s_' + na)));
      view.dataset.v = [na, wari].join(); if (!u) return;
      if (i === 2) api.done(0); if (mita.size >= 3) api.done(1);
    }
    draw();
  });
})();
