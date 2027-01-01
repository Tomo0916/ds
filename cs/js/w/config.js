/* 講座「同じプログラムを、ちがう設定で動かす」 */
(() => {
  const { add, h, s, svg, txt, box, line, slider, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('kasane', (el, t, api) => {
    const SOU = [['l0', { timeout: 30, retry: 3 }], ['l1', { timeout: 10 }], ['l2', { retry: 5 }], ['l3', { timeout: 60 }]];
    let n = 4, u = 0; const view = h('div');
    el.append(slider(t('sou'), 1, 4, 1, 4, v => v + t('dan'), v => { n = +v; u = 1; draw(); }).el, view);
    function draw() {
      const kettei = {}, doko = {};
      SOU.slice(0, n).forEach(([na, o]) => Object.entries(o).forEach(([k, v]) => { kettei[k] = v; doko[k] = na; }));
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria') });
      SOU.forEach(([na, o], j) => { const y = 32 + j * 28, tsukau = j < n;
        g.append(box(20, y, 230, 22, tsukau ? 'bxa' : 'bxk', 3), txt(30, y + 16, t(na), 's' + (tsukau ? '' : ' g')),
          txt(262, y + 16, Object.entries(o).map(([k, v]) => k + '=' + v).join('  '), 's' + (tsukau ? '' : ' g'))); });
      g.append(txt(20, 24, t('kasaneru'), 's'),
        txt(20, 168, 'timeout = ' + kettei.timeout + '　← ' + t(doko.timeout), 's ac'),
        txt(20, 190, 'retry = ' + kettei.retry + '　← ' + t(doko.retry), 's ac'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('sou'), n + t('dan')), rd('timeout', String(kettei.timeout)), rd('retry', String(kettei.retry))),
        msg(t(n <= 1 ? 's_hitotsu' : n >= 4 ? 's_ooi' : 's_chuu')));
      view.dataset.v = [n, kettei.timeout, kettei.retry].join(); if (!u) return;
      if (n >= 4) api.done(0); if (n === 1) api.done(1);
    }
    draw();
  });

  add('startcheck', (el, t, api) => {
    let kensa = 1, u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['1', t('ari')], ['0', t('nashi')]], '1', v => { kensa = +v; u = 1; draw(); }).el), view);
    function draw() {
      const T = [['t0', 0], ['t1', 1], ['t2', 2], ['t3', 3]];
      const kizuku = kensa ? 1 : 3;
      const g = svg(480, 180, { 'data-fit': 1, 'aria-label': t('aria') });
      T.forEach(([k, lv], j) => { const x = 20 + j * 112, ima = lv === kizuku;
        g.append(box(x, 40, 100, 40, ima ? 'bxr' : 'bx', 4), txt(x + 50, 56, t(k), 'm s' + (ima ? '' : ' g')),
          ima ? txt(x + 50, 74, t('kokode'), 'm s r') : txt(x + 50, 74, '', 's')); });
      g.append(txt(20, 32, t('itsu'), 's'),
        txt(20, 112, t('kizuku') + '：' + t(T[kizuku][0]), 's' + (kensa ? ' ac' : ' r')),
        txt(20, 140, t(kensa ? 'z_ari' : 'z_nashi'), 's'),
        txt(20, 172, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kensa'), t(kensa ? 'ari' : 'nashi')), rd(t('kizuku'), t(T[kizuku][0]), kensa ? 'ok' : 'bad'), rd(t('higai'), t(kensa ? 'karui' : 'omoi'), kensa ? 'ok' : 'bad')),
        msg(t(kensa ? 's_ari' : 's_nashi')));
      view.dataset.v = [kensa, kizuku].join(); if (!u) return;
      if (!kensa) api.done(0); if (kensa) api.done(1);
    }
    draw();
  });

  add('dankaihai', (el, t, api) => {
    let dan = 3, u = 0; const view = h('div');
    el.append(slider(t('dankai'), 1, 5, 1, 3, v => v + t('dan2'), v => { dan = +v; u = 1; draw(); }).el, view);
    function draw() {
      const N = 100, hajime = Math.max(1, Math.round(N / Math.pow(3.2, dan - 1))), jikan = (dan - 1) * 10;
      const g = svg(480, 196, { 'data-fit': 1, 'aria-label': t('aria') });
      for (let i = 0; i < N; i++) { const x = 20 + (i % 25) * 17, y = 40 + Math.floor(i / 25) * 20;
        g.append(box(x, y, 14, 16, i < hajime ? 'bxa' : 'bxb', 2)); }
      g.append(txt(20, 32, t('daisuu'), 's'),
        txt(20, 134, t('saisho') + '：' + hajime + t('dai') + ' / 100' + t('dai'), 's' + (hajime > 50 ? ' r' : ' ac')),
        txt(20, 158, t('zenbu') + '：' + (jikan ? jikan + t('fun') : t('sokuji')), 's'),
        txt(20, 186, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('dankai'), dan + t('dan2')), rd(t('saisho'), hajime + t('dai'), hajime > 50 ? 'bad' : 'ok'), rd(t('zenbu'), jikan ? jikan + t('fun') : t('sokuji'))),
        msg(t(dan === 1 ? 's_ichido' : dan >= 5 ? 's_shincho' : 's_chuu')));
      view.dataset.v = [dan, hajime].join(); if (!u) return;
      if (dan === 1) api.done(0); if (dan >= 4) api.done(1);
    }
    draw();
  });
})();
