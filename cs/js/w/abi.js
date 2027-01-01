/* 講座「呼ぶ側と、呼ばれる側の約束」 */
(() => {
  const { add, h, s, svg, txt, box, line, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('hikiwatashi', (el, t, api) => {
    let n = 3, u = 0; const view = h('div');
    el.append(slider(t('kosuu'), 1, 12, 1, 3, v => v + t('ko'), v => { n = +v; u = 1; draw(); }).el, view);
    function draw() {
      const R = 6, reg = Math.min(n, R), mem = Math.max(0, n - R);
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 26, t('reji'), 's'));
      for (let i = 0; i < R; i++) { const x = 20 + i * 74, tsukau = i < reg;
        g.append(box(x, 36, 64, 30, tsukau ? 'bxa' : 'bx', 4), txt(x + 32, 56, tsukau ? t('hiki') + (i + 1) : '—', 'm s' + (tsukau ? '' : ' g'))); }
      g.append(txt(20, 96, t('stack'), 's'));
      for (let i = 0; i < 6; i++) { const x = 20 + i * 74, tsukau = i < mem;
        g.append(box(x, 106, 64, 30, tsukau ? 'bxr' : 'bx', 4), txt(x + 32, 126, tsukau ? t('hiki') + (R + i + 1) : '—', 'm s' + (tsukau ? '' : ' g'))); }
      g.append(txt(20, 166, t('kakikomi') + '：' + mem + t('kai'), 's' + (mem ? ' r' : ' ac')),
        txt(20, 192, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kosuu'), n + t('ko')), rd(t('reji2'), reg + t('ko')), rd(t('kakikomi'), mem + t('kai'), mem ? 'bad' : 'ok')),
        msg(t(mem === 0 ? 's_osamaru' : mem >= 4 ? 's_ooi' : 's_afureru')));
      view.dataset.v = [n, reg, mem].join(); if (!u) return;
      if (mem > 0) api.done(0); if (n <= 6) api.done(1);
    }
    draw();
  });

  add('hozon', (el, t, api) => {
    let dare = 'yobu', ato = 4, tsukau = 1, u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['yobu', t('yobu')], ['yobareru', t('yobareru')]], 'yobu', v => { dare = v; u = 1; draw(); }).el),
      slider(t('ato'), 0, 6, 1, 4, v => v + t('ko'), v => { ato = +v; u = 1; draw(); }).el,
      slider(t('tsukau'), 0, 6, 1, 1, v => v + t('ko'), v => { tsukau = +v; u = 1; draw(); }).el, view);
    function draw() {
      const yobuGawa = dare === 'yobu', hozon = yobuGawa ? ato : tsukau;
      const mou = yobuGawa ? tsukau : ato;
      const g = svg(480, 210, { 'data-fit': 1, 'aria-label': t('aria') });
      const row = (lab, n, y, cls) => {
        g.append(txt(20, y - 8, lab, 's'));
        for (let i = 0; i < 6; i++) g.append(box(20 + i * 74, y, 64, 28, i < n ? cls : 'bx', 4));
      };
      row(t('ato'), ato, 40, 'bxb');
      row(t('tsukau'), tsukau, 104, 'bxa');
      g.append(txt(20, 164, t('hozon') + '：' + hozon + t('ko'), 's' + (hozon > 3 ? ' r' : ' ac')),
        txt(20, 186, t(yobuGawa ? 'z_yobu' : 'z_yobareru'), 's'),
        txt(20, 206, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('yakusoku'), t(dare)), rd(t('hozon'), hozon + t('ko'), hozon > 3 ? 'bad' : 'ok'), rd(t('muda'), t(hozon > mou ? 'ooi' : 'sukunai'), hozon > mou ? 'bad' : 'ok')),
        msg(t(hozon === 0 ? 's_zero' : hozon > mou ? 's_son' : 's_toku')));
      view.dataset.v = [dare, ato, tsukau, hozon].join(); if (!u) return;
      if (hozon === 0) api.done(0); if (hozon > mou) api.done(1);
    }
    draw();
  });

  add('abibreak', (el, t, api) => {
    let saikon = 1, u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['1', t('ryouhou')], ['0', t('katahou')]], '1', v => { saikon = +v; u = 1; draw(); }).el), view);
    function draw() {
      const OLD = [['namae', 0, 8], ['nenrei', 8, 4]];
      const NEW = [['namae', 0, 8], ['shimei', 8, 4], ['nenrei', 12, 4]];
      const yobu = NEW, yobareru = saikon ? NEW : OLD;
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria') });
      const X = b => 30 + b * 26;
      [[t('yobugawa'), yobu, 40], [t('yobareru2'), yobareru, 110]].forEach(([lab, arr, y]) => {
        g.append(txt(20, y - 8, lab, 's'));
        arr.forEach(([k, off, len]) => g.append(box(X(off), y, X(off + len) - X(off) - 3, 30, 'bxb', 4), txt(X(off) + (X(off + len) - X(off)) / 2 - 2, y + 20, t(k), 'm s')));
      });
      const zure = !saikon;
      g.append(line(X(12) + 10, 36, X(12) + 10, 146, zure ? 'dash' : 'dash'),
        txt(20, 170, t(zure ? 'z_zure' : 'z_au'), 's' + (zure ? ' r' : ' ac')),
        txt(20, 192, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('saikon'), t(saikon ? 'ryouhou' : 'katahou')), rd(t('yomu'), t(zure ? 'chigau' : 'tadashii'), zure ? 'bad' : 'ok')),
        msg(t(zure ? 's_zure' : 's_au')));
      view.dataset.v = [saikon].join(); if (!u) return;
      if (!saikon) api.done(0); if (saikon) api.done(1);
    }
    draw();
  });
})();
