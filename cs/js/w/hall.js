/* 技術の紹介「音が、部屋に残る」：ホールの音響設計 */
(() => {
  const { add, h, svg, txt, box, line, path, slider, pick, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);
  const V = 1680, KIHON = 37.8;

  add('rt60', (el, t, api) => {
    let hito = 0, curtain = 0, u = 0; const view = h('div');
    el.append(slider(t('hito'), 0, 300, 50, 0, v => v + t('nin'), v => { hito = +v; u = 1; draw(); }).el,
      slider(t('curtain'), 0, 150, 25, 0, v => v + ' m²', v => { curtain = +v; u = 1; draw(); }).el, view);
    function draw() {
      const A = KIHON + hito * .45 + curtain * .6, T = .161 * V / A;
      const YOUTO = [['studio', .3], ['kyoushitsu', .6], ['gekijou', 1.2], ['hall', 2.0]];
      const chikai = YOUTO.reduce((a, b) => Math.abs(T - a[1]) <= Math.abs(T - b[1]) ? a : b);
      const kyoushitsu = Math.abs(T - 1.2) < .15;
      const g = svg(480, 160, { 'data-fit': 1, 'aria-label': t('aria') });
      const X = s => 40 + Math.log10(s / .2) / Math.log10(40) * 400;
      g.append(line(40, 92, 440, 92, 'ln'));
      YOUTO.forEach(([k, s]) => g.append(line(X(s), 78, X(s), 92, 'lng'), txt(X(s), 72, t(k), 'm s'), txt(X(s), 108, s + t('byou'), 'm s')));
      const XT = Math.min(X(Math.min(8, T)), 436);
      g.append(box(XT - 7, 36, 14, 14, kyoushitsu ? 'bxa' : 'bxr'), txt(Math.min(XT, 420), 30, T.toFixed(2) + t('byou'), 'm s' + (kyoushitsu ? ' ac' : ' r')),
        txt(40, 140, t('shiki'), 's'), txt(40, 156, t('shiki2'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kyuuon'), A.toFixed(0)), rd(t('zankyou'), T.toFixed(2) + t('byou'), kyoushitsu ? 'ok' : ''), rd(t('chikai'), t(chikai[0]))),
        msg(t(kyoushitsu ? 's_kyoushitsu' : T > 3 ? 's_nagai' : T < .5 ? 's_mijikai' : 's_ippan')));
      view.dataset.v = [hito, curtain, T.toFixed(2)].join(); if (!u) return;
      if (kyoushitsu) api.done(0); if (T > 4) api.done(1);
    }
    draw();
  });

  add('echogram', (el, t, api) => {
    const KYU = [.02, .1, .25, .5]; let k = 1, u = 0; const view = h('div');
    el.append(slider(t('kyuuonritsu'), 0, 3, 1, 1, i => (KYU[+i] * 100) + '%', i => { k = +i; u = 1; draw(); }).el, view);
    function draw() {
      const a = KYU[k], r = rng(21), ON = [];
      for (let i = 0; i < 120; i++) {
        const toki = 8 + Math.pow(r(), .7) * 900, kaisuu = Math.max(1, Math.round(toki / 45));
        ON.push([toki, Math.pow(1 - a, kaisuu) * (1 / (1 + toki / 120))]);
      }
      ON.sort((x, y) => x[0] - y[0]);
      const nokoru = ON.filter(([tk, lv]) => lv > .02 && tk > 300).length;
      const g = svg(480, 160, { 'data-fit': 1, 'aria-label': t('aria') });
      const X = ms => 40 + ms / 1000 * 400, Y = lv => 112 - Math.min(1, lv) * 86;
      g.append(line(40, 112, 440, 112, 'ln'), box(X(0) - 3, Y(1), 6, 112 - Y(1), 'bxa'), txt(44, 128, t('chokusetsu'), 's ac'),
        box(40, 112 - 86, X(50) - 40, 86, 'bxb'), txt(X(50) + 8, 34, t('shoki'), 's'));
      ON.forEach(([tk, lv]) => { if (lv < .01) return; g.append(line(X(tk), 112, X(tk), Y(lv), 'lns')); });
      g.append(txt(160, 128, '0 ms', 's'), txt(440, 128, '1000 ms', 'e s'), txt(40, 16, t('tate'), 's'), txt(40, 152, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kyuuonritsu'), (a * 100) + '%'), rd(t('nokoru'), nokoru + t('hon'), nokoru > 20 ? 'bad' : 'ok'), rd(t('inshou'), t(nokoru > 20 ? 'hibiku' : nokoru < 5 ? 'dead' : 'choudo'))),
        msg(t(nokoru > 20 ? 's_hibiku' : nokoru < 5 ? 's_dead' : 's_choudo')));
      view.dataset.v = [a, nokoru].join(); if (!u) return;
      if (nokoru > 20) api.done(0); if (nokoru < 5) api.done(1);
    }
    draw();
  });

  add('flutter', (el, t, api) => {
    let kakudo = 0, u = 0; const view = h('div');
    el.append(slider(t('kakudo'), 0, 12, 2, 0, v => v + '°', v => { kakudo = +v; u = 1; draw(); }).el, view);
    function draw() {
      const heiko = kakudo < 4;
      const g = svg(480, 170, { 'data-fit': 1, 'aria-label': t('aria') });
      /* 2枚の壁と、その間で跳ね返る音 */
      const y0 = 30, y1 = 140, kat = kakudo * 2.2;
      g.append(line(60, y0, 60 + kat, y1, 'ln', { style: 'stroke-width:3' }), line(420, y0, 420 - kat, y1, 'ln', { style: 'stroke-width:3' }));
      let x = 90, y = 50, vx = 1, vy = .03, p = 'M' + x + ' ' + y;
      for (let i = 0; i < 14; i++) {
        const kabe = vx > 0 ? 420 - kat * (y - y0) / (y1 - y0) : 60 + kat * (y - y0) / (y1 - y0);
        const dx = kabe - x, dy = dx / vx * vy; x = kabe; y += dy;
        if (y < y0 + 4 || y > y1 - 4) break;
        p += 'L' + x.toFixed(1) + ' ' + y.toFixed(1);
        vx = -vx; vy += kakudo / 100 * .9;      /* 傾きで角度がずれていく */
      }
      g.append(path(p, heiko ? 'lnr' : 'lna', { style: 'fill:none;stroke-width:1.6' }),
        txt(240, 164, t(heiko ? 'flutter' : 'chiru'), 'm s' + (heiko ? ' r' : ' ac')), txt(240, 20, t('ue'), 'm s'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kakudo'), kakudo + '°'), rd(t('oto'), t(heiko ? 'bibiri' : 'kirei'), heiko ? 'bad' : 'ok')),
        msg(t(heiko ? 's_heiko' : 's_katamuki')));
      view.dataset.v = [kakudo, heiko ? 'x' : 'o'].join(); if (!u) return;
      if (!heiko) api.done(0); if (kakudo === 0) api.done(1);
    }
    draw();
  });
})();
