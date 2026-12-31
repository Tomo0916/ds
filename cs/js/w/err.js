/* 講座「失敗を、どう伝えるか」：エラーの伝え方 */
(() => {
  const { add, h, svg, txt, box, line, arrow, btn, pick, slider } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('errstyle', (el, t, api) => {
    const M = ['atai', 'reigai', 'kata'];
    let mode = 'atai', u = 0; const view = h('div'), mita = new Set(['atai']);
    el.append(h('div', { class: 'row' }, pick(M.map(k => [k, t(k)]), mode, v => { mode = v; u = 1; mita.add(v); draw(); }).el), view);
    function draw() {
      const minogasu = mode === 'atai', tobisaki = mode === 'reigai';
      const g = svg(480, 150, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(box(30, 24, 180, 40, 'bx'), txt(120, 48, t('kansuu'), 'm s'),
        arrow(210, 44, 280, 44, 'lna'), txt(245, 36, t('modoru'), 'm s'),
        box(280, 24, 170, 40, 'bxa'), txt(365, 48, t(mode + 'r'), 'm s ac'));
      const hyou = [[t('minogaseru'), minogasu ? t('yes') : t('no'), minogasu],
        [t('tobisaki'), tobisaki ? t('mienai') : t('mieru'), tobisaki],
        [t('kakikata'), t(mode + 'k'), false]];
      hyou.forEach(([a, b, warui], i) => { const y = 92 + i * 22;
        g.append(txt(30, y, a, 's'), txt(210, y, b, 'b' + (warui ? ' r' : ' ac'))); });
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('yarikata'), t(mode)), rd(t('mita'), mita.size + '/3')), msg(t('s_' + mode)));
      view.dataset.v = [mode].join(); if (!u) return;
      if (mita.size >= 3) api.done(0); if (mode === 'kata') api.done(1);
    }
    draw();
  });

  add('swallow', (el, t, api) => {
    const P = ['nigiri', 'tochuu', 'sakai'];
    let where = 'nigiri', u = 0; const view = h('div'), mita = new Set(['nigiri']);
    el.append(h('div', { class: 'row' }, pick(P.map(k => [k, t(k)]), where, v => { where = v; u = 1; mita.add(v); draw(); }).el), view);
    function draw() {
      const g = svg(480, 190, { 'data-fit': 1, 'aria-label': t('aria') });
      const SOU = [['sakai', t('f1'), 24], ['tochuu', t('f2'), 74], ['nigiri', t('f3'), 124]];
      SOU.forEach(([k, na, y]) => {
        const koko = where === k;
        g.append(box(40, y, 220, 38, koko ? 'bxa' : 'bx'), txt(150, y + 24, na, 'm s' + (koko ? ' ac' : '')));
        if (koko) g.append(txt(270, y + 24, t('koko'), 's ac'));
      });
      g.append(txt(150, 178, t('shita'), 'm s'), arrow(150, 162, 150, 170, 'lnr'));
      const warui = where === 'nigiri';
      const kekka = warui ? t('machigai') : where === 'tochuu' ? t('tochuu2') : t('tadashii');
      g.append(box(300, 74, 150, 60, warui ? 'bxr' : 'bxa'), txt(375, 100, t('user'), 'm s'), txt(375, 120, kekka, 'm b' + (warui ? ' r' : ' ac')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('toko'), t(where)), rd(t('log'), t(warui ? 'nokoranai' : 'nokoru'), warui ? 'bad' : 'ok'), rd(t('miru'), kekka, warui ? 'bad' : 'ok')),
        msg(t('s_' + where)));
      view.dataset.v = [where].join(); if (!u) return;
      if (where === 'sakai') api.done(0); if (mita.size >= 3) api.done(1);
    }
    draw();
  });

  add('atosaki', (el, t, api) => {
    let fin = 'nashi', kai = 0, u = 0; const view = h('div');
    const row = h('div', { class: 'row' });
    el.append(h('div', { class: 'row' }, pick([['nashi', t('nashi')], ['ari', t('ari')]], fin, v => { fin = v; kai = 0; u = 1; draw(); }).el),
      h('div', { class: 'row' }, btn(t('jikkou'), () => { kai = Math.min(6, kai + 1); u = 1; draw(); }), btn(t('risetto'), () => { kai = 0; u = 1; draw(); })), view);
    function draw() {
      const nokori = fin === 'ari' ? 0 : kai;
      const g = svg(480, 150, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(30, 24, t('nagare'), 's'));
      const ST = [t('hiraku'), t('yomu'), t('shippai'), fin === 'ari' ? t('tojiru') : t('tobu')];
      ST.forEach((na, i) => { const x = 30 + i * 112, aka = i === 2, ao = i === 3 && fin === 'ari';
        g.append(box(x, 36, 100, 34, aka ? 'bxr' : ao ? 'bxa' : 'bx'), txt(x + 50, 58, na, 'm s' + (aka ? ' r' : ao ? ' ac' : '')));
        if (i < 3) g.append(arrow(x + 100, 53, x + 112, 53, 'ln')); });
      for (let i = 0; i < 6; i++) g.append(box(40 + i * 34, 92, 28, 20, i < nokori ? 'bxr' : 'bx'));
      g.append(txt(40, 134, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kaisuu'), kai + t('kai')), rd(t('nokori'), nokori + t('ko'), nokori > 0 ? 'bad' : 'ok')),
        msg(t(fin === 'ari' ? 's_ari' : kai >= 4 ? 's_ooi' : kai > 0 ? 's_nashi' : 's_mada')));
      view.dataset.v = [fin, kai, nokori].join(); if (!u) return;
      if (nokori >= 3) api.done(0); if (fin === 'ari' && kai >= 1) api.done(1);
    }
    draw();
  });
})();
