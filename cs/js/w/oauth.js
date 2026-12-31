/* 技術の紹介「パスワードを渡さずに、使わせる」 */
(() => {
  const { add, h, s, svg, txt, box, line, slider, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('oauthflow', (el, t, api) => {
    const ST = ['s0', 's1', 's2', 's3', 's4', 's5'];
    let k = 0, u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, btn(t('susumu'), () => { k = Math.min(ST.length - 1, k + 1); u = 1; draw(); if (k === ST.length - 1) api.done(0); }, 'primary'),
      btn(t('modosu'), () => { k = 0; u = 1; draw(); }, 'sm')), view);
    function draw() {
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria') });
      const P = [['app', 40], ['you', 200], ['sv', 360]];
      P.forEach(([na, x]) => { g.append(box(x - 50, 24, 100, 30, 'bx'), txt(x, 44, t(na), 'm s'), line(x, 56, x, 150, 'lng', { style: 'stroke-dasharray:3 3' })); });
      /* 矢印：from, to, label, 危険か */
      const ARR = [[], [[0, 1, 'a1', 0]], [[1, 2, 'a2', 0]], [[2, 1, 'a3', 0]], [[1, 0, 'a4', 0]], [[0, 2, 'a5', 0]]];
      let y = 70;
      for (let i = 1; i <= k; i++) { const [f, to2, lab] = ARR[i][0];
        const x1 = P[f][1], x2 = P[to2][1], yy = y + (i - 1) * 16;
        g.append(line(x1, yy, x2, yy, 'lna', { style: 'stroke-width:2' }),
          txt((x1 + x2) / 2, yy - 4, t(lab), 'm s ac'),
          s('circle', { cx: x2, cy: yy, r: 3, class: 'fa' })); }
      g.append(txt(20, 162, t('pw'), 's g'), txt(20, 182, t('setsumei'), 's'), txt(20, 198, t('setsumei2'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('step'), k + ' / ' + (ST.length - 1)), rd(t('pw2'), t('watasanai'), 'ok')),
        msg(t(ST[k])));
      view.dataset.v = [k].join(); if (!u) return;
      if (k >= 3) api.done(1);
    }
    draw();
  });

  add('scope', (el, t, api) => {
    const SC = [['yomu', ['r_photo']], ['kaku', ['r_photo', 'w_photo']], ['zenbu', ['r_photo', 'w_photo', 'r_mail', 'w_mail']]];
    const DEKI = ['r_photo', 'w_photo', 'r_mail', 'w_mail', 'pay'];
    let i = 0, u = 0; const view = h('div'), mita = new Set([0]);
    el.append(h('div', { class: 'row' }, pick(SC.map((s2, j) => [String(j), t(s2[0])]), '0', v => { i = +v; u = 1; mita.add(i); draw(); }).el), view);
    function draw() {
      const [na, kyoka] = SC[i];
      const g = svg(480, 190, { 'data-fit': 1, 'aria-label': t('aria') });
      DEKI.forEach((d, j) => { const y = 30 + j * 30, ok = kyoka.includes(d);
        g.append(box(20, y, 300, 24, ok ? 'bxr' : 'bx'), txt(170, y + 17, t('d_' + d), 'm s' + (ok ? ' r' : ' g')),
          txt(340, y + 17, t(ok ? 'dekiru' : 'dekinai'), 's' + (ok ? ' r' : ' g'))); });
      g.append(txt(20, 22, t('appga'), 's'), txt(20, 186, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('scope'), t(na)), rd(t('dekiru2'), kyoka.length + t('ko'), kyoka.length > 2 ? 'bad' : 'ok'), rd(t('pay'), t(kyoka.includes('pay') ? 'dekiru' : 'dekinai'), 'ok')),
        msg(t('s_' + na)));
      view.dataset.v = [na, kyoka.length].join(); if (!u) return;
      if (i === 2) api.done(0); if (mita.size >= 3) api.done(1);
    }
    draw();
  });

  add('revoke', (el, t, api) => {
    let pw = 0, keshita = 0, u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['0', t('token')], ['1', t('pw')]], '0', v => { pw = +v; keshita = 0; u = 1; draw(); }).el,
      btn(t('kesu'), () => { keshita = 1; u = 1; draw(); if (pw) api.done(0); else api.done(1); }, 'primary')), view);
    function draw() {
      const A = ['app1', 'app2', 'app3'];
      const g = svg(480, 180, { 'data-fit': 1, 'aria-label': t('aria') });
      A.forEach((a, i) => { const x = 20 + i * 150, ikiteru = !keshita || (pw ? false : i !== 1);
        g.append(box(x, 40, 136, 44, ikiteru ? 'bxa' : 'bxk'), txt(x + 68, 60, t(a), 'm s' + (ikiteru ? '' : ' g')),
          txt(x + 68, 76, t(ikiteru ? 'tsukaeru' : 'tomatta'), 'm s' + (ikiteru ? ' ac' : ' g'))); });
      g.append(txt(20, 32, t('renkei'), 's'),
        txt(20, 110, t(keshita ? (pw ? 'z_pw' : 'z_token') : 'z_mae'), 's' + (keshita && pw ? ' r' : '')),
        txt(20, 148, t('setsumei'), 's'), txt(20, 170, t('setsumei2'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('watashita'), t(pw ? 'pw' : 'token')), rd(t('eikyou'), t(!keshita ? 'mada' : pw ? 'zenbu2' : 'hitotsu'), keshita && pw ? 'bad' : 'ok')),
        msg(t(!keshita ? 's_mae' : pw ? 's_pw' : 's_token')));
      view.dataset.v = [pw, keshita].join();
    }
    draw();
  });
})();
