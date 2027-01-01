/* 講座「同じ線でも、別の部屋にする」 */
(() => {
  const { add, h, s, svg, txt, box, line, slider, pick, btn, arrow} = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);
  const NA = ['A', 'B', 'C', 'D'];

  add('mactable', (el, t, api) => {
    const SEQ = [[0, 1], [1, 0], [2, 0], [0, 2], [3, 1]];
    let step = 0, tbl = {}, last = null, u = 0; const view = h('div');
    const susumu = () => { if (step >= SEQ.length) return; const [a, b] = SEQ[step]; tbl[NA[a]] = a + 1;
      last = { a, b, saki: tbl[NA[b]] ? [tbl[NA[b]]] : [1, 2, 3, 4].filter(k => k !== a + 1), shitteru: !!tbl[NA[b]] }; step++; u = 1; draw(); };
    el.append(h('div', { class: 'row' }, btn(t('okuru'), susumu, 'sm'),
      btn(t('saigo'), () => { while (step < SEQ.length) { const [a, b] = SEQ[step]; tbl[NA[a]] = a + 1; last = { a, b, saki: tbl[NA[b]] ? [tbl[NA[b]]] : [1, 2, 3, 4].filter(k => k !== a + 1), shitteru: !!tbl[NA[b]] }; step++; } u = 1; draw(); }, 'sm'),
      btn(t('modosu'), () => { step = 0; tbl = {}; last = null; u = 1; draw(); }, 'sm')), view);
    function draw() {
      const g = svg(480, 210, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 24, t('jiku'), 's'), box(150, 96, 180, 36, 'bxk', 6), txt(240, 119, t('switch'), 'm s'));
      NA.forEach((n, i) => { const x = 40 + i * 120, tsunagu = last && (last.a === i || last.saki.includes(i + 1));
        g.append(box(x - 30, 42, 60, 30, last && last.a === i ? 'bxa' : tsunagu ? 'bxb' : 'bxs', 5), txt(x, 62, n, 'm s'),
          line(x, 74, x < 240 ? 180 : 300, 96, tsunagu ? 'lna' : 'lns'), txt(x, 88, t('kuchi') + (i + 1), 'm s g')); });
      const rows = Object.entries(tbl);
      g.append(txt(20, 156, t('oboeta') + '：' + (rows.length ? rows.map(([k, v]) => k + '→' + t('kuchi') + v).join('　') : t('kara')), 's'));
      g.append(txt(20, 180, last ? (NA[last.a] + '→' + NA[last.b] + '　' + t('okutta') + '：' + last.saki.map(k => t('kuchi') + k).join(' ') ) : t('mada'), 's ac'),
        txt(20, 204, last ? t(last.shitteru ? 'hitotsu' : 'zenbu') : t('setsumei'), 's' + (last && !last.shitteru ? ' r' : '')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('oboeta2'), rows.length + ' / 4'), rd(t('saki'), last ? last.saki.length + t('kuchikazu') : '—', last && last.saki.length > 1 ? 'bad' : 'ok')),
        msg(t(step === 0 ? 's_hajime' : last.shitteru ? 's_hitotsu' : 's_zenbu')));
      view.dataset.v = [step, Object.keys(tbl).join(''), last ? last.saki.join('') : ''].join('/'); if (!u) return;
      if (last && !last.shitteru) api.done(0); if (step >= SEQ.length) api.done(1);
    }
    draw();
  });

  add('bcast', (el, t, api) => {
    let dai = 200, wake = 1, u = 0; const view = h('div');
    el.append(slider(t('dai'), 20, 400, 20, 200, v => v + t('daisuu'), v => { dai = +v; u = 1; draw(); }).el,
      slider(t('wake'), 1, 8, 1, 1, v => v + t('ko'), v => { wake = +v; u = 1; draw(); }).el, view);
    function draw() {
      const ichi = dai / wake, kai = 3; // 1台が1秒あたりに出す同報の回数
      const uketoru = Math.round((ichi - 1) * kai);
      const g = svg(480, 190, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 24, t('jiku2'), 's'));
      const W = 420 / wake;
      for (let i = 0; i < wake; i++) {
        const x = 30 + i * W;
        g.append(box(x, 44, W - 8, 56, 'bxb', 5), txt(x + (W - 8) / 2, 68, t('heya') + (i + 1), 'm s'),
          txt(x + (W - 8) / 2, 88, Math.round(ichi) + t('daisuu'), 'm s g'));
      }
      g.append(txt(20, 130, t('todoku') + '：' + Math.round(ichi) + t('daisuu'), 's'),
        txt(20, 154, t('muda') + '：' + uketoru.toLocaleString() + t('kaibyou'), 's' + (uketoru > 300 ? ' r' : ' ac')),
        txt(20, 180, t('setsumei2'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('wake'), wake + t('ko')), rd(t('todoku'), Math.round(ichi) + t('daisuu')), rd(t('muda'), uketoru.toLocaleString() + t('kaibyou'), uketoru > 300 ? 'bad' : 'ok')),
        msg(t(wake === 1 ? 's_hitotsu2' : uketoru < 100 ? 's_yoi' : 's_tochuu')));
      view.dataset.v = [dai, wake, uketoru].join(); if (!u) return;
      if (wake === 1 && dai >= 300) api.done(0); if (wake >= 4) api.done(1);
    }
    draw();
  });

  add('tag', (el, t, api) => {
    let kuchi = 'access', vid = 10, u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['access', t('access')], ['trunk', t('trunk')]], 'access', v => { kuchi = v; u = 1; draw(); }).el,
      pick([[10, t('v10')], [20, t('v20')]], 10, v => { vid = +v; u = 1; draw(); }).el), view);
    function draw() {
      const tr = kuchi === 'trunk';
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 24, t('jiku3'), 's'));
      g.append(box(24, 44, 150, 34, 'bxs', 5), txt(99, 66, t('pc'), 'm s'),
        arrow(176, 61, 214, 61, 'arr'), box(216, 40, 110, 42, tr ? 'bxa' : 'bxb', 5),
        txt(271, 58, t('kuchi2'), 'm s'), txt(271, 76, t(tr ? 'z_trunk' : 'z_access'), 'm s g'),
        arrow(328, 61, 366, 61, 'arr'), box(368, 44, 90, 34, 'bxk', 5), txt(413, 66, t('saki'), 'm s'));
      const frame = tr ? [t('ate'), t('moto'), 'VLAN ' + vid, t('chuumi')] : [t('ate'), t('moto'), t('chuumi')];
      let x = 30;
      frame.forEach((f, i) => { const w = f.length > 6 ? 130 : 86;
        g.append(box(x, 108, w, 28, i === 2 && tr ? 'bxa' : 'bxs', 4), txt(x + w / 2, 126, f, 'm s' + (i === 2 && tr ? ' ac' : '')));
        x += w + 6; });
      g.append(txt(20, 100, t('nagareru'), 's'),
        txt(20, 164, t(tr ? 'h_trunk' : 'h_access'), 's ac'), txt(20, 190, t('setsumei3'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kuchi2'), t(tr ? 'trunk' : 'access')), rd(t('taguu'), t(tr ? 'aru' : 'nai'), tr ? '' : 'ok'), rd(t('shozoku'), 'VLAN ' + vid)),
        msg(t(tr ? 's_trunk' : 's_access')));
      view.dataset.v = [kuchi, vid].join(); if (!u) return;
      if (tr) api.done(0); if (!tr && vid === 20) api.done(1);
    }
    draw();
  });
})();
