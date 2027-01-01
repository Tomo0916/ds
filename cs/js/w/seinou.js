/* 技術紹介「2%遅くなったことに、どう気づくか」 */
(() => {
  const { add, h, s, svg, txt, box, line, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);
  const NOISE = [1, 2, 5, 10, 20], REG = [2, 3, 5, 8, 15];

  add('hohaba', (el, t, api) => {
    let T = 10, u = 0; const view = h('div');
    el.append(slider(t('shiki'), 1, 20, 1, 10, v => v + '%', v => { T = +v; u = 1; draw(); }).el, view);
    function draw() {
      const gohou = NOISE.filter(n => n > T).length, mitsuke = REG.filter((r, i) => r >= T && NOISE[i] <= T).length, nogashi = 5 - gohou - mitsuke;
      const g = svg(480, 212, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 18, t('jiku'), 's'));
      g.append(txt(20, 42, t('h_test'), 's g'), txt(150, 42, t('h_noise'), 's g'), txt(260, 42, t('h_reg'), 's g'), txt(470, 42, t('h_kekka'), 'e s g'));
      NOISE.forEach((n, i) => { const y = 68 + i * 24, r = REG[i], gh = n > T, mi = r >= T;
        g.append(txt(20, y, t('test') + (i + 1), 's'), txt(150, y, n + '%', 's ' + (gh ? 'r' : 'g')), txt(260, y, r + '%', 's ' + (mi ? 'ac' : 'g')),
          txt(470, y, t(gh ? 'k_gohou' : mi ? 'k_mitsuke' : 'k_nogashi'), 'e s ' + (gh ? 'r' : mi ? 'ac' : 'g'))); });
      g.append(line(20, 196, 460, 196, 'lns'));
      g.append(txt(20, 210, t('r_gohou') + ' ' + gohou, 's ' + (gohou ? 'r' : 'g')), txt(180, 210, t('r_mitsuke') + ' ' + mitsuke, 's ac'), txt(330, 210, t('r_nogashi') + ' ' + nogashi, 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('r_gohou'), String(gohou), gohou ? 'r' : ''), rd(t('r_nogashi'), String(nogashi))),
        msg(t(T <= 3 ? 's_hikui' : T >= 15 ? 's_takai' : 's_chuukan')));
      view.dataset.v = [T, gohou, nogashi].join(); if (!u) return;
      if (T <= 3) api.done(0); if (T >= 15) api.done(1);
    }
    draw();
  });

  add('henkaten', (el, t, api) => {
    const N = 22, STEP = 12;
    const RND = [4, -3, 1, -5, 2, 9, -2, 0, 3, -4, 1, 2, -1, 4, -3, 2, 0, -2, 3, 1, -4, 2];
    const V = []; for (let i = 0; i < N; i++) V.push(100 + RND[i] * 0.5 + (i >= STEP ? 3 : 0));
    let k = 'mae', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['mae', t('k_mae')], ['zentai', t('k_zentai')]], 'mae', v => { k = v; u = 1; draw(); }).el), view);
    function draw() {
      const mae = k === 'mae';
      const flag = []; if (mae) { for (let i = 1; i < N; i++) if (V[i] - V[i - 1] > 3) flag.push(i); } else flag.push(STEP);
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria2') });
      g.append(txt(20, 18, t('jiku2'), 's'));
      const X = 40, W = 410, Y0 = 140, SC = 5;
      g.append(line(X, Y0, X + W, Y0, 'lns'));
      const px = i => X + 8 + i * (W - 16) / (N - 1), py = v => Y0 - (v - 96) * SC;
      const pts = V.map((v, i) => `${px(i)},${py(v)}`);
      g.append(s('polyline', { points: pts.join(' '), class: 'lna', style: 'fill:none' }));
      V.forEach((v, i) => g.append(s('circle', { cx: px(i), cy: py(v), r: 3, class: flag.includes(i) ? 'bxr' : 'bxb' })));
      if (!mae) g.append(line(px(STEP) - 5, 36, px(STEP) - 5, Y0, 'dash'));
      g.append(txt(20, 162, t('r_flag') + ' ' + flag.length, 's ' + (flag.length > 1 ? 'r' : 'ac')));
      g.append(txt(20, 182, t(mae ? 'd_mae' : 'd_zentai'), 's g'), txt(20, 198, t('memo2'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('r_flag'), String(flag.length), flag.length > 1 ? 'r' : 'ac')),
        msg(t(mae ? 's2_mae' : 's2_zentai')));
      view.dataset.v = [k, flag.length].join(); if (!u) return;
      if (!mae) api.done(0); else api.done(1);
    }
    draw();
  });

  add('chiketto', (el, t, api) => {
    const D = { kyuu: [100, 1], shin: [9, 4] };
    let k = 'kyuu', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['kyuu', t('k_kyuu')], ['shin', t('k_shin')]], 'kyuu', v => { k = v; u = 1; draw(); }).el), view);
    function draw() {
      const [shirase, yaku] = D[k], wari = yaku / shirase * 100;
      const g = svg(480, 180, { 'data-fit': 1, 'aria-label': t('aria3') });
      g.append(txt(20, 18, t('jiku3'), 's'));
      const X = 160, W = 240;
      g.append(txt(20, 52, t('r_shirase'), 's g'), box(X, 38, W * shirase / 100, 20, 'bxa', 3), txt(470, 52, shirase + t('ken'), 's e'));
      g.append(txt(20, 92, t('r_yaku'), 's g'), box(X, 78, Math.max(3, W * yaku / 100), 20, 'bxg', 3), txt(470, 92, yaku + t('ken'), 's e ac'));
      g.append(txt(20, 124, t('r_wari') + ' ' + wari.toFixed(0) + '%', 's ac'));
      g.append(txt(20, 152, t('d_' + k), 's g'), txt(20, 174, t('memo3'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('r_shirase'), shirase + t('ken')), rd(t('r_yaku'), yaku + t('ken'))),
        msg(t('s3_' + k)));
      view.dataset.v = [k, wari.toFixed(0)].join(); if (!u) return;
      if (k === 'shin') api.done(0); else api.done(1);
    }
    draw();
  });
})();
