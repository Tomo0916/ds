/* 技術の紹介「小さく分けて、積む」：チップレットと3次元実装 */
(() => {
  const { add, h, svg, txt, box, line, path, slider, pick, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);
  const D = 300, KEKKAN = 0.001;
  const kosuu = m => Math.PI * 150 * 150 / m - Math.PI * D / Math.sqrt(2 * m);
  const buai = m => Math.exp(-KEKKAN * m);

  add('yield2', (el, t, api) => {
    let wake = 1, u = 0; const view = h('div'), mita = new Set([1]);
    el.append(h('div', { class: 'row' }, pick([['1', t('w1')], ['2', t('w2')], ['4', t('w4')]], '1', v => { wake = +v; u = 1; mita.add(wake); draw(); }).el), view);
    function draw() {
      const men = 800 / wake, y = buai(men), seihin = Math.floor(kosuu(men) * y / wake);
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria') });
      /* ウェハーの一部に、チップを並べて欠陥を置く */
      const r = rng(11), COL = wake === 1 ? 6 : wake === 2 ? 9 : 13, ROW = 4, cw = 420 / COL;
      const ch = 70 / Math.max(1, Math.sqrt(wake) | 0 || 1);
      const bad = [];
      for (let i = 0; i < COL * ROW; i++) bad.push(r() > y);
      for (let i = 0; i < COL; i++) for (let j = 0; j < ROW; j++) {
        const k = j * COL + i, x = 30 + i * cw, yy = 40 + j * 28;
        g.append(box(x, yy, cw - 4, 24, bad[k] ? 'bxr' : 'bxa'));
        if (bad[k]) g.append(txt(x + cw / 2 - 2, yy + 17, '×', 'm s r'));
      }
      g.append(txt(30, 30, t('ichimai'), 's'), txt(30, 196, t('setsumei'), 's'),
        txt(30, 172, t('menseki') + '：' + men.toFixed(0) + ' mm²', 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('menseki'), men.toFixed(0) + ' mm²'), rd(t('ryouhin'), (y * 100).toFixed(0) + '%', y > .7 ? 'ok' : 'bad'), rd(t('seihin'), seihin + t('ko'), seihin > 50 ? 'ok' : '')),
        msg(t('s_w' + wake)));
      view.dataset.v = [wake, seihin].join(); if (!u) return;
      if (wake === 4) api.done(0); if (mita.size >= 3) api.done(1);
    }
    draw();
  });

  add('stackbw', (el, t, api) => {
    let dan = 1, u = 0; const view = h('div');
    el.append(slider(t('dan'), 1, 12, 1, 1, v => v + t('dan2'), v => { dan = +v; u = 1; draw(); }).el, view);
    function draw() {
      const taiiki = dan * 128, netsu = 30 + dan * 4.5, atsui = netsu > 70;
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(box(60, 160, 240, 22, 'bx'), txt(180, 176, t('kiban'), 'm s'));
      for (let i = 0; i < dan; i++) { const y = 150 - i * 12;
        g.append(box(90, y, 180, 10, 'bxa'));
        if (i === 0) for (let k = 0; k < 6; k++) g.append(line(110 + k * 30, y - (dan - 1) * 12, 110 + k * 30, y + 10, 'lna', { style: 'stroke-dasharray:2 2' })); }
      g.append(txt(284, 150 - (dan - 1) * 12 + 8, dan + t('dan2'), 's ac'),
        txt(320, 60, t('taiiki') + '：' + taiiki + ' GB/s', 's'), txt(320, 84, t('netsu') + '：' + netsu.toFixed(0) + '℃', 's' + (atsui ? ' r' : '')),
        txt(60, 30, t('tsv'), 's'), txt(10, 196, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('dan'), dan + t('dan2')), rd(t('taiiki'), taiiki + ' GB/s', dan >= 8 ? 'ok' : ''), rd(t('netsu'), netsu.toFixed(0) + '℃', atsui ? 'bad' : 'ok')),
        msg(t(atsui ? 's_atsui' : dan === 1 ? 's_hitotsu' : 's_tsumu')));
      view.dataset.v = [dan, netsu.toFixed(0)].join(); if (!u) return;
      if (dan >= 8) api.done(0); if (atsui) api.done(1);
    }
    draw();
  });

  add('kgd', (el, t, api) => {
    let kensa = 'nashi', u = 0; const view = h('div'), mita = new Set(['nashi']);
    el.append(h('div', { class: 'row' }, pick([['nashi', t('nashi')], ['ari', t('ari')]], kensa, v => { kensa = v; u = 1; mita.add(v); draw(); }).el), view);
    function draw() {
      const p = kensa === 'ari' ? .995 : .92, dan = 8, zentai = Math.pow(p, dan);
      const g = svg(480, 186, { 'data-fit': 1, 'aria-label': t('aria') });
      for (let i = 0; i < dan; i++) { const bad = kensa === 'nashi' && (i === 2 || i === 6), y = 120 - i * 13;
        g.append(box(120, y, 200, 11, bad ? 'bxr' : 'bxa')); if (bad) g.append(txt(330, y + 9, t('furyou'), 's r')); }
      g.append(txt(20, 150, t('dai') + '：' + (p * 100).toFixed(1) + '%', 's'),
        txt(230, 150, t('tsumigo') + '：' + (zentai * 100).toFixed(0) + '%', 's' + (zentai > .9 ? ' ac' : ' r')),
        txt(10, 180, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kensa'), t(kensa)), rd(t('dai'), (p * 100).toFixed(1) + '%'), rd(t('tsumigo'), (zentai * 100).toFixed(0) + '%', zentai > .9 ? 'ok' : 'bad')),
        msg(t('s_' + kensa)));
      view.dataset.v = [kensa, (zentai * 100).toFixed(0)].join(); if (!u) return;
      if (kensa === 'ari') api.done(0); if (mita.size >= 2) api.done(1);
    }
    draw();
  });
})();
