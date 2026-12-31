/* 技術の紹介「棚のほうが、歩いてくる」：倉庫のロボット */
(() => {
  const { add, h, s, svg, txt, line, path, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, m);
  const COL = 10, ROW = 5, N = COL * ROW;

  add('skplace', (el, t, api) => {
    let mode = 'detarame', sk = 1.1, u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['detarame', t('detarame')], ['jun', t('jun')]], mode, v => { mode = v; u = 1; draw(); }).el),
      slider(t('katayori'), 0.2, 1.6, .2, 1.2, v => (+v).toFixed(1), v => { sk = +v; u = 1; draw(); }).el, view);
    const seq = []; { let x = 1; for (let i = 0; i < N; i++) { x = (x * 48271) % 2147483647; seq.push([x % 1000, i]); } seq.sort((a, b) => a[0] - b[0]); }
    function draw() {
      const w = []; let gou = 0; for (let i = 0; i < N; i++) { const q = 1 / Math.pow(i + 1, sk); w.push(q); gou += q; }
      const p = w.map(q => q / gou);                                  /* p[品番]：出やすさ（よく出る順） */
      const kyori = i => 2 + (i % COL) * 1.6 + Math.floor(i / COL) * 1.2;  /* 棚の番号 → 往復の距離 */
      const basho = mode === 'jun' ? [...Array(N).keys()] : seq.map(q => q[1]);  /* 品番 → 棚の番号 */
      let heikin = 0; for (let i = 0; i < N; i++) heikin += p[i] * kyori(basho[i]);
      let saiyo = 0; for (let i = 0; i < N; i++) saiyo += p[i] * kyori(i);
      const g = svg(480, 150, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(s('rect', { x: 14, y: 54, width: 26, height: 46, class: 'bxa' }), txt(27, 82, t('hito'), 'm s'));
      for (let i = 0; i < N; i++) { const b = basho[i], x = 56 + (b % COL) * 40, y = 20 + Math.floor(b / COL) * 26, a = Math.min(1, Math.pow(p[i] / p[0], .45));
        g.append(s('rect', { x, y, width: 34, height: 20, rx: 3, class: 'fa', style: 'opacity:' + (.1 + a * .9).toFixed(2) })); }
      g.append(txt(56, 148, t('koi'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('heikin'), heikin.toFixed(1) + ' m', heikin > saiyo * 1.5 ? 'bad' : 'ok'), rd(t('ichiban'), saiyo.toFixed(1) + ' m')),
        msg(t(mode === 'jun' ? (sk >= 1 ? 's_jun' : 's_usui') : sk >= 1 ? 's_detarame' : 's_usui2')));
      view.dataset.v = [mode, sk.toFixed(1), heikin.toFixed(1)].join(); if (!u) return;
      if (mode === 'jun' && sk >= 1.2 && heikin < 7.5) api.done(0); if (sk <= .4 && mode === 'jun') api.done(1);
    }
    draw();
  });

  add('skbatch', (el, t, api) => {
    let k = 1, u = 0; const view = h('div'), RATE = 60;           /* 1時間に60注文 */
    el.append(slider(t('matome'), 1, 12, 1, 1, v => v + t('ken'), v => { k = +v; u = 1; draw(); }).el, view);
    function draw() {
      const tabi = 14 + 9 * Math.sqrt(2 * k), ichi = tabi / k, machi = k / RATE * 60;   /* 1回の道のりと、1注文あたり */
      const g = svg(480, 150, { 'data-fit': 1, 'aria-label': t('aria') }), X = q => 24 + (q - 1) / 11 * 420;
      let d1 = '', d2 = ''; for (let q = 1; q <= 12; q++) { const a = (14 + 9 * Math.sqrt(2 * q)) / q, b = q / RATE * 60;
        d1 += (d1 ? 'L' : 'M') + X(q).toFixed(1) + ' ' + (122 - a * 3.2).toFixed(1); d2 += (d2 ? 'L' : 'M') + X(q).toFixed(1) + ' ' + (122 - b * 7).toFixed(1); }
      g.append(path(d1, 'lnb', { style: 'fill:none;stroke-width:2.4' }), path(d2, 'lng', { style: 'fill:none;stroke-width:2.4;stroke-dasharray:4 3' }),
        line(24, 122, 456, 122, 'ln'), s('circle', { cx: X(k), cy: 122 - ichi * 3.2, r: 5, class: 'fb' }), s('circle', { cx: X(k), cy: 122 - machi * 7, r: 5, class: 'fg' }),
        txt(456, 18, t('aoi'), 'e s bl'), txt(456, 34, t('midori'), 'e s'), txt(24, 142, t('ichi'), 's'), txt(456, 142, t('juuni'), 'e s'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kyori'), ichi.toFixed(1) + ' m'), rd(t('machi'), machi.toFixed(0) + t('fun'), machi > 10 ? 'bad' : 'ok')),
        msg(t(k === 1 ? 's_hitotsu' : machi > 10 ? 's_matase' : 's_yoi')));
      view.dataset.v = [k, ichi.toFixed(1), machi.toFixed(1)].join(); if (!u) return;
      if (k >= 5 && ichi < 12) api.done(0); if (k >= 11) api.done(1);
    }
    draw();
  });

  add('skjam', (el, t, api) => {
    let n = 10, u = 0; const view = h('div'), N0 = 28, V = 12;      /* N0台をこえると、混みはじめる */
    const shori = q => q * V / (1 + Math.pow(q / N0, 2));
    el.append(slider(t('daisuu'), 2, 80, 2, 10, v => v + t('dai'), v => { n = +v; u = 1; draw(); }).el, view);
    function draw() {
      const out = shori(n), hitori = out / n, best = shori(N0);
      const g = svg(480, 150, { 'data-fit': 1, 'aria-label': t('aria') }), X = q => 24 + q / 80 * 420, Y = v => 124 - v / best * 96;
      let d = ''; for (let q = 2; q <= 80; q += 2) d += (d ? 'L' : 'M') + X(q).toFixed(1) + ' ' + Y(shori(q)).toFixed(1);
      g.append(path(d, 'lnb', { style: 'fill:none;stroke-width:2.4' }), line(24, 124, 456, 124, 'ln'), line(X(N0), 20, X(N0), 124, 'lna', { style: 'stroke-dasharray:4 3' }),
        s('circle', { cx: X(n), cy: Y(out), r: 6, class: out > best * .9 ? 'fg' : 'fa' }), txt(24, 18, t('tate'), 's'), txt(24, 142, '2' + t('dai'), 's'), txt(456, 142, '80' + t('dai'), 'e s'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('shori'), Math.round(out) + t('ken'), out > best * .9 ? 'ok' : ''), rd(t('hitori'), hitori.toFixed(1) + t('ken'), hitori < V * .6 ? 'bad' : 'ok')),
        msg(t(n <= 8 ? 's_sukunai' : out > best * .95 ? 's_pittari' : n > N0 ? 's_komu' : 's_mada')));
      view.dataset.v = [n, Math.round(out), hitori.toFixed(1)].join(); if (!u) return;
      if (out > best * .95) api.done(0); if (n >= 70 && out < best * .8) api.done(1);
    }
    draw();
  });
})();
