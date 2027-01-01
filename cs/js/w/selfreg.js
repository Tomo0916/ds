/* 技術の紹介「置いた重さで、確かめる」 */
(() => {
  const { add, h, s, svg, txt, box, line, slider, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);
  const S = [['s0', 1030, 5], ['s1', 380, 25], ['s2', 150, 35], ['s3', 90, 3]];

  add('weighcheck', (el, t, api) => {
    let i = 0, kyo = 30, u = 0; const view = h('div'); let seed = 3;
    const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
    let zure = 0;
    const furu = () => { zure = Math.round((rnd() + rnd() + rnd() - 1.5) * 2 * S[i][2]); };
    furu();
    el.append(h('div', { class: 'row' }, pick(S.map((x, j) => [String(j), t(x[0])]), '0', v => { i = +v; furu(); u = 1; draw(); }).el,
      btn(t('oku'), () => { furu(); u = 1; draw(); }, 'primary')),
      slider(t('kyoyou'), 5, 80, 5, 30, v => '±' + v + ' g', v => { kyo = +v; u = 1; draw(); }).el, view);
    function draw() {
      const [na, omosa, bara] = S[i], jissai = omosa + zure, ok = Math.abs(zure) <= kyo;
      const g = svg(480, 180, { 'data-fit': 1, 'aria-label': t('aria') });
      const CX = 240, X = v => CX + Math.max(-150, Math.min(150, v * 1.6));
      g.append(line(X(-kyo), 44, X(kyo), 44, 'lna', { style: 'stroke-width:10;opacity:.3' }),
        line(CX, 30, CX, 58, 'lng'), txt(CX, 24, t('touroku'), 'm s g'),
        s('circle', { cx: X(zure), cy: 44, r: 7, class: ok ? 'fa' : 'fr' }),
        txt(X(zure), 76, (zure >= 0 ? '+' : '') + zure + ' g', 'm s' + (ok ? '' : ' r')),
        txt(20, 110, t('tourokuomo') + '：' + omosa + ' g　' + t('hakatta') + '：' + jissai + ' g', 's'),
        txt(20, 134, t('han') + '：' + t(ok ? 'tsugi' : 'tomeru'), 's' + (ok ? ' ac' : ' r')),
        txt(20, 160, t('barabara') + '：±' + bara + ' g ' + t('hodo'), 's g'),
        txt(20, 182, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('shouhin'), t(na)), rd(t('sa'), (zure >= 0 ? '+' : '') + zure + ' g'), rd(t('han'), t(ok ? 'tsugi' : 'tomeru'), ok ? 'ok' : 'bad')),
        msg(t(ok ? (bara > 20 ? 's_okbara' : 's_ok') : 's_tomeru')));
      view.dataset.v = [na, zure, ok ? 1 : 0].join(); if (!u) return;
      if (!ok) api.done(0); if (i >= 2 && ok) api.done(1);
    }
    draw();
  });

  add('tare', (el, t, api) => {
    let fuutai = 1, u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['1', t('hiku')], ['0', t('hikanai')]], '1', v => { fuutai = +v; u = 1; draw(); }).el), view);
    function draw() {
      const bag = 120, shouhin = 380, hakatta = bag + shouhin, kijun = fuutai ? bag : 0, sa = hakatta - kijun - shouhin, ok = Math.abs(sa) <= 30;
      const g = svg(480, 180, { 'data-fit': 1, 'aria-label': t('aria') });
      const W = v => Math.max(4, v / 600 * 300);
      g.append(txt(20, 36, t('hakatta'), 's'), box(150, 22, W(hakatta), 20, 'bx', 3), txt(156 + W(hakatta), 36, hakatta + ' g', 's'),
        txt(20, 72, t('kijun'), 's'), box(150, 58, W(kijun), 20, 'bxb', 3), txt(156 + W(kijun), 72, kijun + ' g', 's'),
        txt(20, 108, t('touroku'), 's'), box(150, 94, W(shouhin), 20, 'bxa', 3), txt(156 + W(shouhin), 108, shouhin + ' g', 's'),
        txt(20, 142, t('sa') + '：' + (sa >= 0 ? '+' : '') + sa + ' g　' + t('han') + '：' + t(ok ? 'tsugi' : 'tomeru'), 's' + (ok ? ' ac' : ' r')),
        txt(20, 172, t(fuutai ? 'z_hiku' : 'z_hikanai'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('fuutai'), t(fuutai ? 'hiku' : 'hikanai')), rd(t('sa'), (sa >= 0 ? '+' : '') + sa + ' g', ok ? '' : 'bad'), rd(t('han'), t(ok ? 'tsugi' : 'tomeru'), ok ? 'ok' : 'bad')),
        msg(t(fuutai ? 's_hiku' : 's_hikanai')));
      view.dataset.v = [fuutai, sa].join(); if (!u) return;
      if (!fuutai) api.done(0); if (fuutai) api.done(1);
    }
    draw();
  });

  add('strictness', (el, t, api) => {
    let kyo = 30, u = 0; const view = h('div');
    el.append(slider(t('kyoyou'), 5, 80, 5, 30, v => '±' + v + ' g', v => { kyo = +v; u = 1; draw(); }).el, view);
    function draw() {
      const yobi = Math.max(0, Math.round(60 * Math.exp(-kyo / 22)));
      const minogashi = Math.min(95, Math.round(100 * (1 - Math.exp(-kyo / 40))));
      const g = svg(480, 180, { 'data-fit': 1, 'aria-label': t('aria') });
      const W = v => Math.max(4, v / 100 * 300);
      g.append(txt(20, 40, t('yobidashi'), 's'), box(160, 26, W(yobi), 22, yobi > 25 ? 'bxr' : 'bxa', 3), txt(166 + W(yobi), 40, yobi + '%', 's'),
        txt(20, 86, t('minogashi'), 's'), box(160, 72, W(minogashi), 22, minogashi > 50 ? 'bxr' : 'bxa', 3), txt(166 + W(minogashi), 86, minogashi + '%', 's'),
        txt(20, 124, t('kyoyou') + '：±' + kyo + ' g', 's'),
        txt(20, 150, t(kyo <= 15 ? 'z_kibishii' : kyo >= 60 ? 'z_yurui' : 'z_chuu'), 's' + (kyo <= 15 || kyo >= 60 ? ' r' : ' ac')),
        txt(20, 176, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kyoyou'), '±' + kyo + ' g'), rd(t('yobidashi'), yobi + '%', yobi > 25 ? 'bad' : 'ok'), rd(t('minogashi'), minogashi + '%', minogashi > 50 ? 'bad' : 'ok')),
        msg(t(kyo <= 15 ? 's_kibishii' : kyo >= 60 ? 's_yurui' : 's_chuu')));
      view.dataset.v = [kyo, yobi, minogashi].join(); if (!u) return;
      if (kyo <= 10) api.done(0); if (kyo >= 70) api.done(1);
    }
    draw();
  });
})();
