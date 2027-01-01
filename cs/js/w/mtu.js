/* 講座「一度に運べる大きさには、上限がある」 */
(() => {
  const { add, h, svg, txt, box, line, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);
  const KEI = { futsuu: [1500, 1460], tunnel: [1400, 1360], chiisai: [576, 536] };

  add('wakeru2', (el, t, api) => {
    let kb = 100, k = 'futsuu', u = 0; const view = h('div');
    el.append(slider(t('ookisa'), 10, 1000, 10, 100, v => v + 'KB', v => { kb = +v; u = 1; draw(); }).el,
      h('div', { class: 'row' }, pick(Object.keys(KEI).map(x => [x, t('k_' + x)]), 'futsuu', v => { k = v; u = 1; draw(); }).el), view);
    function draw() {
      const [mtu, naka] = KEI[k], ko = Math.ceil(kb * 1000 / naka), muda = (1 - naka / mtu) * 100;
      const g = svg(480, 196, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 18, t('jiku'), 's'));
      const X = 20, W = 440;
      g.append(box(X, 36, W, 26, 'bxs', 3), box(X, 36, W * 40 / mtu, 26, 'bxb', 3));
      g.append(txt(X + W * 40 / mtu / 2, 54, t('atama'), 'm s'), txt(X + W * 40 / mtu + (W - W * 40 / mtu) / 2, 54, t('nakami'), 'm s'));
      g.append(txt(20, 80, t('r_mtu') + ' ' + mtu, 's g'), txt(200, 80, t('r_naka') + ' ' + naka, 's ac'), txt(470, 80, t('r_muda') + ' ' + muda.toFixed(1) + '%', 'e s g'));
      g.append(line(20, 96, 460, 96, 'lns'));
      g.append(txt(20, 124, t('r_ko') + ' ' + ko.toLocaleString('en-US') + t('ko'), 's ac'));
      const n = Math.min(40, ko);
      for (let i = 0; i < n; i++) g.append(box(20 + (i % 20) * 22, 142 + Math.floor(i / 20) * 18, 18, 12, 'bxa', 2));
      if (ko > 40) g.append(txt(470, 186, '...', 's e g'));
      g.append(txt(20, 192, t('memo'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('r_naka'), String(naka)), rd(t('r_ko'), ko.toLocaleString('en-US') + t('ko'))),
        msg(t('s_' + k)));
      view.dataset.v = [k, kb, ko].join(); if (!u) return;
      if (k === 'tunnel') api.done(0); if (k === 'chiisai') api.done(1);
    }
    draw();
  });

  add('kuroana', (el, t, api) => {
    let k = 'tooru', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['tooru', t('k_tooru')], ['shadan', t('k_shadan')]], 'tooru', v => { k = v; u = 1; draw(); }).el), view);
    function draw() {
      const ok = k === 'tooru';
      const rows = [[t('q_syn'), 1, '40'], [t('q_ping'), 1, '64'], [t('q_ookii'), ok ? 1 : 0, '1460']];
      const g = svg(480, 208, { 'data-fit': 1, 'aria-label': t('aria2') });
      g.append(txt(20, 18, t('jiku2'), 's'));
      g.append(txt(20, 42, t('h_pkt'), 's g'), txt(230, 42, t('h_size'), 's g'), txt(470, 42, t('h_kekka'), 'e s g'));
      rows.forEach((r, i) => { const y = 70 + i * 26;
        g.append(box(20, y - 14, 16, 16, r[1] ? 'bxg' : 'bxr', 3), txt(46, y, r[0], 's'), txt(230, y, r[2] + t('byte'), 's'),
          txt(470, y, t(r[1] ? 'todoku' : 'kieru'), 'e s ' + (r[1] ? 'ac' : 'r'))); });
      g.append(line(20, 156, 460, 156, 'lns'));
      g.append(txt(20, 178, t(ok ? 'd_tooru' : 'd_shadan'), 's ' + (ok ? 'ac' : 'r')));
      g.append(txt(20, 204, t('memo2'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('q_ookii'), t(ok ? 'todoku' : 'kieru'), ok ? 'ac' : 'r')),
        msg(t(ok ? 's2_tooru' : 's2_shadan')));
      view.dataset.v = [k, ok ? 1 : 0].join(); if (!u) return;
      if (!ok) api.done(0); else api.done(1);
    }
    draw();
  });

  add('danpen', (el, t, api) => {
    let k = 'tochuu', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['tochuu', t('k_tochuu')], ['moto', t('k_moto')]], 'tochuu', v => { k = v; u = 1; draw(); }).el), view);
    function draw() {
      const toch = k === 'tochuu', N = 5, ushinau = 2, okuri = toch ? N : 1;
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria3') });
      g.append(txt(20, 18, t('jiku3'), 's'));
      g.append(txt(20, 44, t('h_ichi'), 's g'));
      for (let i = 0; i < N; i++) g.append(box(20 + i * 90, 54, 84, 22, i === ushinau ? 'bxr' : 'bxa', 3),
        txt(62 + i * 90, 70, i === ushinau ? t('ochita') : String(i + 1), 'm s'));
      g.append(txt(20, 112, t('h_yarinaosu'), 's g'));
      for (let i = 0; i < N; i++) g.append(box(20 + i * 90, 122, 84, 22, (toch || i === ushinau) ? 'bxa' : 'bxs', 3));
      g.append(txt(20, 172, t('r_okuri') + ' ' + okuri + ' / ' + N, 's ' + (toch ? 'r' : 'ac')));
      g.append(txt(250, 172, t(toch ? 'd_tochuu' : 'd_moto'), 's g'));
      g.append(txt(20, 196, t('memo3'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('r_okuri'), okuri + ' / ' + N, toch ? 'r' : 'ac')),
        msg(t(toch ? 's3_tochuu' : 's3_moto')));
      view.dataset.v = [k, okuri].join(); if (!u) return;
      if (toch) api.done(0); else api.done(1);
    }
    draw();
  });
})();
