/* 講座「止まったことに、気づかせる」 */
(() => {
  const { add, h, s, svg, txt, box, line, slider, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('esa', (el, t, api) => {
    let kigen = 60, mae = 10, okure = 20, u = 0; const view = h('div');
    el.append(slider(t('kigen'), 5, 120, 5, 60, v => v + t('byou'), v => { kigen = +v; u = 1; draw(); }).el,
      slider(t('mae'), 0, 40, 5, 10, v => v + t('byou'), v => { mae = +v; u = 1; draw(); }).el,
      slider(t('okure'), 0, 150, 5, 20, v => v + t('byou'), v => { okure = +v; u = 1; draw(); }).el, view);
    function draw() {
      const naru = mae > 0 && okure >= kigen - mae, reset = okure >= kigen;
      const g = svg(480, 182, { 'data-fit': 1, 'aria-label': t('aria') });
      const X = v => 30 + Math.min(1, v / 150) * 400;
      g.append(txt(20, 20, t('jiku'), 's'), line(30, 60, 430, 60, 'ln'),
        box(30, 50, Math.max(2, X(okure) - 30), 20, reset ? 'bxr' : naru ? 'bxa' : 'bxg', 3),
        line(X(kigen), 40, X(kigen), 80, 'lnr'), txt(X(kigen), 96, t('kigen'), 'm s r'),
        mae > 0 ? line(X(kigen - mae), 40, X(kigen - mae), 80, 'lna') : txt(0, 0, '', 's'),
        mae > 0 ? txt(X(kigen - mae), 34, t('mae'), 'm s ac') : txt(0, 0, '', 's'),
        txt(30, 124, t('okure') + '：' + okure + t('byou'), 's'),
        txt(30, 148, t('jotai') + '：' + t(reset ? 'x_reset' : naru ? 'x_naru' : 'x_nashi'), 's' + (reset ? ' r' : naru ? ' ac' : ' g')),
        txt(30, 172, t(reset ? 'h_reset' : naru ? 'h_naru' : 'h_nashi'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('jotai'), t(reset ? 'x_reset' : naru ? 'x_naru' : 'x_nashi'), reset ? 'bad' : naru ? 'bad' : 'ok'), rd(t('kigen'), kigen + t('byou'))),
        msg(t(reset ? 's_reset' : naru ? 's_naru' : 's_nashi')));
      view.dataset.v = [kigen, mae, okure, reset].join(); if (!u) return;
      if (naru && !reset) api.done(0); if (reset) api.done(1);
    }
    draw();
  });

  add('wana', (el, t, api) => {
    let oki = 'warikomi', st = 0, u = 0; const MAX = 4; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['warikomi', t('o_wari')], ['shigoto', t('o_shigoto')]], 'warikomi', v => { oki = v; st = 0; u = 1; draw(); }).el,
      btn(t('susumu'), () => { if (st < MAX) { st++; u = 1; draw(); } }, 'p'), btn(t('saigo'), () => { st = MAX; u = 1; draw(); }), btn(t('hajime'), () => { st = 0; u = 1; draw(); })), view);
    function draw() {
      const katamaru = st >= 2, esa = st < 2 ? true : oki === 'warikomi';
      const reset = st >= 4 && !esa;
      const g = svg(480, 170, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 20, t('jiku2'), 's'));
      const ROW = [[t('r_honntai'), !katamaru], [t('r_esa'), esa], [t('r_kizuku'), reset]];
      ROW.forEach(([nm, on], i) => { const y = 34 + i * 32;
        g.append(txt(28, y + 17, nm, 's'), box(290, y, 90, 24, st === 0 ? 'bx' : on ? 'bxg' : 'bxr', 4),
          txt(335, y + 17, st === 0 ? '-' : t(on ? 'hai' : 'iie'), 'm s')); });
      const LOG = [t('l0'), t('l1'), t('l2'), oki === 'warikomi' ? t('l3wari') : t('l3shigoto'), reset ? t('l4reset') : t('l4nothing')];
      g.append(txt(28, 146, LOG[Math.min(st, 4)], 's' + (st >= 4 && !reset ? ' r' : '')),
        txt(28, 168, t(st < MAX ? 'h_tochuu' : reset ? 'h_ok' : 'h_ng'), 's' + (st >= MAX && !reset ? ' r' : ' g')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('oki'), t('o_' + (oki === 'warikomi' ? 'wari' : 'shigoto'))), rd(t('kizuku'), st < MAX ? '-' : t(reset ? 'hai' : 'iie'), st < MAX ? '' : reset ? 'ok' : 'bad')),
        msg(t(st === 0 ? 'p0' : st < MAX ? 'p_tochuu' : reset ? 'p_ok' : 'p_ng')));
      view.dataset.v = [oki, st, reset].join(); if (!u) return;
      if (oki === 'warikomi' && st >= MAX) api.done(0); if (oki === 'shigoto' && st >= MAX) api.done(1);
    }
    draw();
  });

  add('tomeru', (el, t, api) => {
    let mode = 'futsuu', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['futsuu', t('m_futsuu')], ['v', t('m_v')], ['nowayout', t('m_nowayout')]], 'futsuu', v => { mode = v; u = 1; draw(); }).el), view);
    function draw() {
      const tomaru = mode === 'v', reset = mode !== 'v';
      const g = svg(480, 170, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 20, t('jiku3'), 's'));
      const ROW = [[t('r_ochiru'), true], [t('r_tomaru'), tomaru], [t('r_reset'), reset]];
      ROW.forEach(([nm, on], i) => { const y = 36 + i * 34;
        g.append(txt(28, y + 17, nm, 's'), box(290, y, 90, 24, on ? (i === 2 ? 'bxa' : 'bxg') : 'bx', 4), txt(335, y + 17, t(on ? 'hai' : 'iie'), 'm s')); });
      g.append(txt(28, 156, t('h_' + mode), 's' + (mode === 'v' ? ' r' : ' g')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('toji'), t('m_' + mode)), rd(t('r_reset'), t(reset ? 'hai' : 'iie'), reset ? 'ok' : 'bad')),
        msg(t('s_' + mode)));
      view.dataset.v = [mode, reset].join(); if (!u) return;
      if (mode === 'v') api.done(0); if (mode === 'nowayout') api.done(1);
    }
    draw();
  });
})();
