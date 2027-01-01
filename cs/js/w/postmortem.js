/* 講座「事故のあとに、何を残すか」 */
(() => {
  const { add, h, s, svg, txt, box, line, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('jikeiretsu', (el, t, api) => {
    let kenchi = 30, fukkyuu = 20, u = 0; const view = h('div');
    el.append(slider(t('kenchi'), 1, 60, 1, 30, v => v + t('fun'), v => { kenchi = +v; u = 1; draw(); }).el,
      slider(t('fukkyuu'), 5, 60, 5, 20, v => v + t('fun'), v => { fukkyuu = +v; u = 1; draw(); }).el, view);
    function draw() {
      const zen = kenchi + fukkyuu;
      const g = svg(480, 226, { 'data-fit': 1, 'aria-label': t('aria') });
      const X = m => 30 + m / zen * 420, Y = 60, H = 30;
      g.append(txt(20, 26, t('jiku'), 's'),
        box(X(0), Y, Math.max(2, X(kenchi) - X(0)), H, 'bxr', 3),
        box(X(kenchi), Y, Math.max(2, X(zen) - X(kenchi)), H, 'bxa', 3),
        txt(30, Y + 56, t('kizukanai') + '：' + kenchi + t('fun'), 's r'),
        txt(30, Y + 80, t('taiou') + '：' + fukkyuu + t('fun'), 's ac'),
        txt(30, Y + 104, t('zentai') + '：' + zen + t('fun'), 's' + (zen > 60 ? ' r' : '')),
        txt(30, Y + 126, t('wariai') + '：' + Math.round(kenchi / zen * 100) + '%', 's' + (kenchi / zen > 0.5 ? ' r' : '')),
        txt(30, Y + 148, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kenchi'), kenchi + t('fun'), kenchi > 30 ? 'bad' : 'ok'), rd(t('fukkyuu'), fukkyuu + t('fun')), rd(t('zentai'), zen + t('fun'), zen > 60 ? 'bad' : 'ok')),
        msg(t(kenchi >= 45 ? 's_osoi' : kenchi <= 5 ? 's_hayai' : 's_chuu')));
      view.dataset.v = [kenchi, fukkyuu, zen].join(); if (!u) return;
      if (kenchi >= 45) api.done(0); if (kenchi <= 5) api.done(1);
    }
    draw();
  });

  add('swiss', (el, t, api) => {
    let mai = 1, ritsu = 80, u = 0; const view = h('div');
    el.append(slider(t('mai'), 1, 4, 1, 1, v => v + t('maisuu'), v => { mai = +v; u = 1; draw(); }).el,
      slider(t('tomeru'), 50, 99, 1, 80, v => v + '%', v => { ritsu = +v; u = 1; draw(); }).el, view);
    function draw() {
      const p = Math.pow(1 - ritsu / 100, mai) * 100;
      const g = svg(480, 212, { 'data-fit': 1, 'aria-label': t('aria') });
      const R = rngHole(ritsu);
      for (let i = 0; i < mai; i++) {
        const x = 60 + i * 96;
        g.append(box(x, 40, 56, 110, 'bxb', 6));
        R.forEach((hy, k) => g.append(s('ellipse', { cx: x + 28, cy: 56 + ((hy - 56 + i * 21 + k * 9) % 80), rx: 20, ry: 9, class: 'bxk' })));
        g.append(txt(x + 28, 168, t('sou') + (i + 1), 'm s'));
      }
      g.append(txt(20, 26, t('mamori'), 's'),
        txt(20, 186, t('suri') + '：' + (p >= 1 ? p.toFixed(1) : p.toFixed(2)) + '%', 's' + (p > 5 ? ' r' : ' ac')),
        txt(20, 206, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('mai'), mai + t('maisuu')), rd(t('tomeru'), ritsu + '%'), rd(t('suri'), (p >= 1 ? p.toFixed(1) : p.toFixed(2)) + '%', p > 5 ? 'bad' : 'ok')),
        msg(t(mai === 1 && ritsu >= 95 ? 's_migaku' : mai >= 3 ? 's_ooi' : mai === 1 ? 's_ichimai' : 's_chuu')));
      view.dataset.v = [mai, ritsu, p.toFixed(2)].join(); if (!u) return;
      if (mai === 1 && ritsu >= 95) api.done(0); if (mai >= 3) api.done(1);
    }
    function rngHole(r) { const n = Math.max(1, Math.round((100 - r) / 14)); const out = []; for (let i = 0; i < n; i++) out.push(62 + i * 28); return out; }
    draw();
  });

  add('blame', (el, t, api) => {
    let semeru = 1, u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['1', t('semeru')], ['0', t('semenai')]], '1', v => { semeru = +v; u = 1; draw(); }).el), view);
    function draw() {
      const okita = 40, houkoku = semeru ? 9 : 34, mitsukaru = Math.round(houkoku * 0.6);
      const g = svg(480, 190, { 'data-fit': 1, 'aria-label': t('aria') });
      const W = v => Math.max(3, v * 6);
      const B = [['okita', okita, 'bxs'], ['houkoku', houkoku, semeru ? 'bxr' : 'bxg'], ['mitsukaru', mitsukaru, semeru ? 'bxr' : 'bxg']];
      B.forEach(([k, v, c], j) => { const y = 40 + j * 42;
        g.append(txt(20, y + 18, t(k), 's'), box(160, y, W(v), 24, c, 3), txt(168 + W(v), y + 17, v + t('ken'), 's')); });
      g.append(txt(20, 26, t('hikaku'), 's'), txt(20, 182, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('bunka'), t(semeru ? 'semeru' : 'semenai')), rd(t('houkoku'), houkoku + t('ken'), semeru ? 'bad' : 'ok'), rd(t('mitsukaru'), mitsukaru + t('ken'), semeru ? 'bad' : 'ok')),
        msg(t(semeru ? 's_semeru' : 's_semenai')));
      view.dataset.v = [semeru, houkoku].join(); if (!u) return;
      if (semeru) api.done(0); if (!semeru) api.done(1);
    }
    draw();
  });
})();
