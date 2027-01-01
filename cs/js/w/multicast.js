/* 講座「1回送って、たくさんに届ける」 */
(() => {
  const { add, h, s, svg, txt, box, line, slider, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('fukusei', (el, t, api) => {
    let kata = 'moto', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['moto', t('moto')], ['wakare', t('wakare')]], 'moto', v => { kata = v; u = 1; draw(); }).el), view);
    function draw() {
      const wake = kata === 'wakare';
      const g = svg(480, 210, { 'data-fit': 1, 'aria-label': t('aria') });
      // 送信元 -> 中継A -> (中継B, 中継C) -> 受信者4人
      const SRC = [240, 38], A = [240, 84], B = [130, 132], C = [350, 132];
      const R = [[70, 182], [190, 182], [290, 182], [410, 182]];
      const label = (p, n) => txt(p[0], p[1] - 16, n + t('ko'), 'm s' + (n > 1 ? ' r' : ' ac'));
      g.append(txt(20, 26, t('jiku'), 's'));
      g.append(line(SRC[0], SRC[1] + 10, A[0], A[1] - 10, wake ? 'lna' : 'lnr'), label([270, 66], wake ? 1 : 4));
      [[A, B], [A, C]].forEach(([p, q]) => g.append(line(p[0], p[1] + 10, q[0], q[1] - 10, wake ? 'lna' : 'lnr')));
      g.append(label([150, 114], wake ? 1 : 2), label([330, 114], wake ? 1 : 2));
      R.forEach((r, i) => { const par = i < 2 ? B : C;
        g.append(line(par[0], par[1] + 10, r[0], r[1] - 12, 'lna'), box(r[0] - 26, r[1] - 10, 52, 24, 'bxb', 3), txt(r[0], r[1] + 7, t('uke'), 'm s')); });
      [[SRC, 'so'], [A, 'na'], [B, 'nb'], [C, 'nc']].forEach(([p, k]) => g.append(box(p[0] - 34, p[1] - 12, 68, 24, 'bxa', 4), txt(p[0], p[1] + 5, t(k), 'm s')));
      const goukei = wake ? 7 : 4 + 4 + 4;
      g.append(txt(20, 206, t('goukei') + '：' + goukei + t('ko') + '　' + t('setsumei'), 's' + (wake ? ' ac' : ' r')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('katachi'), t(kata)), rd(t('goukei'), goukei + t('ko'), wake ? 'ok' : 'bad')),
        msg(t(wake ? 's_wakare' : 's_moto')));
      view.dataset.v = [kata, goukei].join(); if (!u) return;
      if (!wake) api.done(0); if (wake) api.done(1);
    }
    draw();
  });

  add('sanka', (el, t, api) => {
    let joined = [1, 1, 0, 0], u = 0; const view = h('div');
    const btns = h('div', { class: 'row' });
    [0, 1, 2, 3].forEach(i => btns.append(btn(t('u' + i), () => { joined[i] = joined[i] ? 0 : 1; u = 1; draw(); }, 'sm')));
    el.append(btns, view);
    function draw() {
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria') });
      const A = [240, 50], B = [130, 110], C = [350, 110];
      const R = [[70, 168], [190, 168], [290, 168], [410, 168]];
      const bOn = joined[0] || joined[1], cOn = joined[2] || joined[3];
      g.append(txt(20, 30, t('jiku2'), 's'),
        line(A[0], A[1] + 10, B[0], B[1] - 10, bOn ? 'lna' : 'lns'),
        line(A[0], A[1] + 10, C[0], C[1] - 10, cOn ? 'lna' : 'lns'));
      R.forEach((r, i) => { const par = i < 2 ? B : C;
        g.append(line(par[0], par[1] + 10, r[0], r[1] - 12, joined[i] ? 'lna' : 'lns'),
          box(r[0] - 26, r[1] - 10, 52, 24, joined[i] ? 'bxa' : 'bxk', 3), txt(r[0], r[1] + 7, t('u' + i), 'm s' + (joined[i] ? '' : ' g'))); });
      [[A, 'na'], [B, 'nb'], [C, 'nc']].forEach(([p, k]) => g.append(box(p[0] - 34, p[1] - 12, 68, 24, 'bxb', 4), txt(p[0], p[1] + 5, t(k), 'm s')));
      const eda = (bOn ? 1 : 0) + (cOn ? 1 : 0) + joined.reduce((a, b) => a + b, 0);
      const nin = joined.reduce((a, b) => a + b, 0);
      g.append(txt(20, 194, t('eda') + '：' + eda + t('hon') + '　' + t('setsumei2'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('sanka'), nin + t('nin')), rd(t('eda'), eda + t('hon'), eda === 0 ? 'ok' : '')),
        msg(t(nin === 0 ? 's_zero' : nin === 4 ? 's_zenin' : 's_ichibu')));
      view.dataset.v = joined.join('') + ',' + eda; if (!u) return;
      if (nin === 0) api.done(0); if (nin === 4) api.done(1);
    }
    draw();
  });

  add('shinrai', (el, t, api) => {
    let nin = 100, ochi = 1, u = 0; const view = h('div');
    el.append(slider(t('ninzuu'), 10, 1000, 10, 100, v => v + t('nin'), v => { nin = +v; u = 1; draw(); }).el,
      slider(t('ochiru'), 0, 10, 1, 1, v => v + '%', v => { ochi = +v; u = 1; draw(); }).el, view);
    function draw() {
      const komatta = Math.round(nin * ochi / 100);
      const zenin = komatta > 0 ? nin : 0;
      const g = svg(480, 190, { 'data-fit': 1, 'aria-label': t('aria') });
      const W = v => Math.max(2, v / 1000 * 400);
      [['todoita', nin - komatta, 'bxa'], ['todokanai', komatta, 'bxr'], ['okurinaosu', zenin, 'bxr']].forEach(([k, v, c], j) => {
        const y = 44 + j * 44;
        g.append(txt(20, y + 17, t(k), 's'), box(160, y, W(v), 24, c, 3), txt(168 + W(v), y + 17, v + t('nin'), 's'));
      });
      g.append(txt(20, 30, t('jiku3'), 's'), txt(20, 186, t('setsumei3'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('ninzuu'), nin + t('nin')), rd(t('todokanai'), komatta + t('nin'), komatta ? 'bad' : 'ok'), rd(t('okurinaosu'), zenin + t('nin'), zenin ? 'bad' : 'ok')),
        msg(t(ochi === 0 ? 's_zero2' : nin >= 500 ? 's_ooi' : 's_futsuu')));
      view.dataset.v = [nin, ochi, komatta].join(); if (!u) return;
      if (nin >= 500 && ochi >= 1) api.done(0); if (ochi === 0) api.done(1);
    }
    draw();
  });
})();
