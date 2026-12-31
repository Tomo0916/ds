/* 講座「コードを、コードに書かせる」 */
(() => {
  const { add, h, s, svg, txt, box, line, slider, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('expand', (el, t, api) => {
    let ko = 4, kaz = 3, u = 0; const view = h('div');
    el.append(slider(t('kouzou'), 1, 12, 1, 3, v => v + t('ko'), v => { kaz = +v; u = 1; draw(); }).el,
      slider(t('koumoku'), 2, 10, 1, 4, v => v + t('ko2'), v => { ko = +v; u = 1; draw(); }).el, view);
    function draw() {
      const te = kaz * (ko + 1), ma = kaz, tenkai = te;
      const g = svg(480, 170, { 'data-fit': 1, 'aria-label': t('aria') });
      const W = v => Math.max(4, Math.min(320, v * 4));
      g.append(txt(20, 40, t('tegaki'), 's'), box(130, 24, W(te), 24, 'bxr', 3), txt(136 + W(te), 42, te + t('gyou'), 's'),
        txt(20, 86, t('macro'), 's'), box(130, 70, W(ma), 24, 'bxa', 3), txt(136 + W(ma), 88, ma + t('gyou'), 's'),
        txt(20, 122, t('tenkaigo') + '：' + tenkai + t('gyou'), 's g'),
        txt(20, 146, t('setsumei'), 's'), txt(20, 166, t('setsumei2'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('tegaki'), te + t('gyou'), te > 40 ? 'bad' : ''), rd(t('macro'), ma + t('gyou'), 'ok'), rd(t('hi'), (te / ma).toFixed(1) + t('bai'))),
        msg(t(kaz * ko <= 8 ? 's_chiisai' : kaz * ko <= 40 ? 's_chuu' : 's_ooi')));
      view.dataset.v = [kaz, ko, te].join(); if (!u) return;
      if (te >= 60) api.done(0); if (kaz <= 1) api.done(1);
    }
    draw();
  });

  add('hygiene', (el, t, api) => {
    let eisei = 1, u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['1', t('ari')], ['0', t('nashi')]], '1', v => { eisei = +v; u = 1; draw(); }).el), view);
    function draw() {
      /* 呼び出し側の tmp は 10。マクロの中でも tmp を使う */
      const soto = 10, naka = 99, kekka = eisei ? soto : naka;
      const g = svg(480, 196, { 'data-fit': 1, 'aria-label': t('aria') });
      const L = [['l1', ''], ['l2', ''], ['l3', 'ac'], ['l4', ''], ['l5', '']];
      L.forEach(([k, c], j) => { const y = 32 + j * 26;
        g.append(box(20, y, 440, 22, j === 2 ? 'bxb' : 'bx'), txt(30, y + 16, t(eisei && j === 2 ? 'l3e' : k), 's' + (j === 2 ? ' ' + c : ''))); });
      g.append(txt(20, 24, t('coad'), 's'),
        txt(20, 180, t('kekka') + '：tmp ＝ ' + kekka, 's' + (eisei ? ' ac' : ' r')),
        txt(260, 180, t(eisei ? 'tadashii' : 'machigai'), 's' + (eisei ? ' ac' : ' r')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('eiseiL'), t(eisei ? 'ari' : 'nashi')), rd(t('kitai'), '10'), rd(t('jissai'), String(kekka), eisei ? 'ok' : 'bad')),
        msg(t(eisei ? 's_ari' : 's_nashi')));
      view.dataset.v = [eisei, kekka].join(); if (!u) return;
      if (!eisei) api.done(0); if (eisei) api.done(1);
    }
    draw();
  });

  add('metacost', (el, t, api) => {
    const M = [['refl', 2, 1, 'jikkou'], ['gen', 3, 3, 'mae'], ['macro', 3, 3, 'konpairu']];
    let i = 0, u = 0; const view = h('div'), mita = new Set([0]);
    el.append(h('div', { class: 'row' }, pick(M.map((x, j) => [String(j), t(x[0])]), '0', v => { i = +v; u = 1; mita.add(i); draw(); }).el), view);
    function draw() {
      const g = svg(480, 190, { 'data-fit': 1, 'aria-label': t('aria') });
      const BAR = (x, y, v, cls) => { for (let k = 0; k < 3; k++) g.append(box(x + k * 26, y, 22, 16, k < v ? cls : 'bxk')); };
      M.forEach(([na, raku, hayai, itsu], j) => { const y = 36 + j * 44, ima = j === i;
        g.append(box(20, y, 110, 32, ima ? 'bxa' : 'bx'), txt(75, y + 21, t(na), 'm s' + (ima ? ' ac' : ' g')),
          txt(146, y + 13, t('raku'), 's g'), txt(146, y + 30, t('hayasa'), 's g'),
          txt(300, y + 21, t(itsu), 's' + (ima ? '' : ' g')));
        BAR(210, y + 2, raku, 'bxb'); BAR(210, y + 18, hayai, 'bxg'); });
      g.append(txt(20, 26, t('yarikata'), 's'), txt(300, 26, t('kizuku'), 's'),
        txt(20, 186, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('yarikata'), t(M[i][0])), rd(t('kizuku'), t(M[i][3])), rd(t('hayasa'), t(M[i][2] >= 3 ? 'hayai' : 'osoi'), M[i][2] >= 3 ? 'ok' : 'bad')),
        msg(t('s_' + M[i][0])));
      view.dataset.v = M[i][0]; if (!u) return;
      if (i === 2) api.done(0); if (mita.size >= 3) api.done(1);
    }
    draw();
  });
})();
