/* 講座「試験に、答えが混ざっている」 */
(() => {
  const { add, h, s, svg, txt, box, line, arrow, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('tejun', (el, t, api) => {
    let k = 'saki', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['saki', t('p_saki')], ['ato', t('p_ato')]], 'saki', v => { k = v; u = 1; draw(); }).el), view);
    function draw() {
      const majiru = k === 'ato';
      const g = svg(480, 212, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 18, t('jiku'), 's'));
      const X = 40, BW = 30, Y = 40;
      g.append(txt(X, Y - 6, t('zen'), 's g'));
      for (let i = 0; i < 8; i++) g.append(box(X + i * 34, Y, BW, 22, i < 6 ? 'bxb' : 'bxa', 3), txt(X + i * 34 + 15, Y + 16, i < 6 ? t('ga') : t('shi'), 'm s'));
      const PY = 92;
      g.append(box(X, PY, 160, 26, 'bxg', 3), txt(X + 80, PY + 18, t('junbi'), 'm s'));
      if (majiru) { for (let i = 6; i < 8; i++) g.append(arrow(X + i * 34 + 15, Y + 24, X + 140, PY - 2, 'lnr')); }
      for (let i = 0; i < 6; i++) g.append(line(X + i * 34 + 15, Y + 24, X + 20 + i * 20, PY - 2, 'lns'));
      const RY = 150;
      g.append(box(X, RY, 160, 26, 'bxb', 3), txt(X + 80, RY + 18, t('manabu'), 'm s'));
      g.append(box(X + 200, RY, 160, 26, 'bxa', 3), txt(X + 280, RY + 18, t('tameru'), 'm s'));
      g.append(txt(20, 196, t(majiru ? 'd_ato' : 'd_saki'), 's ' + (majiru ? 'r' : 'ac')));
      g.append(txt(20, 210, t('memo'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('r_majiri'), t(majiru ? 'yes' : 'no'), majiru ? 'r' : 'ac')),
        msg(t('s_' + k)));
      view.dataset.v = [k].join(); if (!u) return;
      if (k === 'ato') api.done(0); if (k === 'saki') api.done(1);
    }
    draw();
  });

  add('jikanwake', (el, t, api) => {
    let k = 'random', u = 0; const view = h('div');
    const R = [0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1];
    el.append(h('div', { class: 'row' }, pick([['random', t('p_random')], ['jikoku', t('p_jikoku')]], 'random', v => { k = v; u = 1; draw(); }).el), view);
    function draw() {
      const shiken = i => k === 'random' ? R[i] === 1 : i >= 8;
      const mirai = k === 'random' ? R.slice(0, 8).filter((x, i) => x === 0 && i >= 0).length : 0;
      const gaku = R.map((_, i) => !shiken(i));
      const sakiMirai = gaku.map((g, i) => g && i >= 8).filter(Boolean).length;
      const g2 = svg(480, 196, { 'data-fit': 1, 'aria-label': t('aria2') });
      g2.append(txt(20, 18, t('jiku2'), 's'));
      const X = 40, W = 400, Y = 44;
      g2.append(line(X, Y + 40, X + W, Y + 40, 'lns'));
      for (let i = 0; i < 12; i++) { const x = X + i * 33;
        g2.append(box(x, Y, 28, 30, shiken(i) ? 'bxa' : 'bxb', 3), txt(x + 14, Y + 20, (i + 1) + '', 'm s')); }
      g2.append(txt(X, Y + 62, t('mukashi'), 's g'), txt(X + W, Y + 62, t('ima'), 'e s g'));
      g2.append(txt(20, 130, t('r_mirai') + ' ' + sakiMirai + t('ken'), 's ' + (sakiMirai ? 'r' : 'ac')));
      g2.append(txt(20, 156, t(k === 'random' ? 'd_random' : 'd_jikoku'), 's ' + (k === 'random' ? 'r' : 'ac')));
      g2.append(txt(20, 192, t('memo2'), 's g'));
      view.replaceChildren(g2, h('div', { class: 'read' }, rd(t('r_mirai'), sakiMirai + t('ken'), sakiMirai ? 'r' : 'ac')),
        msg(t('s2_' + k)));
      view.dataset.v = [k, sakiMirai].join(); if (!u) return;
      if (k === 'random') api.done(0); if (k === 'jikoku') api.done(1);
    }
    draw();
  });

  add('sagap', (el, t, api) => {
    const D = { mae: 0.14, ato: 0.01 };
    let k = 'mae', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['mae', t('p_mae')], ['ato', t('p_ato2')]], 'mae', v => { k = v; u = 1; draw(); }).el), view);
    function draw() {
      const sa = D[k];
      const g = svg(480, 192, { 'data-fit': 1, 'aria-label': t('aria3') });
      g.append(txt(20, 18, t('jiku3'), 's'));
      const X = 170, W = 260;
      g.append(txt(20, 56, t('r_sa'), 's g'), box(X, 42, Math.max(3, W * sa / 0.16), 20, k === 'mae' ? 'bxa' : 'bxg', 3),
        txt(470, 56, sa.toFixed(2), 's e ' + (k === 'mae' ? 'ac' : '')));
      g.append(txt(20, 96, t('d_' + k), 's g'), txt(20, 120, t('d2_' + k), 's g'));
      g.append(txt(20, 152, t('d_hoka'), 's g'), txt(20, 174, t('d_hoka2'), 's g'), txt(20, 190, t('memo3'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('r_sa'), sa.toFixed(2), k === 'mae' ? 'ac' : '')),
        msg(t('s3_' + k)));
      view.dataset.v = [k, sa].join(); if (!u) return;
      if (k === 'ato') api.done(0); if (k === 'mae') api.done(1);
    }
    draw();
  });
})();
