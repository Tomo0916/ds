/* 技術紹介「同じに作ったのに、ちがう」 */
(() => {
  const { add, h, s, svg, txt, box, line, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('yuragi', (el, t, api) => {
    const N = 64, r0 = rng(31), moto = Array.from({ length: N }, () => r0() < .5 ? 1 : 0);
    let mode = 'onaji', seed = 1, u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['onaji', t('m_onaji')], ['kibishii', t('m_kibishii')], ['betsu', t('m_betsu')]], 'onaji', v => { mode = v; seed++; u = 1; draw(); }).el,
      btn(t('hakaru'), () => { seed++; u = 1; draw(); })), view);
    function draw() {
      const p = mode === 'onaji' ? 0.01 : mode === 'kibishii' ? 0.22 : 0.5, r = rng(seed * 97 + 5);
      const ima = moto.map(b => (r() < p ? 1 - b : b));
      const chigau = ima.filter((b, i) => b !== moto[i]).length, itchi = (N - chigau) / N * 100;
      const g = svg(480, 180, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 20, t('jiku'), 's'));
      for (let i = 0; i < N; i++) { const x = 30 + (i % 16) * 27, y = 32 + Math.floor(i / 16) * 24;
        g.append(box(x, y, 22, 20, ima[i] !== moto[i] ? 'bxr' : ima[i] ? 'bxk' : 'bxs', 3), txt(x + 11, y + 15, String(ima[i]), 'm s')); }
      g.append(txt(24, 150, t('chigau') + '：' + chigau + ' / ' + N + '（' + (chigau / N * 100).toFixed(0) + '%）', 's' + (chigau > 20 ? ' r' : '')),
        txt(24, 176, t('h_' + mode), 's' + (mode === 'betsu' ? ' r' : ' g')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('jouken'), t('m_' + mode)), rd(t('itchi'), itchi.toFixed(0) + '%', itchi > 70 ? 'ok' : 'bad')),
        msg(t('s_' + mode)));
      view.dataset.v = [mode, chigau].join(); if (!u) return;
      if (mode === 'kibishii') api.done(0); if (mode === 'betsu') api.done(1);
    }
    draw();
  });

  add('erabu', (el, t, api) => {
    let kazu = 16, seed = 3, u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['2', '2'], ['4', '4'], ['8', '8'], ['16', '16']], '16', v => { kazu = +v; u = 1; draw(); }).el, btn(t('hakaru'), () => { seed++; u = 1; draw(); })), view);
    function draw() {
      const r = rng(seed * 131 + 7), tsuyosa = Array.from({ length: kazu }, () => r());
      const best = tsuyosa.indexOf(Math.max(...tsuyosa));
      const ayashii = tsuyosa.filter(v => v < 0.3).length;
      const gosa = (0.22 * Math.pow(0.55, Math.log2(kazu)) * 100);
      const g = svg(480, 186, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 20, t('jiku2'), 's'));
      const w = Math.min(26, 420 / kazu - 2);
      tsuyosa.forEach((v, i) => { const x = 30 + i * (w + 2), hh = 6 + v * 54;
        g.append(box(x, 90 - hh, w, hh, i === best ? 'bxa' : v < 0.3 ? 'bxr' : 'bxs', 2)); });
      g.append(txt(24, 112, t('eranda') + '：' + (best + 1) + t('banme'), 's ac'),
        txt(24, 134, t('yowai') + '：' + ayashii + t('ko'), 's' + (ayashii ? ' r' : ' g')),
        txt(24, 156, t('nokoru') + '：' + gosa.toFixed(1) + '%', 's'),
        txt(24, 178, t(kazu >= 16 ? 'h_ooi' : kazu <= 2 ? 'h_sukunai' : 'h_futsuu'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kouho'), kazu + t('ko')), rd(t('nokoru'), gosa.toFixed(1) + '%', gosa < 5 ? 'ok' : 'bad')),
        msg(t(kazu >= 16 ? 's_ooi' : kazu <= 2 ? 's_sukunai' : 's_futsuu')));
      view.dataset.v = [kazu, best, gosa.toFixed(1)].join(); if (!u) return;
      if (kazu <= 2) api.done(0); if (kazu >= 16) api.done(1);
    }
    draw();
  });

  add('naosu', (el, t, api) => {
    let ritsu = 22, dan1 = 0, u = 0; const view = h('div');
    el.append(slider(t('ritsu'), 0, 25, 1, 22, v => v + '%', v => { ritsu = +v; u = 1; draw(); }).el,
      h('div', { class: 'row' }, pick([['0', t('d_nashi')], ['1', t('d_ari')]], '0', v => { dan1 = +v; u = 1; draw(); }).el), view);
    function draw() {
      const nama = Math.round(63 * ritsu / 100), kazu = dan1 ? Math.min(3, Math.round(nama * 0.2)) : nama, ok = kazu <= 6;
      const g = svg(480, 186, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 20, t('jiku3'), 's'));
      for (let i = 0; i < 63; i++) { const x = 28 + (i % 21) * 20, y = 32 + Math.floor(i / 21) * 22;
        g.append(box(x, y, 16, 18, i < kazu ? 'bxr' : 'bxs', 2)); }
      g.append(txt(24, 120, t('hanten') + '：' + kazu + t('ko') + ' / 63', 's' + (ok ? '' : ' r')),
        line(24, 134, 444, 134, 'ln'), box(24, 128, Math.max(2, Math.min(420, kazu / 20 * 420)), 12, ok ? 'bxg' : 'bxr', 2),
        line(24 + 6 / 20 * 420, 124, 24 + 6 / 20 * 420, 144, 'lna'), txt(24 + 6 / 20 * 420, 158, t('jougen'), 'm s ac'),
        txt(24, 178, t(ok ? 'h_naoru' : 'h_naoranai'), 's' + (ok ? '' : ' r')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('hanten'), kazu + t('ko')), rd(t('kekka'), t(ok ? 'naoru' : 'naoranai'), ok ? 'ok' : 'bad')),
        msg(t(dan1 ? 's_ari' : ok ? 's_naoru' : 's_nashi')));
      view.dataset.v = [ritsu, dan1, kazu, ok].join(); if (!u) return;
      if (!ok) api.done(0); if (dan1 && ritsu >= 20) api.done(1);
    }
    draw();
  });
})();
