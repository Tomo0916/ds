/* 講座「いそがしさを、どう数えるか」 */
(() => {
  const { add, h, svg, txt, box, line, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('tsukau', (el, t, api) => {
    const D = { hitotsu: [100, 1.0], juu: [100, 10.0], disk: [20, 5.0] };
    let k = 'hitotsu', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick(Object.keys(D).map(x => [x, t('k_' + x)]), 'hitotsu', v => { k = v; u = 1; draw(); }).el), view);
    function draw() {
      const [pc, la] = D[k];
      const g = svg(480, 208, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 18, t('jiku'), 's'));
      const X = 150, W = 280;
      g.append(txt(20, 52, t('r_shiyou'), 's g'), box(X, 38, W * pc / 100, 20, 'bxb', 3), txt(470, 52, pc + '%', 's e'));
      g.append(txt(20, 92, t('r_load'), 's g'), box(X, 78, Math.min(W, W * la / 10), 20, 'bxa', 3), txt(470, 92, la.toFixed(1), 's e ac'));
      for (let i = 0; i <= 10; i += 5) { const x = X + W * i / 10;
        g.append(line(x, 100, x, 105, 'lns'), txt(x, 118, String(i), 'm s g')); }
      g.append(txt(20, 140, t('jougen'), 's g'));
      g.append(txt(20, 166, t('d_' + k), 's g'), txt(20, 188, t('d2_' + k), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('r_shiyou'), pc + '%'), rd(t('r_load'), la.toFixed(1))),
        msg(t('s_' + k)));
      view.dataset.v = [k, pc, la].join(); if (!u) return;
      if (k === 'juu') api.done(0); if (k === 'disk') api.done(1);
    }
    draw();
  });

  add('naraburu', (el, t, api) => {
    let n = 4, c = 4, u = 0; const view = h('div');
    el.append(slider(t('shigoto'), 1, 16, 1, 4, v => String(v), v => { n = +v; u = 1; draw(); }).el,
      h('div', { class: 'row' }, pick([['1', '1'], ['2', '2'], ['4', '4'], ['8', '8']], '4', v => { c = +v; u = 1; draw(); }).el), view);
    function draw() {
      const per = n / c, bai = Math.max(1, per);
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria2') });
      g.append(txt(20, 18, t('jiku2'), 's'));
      for (let i = 0; i < c; i++) g.append(box(20 + i * 52, 34, 44, 22, 'bxg', 3), txt(42 + i * 52, 49, t('core'), 'm s'));
      for (let i = 0; i < Math.min(16, n); i++) g.append(box(20 + (i % 8) * 52, 74 + Math.floor(i / 8) * 26, 44, 20, i < c ? 'bxb' : 'bxa', 3));
      g.append(txt(20, 146, t('r_ugoku') + ' ' + Math.min(n, c), 's'), txt(240, 146, t('r_matsu') + ' ' + Math.max(0, n - c), 's ac'));
      g.append(txt(20, 172, t('r_per') + ' ' + per.toFixed(2), 's ac'), txt(240, 172, t('r_bai') + ' ' + bai.toFixed(1), 's'));
      g.append(txt(20, 194, t('memo2'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('r_load'), n.toFixed(1)), rd(t('r_per'), per.toFixed(2))),
        msg(t(per > 2 ? 's2_komu' : per > 1 ? 's2_sukoshi' : per === 1 ? 's2_choudo' : 's2_aki')));
      view.dataset.v = [n, c, per.toFixed(2)].join(); if (!u) return;
      if (per > 2) api.done(0); if (n < c) api.done(1);
    }
    draw();
  });

  add('nibui', (el, t, api) => {
    let sec = 0, u = 0; const view = h('div');
    el.append(slider(t('byou'), 0, 900, 15, 0, v => v + t('s_byou'), v => { sec = +v; u = 1; draw(); }).el, view);
    function draw() {
      const V = [60, 300, 900].map(w => 1 - Math.exp(-sec / w));
      const g = svg(480, 192, { 'data-fit': 1, 'aria-label': t('aria3') });
      g.append(txt(20, 18, t('jiku3'), 's'));
      const X = 130, W = 300;
      g.append(line(X + W, 32, X + W, 128, 'dash'), txt(X + W, 26, t('hontou'), 'e s g'));
      ['m1', 'm5', 'm15'].forEach((nm, i) => { const y = 46 + i * 30;
        g.append(txt(20, y, t(nm), 's g'), box(X, y - 14, Math.max(2, W * V[i]), 18, i === 0 ? 'bxa' : 'bxb', 3), txt(470, y, V[i].toFixed(2), 's e ac')); });
      g.append(txt(20, 160, t('d_hajime'), 's g'), txt(20, 182, t('d_nibui'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('m1'), V[0].toFixed(2)), rd(t('m15'), V[2].toFixed(2))),
        msg(t(sec === 0 ? 's3_zero' : sec >= 600 ? 's3_nagai' : sec >= 60 ? 's3_ichifun' : 's3_sugu')));
      view.dataset.v = [sec, V[0].toFixed(2)].join(); if (!u) return;
      if (sec >= 60) api.done(0); if (sec >= 600) api.done(1);
    }
    draw();
  });
})();
