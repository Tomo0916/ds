/* 技術の紹介「どこに、何があるか」：物体検出 */
(() => {
  const { add, h, svg, txt, box, line, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);
  const IOU = (a, b) => { const x1 = Math.max(a[0], b[0]), y1 = Math.max(a[1], b[1]), x2 = Math.min(a[2], b[2]), y2 = Math.min(a[3], b[3]);
    const k = Math.max(0, x2 - x1) * Math.max(0, y2 - y1), m = r => (r[2] - r[0]) * (r[3] - r[1]);
    return k / (m(a) + m(b) - k); };

  add('ioubox', (el, t, api) => {
    let zure = 40, u = 0; const view = h('div');
    el.append(slider(t('zure'), 0, 160, 5, 40, v => v + ' px', v => { zure = +v; u = 1; draw(); }).el, view);
    function draw() {
      const A = [120, 40, 260, 150], B = [120 + zure, 40 + zure * .3, 260 + zure, 150 + zure * .3];
      const v = IOU(A, B);
      const g = svg(480, 190, { 'data-fit': 1, 'aria-label': t('aria') });
      const x1 = Math.max(A[0], B[0]), y1 = Math.max(A[1], B[1]), x2 = Math.min(A[2], B[2]), y2 = Math.min(A[3], B[3]);
      if (x2 > x1 && y2 > y1) g.append(box(x1, y1, x2 - x1, y2 - y1, 'bxg'));
      g.append(box(A[0], A[1], A[2] - A[0], A[3] - A[1], 'bxa'), txt(A[0] + 4, A[1] - 6, t('seikai'), 's ac'),
        box(B[0], B[1], B[2] - B[0], B[3] - B[1], 'bx'), txt(B[0] + 4, B[3] + 14, t('yosoku'), 's'),
        txt(10, 176, t('setsumei'), 's'), txt(10, 24, 'IoU ＝ ' + t('shiki'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd('IoU', v.toFixed(2), v >= .5 ? 'ok' : 'bad'), rd(t('hantei'), t(v >= .5 ? 'seikai2' : 'fuseikai'), v >= .5 ? 'ok' : 'bad')),
        msg(t(v >= .8 ? 's_takai' : v >= .5 ? 's_futsuu' : v > 0 ? 's_hikui' : 's_zero')));
      view.dataset.v = [zure, v.toFixed(2)].join(); if (!u) return;
      if (v >= .5) api.done(0); if (v === 0) api.done(1);
    }
    draw();
  });

  add('nmsdemo', (el, t, api) => {
    const KOUHO = [[[100, 60, 200, 160], .92], [[106, 54, 198, 152], .88], [[114, 68, 206, 168], .81], [[300, 50, 390, 160], .76], [[296, 56, 396, 166], .69]];
    let shikii = .5, u = 0; const view = h('div');
    el.append(slider(t('shikii'), 10, 100, 5, 50, v => (v / 100).toFixed(2), v => { shikii = v / 100; u = 1; draw(); }).el, view);
    function draw() {
      const machi = KOUHO.slice().sort((a, b) => b[1] - a[1]), nokori = [];
      let rest = machi;
      while (rest.length) { const top = rest.shift(); nokori.push(top); rest = rest.filter(k => IOU(top[0], k[0]) < shikii); }
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria') });
      KOUHO.forEach(([r, c]) => { const ok = nokori.some(n => n[0] === r);
        g.append(box(r[0], r[1], r[2] - r[0], r[3] - r[1], ok ? 'bxa' : 'bxk'),
          txt(r[0] + 4, r[1] - 5, c.toFixed(2), 's' + (ok ? ' ac' : ' g'))); });
      g.append(txt(10, 192, t('setsumei'), 's'), txt(10, 20, t('kouho') + '：5' + t('ko'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('shikii'), shikii.toFixed(2)), rd(t('nokoru'), nokori.length + t('ko'), nokori.length === 2 ? 'ok' : 'bad')),
        msg(t(nokori.length === 2 ? 's_ii' : nokori.length > 3 ? 's_ooi' : 's_sukunai')));
      view.dataset.v = [shikii, nokori.length].join(); if (!u) return;
      if (nokori.length === 2) api.done(0); if (nokori.length >= 5) api.done(1);
    }
    draw();
  });

  add('gridcell', (el, t, api) => {
    let mode = 'mado', u = 0; const view = h('div'), mita = new Set(['mado']);
    el.append(h('div', { class: 'row' }, pick([['mado', t('mado')], ['grid', t('grid')]], mode, v => { mode = v; u = 1; mita.add(v); draw(); }).el), view);
    function draw() {
      const mado = mode === 'mado', kaisuu = mado ? 12600 : 49;
      const g = svg(480, 212, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(box(130, 20, 220, 150, 'bx'));
      if (mado) { [[150, 40], [200, 70], [250, 100]].forEach(([x, y], i) => g.append(box(x, y, 70, 60, i === 2 ? 'bxa' : 'bxk')));
        g.append(txt(130, 190, t('zurasu'), 's')); }
      else { for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) {
          const naka = i >= 2 && i <= 4 && j >= 2 && j <= 4;
          g.append(box(130 + i * 31.4, 20 + j * 21.4, 30, 20, naka ? 'bxa' : 'bxk')); }
        g.append(box(193, 63, 94, 64, 'bxr'), txt(130, 190, t('ikkai'), 's')); }
      g.append(txt(10, 206, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('yarikata'), t(mode)), rd(t('kaisuu'), kaisuu.toLocaleString() + t('kai'), mado ? 'bad' : 'ok'), rd(t('hayasa'), t(mado ? 'osoi' : 'hayai'), mado ? 'bad' : 'ok')),
        msg(t('s_' + mode)));
      view.dataset.v = [mode, kaisuu].join(); if (!u) return;
      if (mode === 'grid') api.done(0); if (mita.size >= 2) api.done(1);
    }
    draw();
  });
})();
