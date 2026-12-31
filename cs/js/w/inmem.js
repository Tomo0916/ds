/* 技術の紹介「メモリの中で、計算する」 */
(() => {
  const { add, h, s, svg, txt, box, line, slider, pick, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);
  const W = [[0.8, 0.2, 0.5], [0.1, 0.9, 0.4], [0.6, 0.3, 0.7]];

  add('crossbar', (el, t, api) => {
    let v = [1.0, 0.5, 0.2], u = 0; const view = h('div');
    el.append(h('div', {}, ...v.map((x, i) => slider(t('in') + (i + 1), 0, 1, 0.1, x, y => (+y).toFixed(1) + ' V', y => { v[i] = +y; u = 1; draw(); }).el)), view);
    function draw() {
      const out = [0, 1, 2].map(j => v.reduce((a, x, i) => a + x * W[i][j], 0));
      const g = svg(480, 210, { 'data-fit': 1, 'aria-label': t('aria') });
      const X0 = 120, Y0 = 40, D = 90;
      for (let i = 0; i < 3; i++) { const y = Y0 + i * 46;
        g.append(line(X0 - 20, y, X0 + 2 * D + 20, y, v[i] > 0.05 ? 'lna' : 'lng', { style: 'stroke-width:' + (1 + v[i] * 3) }),
          txt(20, y + 5, t('in') + (i + 1) + '：' + v[i].toFixed(1) + ' V', 's' + (v[i] > 0.05 ? '' : ' g'))); }
      for (let j = 0; j < 3; j++) { const x = X0 + j * D;
        g.append(line(x, Y0 - 20, x, Y0 + 2 * 46 + 28, 'lnb'),
          txt(x, 160, out[j].toFixed(2), 'm s mono ac'), txt(x, 176, t('a'), 'm s g')); }
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const x = X0 + j * D, y = Y0 + i * 46;
        g.append(s('circle', { cx: x, cy: y, r: 4 + W[i][j] * 7, class: 'fa' })); }
      g.append(txt(20, 26, t('juumi'), 's'), txt(20, 146, t('denryuu'), 's'), txt(20, 200, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('nyuuryoku'), v.map(x => x.toFixed(1)).join(', ')), rd(t('denryuu'), out.map(x => x.toFixed(2)).join(', ')), rd(t('kaisuu'), t('ichido'), 'ok')),
        msg(t(v.filter(x => x > 0.05).length === 1 ? 's_hitotsu' : v.some(x => x < 0.05) ? 's_zero' : 's_zenbu')));
      view.dataset.v = out.map(x => x.toFixed(2)).join(); if (!u) return;
      if (v.filter(x => x > 0.05).length === 1) api.done(0); if (v.every(x => x >= 0.9)) api.done(1);
    }
    draw();
  });

  add('analogerr', (el, t, api) => {
    let bara = 2, u = 0; const view = h('div');
    el.append(slider(t('barutsuki'), 0, 20, 1, 2, v => v + '%', v => { bara = +v; u = 1; draw(); }).el, view);
    function draw() {
      const r = rng(5), v = [1.0, 0.5, 0.2];
      const seikai = [0, 1, 2].map(j => v.reduce((a, x, i) => a + x * W[i][j], 0));
      const jissai = [0, 1, 2].map(j => v.reduce((a, x, i) => a + x * W[i][j] * (1 + (r() - 0.5) * 2 * bara / 100), 0));
      const gosa = seikai.map((s2, j) => Math.abs(jissai[j] - s2) / s2 * 100);
      const heikin = gosa.reduce((a, b) => a + b) / 3, bit = Math.max(1, Math.floor(Math.log2(100 / Math.max(heikin, 0.05))));
      const g = svg(480, 180, { 'data-fit': 1, 'aria-label': t('aria') });
      seikai.forEach((s2, j) => { const y = 36 + j * 42;
        g.append(txt(20, y + 18, t('a') + (j + 1), 's'), box(70, y, s2 / 1.2 * 150, 16, 'bxk'), txt(70 + s2 / 1.2 * 150 + 8, y + 13, s2.toFixed(2), 's g'),
          box(70, y + 18, jissai[j] / 1.2 * 150, 16, gosa[j] > 5 ? 'bxr' : 'bxa'), txt(70 + jissai[j] / 1.2 * 150 + 8, y + 31, jissai[j].toFixed(2), 's')); });
      g.append(txt(20, 28, t('ue') + '／' + t('shita'), 's'), txt(20, 172, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('barutsuki'), bara + '%'), rd(t('gosa'), heikin.toFixed(1) + '%', heikin > 5 ? 'bad' : 'ok'), rd(t('soutou'), bit + t('bit'), bit < 5 ? 'bad' : 'ok')),
        msg(t(bara <= 1 ? 's_chiisai' : bara <= 8 ? 's_chuu' : 's_ookii')));
      view.dataset.v = [bara, heikin.toFixed(1), bit].join(); if (!u) return;
      if (bara >= 15) api.done(0); if (bara === 0) api.done(1);
    }
    draw();
  });

  add('spike', (el, t, api) => {
    let ugoki = 10, u = 0; const view = h('div');
    el.append(slider(t('ugoki'), 0, 100, 10, 10, v => v + '%', v => { ugoki = +v; u = 1; draw(); }).el, view);
    function draw() {
      const GASO = 1000, FPS = 30;
      const furefu = GASO * FPS, ibento = Math.round(GASO * FPS * ugoki / 100);
      const g = svg(480, 180, { 'data-fit': 1, 'aria-label': t('aria') });
      const r = rng(3);
      for (let i = 0; i < 100; i++) { const x = 20 + (i % 20) * 22, y = 40 + Math.floor(i / 20) * 20, ugo = r() * 100 < ugoki;
        g.append(s('circle', { cx: x, cy: y, r: 5, class: ugo ? 'fa' : 'fs' })); }
      g.append(txt(20, 28, t('gamen'), 's'),
        txt(20, 156, t('furefu') + '：' + furefu.toLocaleString() + t('ken'), 's g'),
        txt(20, 176, t('ibento') + '：' + ibento.toLocaleString() + t('ken'), 's ac'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('ugoki'), ugoki + '%'), rd(t('ibento'), ibento.toLocaleString() + t('ken')), rd(t('sakugen'), Math.round((1 - ibento / furefu) * 100) + '%', ugoki <= 30 ? 'ok' : 'bad')),
        msg(t(ugoki <= 10 ? 's_sukunai' : ugoki <= 50 ? 's_chuu' : 's_ooi')));
      view.dataset.v = [ugoki, ibento].join(); if (!u) return;
      if (ugoki <= 10) api.done(0); if (ugoki >= 90) api.done(1);
    }
    draw();
  });
})();
