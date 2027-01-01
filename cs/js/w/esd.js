/* 技術紹介「静電気で、壊れる」 */
(() => {
  const { add, h, s, svg, txt, box, line, slider, pick, btn, arrow} = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('taiden', (el, t, api) => {
    const A = { carpet: [35000, 1500], vinyl: [12000, 250], desk: [6000, 100], bag: [20000, 1200] };
    const CLASS = [[250, 'c0b'], [500, 'c1a'], [2000, 'c1c'], [4000, 'c2']];
    let act = 'carpet', shitsu = 20, ci = 1, u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick(Object.keys(A).map(k => [k, t(k)]), 'carpet', v => { act = v; u = 1; draw(); }).el),
      slider(t('shitsu'), 10, 90, 5, 20, v => v + ' %', v => { shitsu = +v; u = 1; draw(); }).el,
      h('div', { class: 'row' }, pick(CLASS.map(([v, k]) => [k, t(k)]), 'c1a', v => { ci = CLASS.findIndex(c => c[1] === v); u = 1; draw(); }).el), view);
    function draw() {
      const [kawaki, shimeri] = A[act];
      const r = Math.min(1, Math.max(0, (shitsu - 17.5) / (77.5 - 17.5)));
      const v = Math.round(Math.exp(Math.log(kawaki) + (Math.log(shimeri) - Math.log(kawaki)) * r) / 10) * 10;
      const taiatsu = CLASS[ci][0], abunai = v > taiatsu;
      const g = svg(480, 190, { 'data-fit': 1, 'aria-label': t('aria') });
      const X = x => 30 + Math.log10(Math.max(50, x) / 50) / Math.log10(40000 / 50) * 410;
      g.append(txt(20, 26, t('jiku'), 's'), line(30, 96, 460, 96, 'ln'));
      [100, 1000, 10000].forEach(p => g.append(line(X(p), 92, X(p), 100, 'ln'), txt(X(p), 116, p.toLocaleString() + ' V', 'm s g')));
      g.append(box(X(taiatsu) - 2, 58, 4, 36, 'bxk'), txt(X(taiatsu), 52, t('taiatsu'), 'm s'),
        box(X(v) - 3, 74, 6, 42, abunai ? 'bxr' : 'bxg', 2), txt(X(v), 140, t('ima') + ' ' + v.toLocaleString() + ' V', 'm s' + (abunai ? ' r' : ' ac')),
        txt(20, 168, t(abunai ? 'kowareru' : 'daijoubu'), 's' + (abunai ? ' r' : ' ac')),
        txt(20, 186, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('taidenatsu'), v.toLocaleString() + ' V', abunai ? 'bad' : 'ok'), rd(t('taiatsu'), taiatsu.toLocaleString() + ' V'), rd(t('kekka'), t(abunai ? 'ng' : 'ok2'), abunai ? 'bad' : 'ok')),
        msg(t(abunai ? (shitsu >= 60 ? 's_shimeri' : 's_abunai') : 's_anzen')));
      view.dataset.v = [act, shitsu, taiatsu, v].join(); if (!u) return;
      if (!abunai) api.done(0); if (shitsu >= 65 && abunai) api.done(1);
    }
    draw();
  });

  add('hbm', (el, t, api) => {
    const C = 100e-12, R = 1500;
    let v = 2000, u = 0; const view = h('div');
    el.append(slider(t('denatsu'), 250, 8000, 250, 2000, x => (+x).toLocaleString() + ' V', x => { v = +x; u = 1; draw(); }).el, view);
    function draw() {
      const i = v / R, q = C * v, e = .5 * C * v * v;
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 26, t('jiku2'), 's'),
        box(30, 44, 96, 44, 'bxb', 5), txt(78, 62, t('hito'), 'm s'), txt(78, 80, '100 pF', 'm s g'),
        arrow(128, 66, 160, 66, 'arr'),
        box(160, 44, 96, 44, 'bxs', 5), txt(208, 62, t('teikou'), 'm s'), txt(208, 80, '1500 Ω', 'm s g'),
        arrow(258, 66, 290, 66, 'arr'),
        box(290, 44, 120, 44, 'bxa', 5), txt(350, 70, t('buhin'), 'm s'));
      const X = x => 40 + x / 60 * 380, Y = y => 180 - y / Math.max(1, i) * 62;
      let d = 'M' + X(0) + ' ' + Y(0);
      for (let x = 0; x <= 60; x += 1.5) { const y = x < 6 ? i * x / 6 : i * Math.exp(-(x - 6) / 20); d += 'L' + X(x).toFixed(1) + ' ' + Y(y).toFixed(1); }
      g.append(txt(20, 112, t('nagare'), 's'), line(40, 180, 430, 180, 'ln'),
        s('path', { d, class: 'lnr', style: 'fill:none;stroke-width:2.4' }),
        txt(X(6), 196, '6 ns', 'm s g'), txt(X(50), 196, '50 ns', 'm s g'),
        txt(40, 130, t('peak') + ' ' + i.toFixed(2) + ' A', 's r'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('peak'), i.toFixed(2) + ' A', i > 1 ? 'bad' : ''), rd(t('denka'), (q * 1e9).toFixed(0) + ' nC'), rd(t('energy'), (e * 1e6).toFixed(0) + ' µJ')),
        msg(t(v <= 1000 ? 's_hikui' : v >= 6000 ? 's_takai' : 's_futsuu')));
      view.dataset.v = [v, i.toFixed(2)].join(); if (!u) return;
      if (v >= 6000) api.done(0); if (v <= 500) api.done(1);
    }
    draw();
  });

  add('hogo', (el, t, api) => {
    let v = 1.8, u = 0; const view = h('div');
    el.append(slider(t('nyuuryoku'), -2, 12, .2, 1.8, x => (+x).toFixed(1) + ' V', x => { v = +x; u = 1; draw(); }).el, view);
    function draw() {
      const VDD = 3.3, ue = v > VDD + .6, shita = v < -.6, nagareru = ue || shita;
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 26, t('jiku3'), 's'),
        line(40, 60, 440, 60, 'ln'), txt(20, 56, t('dendou'), 's g'),
        line(40, 176, 440, 176, 'ln'), txt(20, 172, t('gnd'), 's g'),
        line(120, 118, 200, 118, 'ln'), txt(74, 122, t('ashi'), 's'),
        box(300, 96, 120, 44, 'bxs', 5), txt(360, 122, t('nakami'), 'm s'),
        arrow(202, 118, 298, 118, 'arr'));
      g.append(box(186, 66, 28, 46, ue ? 'bxr' : 'bxs', 3), txt(200, 94, ue ? '▲' : '△', 'm s' + (ue ? ' r' : ' g')),
        box(186, 124, 28, 46, shita ? 'bxr' : 'bxs', 3), txt(200, 152, shita ? '▼' : '▽', 'm s' + (shita ? ' r' : ' g')));
      g.append(txt(230, 60, t('ue') + ' ' + (VDD + .6).toFixed(1) + ' V', 's g'), txt(230, 172, t('shita') + ' −0.6 V', 's g'),
        txt(20, 196, t(nagareru ? 'nigasu' : 'tsuujou'), 's' + (nagareru ? ' r' : ' ac')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('nyuuryoku'), v.toFixed(1) + ' V'), rd(t('hogo2'), t(nagareru ? 'on' : 'off'), nagareru ? 'bad' : 'ok'), rd(t('nakami2'), t(nagareru ? 'mamoru' : 'sonomama'))),
        msg(t(ue ? 's_ue' : shita ? 's_shita' : 's_futsuu')));
      view.dataset.v = [v.toFixed(1), ue ? 'u' : shita ? 's' : 'n'].join(); if (!u) return;
      if (ue) api.done(0); if (shita) api.done(1);
    }
    draw();
  });
})();
