/* 講座「本物の代わりに、偽物を置く」 */
(() => {
  const { add, h, s, svg, txt, box, line, slider, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('fake', (el, t, api) => {
    const DEP = [['tokei', 0.2, 3], ['tsuushin', 1.5, 30], ['hozon', 0.8, 20]];
    let nise = [1, 1, 1], u = 0; const view = h('div');
    const row = h('div', { class: 'row' });
    DEP.forEach(([k], i) => row.append(btn(t(k), () => { nise[i] = nise[i] ? 0 : 1; u = 1; draw(); }, 'sm')));
    el.append(row, view);
    function draw() {
      let byou = 0.05, buture = 0;
      DEP.forEach(([k, hon, nis], i) => { byou += nise[i] ? hon * 0.02 : hon; if (!nise[i]) buture++; });
      const zenbu = nise.every(x => x), honmono = nise.every(x => !x);
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria') });
      DEP.forEach(([k], i) => { const y = 44 + i * 42;
        g.append(txt(20, y + 18, t(k), 's'), box(150, y, 140, 26, nise[i] ? 'bxa' : 'bxb', 4),
          txt(220, y + 18, t(nise[i] ? 'nise' : 'hon'), 'm s'),
          txt(310, y + 18, t(nise[i] ? 'hayai' : 'osoi'), 's' + (nise[i] ? ' ac' : ' r'))); });
      g.append(txt(20, 30, t('jiku'), 's'),
        txt(20, 180, t('jikan') + '：' + byou.toFixed(2) + t('byou') + '　' + t('honsuu') + '：' + buture + ' / 3', 's' + (byou > 1 ? ' r' : ' ac')),
        txt(20, 198, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('jikan'), byou.toFixed(2) + t('byou'), byou > 1 ? 'bad' : 'ok'), rd(t('kizukeru'), buture + ' / 3', buture ? 'ok' : 'bad')),
        msg(t(zenbu ? 's_zenbu' : honmono ? 's_honmono' : 's_mazeru')));
      view.dataset.v = [nise.join(''), byou.toFixed(2)].join(); if (!u) return;
      if (zenbu) api.done(0); if (honmono) api.done(1);
    }
    draw();
  });

  add('dansou', (el, t, api) => {
    let tan = 80, ketsu = 15, u = 0; const view = h('div');
    el.append(slider(t('tan'), 0, 100, 5, 80, v => v + t('hon'), v => { tan = +v; if (tan + ketsu > 100) ketsu = 100 - tan; u = 1; draw(); }).el,
      slider(t('ketsu'), 0, 100, 5, 15, v => v + t('hon'), v => { ketsu = +v; if (tan + ketsu > 100) tan = 100 - ketsu; u = 1; draw(); }).el, view);
    function draw() {
      const tou = Math.max(0, 100 - tan - ketsu);
      const byou = tan * 0.01 + ketsu * 0.6 + tou * 12;
      const hayai = byou <= 120;
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria') });
      const W = v => Math.max(2, v * 3.8);
      [['tou', tou, 'bxr'], ['ketsu', ketsu, 'bxb'], ['tan', tan, 'bxa']].forEach(([k, v, c], j) => {
        const y = 42 + j * 40;
        g.append(txt(20, y + 18, t(k), 's'), box(110, y, W(v), 26, c, 3), txt(118 + W(v), y + 18, v + t('hon'), 's'));
      });
      g.append(txt(20, 30, t('jiku2'), 's'),
        txt(20, 178, t('jikan') + '：' + Math.round(byou) + t('byou'), 's' + (hayai ? ' ac' : ' r')),
        txt(20, 196, t('setsumei2'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('tan'), tan + t('hon')), rd(t('tou'), tou + t('hon'), tou > 30 ? 'bad' : 'ok'), rd(t('jikan'), Math.round(byou) + t('byou'), hayai ? 'ok' : 'bad')),
        msg(t(tou >= 50 ? 's_ue' : tan >= 70 ? 's_shita' : 's_chuu')));
      view.dataset.v = [tan, ketsu, tou, Math.round(byou)].join(); if (!u) return;
      if (tou >= 50) api.done(0); if (tan >= 70) api.done(1);
    }
    draw();
  });

  add('zure', (el, t, api) => {
    let zureru = 1, keiyaku = 0, u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['1', t('zureari')], ['0', t('zurenashi')]], '1', v => { zureru = +v; u = 1; draw(); }).el),
      h('div', { class: 'row' }, pick([['0', t('kNashi')], ['1', t('kAri')]], '0', v => { keiyaku = +v; u = 1; draw(); }).el), view);
    function draw() {
      const nisePass = true, honPass = !zureru, kizuku = !zureru || keiyaku;
      const g = svg(480, 190, { 'data-fit': 1, 'aria-label': t('aria') });
      [['nise', nisePass, 42], ['hon', honPass, 92]].forEach(([k, ok, y]) => {
        g.append(box(30, y, 180, 32, ok ? 'bxg' : 'bxr', 4), txt(120, y + 21, t(k), 'm s'),
          txt(230, y + 21, t(ok ? 'tooru' : 'ochiru'), 's' + (ok ? ' ac' : ' r')));
      });
      g.append(txt(20, 30, t('jiku3'), 's'),
        txt(20, 152, t(kizuku ? (zureru ? 'z_kizuku' : 'z_au') : 'z_kizukanai'), 's' + (kizuku ? ' ac' : ' r')),
        txt(20, 180, t('setsumei3'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('zure'), t(zureru ? 'zureari' : 'zurenashi'), zureru ? 'bad' : 'ok'), rd(t('keiyaku'), t(keiyaku ? 'kAri' : 'kNashi'), keiyaku ? 'ok' : ''), rd(t('itsu'), t(kizuku ? 'hayai2' : 'honban'), kizuku ? 'ok' : 'bad')),
        msg(t(!zureru ? 's_au' : keiyaku ? 's_kizuku' : 's_kizukanai')));
      view.dataset.v = [zureru, keiyaku].join(); if (!u) return;
      if (zureru && !keiyaku) api.done(0); if (zureru && keiyaku) api.done(1);
    }
    draw();
  });
})();
