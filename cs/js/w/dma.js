/* 講座「CPUを通さずに、運ぶ」 */
(() => {
  const { add, h, s, svg, txt, box, line, slider, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('hakobu', (el, t, api) => {
    let mib = 4, dma = 0, u = 0; const view = h('div');
    el.append(slider(t('ryou'), 1, 64, 1, 4, v => v + ' MiB', v => { mib = +v; u = 1; draw(); }).el,
      h('div', { class: 'row' }, pick([['0', t('m_cpu')], ['1', t('m_dma')]], '0', v => { dma = +v; u = 1; draw(); }).el), view);
    function draw() {
      const ms = mib / 200 * 1000, clk = dma ? Math.round(ms / 1000 * 3e9) : 0, aki = dma ? 100 : 0;
      const g = svg(480, 186, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 20, t('jiku'), 's'));
      const W = Math.min(420, ms / 320 * 420);
      g.append(txt(24, 48, t('tenso') + '：' + ms.toFixed(1) + t('ms'), 's'), box(24, 56, Math.max(3, W), 20, 'bxb', 3),
        txt(24, 102, t('cpu') + '：' + (dma ? t('hima') : t('fusagaru')), 's' + (dma ? ' ac' : ' r')),
        box(24, 110, Math.max(3, W), 20, dma ? 'bxg' : 'bxr', 3),
        txt(30 + W, 126, t(dma ? 'hokaeru' : 'yomikaki'), 's'),
        txt(24, 156, t('yoyuu') + '：' + clk.toLocaleString() + t('clock'), 's' + (dma ? ' ac' : ' g')),
        txt(24, 176, t(dma ? 'h_dma' : 'h_cpu'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('tenso'), ms.toFixed(1) + t('ms')), rd(t('hokani'), aki + '%', dma ? 'ok' : 'bad')),
        msg(t(dma ? 's_dma' : 's_cpu')));
      view.dataset.v = [mib, dma, ms.toFixed(1)].join(); if (!u) return;
      if (!dma) api.done(0); if (dma) api.done(1);
    }
    draw();
  });

  add('ubau', (el, t, api) => {
    let mode = 'steal', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['steal', t('m_steal')], ['burst', t('m_burst')]], 'steal', v => { mode = v; u = 1; draw(); }).el), view);
    function draw() {
      const N = 24, pat = [];
      for (let i = 0; i < N; i++) pat.push(mode === 'steal' ? (i % 3 === 0 ? 'd' : 'c') : (i >= 6 && i < 18 ? 'd' : 'c'));
      const dmaKai = pat.filter(x => x === 'd').length;
      const machi = mode === 'steal' ? 1 : 12;
      const g = svg(480, 160, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 20, t('jiku2'), 's'));
      pat.forEach((k, i) => { const x = 28 + i * 17;
        g.append(box(x, 36, 14, 26, k === 'd' ? 'bxa' : 'bxb', 2), txt(x + 7, 54, k === 'd' ? 'D' : 'C', 'm s')); });
      g.append(txt(24, 84, t('dmakai') + '：' + dmaKai + ' / ' + N, 's'),
        txt(24, 108, t('machi') + '：' + t(mode === 'steal' ? 'mijikai' : 'nagai') + '（' + t('renzoku') + ' ' + machi + '）', 's' + (mode === 'burst' ? ' r' : '')),
        txt(24, 134, t('owari') + '：' + t(mode === 'steal' ? 'osoi' : 'hayai'), 's' + (mode === 'steal' ? ' r' : ' ac')),
        txt(24, 160, t('h_' + mode), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('yarikata'), t('m_' + mode)), rd(t('machi'), t(mode === 'steal' ? 'mijikai' : 'nagai'), mode === 'steal' ? 'ok' : 'bad')),
        msg(t('s_' + mode)));
      view.dataset.v = [mode, dmaKai, machi].join(); if (!u) return;
      if (mode === 'burst') api.done(0); if (mode === 'steal') api.done(1);
    }
    draw();
  });

  add('furui', (el, t, api) => {
    let mode = 'nashi', st = 0, u = 0; const MAX = 4; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['nashi', t('m_nashi')], ['sousou', t('m_sousou')]], 'nashi', v => { mode = v; st = 0; u = 1; draw(); }).el,
      btn(t('susumu'), () => { if (st < MAX) { st++; u = 1; draw(); } }, 'p'), btn(t('saigo'), () => { st = MAX; u = 1; draw(); }), btn(t('hajime'), () => { st = 0; u = 1; draw(); })), view);
    function draw() {
      const cache = st >= 1 ? 'NEW' : 'old', mem = st >= 1 && mode === 'sousou' && st >= 2 ? 'NEW' : st >= 1 ? 'old' : 'old';
      const okuru = st >= 3 ? (mem === 'NEW' ? 'NEW' : 'old') : '-';
      const ok = mode === 'sousou';
      const g = svg(480, 170, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 20, t('jiku3'), 's'));
      [[t('cache'), 70, cache, st >= 1], [t('memory'), 240, mem, mem === 'NEW'], [t('soto'), 400, okuru, okuru === 'NEW']].forEach(([nm, x, v, hi]) => {
        g.append(box(x - 54, 36, 108, 26, hi ? 'bxg' : v === 'old' ? 'bxr' : 'bx', 4), txt(x, 53, nm, 'm s'), txt(x, 78, v, 'm s' + (v === 'old' ? ' r' : v === 'NEW' ? ' ac' : ' g'))); });
      const LOG = [t('l0'), t('l1'), mode === 'sousou' ? t('l2ari') : t('l2nashi'), t('l3'), ok ? t('l4ok') : t('l4ng')];
      for (let i = 1; i <= st; i++) g.append(txt(28, 98 + i * 18, i + '　' + LOG[i], 's' + (i === st ? '' : ' g')));
      if (!st) g.append(txt(28, 116, LOG[0], 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('dankai'), st + ' / ' + MAX), rd(t('kekka'), t(st < MAX ? 'k_tochuu' : ok ? 'k_ok' : 'k_ng'), st < MAX ? '' : ok ? 'ok' : 'bad')),
        msg(t(st === 0 ? 'p0' : st < MAX ? 'p_tochuu' : ok ? 'p_ok' : 'p_ng')));
      view.dataset.v = [mode, st, okuru].join(); if (!u) return;
      if (mode === 'nashi' && st >= MAX) api.done(0); if (mode === 'sousou' && st >= MAX) api.done(1);
    }
    draw();
  });
})();
