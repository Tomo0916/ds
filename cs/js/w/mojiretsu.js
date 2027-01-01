/* 講座「長さを覚えておくか、終わりの印を置くか」 */
(() => {
  const { add, h, s, svg, txt, box, line, arrow, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('okiba', (el, t, api) => {
    let k = 'shirushi', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['shirushi', t('p_shirushi')], ['nagasa', t('p_nagasa')]], 'shirushi', v => { k = v; u = 1; draw(); }).el), view);
    function draw() {
      const ch = ['H', 'e', 'l', 'l', 'o'], sh = k === 'shirushi';
      const g = svg(480, 196, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 18, t('jiku'), 's'));
      const X = 40, BW = 44, Y = 44;
      let x = X;
      if (!sh) { g.append(box(x, Y, BW, 30, 'bxb', 3), txt(x + BW / 2, Y + 20, '5', 'm s'), txt(x + BW / 2, Y + 48, t('l_nagasa'), 'm s g')); x += BW + 6; }
      ch.forEach(c => { g.append(box(x, Y, BW, 30, 'bxa', 3), txt(x + BW / 2, Y + 20, c, 'm s')); x += BW + 6; });
      if (sh) { g.append(box(x, Y, BW, 30, 'bxr', 3), txt(x + BW / 2, Y + 20, '0', 'm s'), txt(x + BW / 2, Y + 48, t('l_shirushi'), 'm s g')); x += BW + 6; }
      g.append(txt(20, 106, t('r_byte') + ' ' + (sh ? 6 : 6) + t('b'), 's g'));
      g.append(txt(250, 106, t('r_tesuu') + ' ' + t(sh ? 'kazoeru2' : 'ichido'), 's ' + (sh ? 'r' : 'ac')));
      g.append(txt(20, 140, t('d_' + k), 's g'), txt(20, 162, t('d2_' + k), 's g'), txt(20, 192, t('memo'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('r_tesuu'), t(sh ? 'kazoeru2' : 'ichido'), sh ? 'r' : 'ac')),
        msg(t('s_' + k)));
      view.dataset.v = [k].join(); if (!u) return;
      if (k === 'nagasa') api.done(0); if (k === 'shirushi') api.done(1);
    }
    draw();
  });

  add('kazoeru2', (el, t, api) => {
    let n = 12, u = 0; const view = h('div');
    el.append(slider(t('nagasa2'), 2, 20, 1, 12, v => v + t('moji'), v => { n = +v; u = 1; draw(); }).el, view);
    function draw() {
      const g = svg(480, 188, { 'data-fit': 1, 'aria-label': t('aria2') });
      g.append(txt(20, 18, t('jiku2'), 's'));
      const X = 30, BW = 20, Y = 44;
      for (let i = 0; i <= n; i++) { const x = X + i * (BW + 1);
        g.append(box(x, Y, BW, 26, i === n ? 'bxr' : 'bxa', 3), txt(x + BW / 2, Y + 18, i === n ? '0' : 'a', 'm s')); }
      g.append(arrow(X, Y + 42, X + n * (BW + 1) + BW, Y + 42, 'lnb'));
      g.append(txt(X, Y + 62, t('hashikara'), 's g'));
      g.append(txt(20, 130, t('r_kaisuu') + ' ' + (n + 1) + t('kai'), 's ac'), txt(250, 130, t('r_loop') + ' ' + ((n + 1) * n / 2).toLocaleString() + t('kai'), 's r'));
      g.append(txt(20, 160, t('d_loop'), 's g'), txt(20, 184, t('memo2'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('r_kaisuu'), (n + 1) + t('kai'), 'ac'), rd(t('r_loop'), ((n + 1) * n / 2).toLocaleString() + t('kai'), 'r')),
        msg(t(n >= 18 ? 's2_nagai' : n <= 4 ? 's2_mijikai' : 's2_futsuu')));
      view.dataset.v = [n, (n + 1) * n / 2].join(); if (!u) return;
      if (n >= 18) api.done(0); if (n <= 4) api.done(1);
    }
    draw();
  });

  add('kasaneru', (el, t, api) => {
    let e = 2, u = 0; const view = h('div');
    el.append(slider(t('kaisuu2'), 1, 4, 1, 2, v => Math.pow(10, +v).toLocaleString() + t('kai'), v => { e = +v; u = 1; draw(); }).el, view);
    function draw() {
      const n = Math.pow(10, e), maikai = n * (n + 1) / 2, matome = n, bai = maikai / matome;
      const g = svg(480, 192, { 'data-fit': 1, 'aria-label': t('aria3') });
      g.append(txt(20, 18, t('jiku3'), 's'));
      const X = 170, W = 260, lg = v => Math.log10(v) / 8;
      g.append(txt(20, 56, t('r_maikai'), 's g'), box(X, 42, W * lg(maikai), 20, 'bxr', 3), txt(470, 56, maikai.toLocaleString(), 's e r'));
      g.append(txt(20, 96, t('r_matome'), 's g'), box(X, 82, W * lg(matome), 20, 'bxg', 3), txt(470, 96, matome.toLocaleString(), 's e ac'));
      g.append(txt(20, 128, t('r_bai') + ' ' + bai.toFixed(1) + t('bai2'), 's r'));
      g.append(txt(20, 156, t('d_shiki'), 's g'), txt(20, 178, t('d_kai'), 's g'), txt(20, 192, t('memo3'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('r_maikai'), maikai.toLocaleString(), 'r'), rd(t('r_bai'), bai.toFixed(1) + t('bai2'), 'r')),
        msg(t(e >= 4 ? 's3_ooi' : e <= 1 ? 's3_sukunai' : 's3_futsuu')));
      view.dataset.v = [n, maikai].join(); if (!u) return;
      if (e >= 4) api.done(0); if (e <= 1) api.done(1);
    }
    draw();
  });
})();
