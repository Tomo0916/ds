/* 講座「急ぐ仕事が、待たされる」：優先度逆転 */
(() => {
  const { add, h, s, svg, txt, line, path, slider, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);
  const LOCK = 20, KOU = 10, KIGEN = 100, T = 200;

  add('prioinv', (el, t, api) => {
    let mid = 60, mode = 'nashi', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['nashi', t('nashi')], ['keisho', t('keisho')]], mode, v => { mode = v; u = 1; draw(); }).el),
      slider(t('chuu'), 0, 160, 20, 60, v => v + ' ms', v => { mid = +v; u = 1; draw(); }).el, view);
    function draw() {
      /* 0ms:低が走りだし錠前を取る 5ms:高が来る（錠前が要る） 8ms:中が来る */
      const matsu = mode === 'keisho' ? LOCK - 5 : LOCK + mid;
      const sg = [], P = (lane, a, b, cls) => sg.push([lane, a, b, cls]);
      P(2, 0, 5, 'fg'); /* 低（錠前を持っている） */
      if (mode === 'keisho') { P(2, 5, 20, 'fg'); P(1, 20, 20 + mid, 'fa'); P(0, 20, 20 + KOU, 'fb'); }
      else { P(2, 5, 8, 'fg'); P(1, 8, 8 + mid, 'fa'); P(2, 8 + mid, 8 + mid + 17, 'fg'); P(0, 8 + mid + 17, 8 + mid + 17 + KOU, 'fb'); }
      const kan = mode === 'keisho' ? 20 + KOU - 5 : 8 + mid + 17 + KOU - 5;
      const g = svg(480, 150, { 'data-fit': 1, 'aria-label': t('aria') }), X = ms => 60 + Math.min(T, ms) / T * 390, Y = l => 24 + l * 34;
      [t('kou'), t('naka'), t('tei')].forEach((nm, i) => g.append(txt(54, Y(i) + 15, nm, 'e s'), s('rect', { x: 60, y: Y(i), width: 390, height: 20, class: 'bxs' })));
      sg.forEach(q => g.append(s('rect', { x: X(q[1]), y: Y(q[0]), width: Math.max(1.5, X(q[2]) - X(q[1])), height: 20, class: q[3] })));
      g.append(line(X(5), 14, X(5), 128, 'lna', { style: 'stroke-dasharray:3 3' }), txt(X(5), 10, t('kita'), 'm s ac'),
        line(X(KIGEN + 5), 14, X(KIGEN + 5), 128, 'lnr'), txt(X(KIGEN + 5), 10, t('kigen'), 'm s r'), txt(60, 146, t('jou'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('matta'), matsu + ' ms', matsu > 40 ? 'bad' : 'ok'), rd(t('shuuryou'), kan + ' ms', kan > KIGEN ? 'bad' : 'ok')),
        msg(t(mode === 'keisho' ? 's_keisho' : kan > KIGEN ? 's_ochita' : 's_abunai')));
      view.dataset.v = [mode, mid, matsu, kan].join(); if (!u) return;
      if (mode === 'nashi' && kan > KIGEN) api.done(0); if (mode === 'keisho' && mid >= 140) api.done(1);
    }
    draw();
  });

  add('priomars', (el, t, api) => {
    let mode = 'nashi', mid = 120, u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['nashi', t('nashi')], ['keisho', t('keisho')]], mode, v => { mode = v; u = 1; draw(); }).el),
      slider(t('chuu'), 40, 200, 20, 120, v => v + ' ms', v => { mid = +v; u = 1; draw(); }).el, view);
    function draw() {
      const kan = mode === 'keisho' ? LOCK + KOU : LOCK + mid + KOU, ochiru = kan > KIGEN;
      const kaisuu = 24, ochita = ochiru ? kaisuu : 0;   /* 1日24回の通信のうち、落ちた回数 */
      const g = svg(480, 120, { 'data-fit': 1, 'aria-label': t('aria') });
      for (let i = 0; i < kaisuu; i++) { const x = 20 + i * 18.6, bad = i < ochita;
        g.append(s('rect', { x, y: 30, width: 14, height: 28, rx: 2, class: bad ? 'fr' : 'fg' })); if (bad) g.append(txt(x + 7, 74, '×', 'm s r')); }
      g.append(txt(20, 22, t('ichinichi'), 's'), txt(20, 104, ochiru ? t('saiki') : t('mondai'), ochiru ? 's r' : 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kakaru'), kan + ' ms', ochiru ? 'bad' : 'ok'), rd(t('ochita'), ochita + t('kai'), ochita ? 'bad' : 'ok')),
        msg(t(ochiru ? 's_reset' : mode === 'keisho' ? 's_naotta' : 's_tamatama')));
      view.dataset.v = [mode, mid, kan, ochita].join(); if (!u) return;
      if (mode === 'nashi' && ochita > 0) api.done(0); if (mode === 'keisho' && mid >= 180 && ochita === 0) api.done(1);
    }
    draw();
  });

  add('priomany', (el, t, api) => {
    let n = 1, naga = 20, keisho = 1, u = 0; const view = h('div'), WARI = 60;
    el.append(h('div', { class: 'row' }, pick([['1', t('keisho')], ['0', t('nashi')]], '1', v => { keisho = +v; u = 1; draw(); }).el),
      slider(t('kazu'), 0, 5, 1, 1, v => v + t('ko'), v => { n = +v; u = 1; draw(); }).el,
      slider(t('nagasa'), 5, 40, 5, 20, v => v + ' ms', v => { naga = +v; u = 1; draw(); }).el, view);
    function draw() {
      const matsu = keisho ? naga : naga + n * WARI;
      const g = svg(480, 120, { 'data-fit': 1, 'aria-label': t('aria') }), X = ms => 20 + Math.min(320, ms) / 320 * 430;
      g.append(s('rect', { x: 20, y: 40, width: 430, height: 24, class: 'bxs' }), s('rect', { x: 20, y: 40, width: Math.max(2, X(naga) - 20), height: 24, class: 'fg' }));
      if (!keisho) for (let i = 0; i < n; i++) { const a = naga + i * WARI; g.append(s('rect', { x: X(a), y: 40, width: Math.max(1.5, X(a + WARI) - X(a)), height: 24, class: 'fa' })); }
      g.append(line(X(KIGEN), 30, X(KIGEN), 74, 'lnr'), txt(X(KIGEN), 26, t('kigen'), 'm s r'),
        txt(20, 92, t('midori'), 's'), txt(20, 112, keisho ? t('nashiwari') : t('aowari'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('matsu'), matsu + ' ms', matsu > KIGEN ? 'bad' : 'ok'), rd(t('kime'), t(keisho ? 'ikko' : 'ikurademo'))),
        msg(t(keisho ? 's_kagiru' : matsu > KIGEN ? 's_nobiru' : 's_mada')));
      view.dataset.v = [keisho, n, naga, matsu].join(); if (!u) return;
      if (!keisho && matsu > KIGEN) api.done(0); if (keisho && n >= 4 && matsu <= KIGEN) api.done(1);
    }
    draw();
  });
})();
