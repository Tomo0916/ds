/* 技術紹介「どのコミットで壊れたかを、当てる」 */
(() => {
  const { add, h, s, svg, txt, box, line, slider, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('hanbun', (el, t, api) => {
    const N = 64, KOWARE = 41;
    let lo = 0, hi = N, kai = 0, u = 0; const view = h('div');
    function step() { if (hi - lo <= 1) return; const m = (lo + hi) >> 1; kai++; if (m >= KOWARE) hi = m; else lo = m; }
    el.append(h('div', { class: 'row' }, btn(t('shiru'), () => { step(); u = 1; draw(); }, 'p'),
      btn(t('saigo'), () => { while (hi - lo > 1) step(); u = 1; draw(); }), btn(t('hajime'), () => { lo = 0; hi = N; kai = 0; u = 1; draw(); })), view);
    function draw() {
      const owari = hi - lo <= 1, mannaka = owari ? null : (lo + hi) >> 1;
      const g = svg(480, 170, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 20, t('jiku'), 's'));
      for (let i = 0; i < N; i++) { const x = 28 + (i % 32) * 13.8, y = 34 + Math.floor(i / 32) * 30;
        const naka = i >= lo && i < hi;
        g.append(box(x, y, 11, 22, i === mannaka ? 'bxa' : !naka ? 'bx' : i >= KOWARE ? 'bxs' : 'bxs', 2)); }
      g.append(txt(28, 112, t('nokori') + '：' + (hi - lo) + t('ko'), 's'),
        txt(28, 136, t('kaisuu') + '：' + kai + t('kai') + '　' + t('zenbu') + '：' + N + t('kai'), 's' + (kai ? ' ac' : ' g')),
        txt(28, 164, owari ? t('h_owari') + ' ' + hi : t('h_tochuu') + ' ' + (mannaka === null ? '-' : mannaka), 's' + (owari ? ' ac' : '')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('nokori'), (hi - lo) + t('ko')), rd(t('kaisuu'), kai + t('kai'), owari ? 'ok' : '')),
        msg(t(!kai ? 'p0' : owari ? 'p_owari' : 'p_tochuu')));
      view.dataset.v = [lo, hi, kai].join(); if (!u) return;
      if (kai >= 1) api.done(0); if (owari) api.done(1);
    }
    draw();
  });

  add('tobasu', (el, t, api) => {
    let warai = 20, u = 0; const view = h('div');
    el.append(slider(t('warai'), 0, 60, 5, 20, v => v + '%', v => { warai = +v; u = 1; draw(); }).el, view);
    function draw() {
      const N = 1000, k = Math.ceil(Math.log2(N)), yoke = Math.round(k * warai / 100 / (1 - warai / 100) * 10) / 10;
      const zan = Math.max(1, Math.round(N * warai / 100 / N * 2));
      const g = svg(480, 170, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 20, t('jiku2'), 's'));
      const M = 40;
      for (let i = 0; i < M; i++) { const x = 28 + i * 11, ng = (i * 97 % 100) < warai;
        g.append(box(x, 36, 9, 26, ng ? 'bxr' : 'bxg', 2)); }
      g.append(txt(28, 82, t('tate') + '：' + (100 - warai) + '%　' + t('tatanai') + '：' + warai + '%', 's'),
        txt(28, 112, t('kihon') + '：' + k + t('kai'), 's g'),
        txt(28, 136, t('yokei') + '：' + t('yaku') + ' ' + yoke.toFixed(1) + t('kai'), 's' + (yoke > 4 ? ' r' : ' ac')),
        txt(28, 164, t(warai === 0 ? 'h_nashi' : warai >= 50 ? 'h_ooi' : 'h_sukoshi'), 's' + (warai >= 50 ? ' r' : ' g')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('tatanai'), warai + '%'), rd(t('goukei'), (k + yoke).toFixed(1) + t('kai'), yoke > 4 ? 'bad' : 'ok')),
        msg(t(warai === 0 ? 's_nashi' : warai >= 50 ? 's_ooi' : 's_sukoshi')));
      view.dataset.v = [warai, yoke.toFixed(1)].join(); if (!u) return;
      if (warai >= 50) api.done(0); if (warai === 0) api.done(1);
    }
    draw();
  });

  add('burebure', (el, t, api) => {
    let p = 10, kai = 1, u = 0; const view = h('div');
    el.append(slider(t('shippai'), 0, 40, 5, 10, v => v + '%', v => { p = +v; u = 1; draw(); }).el,
      h('div', { class: 'row' }, pick([['1', t('k1')], ['3', t('k3')]], '1', v => { kai = +v; u = 1; draw(); }).el), view);
    function draw() {
      const pp = p / 100, ayamari = kai === 1 ? pp : Math.pow(pp, 3), k = 10, sei = Math.pow(1 - ayamari, k) * 100;
      const g = svg(480, 188, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 20, t('jiku3'), 's'),
        txt(28, 50, t('ichido') + '：' + (ayamari * 100).toFixed(1) + '%', 's' + (ayamari > 0.05 ? ' r' : '')),
        box(28, 58, Math.max(2, Math.min(400, ayamari * 400 * 2)), 18, ayamari > 0.05 ? 'bxr' : 'bxg', 3),
        txt(28, 104, t('tadoru') + '：' + sei.toFixed(0) + '%', 's' + (sei < 80 ? ' r' : ' ac')),
        box(28, 112, Math.max(2, sei / 100 * 400), 18, sei < 80 ? 'bxr' : 'bxg', 3),
        txt(28, 158, t(kai === 1 ? 'h_ichi' : 'h_san'), 's g'),
        txt(28, 178, t('chu'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('handan'), t('k' + kai)), rd(t('tadoru'), sei.toFixed(0) + '%', sei < 80 ? 'bad' : 'ok')),
        msg(t(p === 0 ? 's_nashi2' : kai === 3 ? 's_san' : sei < 50 ? 's_hidoi' : 's_ichi')));
      view.dataset.v = [p, kai, sei.toFixed(0)].join(); if (!u) return;
      if (kai === 1 && sei < 50) api.done(0); if (kai === 3) api.done(1);
    }
    draw();
  });
})();
