/* 技術紹介「動いたときだけ、分かる」 */
(() => {
  const { add, h, s, svg, txt, box, line, path, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('sadou', (el, t, api) => {
    const B = { hidari: [22, 10], migi: [10, 22], naka: [16, 16], zentai: [26, 26], nashi: [10, 10] };
    let b = 'hidari', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['hidari', t('hidari')], ['migi', t('migi')], ['naka', t('naka')], ['zentai', t('zentai')], ['nashi', t('nashi')]], 'hidari', v => { b = v; u = 1; draw(); }).el), view);
    function draw() {
      const [L, R] = B[b], sa = L - R, hannou = Math.abs(sa) >= 5;
      const g = svg(480, 190, { 'data-fit': 1, 'aria-label': t('aria') });
      const H = v => v * 3.2;
      g.append(txt(20, 26, t('jiku'), 's'),
        box(90, 130 - H(L), 80, H(L), 'bxb', 3), txt(130, 146, t('left'), 'm s'), txt(130, 124 - H(L), String(L), 'm s'),
        box(250, 130 - H(R), 80, H(R), 'bxb', 3), txt(290, 146, t('right'), 'm s'), txt(290, 124 - H(R), String(R), 'm s'),
        txt(20, 168, t('sa') + '：' + sa, 's' + (hannou ? ' ac' : '')),
        txt(200, 168, t(hannou ? 'z_ari' : 'z_nashi'), 's' + (hannou ? ' ac' : ' r')),
        txt(20, 188, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('bamen'), t(b)), rd(t('sa'), String(sa), hannou ? 'ok' : 'bad'), rd(t('hannou'), t(hannou ? 'ari' : 'nai'), hannou ? 'ok' : 'bad')),
        msg(t('s_' + b)));
      view.dataset.v = [b, sa].join(); if (!u) return;
      if (b === 'naka' || b === 'zentai') api.done(0); if (b === 'hidari' || b === 'migi') api.done(1);
    }
    draw();
  });

  add('zone', (el, t, api) => {
    let ku = 6, u = 0; const view = h('div');
    el.append(slider(t('kugiri'), 1, 12, 1, 6, v => v + t('ko'), v => { ku = +v; u = 1; draw(); }).el, view);
    function draw() {
      const pulse = ku, komakai = ku >= 6;
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria') });
      const W = 420 / ku;
      for (let i = 0; i < ku; i++) g.append(box(30 + i * W, 40, Math.max(3, W - 3), 34, i % 2 ? 'bxb' : 'bxa', 3));
      let d = '';
      for (let x = 0; x <= 420; x += 3) { const i = Math.floor(x / W); const v = (i % 2 ? 1 : -1) * 26;
        d += (x ? 'L' : 'M') + (30 + x) + ' ' + (130 - v * 0.9); }
      g.append(txt(20, 30, t('jiku2'), 's'), path(d, 'lna', { style: 'fill:none;stroke-width:2.4' }),
        txt(20, 170, t('pulse') + '：' + pulse + t('kai'), 's' + (komakai ? ' ac' : ' r')),
        txt(20, 192, t(komakai ? 'z_komakai' : 'z_arai'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kugiri'), ku + t('ko')), rd(t('pulse'), pulse + t('kai'), komakai ? 'ok' : 'bad')),
        msg(t(ku === 1 ? 's_ichi' : komakai ? 's_komakai' : 's_arai')));
      view.dataset.v = [ku, pulse].join(); if (!u) return;
      if (ku <= 2) api.done(0); if (ku >= 8) api.done(1);
    }
    draw();
  });

  add('hansha', (el, t, api) => {
    const IRO = { shiro: 0.85, hada: 0.6, kuro: 0.12 };
    let iro = 'hada', kyori = 8, u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['shiro', t('shiro')], ['hada', t('hada')], ['kuro', t('kuro')]], 'hada', v => { iro = v; u = 1; draw(); }).el),
      slider(t('kyori'), 2, 20, 1, 8, v => v + ' cm', v => { kyori = +v; u = 1; draw(); }).el, view);
    function draw() {
      const r = IRO[iro], modoru = r * 100 / (kyori * kyori / 36), shikii = 12, kenchi = modoru >= shikii;
      const g = svg(480, 190, { 'data-fit': 1, 'aria-label': t('aria') });
      const W = v => Math.max(2, Math.min(400, v * 3.4));
      g.append(txt(20, 28, t('jiku3'), 's'),
        txt(20, 62, t('deru'), 's'), box(160, 46, 300, 22, 'bxb', 3),
        txt(20, 106, t('modoru'), 's'), box(160, 90, W(modoru), 22, kenchi ? 'bxg' : 'bxr', 3), txt(168 + W(modoru), 107, Math.round(modoru) + '', 's'),
        line(160 + W(shikii), 84, 160 + W(shikii), 118, 'dash'), txt(160 + W(shikii), 134, t('shikii'), 'm s'),
        txt(20, 164, t(kenchi ? 'z_kenchi' : 'z_muri'), 's' + (kenchi ? ' ac' : ' r')),
        txt(20, 186, t('setsumei3'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('iro'), t(iro)), rd(t('kyori'), kyori + ' cm'), rd(t('kekka'), t(kenchi ? 'kenchi' : 'muri'), kenchi ? 'ok' : 'bad')),
        msg(t(!kenchi ? (iro === 'kuro' ? 's_kuro' : 's_tooi') : 's_ok')));
      view.dataset.v = [iro, kyori, Math.round(modoru)].join(); if (!u) return;
      if (!kenchi) api.done(0); if (kenchi) api.done(1);
    }
    draw();
  });
})();
