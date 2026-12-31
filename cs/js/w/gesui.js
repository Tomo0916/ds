/* 技術の紹介「微生物に、ちょうどよく働いてもらう」：下水処理場 */
(() => {
  const { add, h, svg, txt, box, line, path, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);
  const RY = 1000, TANK = 4000;
  const shori = (sou, nyu = RY) => {
    const sanso = Math.max(0, sou * 1.2 - nyu / 100 * .6), hayasa = sanso / (sanso + 8), taizai = TANK / nyu;
    return (1 - Math.exp(-1.1 * hayasa * taizai)) * 100;
  };

  add('aeration', (el, t, api) => {
    let sou = 50, u = 0; const view = h('div');
    el.append(slider(t('soufuu'), 10, 100, 10, 50, v => v + '%', v => { sou = +v; u = 1; draw(); }).el, view);
    function draw() {
      const ritsu = shori(sou), den = sou * 11, ok = ritsu >= 95;
      const g = svg(480, 160, { 'data-fit': 1, 'aria-label': t('aria') });
      /* 処理率のバーと、電力のバー */
      const W = (v, max, w) => Math.max(2, v / max * w);
      g.append(txt(30, 34, t('shoriritsu'), 's'), box(30, 42, W(ritsu, 100, 300), 24, ok ? 'bxa' : 'bxr'),
        line(30 + 300 * .95, 36, 30 + 300 * .95, 72, 'lnr'), txt(30 + 300 * .95 + 4, 34, t('kijun'), 's r'),
        txt(30 + W(ritsu, 100, 300) + 6, 60, ritsu.toFixed(1) + '%', 's' + (ok ? ' ac' : ' r')),
        txt(30, 100, t('denryoku'), 's'), box(30, 108, W(den, 1100, 300), 24, 'bxb'), txt(30 + W(den, 1100, 300) + 6, 126, den.toFixed(0) + ' kW', 's'),
        txt(30, 152, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('shoriritsu'), ritsu.toFixed(1) + '%', ok ? 'ok' : 'bad'), rd(t('denryoku'), den.toFixed(0) + ' kW', sou >= 70 ? 'bad' : 'ok'), rd(t('kijun'), t(ok ? 'mitasu' : 'mitanai'), ok ? 'ok' : 'bad')),
        msg(t(!ok ? 's_tarinai' : sou >= 70 ? 's_ookii' : sou <= 20 ? 's_choudo' : 's_ippan')));
      view.dataset.v = [sou, ritsu.toFixed(1)].join(); if (!u) return;
      if (ok && sou <= 20) api.done(0); if (sou >= 90) api.done(1);
    }
    draw();
  });

  add('rainflow', (el, t, api) => {
    const M = ['nashi', 'touji', 'yohou'];
    let mode = 'nashi', u = 0; const view = h('div'), mita = new Set(['nashi']);
    el.append(h('div', { class: 'row' }, pick(M.map(k => [k, t(k)]), mode, v => { mode = v; u = 1; mita.add(v); draw(); }).el), view);
    function draw() {
      /* 雨で流入が2倍。対策で、流入のピークと微生物の量が変わる */
      const nyu = mode === 'yohou' ? RY * 1.25 : RY * 2, sou = mode === 'nashi' ? 50 : 100;
      const bairitsu = mode === 'yohou' ? 1.5 : 1;                 /* 先に微生物を増やしておいた分 */
      const ritsu = Math.min(99, shori(sou, nyu) * bairitsu * (mode === 'yohou' ? 1.08 : 1)), ok = ritsu >= 95;
      const g = svg(480, 170, { 'data-fit': 1, 'aria-label': t('aria') });
      const X = i => 40 + i / 48 * 400, Y = v => 92 - v / 2200 * 70;
      let p = ''; for (let i = 0; i <= 48; i++) {
        const ame = Math.exp(-Math.pow((i - 24) / 5, 2)), q = RY * (1 + ame * (mode === 'yohou' ? .25 : 1));
        p += (p ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(q).toFixed(1); }
      g.append(path(p, 'lnb', { style: 'fill:none;stroke-width:2' }), line(40, 92, 440, 92, 'ln'),
        txt(40, 110, t('ame'), 's'), txt(40, 16, t('tate'), 's'),
        box(30, 124, Math.max(2, ritsu / 100 * 300), 22, ok ? 'bxa' : 'bxr'),
        txt(30 + Math.max(2, ritsu / 100 * 300) + 6, 141, ritsu.toFixed(0) + '%', 's' + (ok ? ' ac' : ' r')),
        txt(30, 120, t('shoriritsu'), 's'), line(30 + 300 * .95, 120, 30 + 300 * .95, 150, 'lnr'), txt(30 + 300 * .95 + 4, 164, t('kijun'), 's r'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('taisaku'), t(mode)), rd(t('shoriritsu'), ritsu.toFixed(0) + '%', ok ? 'ok' : 'bad'), rd(t('mita'), mita.size + '/3')),
        msg(t('s_' + mode)));
      view.dataset.v = [mode, ritsu.toFixed(0)].join(); if (!u) return;
      if (mode === 'yohou' && ok) api.done(0); if (mita.size >= 3) api.done(1);
    }
    draw();
  });

  add('plantpower', (el, t, api) => {
    let saiteki = 0, u = 0; const view = h('div');
    el.append(slider(t('saiteki'), 0, 30, 5, 0, v => v + '%', v => { saiteki = +v; u = 1; draw(); }).el, view);
    function draw() {
      const sou = 560 * (1 - saiteki / 100), hoka = 440, goukei = sou + hoka;
      const en = goukei * 24 * 365 / 1000 * 20;                     /* 年間の電気代（万円、1kWh20円） */
      const g = svg(480, 140, { 'data-fit': 1, 'aria-label': t('aria') });
      const W = v => v / 1000 * 380;
      g.append(txt(30, 36, t('uchiwake'), 's'),
        box(30, 44, W(sou), 28, 'bxa'), txt(34, 62, t('soufuu') + ' ' + sou.toFixed(0) + ' kW', 's'),
        box(30 + W(sou), 44, W(hoka), 28, 'bx'), txt(30 + W(sou) + 6, 62, t('hoka'), 's'),
        txt(30, 100, t('goukei') + ' ' + goukei.toFixed(0) + ' kW', 'b'),
        txt(30, 126, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('soufuu'), sou.toFixed(0) + ' kW', saiteki > 0 ? 'ok' : ''), rd(t('goukei'), goukei.toFixed(0) + ' kW'), rd(t('nenkan'), en.toFixed(0) + t('manen'), saiteki >= 20 ? 'ok' : '')),
        msg(t(saiteki === 0 ? 's_zero' : saiteki >= 20 ? 's_ooi' : 's_ippan')));
      view.dataset.v = [saiteki, goukei.toFixed(0)].join(); if (!u) return;
      if (saiteki >= 20) api.done(0); if (saiteki === 0) api.done(1);
    }
    draw();
  });
})();
