/* 講座「速いのは計算か、運ぶほうか」：ルーフラインモデル */
(() => {
  const { add, h, s, svg, txt, line, path, slider } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);
  const PEAK = 60e12, BAND = 1e12, SAKAI = PEAK / BAND;

  add('roofchart', (el, t, api) => {
    let li = 10, u = 0; const view = h('div');          /* li: log10(強度)*10 を 0..40 で */
    const kyodo = () => Math.pow(10, li / 10 - 1.3);     /* 0.05 〜 500 */
    el.append(slider(t('kyoudo'), 0, 40, 1, 10, v => Math.pow(10, +v / 10 - 1.3).toFixed(Math.pow(10, +v / 10 - 1.3) < 10 ? 2 : 0), v => { li = +v; u = 1; draw(); }).el, view);
    function draw() {
      const k = kyodo(), v = Math.min(PEAK, BAND * k);
      const g = svg(480, 170, { 'data-fit': 1, 'aria-label': t('aria') });
      const X = q => 40 + (Math.log10(q) + 1.3) / 4 * 400, Y = p => 140 - (Math.log10(p / 1e12) + 1.5) / 3.3 * 120;
      let d = ''; for (let lq = -1.3; lq <= 2.7; lq += .05) { const q = Math.pow(10, lq), p = Math.min(PEAK, BAND * q); d += (d ? 'L' : 'M') + X(q).toFixed(1) + ' ' + Y(p).toFixed(1); }
      g.append(path(d, 'lnb', { style: 'fill:none;stroke-width:2.4' }));
      [[2 / 12, 'a'], [.5, 'b'], [16, 'c'], [256, 'd']].forEach(q => g.append(s('circle', { cx: X(q[0]), cy: Y(Math.min(PEAK, BAND * q[0])), r: 3, class: 'fs' }), txt(X(q[0]), Y(Math.min(PEAK, BAND * q[0])) - 8, t('rei_' + q[1]), 'm s')));
      g.append(line(X(SAKAI), 20, X(SAKAI), 144, 'lnr', { style: 'stroke-dasharray:3 3' }), txt(X(SAKAI), 16, t('sakai'), 'm s r'),
        s('circle', { cx: X(k), cy: Y(v), r: 6, class: 'fa' }), line(40, 144, 450, 144, 'ln'), txt(40, 162, t('hidari'), 's'), txt(450, 162, t('migi'), 'e s'), txt(40, 16, t('tate'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('seinou'), (v / 1e12).toFixed(1) + ' TFLOPS'), rd(t('wariai'), (v / PEAK * 100).toFixed(1) + '%', v / PEAK > .5 ? 'ok' : 'bad'), rd(t('rissoku'), t(BAND * k < PEAK ? 'hakobu' : 'keisan'))),
        msg(t(k < 1 ? 's_hakobu' : k > SAKAI ? 's_keisan' : 's_tochuu')));
      view.dataset.v = [k.toFixed(2), (v / 1e12).toFixed(1)].join(); if (!u) return;
      if (k > SAKAI) api.done(0); if (k < 1) api.done(1);
    }
    draw();
  });

  add('tiling', (el, t, api) => {
    let p = 3, u = 0; const view = h('div'), N = 1024, CACHE = 1024 * 1024;
    const T = () => Math.pow(2, p + 1);                  /* 16 〜 1024 */
    el.append(slider(t('tile'), 3, 9, 1, 3, v => Math.pow(2, +v + 1) + '×' + Math.pow(2, +v + 1), v => { p = +v; u = 1; draw(); }).el, view);
    function draw() {
      const tl = T(), flop = 2 * Math.pow(N, 3), baito = 2 * Math.pow(N, 3) / tl * 4, kyoudo = flop / baito;
      const hitsuyou = 3 * tl * tl * 4, hairu = hitsuyou <= CACHE;
      const jikan = hairu ? Math.max(flop / PEAK, baito / BAND) : Math.max(flop / PEAK, (2 * Math.pow(N, 3) / 16 * 4) / BAND);
      const g = svg(480, 130, { 'data-fit': 1, 'aria-label': t('aria') }), W = v => Math.min(400, v / (2 * Math.pow(N, 3) / 16 * 4) * 400);
      g.append(s('rect', { x: 40, y: 34, width: Math.max(2, W(baito)), height: 26, class: hairu ? 'fg' : 'fr' }), txt(40, 28, t('hakobu2'), 's'),
        s('rect', { x: 40, y: 78, width: Math.max(2, Math.min(410, hitsuyou / CACHE * 200)), height: 20, class: hairu ? 'fa' : 'fr' }),
        line(240, 70, 240, 104, 'lnr'), txt(244, 68, t('cache'), 's r'), txt(40, 72, t('hitsuyou'), 's'), txt(40, 122, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('ryou'), baito >= 1e9 ? (baito / 1e9).toFixed(2) + ' GB' : Math.round(baito / 1e6) + ' MB'), rd(t('kyoudo'), kyoudo.toFixed(0)), rd(t('jikan'), Math.round(jikan * 1e6) + ' µs', jikan < 6e-5 ? 'ok' : 'bad')),
        msg(t(!hairu ? 's_hairanai' : kyoudo > SAKAI ? 's_juubun' : 's_mada')));
      view.dataset.v = [tl, (baito / 1e9).toFixed(1), kyoudo.toFixed(0), hairu].join(); if (!u) return;
      if (hairu && kyoudo > SAKAI) api.done(0); if (!hairu) api.done(1);
    }
    draw();
  });

  add('llmbatch', (el, t, api) => {
    let bi = 0, u = 0; const view = h('div'), W = 14e9, PARA = 7e9;    /* 14GBの重み、70億パラメータ */
    const B = () => Math.pow(2, bi);
    el.append(slider(t('batch'), 0, 8, 1, 0, v => Math.pow(2, +v) + t('nin'), v => { bi = +v; u = 1; draw(); }).el, view);
    function draw() {
      const b = B(), hakobu = W / BAND, keisan = b * 2 * PARA / PEAK, jikan = Math.max(hakobu, keisan), token = b / jikan;
      const g = svg(480, 120, { 'data-fit': 1, 'aria-label': t('aria') }), SC = 340 / Math.max(hakobu, keisan, .02);
      g.append(s('rect', { x: 100, y: 24, width: Math.max(2, hakobu * SC), height: 24, class: hakobu >= keisan ? 'fr' : 'fs' }), txt(96, 42, t('omomi'), 'e s'),
        s('rect', { x: 100, y: 60, width: Math.max(2, keisan * SC), height: 24, class: keisan > hakobu ? 'fr' : 'fs' }), txt(96, 78, t('keisan2'), 'e s'),
        txt(30, 108, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('ichimai'), (jikan * 1000).toFixed(1) + ' ms'), rd(t('byoukan'), Math.round(token) + t('tok'), token > 1000 ? 'ok' : ''), rd(t('rissoku'), t(keisan > hakobu ? 'keisan' : 'hakobu'))),
        msg(t(keisan > hakobu ? 's_keisan' : b === 1 ? 's_hitori' : 's_matome')));
      view.dataset.v = [b, (jikan * 1000).toFixed(1), Math.round(token)].join(); if (!u) return;
      if (b >= 4 && keisan <= hakobu) api.done(0); if (keisan > hakobu) api.done(1);
    }
    draw();
  });
})();
