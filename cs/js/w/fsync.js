/* 講座「書いたはずのデータが、消える」：fsyncと永続化 */
(() => {
  const { add, h, svg, txt, box, line, arrow, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('writepath', (el, t, api) => {
    const M = ['write', 'flush', 'fsync'];
    const MADE = { write: 1, flush: 2, fsync: 4 };
    let cmd = 'write', ochi = 'denki', u = 0; const view = h('div'), mita = new Set(['write']);
    el.append(h('div', { class: 'row' }, pick(M.map(k => [k, t(k)]), cmd, v => { cmd = v; u = 1; mita.add(v); draw(); }).el),
      h('div', { class: 'row' }, pick([['app', t('ochiApp')], ['denki', t('ochiDenki')]], ochi, v => { ochi = v; u = 1; draw(); }).el), view);
    function draw() {
      const made = MADE[cmd], nokoru = ochi === 'app' ? made >= 2 : made >= 4;
      const g = svg(480, 196, { 'data-fit': 1, 'aria-label': t('aria') });
      const NA = ['d1', 'd2', 'd3', 'd4'];
      NA.forEach((k, i) => { const y = 26 + i * 40, tsuita = i < made;
        g.append(box(30, y, 300, 30, tsuita ? 'bxa' : 'bx'), txt(180, y + 20, t(k), 'm s'),
          txt(344, y + 20, tsuita ? t('todoita') : t('mada'), 's' + (tsuita ? ' ac' : ' g')));
        if (i < 3) g.append(arrow(180, y + 31, 180, y + 39, tsuita && i + 1 < made ? 'lna' : 'lng')); });
      const kieru = ochi === 'app' ? 1 : 3;
      g.append(line(20, 26 + kieru * 40 - 5, 460, 26 + kieru * 40 - 5, 'lnr', { style: 'stroke-dasharray:5 3' }),
        txt(20, 192, t(ochi === 'app' ? 'sen_app' : 'sen_denki'), 's r'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('meirei'), t(cmd)), rd(t('ochiru'), t(ochi === 'app' ? 'ochiApp' : 'ochiDenki')), rd(t('kekka'), t(nokoru ? 'nokoru' : 'kieru'), nokoru ? 'ok' : 'bad')),
        msg(t(cmd === 'flush' ? (nokoru ? 's_flush_ok' : 's_flush_ng') : 's_' + cmd)));
      view.dataset.v = [cmd, ochi, nokoru].join(); if (!u) return;
      if (cmd === 'fsync' && ochi === 'denki' && nokoru) api.done(0); if (mita.size >= 3) api.done(1);
    }
    draw();
  });

  add('renamesafe', (el, t, api) => {
    const M = ['直接', '一時', '安全'];
    let yari = 'chokusetsu', u = 0; const view = h('div'), mita = new Set(['chokusetsu']);
    el.append(h('div', { class: 'row' }, pick([['chokusetsu', t('chokusetsu')], ['temp', t('temp')], ['anzen', t('anzen')]], yari, v => { yari = v; u = 1; mita.add(v); draw(); }).el), view);
    function draw() {
      const kekka = yari === 'chokusetsu' ? 'kowareru' : yari === 'temp' ? 'furui' : 'anzen2';
      const STEP = { chokusetsu: ['s_open', 's_write'], temp: ['st_temp', 's_twrite', 's_rename'], anzen: ['st_temp', 's_twrite', 's_fsync', 's_rename', 's_dsync'] }[yari];
      const g = svg(480, 190, { 'data-fit': 1, 'aria-label': t('aria') });
      STEP.forEach((k, i) => { const y = 24 + i * 30;
        g.append(box(30, y, 300, 24, 'bx'), txt(40, y + 17, (i + 1) + '. ' + t(k), 's')); });
      const y2 = 24 + STEP.length * 30 + 6;
      g.append(box(30, y2, 410, 30, kekka === 'anzen2' ? 'bxa' : 'bxr'), txt(235, y2 + 20, t(kekka), 'm s' + (kekka === 'anzen2' ? ' ac' : ' r')),
        txt(10, 186, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('yarikata'), t(yari)), rd(t('tejun'), STEP.length + t('dan')), rd(t('teiden'), t(kekka), kekka === 'anzen2' ? 'ok' : 'bad')),
        msg(t('s_' + yari)));
      view.dataset.v = [yari, kekka].join(); if (!u) return;
      if (yari === 'anzen') api.done(0); if (mita.size >= 3) api.done(1);
    }
    draw();
  });

  add('fsynccost', (el, t, api) => {
    let mode = 'nashi', matome = 1, u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['nashi', t('nashi')], ['ari', t('ari')]], mode, v => { mode = v; u = 1; draw(); }).el),
      slider(t('matome'), 1, 100, 1, 1, v => v + t('ken'), v => { matome = +v; u = 1; draw(); }).el, view);
    function draw() {
      const fsyncMs = 1.0, cpuMs = 0.02;
      const perSec = mode === 'nashi' ? 1000 / cpuMs : matome * 1000 / (fsyncMs + cpuMs * matome);
      const g = svg(480, 150, { 'data-fit': 1, 'aria-label': t('aria') });
      const W = v => Math.min(420, Math.max(2, Math.log10(Math.max(1, v)) / 5 * 420));
      [['nashi', 1000 / cpuMs], ['ari', matome * 1000 / (fsyncMs + cpuMs * matome)]].forEach(([k, v], i) => {
        const y = 40 + i * 50, ima = k === mode;
        g.append(txt(10, y + 20, t(k), 's' + (ima ? ' ac' : ' g')), box(110, y, W(v), 28, ima ? 'bxa' : 'bx'),
          txt(Math.min(118 + W(v), 300), y + 20, Math.round(v).toLocaleString() + t('kensec'), 's')); });
      g.append(txt(10, 26, t('taiou'), 's'), txt(10, 146, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('fsync2'), t(mode)), rd(t('matome'), matome + t('ken')), rd(t('seinou'), Math.round(perSec).toLocaleString() + t('kensec'), perSec > 10000 ? 'ok' : 'bad')),
        msg(t(mode === 'nashi' ? 's_nashi' : matome >= 50 ? 's_matome' : 's_ari')));
      view.dataset.v = [mode, matome, Math.round(perSec)].join(); if (!u) return;
      if (mode === 'ari' && matome >= 50) api.done(0); if (mode === 'ari' && matome === 1) api.done(1);
    }
    draw();
  });
})();
