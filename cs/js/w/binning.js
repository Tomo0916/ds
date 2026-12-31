/* 講座「同じ設計から、速いのと遅いのができる」：歩留まりとビニング */
(() => {
  const { add, h, svg, txt, box, line, path, slider, pick, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);
  const KEK = 0.001;

  add('waferyield', (el, t, api) => {
    const HEN = [4, 6, 8, 10, 14, 20, 26]; let k = 2, u = 0; const view = h('div');
    el.append(slider(t('hen'), 0, 6, 1, 2, i => HEN[+i] + ' mm', i => { k = +i; u = 1; draw(); }).el, view);
    function draw() {
      const hen = HEN[k], men = hen * hen, ritsu = Math.exp(-KEK * men);
      const toreru = Math.max(0, Math.floor(Math.PI * 150 * 150 / men - Math.PI * 300 / (hen * Math.SQRT2)));
      const tsukaeru = Math.floor(toreru * ritsu);
      const g = svg(480, 180, { 'data-fit': 1, 'aria-label': t('aria') });
      const R = 76, CX = 96, CY = 84, SC = R / 150;        /* ウェハを縮めて描く */
      const d = hen * SC, r2 = rng(7);
      g.append(path('M' + (CX - R) + ' ' + CY + 'a' + R + ' ' + R + ' 0 1 0 ' + (2 * R) + ' 0a' + R + ' ' + R + ' 0 1 0 ' + (-2 * R) + ' 0', 'ln', { style: 'fill:none' }));
      let n = 0, fu = 0;
      for (let x = CX - R; x < CX + R; x += d) for (let y = CY - R; y < CY + R; y += d) {
        if (Math.hypot(x + d / 2 - CX, y + d / 2 - CY) > R - d * .2) continue;
        n++; const warui = r2() > ritsu; if (warui) fu++;
        if (d >= 2.5) g.append(box(x + .5, y + .5, d - 1, d - 1, warui ? 'bxr' : 'bxa'));
      }
      g.append(txt(CX, CY + R + 16, t('wafer'), 'm s'),
        txt(220, 40, t('ritsu') + '  ' + (ritsu * 100).toFixed(1) + '%', 'b' + (ritsu < .6 ? ' r' : ' ac')),
        txt(220, 70, t('toreru') + '  ' + toreru.toLocaleString('ja-JP') + t('ko'), 's'),
        txt(220, 94, t('tsukaeru') + '  ' + tsukaeru.toLocaleString('ja-JP') + t('ko'), 's'),
        txt(220, 130, t('setsumei'), 's'), txt(220, 150, t('setsumei2'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('menseki'), men + ' mm²'), rd(t('ritsu'), (ritsu * 100).toFixed(1) + '%', ritsu < .6 ? 'bad' : 'ok'), rd(t('tsukaeru'), tsukaeru.toLocaleString('ja-JP') + t('ko'))),
        msg(t(ritsu < .6 ? 's_warui' : hen <= 4 ? 's_chiisai' : 's_ippan')));
      view.dataset.v = [hen, (ritsu * 100).toFixed(1)].join(); if (!u) return;
      if (ritsu < .6) api.done(0); if (hen <= 4) api.done(1);
    }
    draw();
  });

  add('binning', (el, t, api) => {
    /* 同じ設計のチップ100個。動く上限の周波数がばらつく */
    const r = rng(11), SPEED = [];
    for (let i = 0; i < 100; i++) { let s2 = 0; for (let j = 0; j < 4; j++) s2 += r(); SPEED.push(2.4 + (s2 / 4 - .5) * 2.4); }
    SPEED.sort((a, b) => b - a);
    let line0 = 3.0, u = 0; const view = h('div');
    el.append(slider(t('kijun'), 20, 36, 1, 30, v => (v / 10).toFixed(1) + ' GHz', v => { line0 = +v / 10; u = 1; draw(); }).el, view);
    function draw() {
      const jou = SPEED.filter(s2 => s2 >= line0).length, chuu = SPEED.filter(s2 => s2 >= line0 - .4 && s2 < line0).length, ge = 100 - jou - chuu;
      const g = svg(480, 170, { 'data-fit': 1, 'aria-label': t('aria') });
      const X = s2 => 40 + (s2 - 1.0) / 2.8 * 400;
      /* 速さの分布（ヒストグラム） */
      const bin = new Array(28).fill(0); SPEED.forEach(s2 => { const i = Math.floor((s2 - 1.0) / 0.1); if (i >= 0 && i < 28) bin[i]++; });
      const mx = Math.max(...bin);
      bin.forEach((c, i) => { const s2 = 1.0 + i * .1, hi = c / mx * 80;
        g.append(box(X(s2), 110 - hi, 13, hi, s2 >= line0 ? 'bxa' : s2 >= line0 - .4 ? 'bxb' : 'bx')); });
      g.append(line(40, 110, 440, 110, 'ln'), line(X(line0), 24, X(line0), 118, 'lnr', { style: 'stroke-width:2' }),
        txt(X(line0) + 6, 22, t('kijun2'), 's r'), txt(40, 128, '1.0 GHz', 's'), txt(440, 128, '3.8 GHz', 'e s'),
        txt(40, 152, t('jou') + ' ' + jou + t('ko') + '　' + t('chuu') + ' ' + chuu + t('ko') + '　' + t('ge') + ' ' + ge + t('ko'), 's'),
        txt(40, 16, t('tate'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('jou'), jou + t('ko'), jou <= 10 ? 'bad' : 'ok'), rd(t('chuu'), chuu + t('ko')), rd(t('ge'), ge + t('ko'))),
        msg(t(jou <= 10 ? 's_sukunai' : jou >= 60 ? 's_ooi' : 's_ippan')));
      view.dataset.v = [line0.toFixed(1), jou].join(); if (!u) return;
      if (jou <= 10) api.done(0); if (jou >= 60) api.done(1);
    }
    draw();
  });

  add('sparerow', (el, t, api) => {
    let yobi = 'ari', kekkan = 2, u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['nashi', t('nashi')], ['ari', t('ari')]], yobi, v => { yobi = v; u = 1; draw(); }).el),
      slider(t('kazu'), 0, 5, 1, 2, v => v + t('ko'), v => { kekkan = +v; u = 1; draw(); }).el, view);
    function draw() {
      const yobiKazu = yobi === 'ari' ? 2 : 0, sukueru = kekkan <= yobiKazu;
      const warui = []; const rr = rng(3); for (let i = 0; i < kekkan; i++) warui.push(Math.floor(rr() * 8));
      const g = svg(480, 190, { 'data-fit': 1, 'aria-label': t('aria') });
      for (let i = 0; i < 8; i++) {
        const y = 24 + i * 15, kowareta = warui.includes(i), naoru = kowareta && sukueru;
        g.append(box(60, y, 260, 12, kowareta ? (naoru ? 'bxb' : 'bxr') : 'bx'), txt(50, y + 10, t('gyou') + i, 'e s'));
        if (kowareta) g.append(txt(328, y + 10, naoru ? t('kirikae') : t('furyou'), 's' + (naoru ? '' : ' r')));
      }
      for (let i = 0; i < yobiKazu; i++) { const y = 24 + (8 + i) * 15 + 6;
        g.append(box(60, y, 260, 12, 'bxa'), txt(50, y + 10, t('yobi'), 'e s ac')); }
      g.append(txt(60, 186, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kekkan'), kekkan + t('ko')), rd(t('yobi'), yobiKazu + t('ko')), rd(t('kekka'), t(sukueru ? 'goukaku' : 'haiki'), sukueru ? 'ok' : 'bad')),
        msg(t(kekkan === 0 ? 's_nashi' : sukueru ? 's_sukueta' : 's_dame')));
      view.dataset.v = [yobi, kekkan, sukueru ? 'o' : 'x'].join(); if (!u) return;
      if (yobi === 'ari' && kekkan >= 1 && sukueru) api.done(0); if (!sukueru) api.done(1);
    }
    draw();
  });
})();
