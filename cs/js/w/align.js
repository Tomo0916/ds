/* 講座「すき間は、なぜ空くのか」 */
(() => {
  const { add, h, s, svg, txt, box, line, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);
  const SZ = { c: 1, s: 2, i: 4, d: 8 }, COL = { c: 'bxa', s: 'bxb', i: 'bxg', d: 'bxk' };
  const lay = ns => { let p = 0; const out = [];
    ns.forEach(k => { const h2 = SZ[k]; if (p % h2) { out.push(['pad', p, h2 - p % h2]); p += h2 - p % h2; } out.push([k, p, h2]); p += h2; });
    const m = Math.max(...ns.map(k => SZ[k])); if (p % m) { out.push(['pad', p, m - p % m]); p += m - p % m; }
    return [out, p]; };

  add('padding', (el, t, api) => {
    const N = [['nama', ['c', 'd', 'c', 'i']], ['ookii', ['d', 'i', 'c', 'c']], ['chiisai', ['c', 'c', 'i', 'd']]];
    let i = 0, u = 0; const view = h('div'), mita = new Set([0]);
    el.append(h('div', { class: 'row' }, pick(N.map((n, j) => [String(j), t(n[0])]), '0', v => { i = +v; u = 1; mita.add(i); draw(); }).el), view);
    function draw() {
      const [na, ns] = N[i], [out, zen] = lay(ns), naka = ns.reduce((a, k) => a + SZ[k], 0);
      const g = svg(480, 180, { 'data-fit': 1, 'aria-label': t('aria') });
      const W = 440 / 24;
      out.forEach(([k, p, sz]) => { const x = 20 + p * W;
        g.append(box(x, 44, sz * W - 2, 34, k === 'pad' ? 'bxk' : COL[k]), txt(x + sz * W / 2, 65, k === 'pad' ? '' : t('f_' + k), 'm s')); });
      for (let b = 0; b <= 24; b += 8) g.append(line(20 + b * W, 38, 20 + b * W, 86, 'lng', { style: 'stroke-dasharray:2 3' }), txt(20 + b * W, 100, String(b), 'm s g'));
      g.append(txt(20, 36, t('mem'), 's'), txt(20, 124, t('naka') + '：' + naka + t('byte'), 's g'),
        txt(20, 146, t('jissai') + '：' + zen + t('byte') + '（' + t('sukima') + (zen - naka) + '）', 's' + (zen - naka > 4 ? ' r' : ' ac')),
        txt(20, 174, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('narabi'), t(na)), rd(t('jissai'), zen + t('byte'), zen > 16 ? 'bad' : 'ok'), rd(t('sukima'), (zen - naka) + t('byte'), zen - naka > 4 ? 'bad' : 'ok')),
        msg(t('s_' + na)));
      view.dataset.v = [na, zen].join(); if (!u) return;
      if (i === 1) api.done(0); if (mita.size >= 3) api.done(1);
    }
    draw();
  });

  add('aligncost', (el, t, api) => {
    let p = 0, u = 0; const view = h('div');
    el.append(slider(t('ichi'), 0, 7, 1, 0, v => v + t('banme'), v => { p = +v; u = 1; draw(); }).el, view);
    function draw() {
      const matagu = (p % 4) !== 0, kaisuu = matagu ? 2 : 1;
      const g = svg(480, 170, { 'data-fit': 1, 'aria-label': t('aria') });
      const W = 440 / 12;
      for (let b = 0; b < 12; b++) { const x = 20 + b * W, blk = Math.floor(b / 4);
        g.append(box(x, 40, W - 2, 30, blk % 2 ? 'bx' : 'bxs'), txt(x + W / 2, 60, String(b), 'm s g')); }
      for (let b = 0; b <= 12; b += 4) g.append(line(20 + b * W, 34, 20 + b * W, 78, 'lnr'));
      g.append(box(20 + p * W, 84, 4 * W - 2, 26, matagu ? 'bxr' : 'bxa'), txt(20 + p * W + 2 * W, 102, t('yomu') + '（4' + t('byte') + '）', 'm s'),
        txt(20, 32, t('mem2'), 's'), txt(20, 134, t('kaisuu') + '：' + kaisuu + t('kai'), 's' + (matagu ? ' r' : '')),
        txt(20, 160, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('ichi'), p + t('banme')), rd(t('matagu'), t(matagu ? 'matagu2' : 'osamaru'), matagu ? 'bad' : 'ok'), rd(t('kaisuu'), kaisuu + t('kai'), matagu ? 'bad' : 'ok')),
        msg(t(matagu ? 's_matagu' : 's_osamaru')));
      view.dataset.v = [p, kaisuu].join(); if (!u) return;
      if (matagu) api.done(0); if (p === 4) api.done(1);
    }
    draw();
  });

  add('arraysize', (el, t, api) => {
    let man = 100, u = 0; const view = h('div');
    el.append(slider(t('kosuu'), 10, 1000, 10, 100, v => (+v).toLocaleString() + t('man'), v => { man = +v; u = 1; draw(); }).el, view);
    function draw() {
      const A = lay(['c', 'd', 'c', 'i'])[1], B = lay(['d', 'i', 'c', 'c'])[1];
      const ko = man * 10000, mbA = A * ko / 1e6, mbB = B * ko / 1e6;
      const g = svg(480, 170, { 'data-fit': 1, 'aria-label': t('aria') });
      const W = v => Math.max(4, v / 2400 * 300);
      g.append(txt(20, 42, t('nama') + '（' + A + t('byte') + '）', 's'), box(180, 28, W(mbA), 24, 'bxr'), txt(188 + W(mbA), 46, mbA.toFixed(0) + ' MB', 's'),
        txt(20, 92, t('ookii') + '（' + B + t('byte') + '）', 's'), box(180, 78, W(mbB), 24, 'bxa'), txt(188 + W(mbB), 96, mbB.toFixed(0) + ' MB', 's'),
        txt(20, 134, t('sa') + '：' + (mbA - mbB).toFixed(0) + ' MB', 's ac'), txt(20, 160, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kosuu'), ko.toLocaleString() + t('ko')), rd(t('sa'), (mbA - mbB).toFixed(0) + ' MB', mbA - mbB > 400 ? 'bad' : 'ok'), rd(t('wari'), Math.round((1 - mbB / mbA) * 100) + '%')),
        msg(t(man <= 50 ? 's_sukunai' : man <= 300 ? 's_chuu' : 's_ooi')));
      view.dataset.v = [ko, (mbA - mbB).toFixed(0)].join(); if (!u) return;
      if (man >= 800) api.done(0); if (man <= 20) api.done(1);
    }
    draw();
  });
})();
