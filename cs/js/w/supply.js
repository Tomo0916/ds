/* 講座「借りた部品を、信じてよいか」 */
(() => {
  const { add, h, s, svg, txt, box, line, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('fukasa', (el, t, api) => {
    let choku = 5, fuka = 3, u = 0; const view = h('div');
    el.append(slider(t('choku'), 1, 20, 1, 5, v => v + t('ko'), v => { choku = +v; u = 1; draw(); }).el,
      slider(t('fukasa'), 1, 5, 1, 3, v => v + t('dan'), v => { fuka = +v; u = 1; draw(); }).el, view);
    function draw() {
      let goukei = 0, ima = choku; const D = [];
      for (let d = 1; d <= fuka; d++) { D.push(ima); goukei += ima; ima *= 2; }
      const erandenai = goukei - choku;
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria') });
      const W = v => Math.max(3, Math.min(400, v * 2.6));
      D.forEach((n, i) => { const y = 42 + i * 28;
        g.append(txt(20, y + 16, (i + 1) + t('dan'), 's'), box(70, y, W(n), 20, i ? 'bxr' : 'bxa', 3), txt(78 + W(n), y + 16, n + t('ko'), 's' + (i ? ' r' : ''))); });
      g.append(txt(20, 30, t('jiku'), 's'),
        txt(20, 178, t('goukei') + '：' + goukei + t('ko') + '　' + t('eranda') + '：' + choku + t('ko'), 's'),
        txt(20, 196, t('erandenai') + '：' + erandenai + t('ko') + '　' + t('setsumei'), 's' + (erandenai > choku ? ' r' : '')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('choku'), choku + t('ko')), rd(t('goukei'), goukei + t('ko'), goukei > 50 ? 'bad' : ''), rd(t('erandenai'), erandenai + t('ko'), erandenai > choku ? 'bad' : 'ok')),
        msg(t(fuka === 1 ? 's_asai' : goukei >= 100 ? 's_ooi' : 's_chuu')));
      view.dataset.v = [choku, fuka, goukei].join(); if (!u) return;
      if (goukei >= 100) api.done(0); if (fuka === 1) api.done(1);
    }
    draw();
  });

  add('typo', (el, t, api) => {
    const N = [['honmono', 1], ['nisemono', 0], ['nisemono2', 0]];
    let sel = 'honmono', kakunin = 1, u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick(N.map(n => [n[0], t(n[0])]), 'honmono', v => { sel = v; u = 1; draw(); }).el),
      h('div', { class: 'row' }, pick([['1', t('ari')], ['0', t('nashi')]], '1', v => { kakunin = +v; u = 1; draw(); }).el), view);
    function draw() {
      const row = N.find(n => n[0] === sel), honmono = row[1] === 1;
      const tomaru = !honmono && kakunin;
      const g = svg(480, 190, { 'data-fit': 1, 'aria-label': t('aria') });
      N.forEach(([k, ok], i) => { const y = 42 + i * 38, ima = k === sel;
        g.append(box(30, y, 260, 28, ima ? (ok ? 'bxg' : 'bxr') : 'bx', 4), txt(44, y + 19, t(k), 's' + (ima ? '' : ' g')),
          txt(310, y + 19, t(ok ? 'seihin' : 'nise'), 's' + (ima ? (ok ? ' ac' : ' r') : ' g'))); });
      g.append(txt(20, 30, t('jiku2'), 's'),
        txt(20, 170, t(honmono ? 'z_honmono' : tomaru ? 'z_tomaru' : 'z_haitta'), 's' + (honmono || tomaru ? ' ac' : ' r')),
        txt(20, 188, t('setsumei2'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('erabi'), t(row[0])), rd(t('kakunin'), t(kakunin ? 'ari' : 'nashi'), kakunin ? 'ok' : 'bad'), rd(t('kekka'), t(honmono ? 'seijou' : tomaru ? 'tomeru' : 'haitta'), honmono || tomaru ? 'ok' : 'bad')),
        msg(t(honmono ? 's_honmono' : tomaru ? 's_tomaru' : 's_haitta')));
      view.dataset.v = [sel, kakunin].join(); if (!u) return;
      if (!honmono && !kakunin) api.done(0); if (!honmono && kakunin) api.done(1);
    }
    draw();
  });

  add('kotei', (el, t, api) => {
    let kata = 'kotei', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['kotei', t('koteiS')], ['hanni', t('hanni')]], 'kotei', v => { kata = v; u = 1; draw(); }).el), view);
    function draw() {
      const ko = kata === 'kotei';
      const V = [['v1', 'ok'], ['v2', 'ok'], ['v3', 'ng'], ['v4', 'ok']];
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria') });
      V.forEach(([k, st], i) => { const x = 30 + i * 112, hairu = ko ? i === 0 : true;
        g.append(box(x, 50, 96, 34, hairu ? (st === 'ng' ? 'bxr' : 'bxa') : 'bx', 4),
          txt(x + 48, 71, t(k), 'm s' + (hairu ? '' : ' g')),
          txt(x + 48, 102, t(hairu ? 'hairu' : 'hairanai'), 'm s' + (hairu ? '' : ' g'))); });
      g.append(txt(20, 34, t('jiku3'), 's'),
        txt(20, 138, t(ko ? 'z_kotei' : 'z_hanni'), 's'),
        txt(20, 164, t(ko ? 'z_kotei2' : 'z_hanni2'), 's' + (ko ? ' r' : ' r')),
        txt(20, 192, t('setsumei3'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('shitei'), t(ko ? 'koteiS' : 'hanni')), rd(t('warui'), t(ko ? 'hairanai' : 'hairu'), ko ? 'ok' : 'bad'), rd(t('naoshi'), t(ko ? 'hairanai' : 'hairu'), ko ? 'bad' : 'ok')),
        msg(t(ko ? 's_kotei' : 's_hanni')));
      view.dataset.v = [kata].join(); if (!u) return;
      if (!ko) api.done(0); if (ko) api.done(1);
    }
    draw();
  });
})();
