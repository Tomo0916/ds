/* 技術の紹介「どこが遅いかを、見つける」：プロファイラ */
(() => {
  const { add, h, svg, txt, box, line, slider, pick, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  /* 真の割合 50/15/15/15/5 を、n回のサンプリングで推定する */
  add('sampler', (el, t, api) => {
    const SIN = [['parse', .50], ['decode', .15], ['layout', .15], ['paint', .15], ['save', .05]];
    let kaisu = 20, u = 0; const view = h('div');
    el.append(slider(t('kaisu'), 10, 2000, 10, 20, v => v + t('kai'), v => { kaisu = +v; u = 1; draw(); }).el, view);
    function draw() {
      const r = rng(7), cnt = SIN.map(() => 0);
      for (let i = 0; i < kaisu; i++) { let x = r(), k = 0;
        while (k < SIN.length - 1 && x > SIN[k][1]) { x -= SIN[k][1]; k++; } cnt[k]++; }
      const g = svg(480, 150, { 'data-fit': 1, 'aria-label': t('aria') });
      let zure = 0;
      SIN.forEach(([na, p], i) => {
        const y = 20 + i * 25, kansoku = cnt[i] / kaisu; zure = Math.max(zure, Math.abs(kansoku - p));
        g.append(txt(10, y + 13, na, 'mono s'), box(80, y, p * 320, 9, 'bx'), box(80, y + 11, kansoku * 320, 9, 'bxa'),
          txt(410, y + 13, (kansoku * 100).toFixed(0) + '%', 'e s ac'));
      });
      g.append(txt(80, 14, t('shin'), 's'), txt(180, 14, t('kansoku'), 's ac'), txt(10, 146, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kaisu'), kaisu + t('kai')), rd(t('zure'), '±' + (zure * 100).toFixed(1) + '%', zure < .03 ? 'ok' : 'bad')),
        msg(t(zure < .03 ? 's_ookii' : zure > .08 ? 's_chiisai' : s_futsuu())));
      function s_futsuu() { return 's_futsuu'; }
      view.dataset.v = [kaisu, (zure * 100).toFixed(1)].join(); if (!u) return;
      if (kaisu <= 30) api.done(0); if (zure < .03) api.done(1);
    }
    draw();
  });

  add('selftotal', (el, t, api) => {
    const F = [['main', 0, 0, 1.00], ['load', 1, 0, .65], ['parse', 2, .50, .50], ['decode', 2, .15, .15], ['draw', 1, 0, .30], ['layout', 2, .15, .15], ['paint', 2, .15, .15], ['save', 1, .05, .05]];
    let mode = 'total', u = 0; const view = h('div'), mita = new Set(['total']);
    el.append(h('div', { class: 'row' }, pick([['total', t('total')], ['self', t('self')]], mode, v => { mode = v; u = 1; mita.add(v); draw(); }).el), view);
    function draw() {
      const g = svg(480, 220, { 'data-fit': 1, 'aria-label': t('aria') });
      F.forEach(([na, d, se, to], i) => {
        const y = 20 + i * 24, v = mode === 'self' ? se : to, atari = mode === 'self' && se >= .5;
        g.append(txt(10 + d * 18, y + 14, na, 'mono s'), box(130, y, Math.max(2, v * 280), 18, atari ? 'bxa' : 'bx'),
          txt(420, y + 14, (v * 100).toFixed(0) + '%', 'e s' + (atari ? ' ac' : '')));
      });
      g.append(txt(10, 14, t(mode === 'self' ? 'self' : 'total'), 's'), txt(10, 214, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('hyouji'), t(mode)), rd(t('ichiban'), mode === 'self' ? 'parse' : 'main', mode === 'self' ? 'ok' : 'bad')),
        msg(t('s_' + mode)));
      view.dataset.v = [mode].join(); if (!u) return;
      if (mode === 'self') api.done(0); if (mita.size >= 2) api.done(1);
    }
    draw();
  });

  add('dokonaosu', (el, t, api) => {
    const F = [['parse', .50], ['decode', .15], ['layout', .15], ['paint', .15], ['save', .05]];
    let sel = 'save', bai = 2, u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick(F.map(([n]) => [n, n]), sel, v => { sel = v; u = 1; draw(); }).el),
      slider(t('hayaku'), 2, 20, 1, 2, v => v + t('bai'), v => { bai = +v; u = 1; draw(); }).el, view);
    function draw() {
      const p = F.find(f => f[0] === sel)[1], go = 1 - p + p / bai, tanshuku = 1 - go;
      const g = svg(480, 130, { 'data-fit': 1, 'aria-label': t('aria') });
      let x = 20; F.forEach(([na, w]) => { const ww = w * 420, hit = na === sel;
        g.append(box(x, 30, ww, 26, hit ? 'bxa' : 'bx'), ww > 44 ? txt(x + ww / 2, 48, na, 'm s') : txt(x + ww / 2, 24, na, 'm s')); x += ww; });
      x = 20; F.forEach(([na, w]) => { const ww = (na === sel ? w / bai : w) * 420;
        g.append(box(x, 74, ww, 26, na === sel ? 'bxa' : 'bx')); x += ww; });
      g.append(txt(20, 24, '', 's'), txt(20, 70, '', 's'), txt(444, 48, t('mae'), 'e s'), txt(444, 92, t('ato'), 'e s'),
        line(440, 30, 440, 100, 'lng', { style: 'stroke-dasharray:3 3' }), txt(20, 124, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('naosu'), sel + '（' + (p * 100).toFixed(0) + '%）'), rd(t('hayaku'), bai + t('bai')), rd(t('tanshuku'), (tanshuku * 100).toFixed(0) + '%', tanshuku > .3 ? 'ok' : 'bad')),
        msg(t(tanshuku < .05 ? 's_muda' : tanshuku > .3 ? 's_kiku' : 's_futsuu')));
      view.dataset.v = [sel, bai, (tanshuku * 100).toFixed(0)].join(); if (!u) return;
      if (sel === 'save' && bai >= 10) api.done(0); if (tanshuku > .4) api.done(1);
    }
    draw();
  });
})();
