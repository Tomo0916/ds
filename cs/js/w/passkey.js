/* 技術の紹介「秘密を、渡さずに証明する」：パスキー */
(() => {
  const { add, h, svg, txt, box, line, arrow, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('serverside', (el, t, api) => {
    let hoshiki = 'password', u = 0; const view = h('div'), mita = new Set(['password']);
    el.append(h('div', { class: 'row' }, pick([['password', t('password')], ['passkey', t('passkey')]], hoshiki, v => { hoshiki = v; u = 1; mita.add(v); draw(); }).el), view);
    function draw() {
      const pw = hoshiki === 'password';
      const g = svg(480, 180, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(box(20, 30, 190, 120, 'bxa'), txt(115, 26, t('tanmatsu'), 'm s'),
        box(270, 30, 190, 120, pw ? 'bxr' : 'bx'), txt(365, 26, t('server'), 'm s'));
      g.append(txt(30, 60, t(pw ? 'tan_pw' : 'tan_key'), 's'),
        txt(280, 60, t(pw ? 'ser_pw' : 'ser_key'), 's' + (pw ? ' r' : ' ac')),
        txt(280, 100, t(pw ? 'moreta_pw' : 'moreta_key'), 's' + (pw ? ' r' : ' ac')),
        arrow(214, 90, 266, 90, pw ? 'lnr' : 'lna'), txt(240, 82, t(pw ? 'okuru_pw' : 'okuru_key'), 'm s'),
        txt(20, 176, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('houshiki'), t(hoshiki)), rd(t('server'), t(pw ? 'ser_pw2' : 'ser_key2')), rd(t('moreta'), t(pw ? 'abunai' : 'daijoubu'), pw ? 'bad' : 'ok')),
        msg(t('s_' + hoshiki)));
      view.dataset.v = [hoshiki].join(); if (!u) return;
      if (hoshiki === 'passkey') api.done(0); if (mita.size >= 2) api.done(1);
    }
    draw();
  });

  add('challenge', (el, t, api) => {
    let dan = 0, u = 0; const view = h('div');
    const S = ['s0', 's1', 's2', 's3'];
    el.append(slider(t('dan'), 0, 3, 1, 0, v => t('dan2') + (v + 1), v => { dan = +v; u = 1; draw(); }).el, view);
    function draw() {
      const g = svg(480, 212, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(box(20, 30, 150, 130, 'bxa'), txt(95, 26, t('tanmatsu'), 'm s'),
        box(310, 30, 150, 130, 'bx'), txt(385, 26, t('server'), 'm s'));
      const YA = [[1, 'ran'], [0, 'sho'], [0, 'ken'], [0, 'ok']];
      for (let i = 0; i <= dan; i++) { const y = 50 + i * 30, migi = YA[i][0] === 1;
        if (i === 0 || i === 1) g.append(migi ? arrow(306, y, 176, y, 'lna') : arrow(176, y, 306, y, 'lna'));
        g.append(txt(241, y - 6, t('y_' + YA[i][1]), 'm s' + (i === dan ? ' ac' : ''))); }
      g.append(txt(20, 184, t('setsumei'), 's'), txt(20, 206, t('setsumei2'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('dan'), t(S[dan])), rd(t('himitsu'), t(dan >= 3 ? 'denai' : 'denai'), 'ok')),
        msg(t('s_' + S[dan])));
      view.dataset.v = [dan].join(); if (!u) return;
      if (dan >= 3) api.done(0); if (dan >= 1) api.done(1);
    }
    draw();
  });

  add('phish', (el, t, api) => {
    let saito = 'nise', houshiki = 'password', u = 0; const view = h('div'), mita = new Set();
    el.append(h('div', { class: 'row' }, pick([['password', t('password')], ['passkey', t('passkey')]], houshiki, v => { houshiki = v; u = 1; draw(); }).el),
      h('div', { class: 'row' }, pick([['honmono', t('honmono')], ['nise', t('nise')]], saito, v => { saito = v; u = 1; draw(); }).el), view);
    function draw() {
      const nise = saito === 'nise', pw = houshiki === 'password';
      const higai = nise && pw, tsuujiru = !nise || !pw;
      const g = svg(480, 180, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(box(20, 34, 200, 40, nise ? 'bxr' : 'bxa'), txt(120, 58, nise ? 'bank-example.com' : 'bank.example.com', 'm mono s' + (nise ? ' r' : '')),
        txt(120, 28, t(nise ? 'nise' : 'honmono'), 'm s'));
      g.append(txt(20, 100, t('watasu') + '：' + t(pw ? 'w_pw' : 'w_key'), 's'),
        txt(20, 126, t('kekka') + '：' + t(higai ? 'nusumareru' : nise ? 'tsukaenai' : 'ok2'), 's' + (higai ? ' r' : ' ac')),
        txt(20, 172, t('setsumei'), 's'));
      mita.add(houshiki + saito);
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('houshiki'), t(houshiki)), rd(t('saito'), t(saito)), rd(t('kekka'), t(higai ? 'nusumareru' : nise ? 'tsukaenai' : 'ok2'), higai ? 'bad' : 'ok')),
        msg(t('s_' + houshiki + '_' + saito)));
      view.dataset.v = [houshiki, saito, higai].join(); if (!u) return;
      if (higai) api.done(0); if (mita.size >= 4) api.done(1);
    }
    draw();
  });
})();
