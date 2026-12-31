/* 技術の紹介「エディタは、なぜ次を知っているのか」：コード補完と言語サーバ */
(() => {
  const { add, h, svg, txt, box, line, arrow, btn, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);
  const MEM = { moji: ['upper', 'lower', 'split', 'strip', 'startswith', 'replace', 'find'], list: ['append', 'sort', 'pop', 'insert', 'index', 'count', 'reverse'], dict: ['keys', 'values', 'items', 'get', 'pop', 'update', 'setdefault'] };

  add('complete', (el, t, api) => {
    let kata = 'moji', utta = '', u = 0; const view = h('div'), mita = new Set(['moji']);
    const row2 = h('div', { class: 'row' });
    el.append(h('div', { class: 'row' }, pick([['moji', t('moji')], ['list', t('list')], ['dict', t('dict')]], kata, v => { kata = v; utta = ''; u = 1; mita.add(v); draw(); }).el), row2, view);
    'sptrai'.split('').forEach(c => row2.append(btn(c, () => { utta += c; u = 1; draw(); })));
    row2.append(btn(t('kesu'), () => { utta = utta.slice(0, -1); u = 1; draw(); }));
    function draw() {
      const ko = MEM[kata].filter(m => m.startsWith(utta));
      const g = svg(480, 170, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(box(30, 20, 420, 30, 'bx'), txt(40, 40, t('hensuu') + '.' + utta + '|', 'mono b'));
      ko.slice(0, 6).forEach((m, i) => { const y = 60 + i * 18;
        g.append(box(60, y, 220, 16, i === 0 ? 'bxa' : 'bx'), txt(66, y + 13, m, 'mono s' + (i === 0 ? ' ac' : ''))); });
      if (!ko.length) g.append(txt(66, 76, t('nashi'), 's r'));
      g.append(txt(300, 76, t('kouho') + ' ' + ko.length + t('ko'), 'b' + (ko.length === 1 ? ' ac' : '')), txt(300, 100, t('kata') + ' ' + t(kata), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kata'), t(kata)), rd(t('utta'), utta || '（なし）'), rd(t('kouho'), ko.length + t('ko'), ko.length === 1 ? 'ok' : '')),
        msg(t(ko.length === 0 ? 's_nashi' : ko.length === 1 ? 's_hitotsu' : utta ? 's_shibori' : 's_zenbu')));
      view.dataset.v = [kata, utta, ko.length].join(); if (!u) return;
      if (ko.length === 1) api.done(0); if (mita.size >= 3) api.done(1);
    }
    draw();
  });

  add('incremental', (el, t, api) => {
    const GYOU = [100, 1000, 5000, 20000, 100000]; let k = 1, u = 0; const view = h('div');
    el.append(slider(t('gyou'), 0, 4, 1, 1, i => GYOU[+i].toLocaleString('ja-JP') + t('gyou2'), i => { k = +i; u = 1; draw(); }).el, view);
    function draw() {
      const n = GYOU[k], zenbu = n * 0.02, sabun = 2 + Math.log10(n) * 3;   /* ミリ秒 */
      const maniau = zenbu <= 100, sok = sabun <= 100;
      const g = svg(480, 140, { 'data-fit': 1, 'aria-label': t('aria') });
      const W = v => Math.min(360, Math.max(2, Math.log10(v + 1) / Math.log10(2001) * 360));
      g.append(txt(30, 34, t('zenbu'), 's'), box(30, 42, W(zenbu), 24, maniau ? 'bxa' : 'bxr'), txt(30 + W(zenbu) + 6, 60, zenbu.toFixed(0) + ' ms', 's' + (maniau ? '' : ' r')),
        txt(30, 94, t('sabun'), 's'), box(30, 102, W(sabun), 24, 'bxa'), txt(30 + W(sabun) + 6, 120, sabun.toFixed(0) + ' ms', 's ac'),
        line(30 + W(100), 30, 30 + W(100), 130, 'lnr', { style: 'stroke-dasharray:4 4' }), txt(30 + W(100) + 4, 26, t('genkai'), 's r'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('zenbu'), zenbu.toFixed(0) + ' ms', maniau ? 'ok' : 'bad'), rd(t('sabun'), sabun.toFixed(0) + ' ms', 'ok'), rd(t('hiritsu'), (zenbu / sabun).toFixed(0) + t('bai'))),
        msg(t(!maniau ? 's_ookii' : n <= 100 ? 's_chiisai' : 's_ippan')));
      view.dataset.v = [n, zenbu.toFixed(0)].join(); if (!u) return;
      if (!maniau) api.done(0); if (n <= 100) api.done(1);
    }
    draw();
  });

  add('lspwire', (el, t, api) => {
    let i = 0, u = 0; const view = h('div'), N = 6;
    el.append(h('div', { class: 'row' }, btn(t('tsugi'), () => { i = Math.min(N, i + 1); u = 1; draw(); }), btn(t('modoru'), () => { i = 0; u = 1; draw(); })), view);
    function draw() {
      const g = svg(480, 180, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(box(20, 20, 150, 36, 'bxa'), txt(95, 43, t('editor'), 'm s'),
        box(310, 20, 150, 36, 'bxa'), txt(385, 43, t('server'), 'm s'),
        line(95, 56, 95, 150, 'lng'), line(385, 56, 385, 150, 'lng'));
      const MSG = [['r', 's0'], ['r', 's1'], ['r', 's2'], ['l', 's3'], ['r', 's4'], ['l', 's5']];
      MSG.slice(0, i).forEach(([dir, k], j) => { const y = 74 + j * 18;
        g.append(dir === 'r' ? arrow(100, y, 380, y, 'lna') : arrow(380, y, 100, y, 'lna'), txt(240, y - 4, t(k), 'm s')); });
      g.append(txt(20, 172, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('dankai'), i + '/' + N), rd(t('ima'), i === 0 ? t('mada') : t(MSG[i - 1][1]))),
        msg(t('s_' + i)));
      view.dataset.v = [i].join(); if (!u) return;
      if (i === N) api.done(0); if (i >= 3) api.done(1);
    }
    draw();
  });
})();
