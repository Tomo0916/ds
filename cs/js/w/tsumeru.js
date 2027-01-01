/* 講座「直せる数は、数えれば決まる」 */
(() => {
  const { add, h, s, svg, txt, box, line, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('kyori', (el, t, api) => {
    let d = 3, u = 0; const view = h('div');
    el.append(slider(t('hanare'), 1, 7, 1, 3, v => v + t('kasho'), v => { d = +v; u = 1; draw(); }).el, view);
    function draw() {
      const naoseru = Math.floor((d - 1) / 2);
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 18, t('jiku'), 's'));
      const X = 40, W = 30, Y = 36;
      for (let i = 0; i < 7; i++) {
        const same = i >= d;
        g.append(box(X + i * (W + 4), Y, W, 26, same ? 'bxs' : 'bxa', 3), txt(X + i * (W + 4) + W / 2, Y + 18, same ? '0' : '0', 'm s'));
        g.append(box(X + i * (W + 4), Y + 36, W, 26, same ? 'bxs' : 'bxa', 3), txt(X + i * (W + 4) + W / 2, Y + 54, same ? '0' : '1', 'm s'));
      }
      g.append(txt(20, Y + 18, 'A', 's g'), txt(20, Y + 54, 'B', 's g'));
      g.append(txt(X + 7 * (W + 4) + 10, Y + 18, t('go_a'), 's g'), txt(X + 7 * (W + 4) + 10, Y + 54, t('go_b'), 's g'));
      g.append(txt(20, 128, t('r_hanare') + ' ' + d + t('kasho'), 's'));
      g.append(txt(20, 152, t('r_naoseru') + ' ' + naoseru + t('ko'), 's ' + (naoseru ? 'ac' : 'r')));
      g.append(txt(20, 176, t('shiki'), 's g'), txt(20, 196, t('memo'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('r_hanare'), d + t('kasho')), rd(t('r_naoseru'), naoseru + t('ko'), naoseru ? 'ac' : 'r')),
        msg(t(d <= 2 ? 's_zero' : d >= 6 ? 's_ooi' : 's_futsuu')));
      view.dataset.v = [d, naoseru].join(); if (!u) return;
      if (d <= 2) api.done(0); if (d >= 5) api.done(1);
    }
    draw();
  });

  add('tama', (el, t, api) => {
    let n = 7, u = 0; const view = h('div');
    el.append(slider(t('nagasa'), 3, 15, 1, 7, v => v + t('bit'), v => { n = +v; u = 1; draw(); }).el, view);
    function draw() {
      const zen = Math.pow(2, n), tm = 1 + n, jou = Math.floor(zen / tm), piti = zen % tm === 0;
      const bit = Math.floor(Math.log2(jou));
      const g = svg(480, 212, { 'data-fit': 1, 'aria-label': t('aria2') });
      g.append(txt(20, 18, t('jiku2'), 's'));
      const X = 150, W = 300, lg = v => Math.log2(v) / 15;
      g.append(txt(20, 52, t('r_zen'), 's g'), box(X, 38, W * lg(zen), 20, 'bxs', 3), txt(470, 52, zen.toLocaleString(), 's e'));
      g.append(txt(20, 92, t('r_jou'), 's g'), box(X, 78, Math.max(3, W * lg(Math.max(2, jou))), 20, 'bxa', 3), txt(470, 92, jou.toLocaleString(), 's e ac'));
      g.append(txt(20, 124, t('r_tama') + ' ' + tm + t('ko'), 's g'));
      g.append(txt(20, 150, t('r_bit') + ' ' + bit + t('bit'), 's ac'), txt(250, 150, piti ? t('piti') : t('amari'), 's ' + (piti ? 'ac' : 'g')));
      g.append(txt(20, 178, t('shiki2'), 's g'), txt(20, 208, t('memo2'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('r_jou'), jou.toLocaleString()), rd(t('r_bit'), bit + t('bit'), 'ac')),
        msg(t(piti ? 's2_piti' : 's2_amari')));
      view.dataset.v = [n, jou, piti ? 1 : 0].join(); if (!u) return;
      if (piti && n !== 7) api.done(0); if (!piti) api.done(1);
    }
    draw();
  });

  add('ritsu', (el, t, api) => {
    const D = { kuri3: [3, 1, 1], kuri7: [7, 1, 3], ham: [7, 4, 1] };
    let k = 'kuri3', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick(Object.keys(D).map(x => [x, t('p_' + x)]), 'kuri3', v => { k = v; u = 1; draw(); }).el), view);
    function draw() {
      const [n, kk, tt] = D[k], ritsu = kk / n;
      const g = svg(480, 196, { 'data-fit': 1, 'aria-label': t('aria3') });
      g.append(txt(20, 18, t('jiku3'), 's'));
      const X = 40, W = 26;
      for (let i = 0; i < n; i++) g.append(box(X + i * (W + 4), 34, W, 24, i < kk ? 'bxa' : 'bxb', 3));
      g.append(txt(X, 76, t('setsu'), 's g'));
      const BX = 180, BW = 260;
      g.append(txt(20, 112, t('r_ritsu'), 's g'), box(BX, 98, BW * ritsu, 20, 'bxa', 3), txt(470, 112, (ritsu * 100).toFixed(0) + '%', 's e ac'));
      g.append(txt(20, 146, t('r_naoseru2') + ' ' + tt + t('ko'), 's'), txt(250, 146, n + t('bit') + t('chuu') + kk + t('bit'), 's g'));
      g.append(txt(20, 172, t('d_' + k), 's g'), txt(20, 192, t('memo3'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('r_ritsu'), (ritsu * 100).toFixed(0) + '%', 'ac'), rd(t('r_naoseru2'), tt + t('ko'))),
        msg(t('s3_' + k)));
      view.dataset.v = [k, (ritsu * 100).toFixed(0)].join(); if (!u) return;
      if (k === 'ham') api.done(0); if (k === 'kuri7') api.done(1);
    }
    draw();
  });
})();
