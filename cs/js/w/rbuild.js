/* 技術紹介「同じソースから、同じバイナリを」 */
(() => {
  const { add, h, s, svg, txt, box, line, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);
  const H = str => { let a = 2166136261; for (let i = 0; i < str.length; i++) { a ^= str.charCodeAt(i); a = Math.imul(a, 16777619) >>> 0; } return ('00000000' + a.toString(16)).slice(-8); };

  add('tigau', (el, t, api) => {
    const YOIN = ['jikoku', 'path', 'junban', 'locale'];
    let fix = [0, 0, 0, 0], u = 0; const view = h('div');
    const row = h('div', { class: 'row' });
    YOIN.forEach((k, i) => row.append(btn(t(k), () => { fix[i] ^= 1; u = 1; draw(); }, 'sm')));
    el.append(row, view);
    function draw() {
      const mk = n => H('src' + YOIN.map((k, i) => fix[i] ? k + ':fixed' : k + ':' + n).join('|'));
      const a = mk('A'), b = mk('B'), onaji = a === b, kazu = fix.reduce((x, y) => x + y, 0);
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 26, t('jiku'), 's'));
      YOIN.forEach((k, i) => { const y = 40 + i * 26;
        g.append(txt(24, y + 15, t(k), 's' + (fix[i] ? ' g' : '')),
          box(220, y, 160, 20, fix[i] ? 'bxg' : 'bxr', 3),
          txt(300, y + 15, t(fix[i] ? 'kotei' : 'barabara'), 'm s' + (fix[i] ? ' ac' : ' r'))); });
      g.append(txt(24, 166, t('a') + '  ' + a, 's'), txt(24, 188, t('b') + '  ' + b, 's' + (onaji ? ' ac' : ' r')),
        txt(300, 188, t(onaji ? 'icchi' : 'fuicchi'), 's' + (onaji ? ' ac' : ' r')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('koteisuu'), kazu + ' / 4'), rd(t('kekka'), t(onaji ? 'icchi' : 'fuicchi'), onaji ? 'ok' : 'bad')),
        msg(t(onaji ? 's_icchi' : kazu === 0 ? 's_nashi' : 's_tochuu')));
      view.dataset.v = [fix.join(''), a, b].join(); if (!u) return;
      if (onaji) api.done(0); if (kazu > 0 && !onaji) api.done(1);
    }
    draw();
  });

  add('kensho', (el, t, api) => {
    const NIN = ['haifu', 'p1', 'p2', 'p3', 'p4'];
    let chigau = 0, u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['0', t('zenin')], ['1', t('hitori')], ['4', t('haifudake')]], '0', v => { chigau = +v; u = 1; draw(); }).el), view);
    function draw() {
      const val = NIN.map((k, i) => chigau === 0 ? 'a1b2c3d4' : chigau === 1 ? (i === 2 ? '77ee0099' : 'a1b2c3d4') : (i === 0 ? '5f1c9a20' : 'a1b2c3d4'));
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 24, t('jiku2'), 's'));
      NIN.forEach((k, i) => { const y = 38 + i * 28, ok = val[i] === val[0];
        g.append(txt(24, y + 16, t(k), 's' + (i === 0 ? '' : ' g')),
          box(200, y, 150, 22, i === 0 ? 'bxb' : ok ? 'bxg' : 'bxr', 3),
          txt(275, y + 16, val[i], 'm s' + (i > 0 && !ok ? ' r' : ''))); });
      g.append(txt(20, 192, t('h_' + chigau), 's' + (chigau ? ' r' : ' ac')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('itchi2'), val.filter(v => v === val[0]).length + ' / 5', chigau === 4 ? 'bad' : 'ok'), rd(t('handan'), t('k_' + chigau), chigau ? 'bad' : 'ok')),
        msg(t('s_' + chigau)));
      view.dataset.v = [chigau, val.join(',')].join(); if (!u) return;
      if (chigau === 1) api.done(0); if (chigau === 4) api.done(1);
    }
    draw();
  });

  add('nani', (el, t, api) => {
    const D = { sign: [1, 0, 0], hash: [1, 1, 0], repro: [1, 1, 1] };
    const Q = ['dare', 'nani2', 'hitori2'];
    let cur = 'sign', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick(Object.keys(D).map(k => [k, t(k)]), 'sign', v => { cur = v; u = 1; draw(); }).el), view);
    function draw() {
      const v = D[cur], kazu = v.reduce((a, b) => a + b, 0);
      const g = svg(480, 190, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 26, t('jiku3'), 's'));
      Q.forEach((k, i) => { const y = 44 + i * 36;
        g.append(txt(24, y + 20, t(k), 's'), box(330, y, 50, 28, v[i] ? 'bxg' : 'bxr', 4),
          txt(355, y + 20, v[i] ? '○' : '×', 'm s' + (v[i] ? ' ac' : ' r'))); });
      g.append(txt(20, 176, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('houhou'), t(cur)), rd(t('wakaru'), kazu + ' / 3', kazu === 3 ? 'ok' : 'bad')), msg(t('s_' + cur)));
      view.dataset.v = [cur, kazu].join(); if (!u) return;
      if (cur === 'hash') api.done(0); if (cur === 'repro') api.done(1);
    }
    draw();
  });
})();
