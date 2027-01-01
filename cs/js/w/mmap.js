/* 講座「ファイルを、メモリのように読む」 */
(() => {
  const { add, h, s, svg, txt, box, line, slider, pick, btn, rng, arrow} = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('utsusu', (el, t, api) => {
    let hou = 'read', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['read', t('read')], ['map', t('map')]], 'read', v => { hou = v; u = 1; draw(); }).el), view);
    function draw() {
      const r = hou === 'read';
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 24, t('jiku'), 's'));
      const B = [[24, 'disk'], [180, 'kernel'], [336, 'apl']];
      B.forEach(([x, k], i) => g.append(box(x, 56, 120, 48, k === 'kernel' ? 'bxb' : 'bxs', 6), txt(x + 60, 84, t(k), 'm s')));
      g.append(arrow(146, 80, 176, 80, 'arr'), txt(161, 70, '1', 'm s g'));
      if (r) g.append(arrow(302, 80, 332, 80, 'arr'), txt(317, 70, '2', 'm s g'));
      else g.append(arrow(332, 124, 240, 124, 'arr'), txt(290, 144, t('miru'), 'm s ac'));
      g.append(txt(20, 172, t('utsushi') + '：' + (r ? 2 : 1) + t('kai'), 's' + (r ? '' : ' ac')),
        txt(20, 194, t(r ? 'h_read' : 'h_map'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('houshiki'), t(r ? 'read' : 'map')), rd(t('utsushi'), (r ? 2 : 1) + t('kai'), r ? 'bad' : 'ok'), rd(t('baffa'), t(r ? 'iru' : 'iranai'), r ? 'bad' : 'ok')),
        msg(t(r ? 's_read' : 's_map')));
      view.dataset.v = [hou].join(); if (!u) return;
      if (hou === 'map') api.done(0); if (hou === 'read') api.done(1);
    }
    draw();
  });

  add('fault', (el, t, api) => {
    const PAGES = 40;
    const ORDER = (() => { const r = rng(9), a = [...Array(PAGES).keys()];
      for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); const x = a[i]; a[i] = a[j]; a[j] = x; } return a; })();
    let kazu = 0, u = 0; const view = h('div');
    const touch = n => { kazu = Math.min(PAGES, kazu + n); u = 1; draw(); };
    el.append(h('div', { class: 'row' }, btn(t('hitotsu'), () => touch(1), 'sm'), btn(t('juu'), () => touch(10), 'sm'),
      btn(t('zenbu'), () => { kazu = PAGES; u = 1; draw(); }, 'sm'),
      btn(t('modosu'), () => { kazu = 0; u = 1; draw(); }, 'sm')), view);
    function draw() {
      const sawatta = ORDER.slice(0, kazu), yonda = kazu * 4, zentai = PAGES * 4;
      const g = svg(480, 190, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 24, t('jiku2'), 's'));
      for (let i = 0; i < PAGES; i++) { const x = 24 + (i % 10) * 44, y = 40 + Math.floor(i / 10) * 30;
        g.append(box(x, y, 38, 22, sawatta.includes(i) ? 'bxa' : 'bxs', 3)); }
      g.append(txt(20, 172, t('yonda') + '：' + yonda + ' KB / ' + zentai + ' KB　' + t('sawatta') + '：' + sawatta.length + ' / ' + PAGES, 's ac'),
        txt(20, 190, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('sawatta'), sawatta.length + ' / ' + PAGES), rd(t('yonda'), yonda + ' KB', yonda > 100 ? 'bad' : 'ok')),
        msg(t(sawatta.length === 0 ? 's_nashi' : sawatta.length >= PAGES ? 's_zenbu' : 's_ichibu')));
      view.dataset.v = [sawatta.length].join(); if (!u) return;
      if (sawatta.length > 0 && sawatta.length < PAGES) api.done(0);
      if (sawatta.length >= PAGES) api.done(1);
    }
    draw();
  });

  add('kyouyuu', (el, t, api) => {
    let nin = 3, hou = 'read', u = 0; const view = h('div');
    el.append(slider(t('nin'), 1, 6, 1, 3, v => v + t('ko'), v => { nin = +v; u = 1; draw(); }).el,
      h('div', { class: 'row' }, pick([['read', t('read')], ['map', t('map')]], 'read', v => { hou = v; u = 1; draw(); }).el), view);
    function draw() {
      const r = hou === 'read', FILE_MB = 100;
      const tsukau = r ? FILE_MB * nin : FILE_MB;
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 24, t('jiku3'), 's'));
      for (let i = 0; i < nin; i++) { const x = 24 + i * 74;
        g.append(box(x, 40, 64, 30, 'bxs', 5), txt(x + 32, 60, t('apl') + (i + 1), 'm s'),
          line(x + 32, 72, r ? x + 32 : 240, 104, r ? 'ln' : 'lna')); }
      if (r) { for (let i = 0; i < nin; i++) { const x = 24 + i * 74;
          g.append(box(x, 104, 64, 30, 'bxr', 5), txt(x + 32, 124, FILE_MB + 'MB', 'm s')); } }
      else g.append(box(176, 104, 128, 30, 'bxg', 5), txt(240, 124, FILE_MB + 'MB（' + t('hitotsu2') + '）', 'm s'));
      g.append(txt(20, 164, t('tsukau') + '：' + tsukau + ' MB', 's' + (tsukau > FILE_MB ? ' r' : ' ac')),
        txt(20, 190, t(r ? 'h_read2' : 'h_map2'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('nin'), nin + t('ko')), rd(t('tsukau'), tsukau + ' MB', tsukau > FILE_MB ? 'bad' : 'ok')),
        msg(t(r ? 's_read2' : 's_map2')));
      view.dataset.v = [nin, hou, tsukau].join(); if (!u) return;
      if (r && nin >= 4) api.done(0); if (!r && nin >= 4) api.done(1);
    }
    draw();
  });
})();
