/* 技術の紹介「ブラウザの中で、速く動かす」 */
(() => {
  const { add, h, s, svg, txt, box, line, slider, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('stackm', (el, t, api) => {
    const M = [['i32.const', 7], ['i32.const', 3], ['i32.sub', null], ['i32.const', 4], ['i32.mul', null]];
    let step = 0, u = 0; const view = h('div');
    const run = n => { const st = []; for (let i = 0; i < n; i++) { const [na, v] = M[i];
      if (na === 'i32.const') st.push(v); else { const b = st.pop(), a = st.pop(); st.push(na === 'i32.sub' ? a - b : a * b); } } return st; };
    el.append(h('div', { class: 'row' }, btn(t('susumu'), () => { step = Math.min(M.length, step + 1); u = 1; draw(); if (step === M.length) api.done(0); }, 'primary'),
      btn(t('modosu'), () => { step = 0; u = 1; draw(); }, 'sm')), view);
    function draw() {
      const st = run(step), ima = step > 0 ? M[step - 1] : null;
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria') });
      M.forEach(([na, v], i) => { const y = 30 + i * 30, sumi = i < step, koko = i === step - 1;
        g.append(txt(20, y + 14, (na + (v === null ? '' : ' ' + v)), 's mono' + (koko ? ' ac' : sumi ? ' g' : '')),
          koko ? txt(140, y + 14, '◀', 's ac') : txt(140, y + 14, '', 's')); });
      g.append(txt(20, 22, t('meirei'), 's'), txt(240, 22, t('stack'), 's'));
      st.slice().reverse().forEach((v, i) => { const y = 36 + i * 32;
        g.append(box(240, y, 90, 28, 'bxa'), txt(285, y + 19, String(v), 'm s mono ac')); });
      if (!st.length) g.append(txt(240, 54, t('kara'), 's g'));
      g.append(txt(20, 190, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('jikkou'), step + ' / ' + M.length), rd(t('stack'), st.join(', ') || t('kara')), rd(t('kotae'), step === M.length ? String(st[0]) : t('mada'), step === M.length ? 'ok' : '')),
        msg(t('s_' + step)));
      view.dataset.v = [step, st.join('-')].join(); if (!u) return;
      if (step >= 3) api.done(1);
    }
    draw();
  });

  add('wasmload', (el, t, api) => {
    const D = { js: [['dl', 20], ['kaiseki', 30], ['interp', 25], ['saiteki', 25]], wasm: [['dl', 8], ['kenshou', 6], ['konpairu', 12]] };
    let k = 'js', u = 0; const view = h('div'), mita = new Set(['js']);
    el.append(h('div', { class: 'row' }, pick([['js', t('js')], ['wasm', t('wasm')]], 'js', v => { k = v; u = 1; mita.add(k); draw(); }).el), view);
    function draw() {
      const D2 = D[k], gokei = D2.reduce((a, b) => a + b[1], 0);
      const g = svg(480, 180, { 'data-fit': 1, 'aria-label': t('aria') });
      let x = 20;
      D2.forEach(([na, w], i) => { const W = w * 4.2;
        if (w) { g.append(box(x, 50, W, 34, i >= 2 && k === 'js' ? 'bxk' : 'bxa'), txt(x + W / 2, 70, t(na), 'm s')); x += W + 4; } });
      g.append(txt(20, 42, t('nagare'), 's'), txt(20, 110, t('gokei') + '：' + gokei, 's'),
        box(20, 120, gokei * 4.2, 16, gokei > 70 ? 'bxr' : 'bxa'),
        txt(20, 158, t('setsumei'), 's'), txt(20, 176, t('setsumei2'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('katachi'), t(k)), rd(t('gokei'), String(gokei), gokei > 70 ? 'bad' : 'ok'), rd(t('ookisa'), t(k === 'js' ? 'ookii' : 'chiisai'))),
        msg(t('s_' + k)));
      view.dataset.v = [k, gokei].join(); if (!u) return;
      if (k === 'wasm') api.done(0); if (mita.size >= 2) api.done(1);
    }
    draw();
  });

  add('wasmcap', (el, t, api) => {
    const C = [['clock', 0], ['rand', 0], ['file', 0]];
    let on = { clock: 0, rand: 0, file: 0 }, mem = 100, u = 0; const view = h('div'), MEM = 128;
    el.append(h('div', { class: 'row' }, ...C.map(([k]) => btn(t('b_' + k), () => { on[k] = on[k] ? 0 : 1; u = 1; draw(); }, 'sm'))),
      slider(t('yomu'), 0, 200, 10, 100, v => v + t('banme'), v => { mem = +v; u = 1; draw(); }).el, view);
    function draw() {
      const soto = mem >= MEM, kazu = C.filter(([k]) => on[k]).length;
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria') });
      /* 線形メモリ */
      const W = 300, X0 = 90;
      g.append(box(X0, 40, W, 30, 'bx'), txt(X0 + W / 2, 60, t('senkei'), 'm s g'),
        line(X0 + W, 36, X0 + W, 78, 'lnr'), txt(X0 + W, 88, t('koko'), 'm s r'));
      const px = X0 + Math.min(mem, 200) / 200 * (W + 60);
      g.append(line(px, 32, px, 78, soto ? 'lnr' : 'lna', { style: 'stroke-width:2' }), txt(px, 28, t('yomu2'), 'm s' + (soto ? ' r' : ' ac')));
      g.append(box(20, 98, 440, 30, soto ? 'bxr' : 'bxa'), txt(240, 118, t(soto ? 'torappu' : 'yomeru'), 'm s' + (soto ? ' r' : '')));
      /* 外への出口 */
      C.forEach(([k], i) => { const x = 20 + i * 150, aru = on[k];
        g.append(box(x, 138, 136, 30, aru ? 'bxg' : 'bxk'), txt(x + 68, 158, t('b_' + k) + '：' + t(aru ? 'yurusu' : 'nashi'), 'm s' + (aru ? ' g' : ' g'))); });
      g.append(txt(20, 132, t('deguchi'), 's'), txt(20, 192, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('yomu'), mem + t('banme')), rd(t('kekka'), t(soto ? 'torappu' : 'yomeru'), soto ? 'bad' : 'ok'), rd(t('deguchi'), kazu + t('ko'))),
        msg(t(soto ? 's_soto' : kazu === 0 ? 's_nashi' : kazu >= 3 ? 's_zenbu' : 's_ichibu')));
      view.dataset.v = [mem, kazu].join(); if (!u) return;
      if (soto) api.done(0); if (kazu >= 2) api.done(1);
    }
    draw();
  });
})();
