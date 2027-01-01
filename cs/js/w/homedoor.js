/* 技術紹介「扉の位置を、そろえる」 */
(() => {
  const { add, h, s, svg, txt, box, line, slider, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('aiguchi', (el, t, api) => {
    let haba = 1300, gosa = 750, u = 0; const view = h('div');
    el.append(slider(t('haba'), 1300, 3400, 100, 1300, v => v.toLocaleString() + t('mm'), v => { haba = +v; u = 1; draw(); }).el,
      slider(t('gosa'), 0, 750, 50, 750, v => '±' + v + t('mm'), v => { gosa = +v; u = 1; draw(); }).el, view);
    function draw() {
      const kaikou = haba + gosa * 2, kabe = 20000 - kaikou * 4, wari = kabe / 20000 * 100, sx = 420 / 6000, cx = 240;
      const g = svg(480, 192, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 20, t('jiku'), 's'));
      g.append(txt(cx, 40, t('kaikou') + ' ' + kaikou.toLocaleString() + t('mm'), 'm s ac'), box(cx - kaikou * sx / 2, 48, kaikou * sx, 34, 'bxa', 3));
      [[-gosa, 'bxs'], [0, 'bxb'], [gosa, 'bxs']].forEach(([d, cl]) => g.append(box(cx + d * sx - haba * sx / 2, 56, haba * sx, 18, cl, 2)));
      g.append(txt(cx, 98, t('tobiraw') + ' ' + haba.toLocaleString() + t('mm'), 'm s'),
        txt(24, 126, t('kabe') + '：' + kabe.toLocaleString() + t('mm') + '（' + wari.toFixed(0) + '%）', 's' + (wari < 30 ? ' r' : '')),
        line(24, 140, 444, 140, 'ln'), box(24, 134, Math.max(2, Math.min(420, wari / 100 * 420)), 12, wari < 30 ? 'bxr' : 'bxg', 2),
        txt(24, 170, t(wari < 30 ? 'h_semai' : 'h_hiroi'), 's' + (wari < 30 ? ' r' : '')),
        txt(24, 190, t('chu'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kaikou'), kaikou.toLocaleString() + t('mm')), rd(t('kabe'), wari.toFixed(0) + '%', wari < 30 ? 'bad' : 'ok')),
        msg(t(gosa >= 600 ? 's_ooi' : gosa <= 100 ? 's_sukunai' : 's_futsuu')));
      view.dataset.v = [haba, gosa, kaikou, Math.round(wari)].join(); if (!u) return;
      if (gosa <= 100) api.done(0); if (wari < 30) api.done(1);
    }
    draw();
  });

  add('tobira', (el, t, api) => {
    let mode = 'yon', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['yon', t('m_yon')], ['san', t('m_san')], ['ryou', t('m_ryou')]], 'yon', v => { mode = v; u = 1; draw(); }).el), view);
    const pos = n => Array.from({ length: n }, (_, i) => (i + 0.5) / n);
    function draw() {
      const A = pos(4), B = pos(3), sx = 400, x0 = 40, w = 28;
      const g = svg(480, 190, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 20, t('jiku2'), 's'), txt(24, 48, t('l_yon'), 's'), box(x0, 56, sx, 20, 'bx', 3));
      A.forEach(p => g.append(box(x0 + p * sx - w / 2, 56, w, 20, 'bxb', 2)));
      g.append(txt(24, 98, t('l_san'), 's'), box(x0, 106, sx, 20, 'bx', 3));
      B.forEach(p => g.append(box(x0 + p * sx - w / 2, 106, w, 20, 'bxg', 2)));
      const need = mode === 'yon' ? A : mode === 'san' ? B : [...A, ...B].sort((a, b) => a - b);
      g.append(txt(24, 148, t('l_kaikou'), 's'), box(x0, 156, sx, 20, 'bxk', 3));
      let goukei = 0;
      if (mode === 'ryou') {
        const seg = []; need.forEach(p => { const a = p * sx - w / 2, b = p * sx + w / 2; const last = seg[seg.length - 1];
          if (last && a <= last[1] + 6) last[1] = Math.max(last[1], b); else seg.push([a, b]); });
        seg.forEach(([a, b]) => { goukei += b - a; g.append(box(x0 + a, 156, b - a, 20, 'bxa', 2)); });
      } else { need.forEach(p => { goukei += w; g.append(box(x0 + p * sx - w / 2, 156, w, 20, 'bxa', 2)); }); }
      const wari = goukei / sx * 100;
      g.append(txt(24, 188, t('h_' + mode), 's' + (mode === 'ryou' ? ' r' : '')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kosuu'), (mode === 'ryou' ? 7 : mode === 'yon' ? 4 : 3) + t('ko')), rd(t('akiwari'), wari.toFixed(0) + '%', wari > 40 ? 'bad' : 'ok')),
        msg(t('s_' + mode)));
      view.dataset.v = [mode, wari.toFixed(0)].join(); if (!u) return;
      if (mode === 'san') api.done(0); if (mode === 'ryou') api.done(1);
    }
    draw();
  });

  add('douki', (el, t, api) => {
    let mode = 'ok', st = 0, u = 0; const MAX = 4; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['ok', t('n_ok')], ['zure', t('n_zure')], ['koshou', t('n_koshou')]], 'ok', v => { mode = v; st = 0; u = 1; draw(); }).el),
      h('div', { class: 'row' }, btn(t('susumu'), () => { if (st < MAX) { st++; u = 1; draw(); } }, 'p'), btn(t('saigo'), () => { st = MAX; u = 1; draw(); }), btn(t('hajime'), () => { st = 0; u = 1; draw(); })), view);
    function draw() {
      const tomaru = st >= 1, shingou = st >= 2 && mode !== 'zure', homeAku = st >= 3 && mode === 'ok', shaAku = st >= 4 && mode === 'ok';
      const teAke = st >= 4 && mode === 'koshou';
      const g = svg(480, 180, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 20, t('jiku3'), 's'));
      const ROW = [[t('r_tomaru'), tomaru], [t('r_shingou'), shingou], [t('r_home'), homeAku || teAke], [t('r_sha'), shaAku || teAke]];
      ROW.forEach(([nm, on], i) => { const y = 34 + i * 30;
        g.append(txt(28, y + 17, nm, 's'), box(300, y, 80, 24, on ? 'bxg' : st >= 2 && !on && i >= 1 ? 'bxr' : 'bx', 4), txt(340, y + 17, t(on ? 'sumi' : 'mada'), 'm s')); });
      g.append(txt(24, 172, t('h2_' + (st < MAX ? 'tochuu' : mode)), 's' + (st >= MAX && mode !== 'ok' ? ' r' : '')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('dankai'), st + ' / ' + MAX), rd(t('kekka'), t(st < MAX ? 'k_tochuu' : 'k_' + mode), st >= MAX && mode === 'ok' ? 'ok' : st >= MAX ? 'bad' : '')),
        msg(t(st === 0 ? 'p0' : st < MAX ? 'p_tochuu' : 'p_' + mode)));
      view.dataset.v = [mode, st].join(); if (!u) return;
      if (mode === 'zure' && st >= MAX) api.done(0); if (mode === 'koshou' && st >= MAX) api.done(1);
    }
    draw();
  });
})();
