/* 技術の紹介「ダムの水を、いつ出すか」 */
(() => {
  const { add, h, s, svg, txt, line, path, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);
  const YOU = 1000, KAWA = 300, TSUNE = 100, HAJIME = 700;
  const ame = (t, furu) => furu ? 100 + 500 * Math.pow(Math.max(0, 1 - Math.abs(t - 12) / 6), 2) : 100;
  function sim(mokuhyou, furu, hajimeru) {
    let mizu = HAJIME, saidai = 0, kin = 0; const lv = [], ds = [];
    for (let t = 0; t < 24; t++) {
      const inn = ame(t, furu);
      let dasu = (hajimeru === undefined || t >= hajimeru) ? Math.min(KAWA, Math.max(TSUNE, inn + (mizu - mokuhyou) / 2)) : TSUNE;
      mizu += inn - dasu;
      if (mizu > YOU) { kin += mizu - YOU; dasu += mizu - YOU; mizu = YOU; }
      mizu = Math.max(0, mizu); saidai = Math.max(saidai, dasu); lv.push(mizu); ds.push(dasu);
    }
    return { saidai, kin, nokori: mizu, lv, ds };
  }
  function chart(t, r) {
    const g = svg(480, 180, { 'data-fit': 1, 'aria-label': t('aria') }), X = i => 44 + i / 23 * 410, YL = v => 110 - v / YOU * 86, YD = v => 158 - v / 700 * 34;
    let a = '', b = ''; r.lv.forEach((v, i) => a += (a ? 'L' : 'M') + X(i).toFixed(1) + ' ' + YL(v).toFixed(1));
    r.ds.forEach((v, i) => b += (b ? 'L' : 'M') + X(i).toFixed(1) + ' ' + YD(v).toFixed(1));
    g.append(line(44, YL(YOU), 458, YL(YOU), 'lnr'), txt(40, YL(YOU) + 4, t('mansui'), 'e s r'), path(a, 'lnb', { style: 'fill:none;stroke-width:2.4' }),
      line(44, YD(KAWA), 458, YD(KAWA), 'lnr', { style: 'stroke-dasharray:3 3' }), txt(40, YD(KAWA) + 4, t('genkai'), 'e s r'), path(b, 'lng', { style: 'fill:none;stroke-width:2' }),
      txt(44, 14, t('aosen'), 's bl'), txt(44, 128, t('midorisen'), 's'), txt(44, 176, '0' + t('ji'), 's'), txt(458, 176, '24' + t('ji'), 'e s'));
    return g;
  }
  add('damrun', (el, t, api) => {
    let m = 800, furu = 1, u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['1', t('ame')], ['0', t('hare')]], '1', v => { furu = +v; u = 1; draw(); }).el),
      slider(t('mokuhyou'), 200, 900, 50, 800, v => v, v => { m = +v; u = 1; draw(); }).el, view);
    function draw() {
      const r = sim(m, furu);
      view.replaceChildren(chart(t, r), h('div', { class: 'read' }, rd(t('saidai'), Math.round(r.saidai), r.saidai > KAWA ? 'bad' : 'ok'), rd(t('kinkyuu'), Math.round(r.kin), r.kin ? 'bad' : 'ok'), rd(t('nokori'), Math.round(r.nokori), r.nokori < 400 ? 'bad' : 'ok')),
        msg(t(!furu ? (r.nokori < 400 ? 's_karaburi' : 's_hare') : r.kin ? 's_kinkyuu' : 's_osamatta')));
      view.dataset.v = [furu, m, Math.round(r.saidai), Math.round(r.kin), Math.round(r.nokori)].join(); if (!u) return;
      if (furu && r.kin === 0) api.done(0); if (!furu && r.nokori < 400) api.done(1);
    }
    draw();
  });

  add('damwhen', (el, t, api) => {
    let st = 10, u = 0; const view = h('div');
    el.append(slider(t('itsu'), 0, 16, 1, 10, v => v + t('ji'), v => { st = +v; u = 1; draw(); }).el, view);
    function draw() {
      const r = sim(300, 1, st);
      view.replaceChildren(chart(t, r), h('div', { class: 'read' }, rd(t('saidai'), Math.round(r.saidai), r.saidai > KAWA ? 'bad' : 'ok'), rd(t('kinkyuu'), Math.round(r.kin), r.kin ? 'bad' : 'ok')),
        msg(t(st <= 4 ? 's_hayai' : r.kin ? 's_osoi' : 's_mani')));
      view.dataset.v = [st, Math.round(r.saidai), Math.round(r.kin)].join(); if (!u) return;
      if (r.kin > 0) api.done(0); if (st <= 4 && r.kin === 0) api.done(1);
    }
    draw();
  });

  add('damcost', (el, t, api) => {
    let p = 50, u = 0; const view = h('div'), SAGERU = 400, HIGAI = 1200;
    el.append(slider(t('atari'), 10, 95, 5, 50, v => v + '%', v => { p = +v; u = 1; draw(); }).el, view);
    function draw() {
      const q = p / 100, sage = (1 - q) * SAGERU, sagenai = q * HIGAI;
      const g = svg(480, 120, { 'data-fit': 1, 'aria-label': t('aria') }), W = v => Math.max(2, v / HIGAI * 330);
      g.append(txt(110, 44, t('sageru'), 'e s'), s('rect', { x: 120, y: 28, width: W(sage), height: 22, class: sage < sagenai ? 'fg' : 'fr' }), txt(124 + W(sage), 44, Math.round(sage), 's'),
        txt(110, 86, t('sagenai'), 'e s'), s('rect', { x: 120, y: 70, width: W(sagenai), height: 22, class: sagenai < sage ? 'fg' : 'fr' }), txt(124 + W(sagenai), 86, Math.round(sagenai), 's'),
        txt(30, 112, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('erabu'), t(sage < sagenai ? 'sageru' : 'sagenai'), 'ok'), rd(t('sakai'), Math.round(SAGERU / (SAGERU + HIGAI) * 100) + '%')),
        msg(t(sage < sagenai ? 's_sageru' : 's_sagenai')));
      view.dataset.v = [p, Math.round(sage), Math.round(sagenai)].join(); if (!u) return;
      if (sage < sagenai) api.done(0); if (sagenai < sage) api.done(1);
    }
    draw();
  });
})();
