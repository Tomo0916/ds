/* 講座「重なりを、数えずに数える」 */
(() => {
  const { add, h, s, svg, txt, box, line, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('ven', (el, t, api) => {
    let a = 12, b = 9, c = 4, u = 0; const view = h('div');
    const s1 = slider(t('kazu_a'), 5, 20, 1, 12, v => v + t('ko'), v => { a = +v; fix(); }),
          s2 = slider(t('kazu_b'), 5, 20, 1, 9, v => v + t('ko'), v => { b = +v; fix(); }),
          s3 = slider(t('kazu_c'), 0, 5, 1, 4, v => v + t('ko'), v => { c = +v; fix(); });
    function fix() { u = 1; draw(); }
    el.append(s1.el, s2.el, s3.el, view);
    function draw() {
      const kas = Math.min(c, a, b), wa = a + b - kas;
      const g = svg(480, 196, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 18, t('jiku'), 's'));
      const CY = 86, R = 52, d = 104 - kas * 14;
      g.append(s('circle', { cx: 190, cy: CY, r: R, class: 'bxb' }), s('circle', { cx: 190 + Math.max(36, d), cy: CY, r: R, class: 'bxa' }));
      g.append(txt(190 - 26, CY + 4, 'A', 'm s'), txt(190 + Math.max(36, d) + 26, CY + 4, 'B', 'm s'));
      g.append(txt(190 + Math.max(36, d) / 2, CY + 4, kas + '', 'm s ac'));
      g.append(txt(20, 160, t('shiki') + ' ' + a + ' + ' + b + ' - ' + kas + ' = ' + wa, 's ac'));
      g.append(txt(20, 184, t('memo'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('r_kasanari'), kas + t('ko')), rd(t('r_wa'), wa + t('ko'), 'ac')),
        msg(t(kas === 0 ? 's_nashi' : kas >= 4 ? 's_ooi' : 's_futsuu')));
      view.dataset.v = [a, b, kas, wa].join(); if (!u) return;
      if (kas === 0) api.done(0); if (kas >= 4) api.done(1);
    }
    draw();
  });

  add('sandan', (el, t, api) => {
    const D = { tasu: 103, hiku: 71, modosu: 74 };
    let k = 'tasu', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick(Object.keys(D).map(x => [x, t('p_' + x)]), 'tasu', v => { k = v; u = 1; draw(); }).el), view);
    function draw() {
      const val = D[k], honto = 74, zure = val - honto;
      const g = svg(480, 196, { 'data-fit': 1, 'aria-label': t('aria2') });
      g.append(txt(20, 18, t('jiku2'), 's'));
      const X = 150, W = 280, MX = 110;
      g.append(txt(20, 52, t('r_kazoeta'), 's g'), box(X, 38, W * val / MX, 20, zure ? 'bxr' : 'bxg', 3), txt(470, 52, val + t('ko'), 's e ' + (zure ? 'r' : 'ac')));
      g.append(txt(20, 92, t('r_honto'), 's g'), box(X, 78, W * honto / MX, 20, 'bx', 3), txt(470, 92, honto + t('ko'), 's e'));
      g.append(txt(20, 124, t('r_zure') + ' ' + (zure > 0 ? '+' : '') + zure + t('ko'), 's ' + (zure ? 'r' : 'ac')));
      g.append(txt(20, 152, t('d_' + k), 's g'), txt(20, 174, t('shiki2'), 's g'), txt(20, 192, t('memo2'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('r_kazoeta'), val + t('ko'), zure ? 'r' : 'ac'), rd(t('r_zure'), (zure > 0 ? '+' : '') + zure + t('ko'))),
        msg(t('s2_' + k)));
      view.dataset.v = [k, val].join(); if (!u) return;
      if (k === 'modosu') api.done(0); if (k === 'hiku') api.done(1);
    }
    draw();
  });

  add('enzan', (el, t, api) => {
    const A = [1, 2, 3, 4, 5], B = [4, 5, 6, 7];
    const F = { wa: x => A.includes(x) || B.includes(x), seki: x => A.includes(x) && B.includes(x), sa: x => A.includes(x) && !B.includes(x) };
    let k = 'wa', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick(Object.keys(F).map(x => [x, t('p2_' + x)]), 'wa', v => { k = v; u = 1; draw(); }).el), view);
    function draw() {
      const nokoru = [1, 2, 3, 4, 5, 6, 7].filter(F[k]);
      const g = svg(480, 196, { 'data-fit': 1, 'aria-label': t('aria3') });
      g.append(txt(20, 18, t('jiku3'), 's'));
      const X = 90, W = 42;
      const row = (y, lab, has, hi) => { g.append(txt(20, y + 18, lab, 's g'));
        for (let i = 1; i <= 7; i++) g.append(box(X + (i - 1) * (W + 4), y, W, 26, has(i) ? (hi ? 'bxg' : 'bxb') : 'bxs', 3),
          txt(X + (i - 1) * (W + 4) + W / 2, y + 18, has(i) ? i + '' : '', 'm s')); };
      row(36, 'A', x => A.includes(x));
      row(74, 'B', x => B.includes(x));
      row(124, t('kekka'), F[k], 1);
      g.append(txt(20, 172, t('d2_' + k), 's ac'), txt(20, 192, t('memo3'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('r_kekka'), nokoru.join(', ')), rd(t('r_kosuu'), nokoru.length + t('ko'), 'ac')),
        msg(t('s3_' + k)));
      view.dataset.v = [k, nokoru.join('')].join(); if (!u) return;
      if (k === 'seki') api.done(0); if (k === 'sa') api.done(1);
    }
    draw();
  });
})();
