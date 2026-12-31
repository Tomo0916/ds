/* 技術の紹介「線をつながずに、電気を送る」 */
(() => {
  const { add, h, s, svg, txt, box, line, path, slider, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);
  const KETU = (ky, zu) => Math.pow(1 / (1 + Math.pow(Math.sqrt(ky * ky + zu * zu) / 20, 2)), 1.5);
  const KOU = k => (k * k * 12) / (1 + k * k * 12) * 0.85;

  add('coil', (el, t, api) => {
    let ky = 5, zu = 0, u = 0; const view = h('div');
    el.append(slider(t('kyori'), 2, 24, 1, 5, v => v + ' mm', v => { ky = +v; u = 1; draw(); }).el,
      slider(t('zure'), 0, 24, 1, 0, v => v + ' mm', v => { zu = +v; u = 1; draw(); }).el, view);
    function draw() {
      const k = KETU(ky, zu), e = KOU(k), netsu = Math.round(10 * (1 - e) * 10) / 10;
      const g = svg(480, 212, { 'data-fit': 1, 'aria-label': t('aria') });
      const Y1 = 120, Y2 = Y1 - 30 - ky * 2.6, X1 = 150, X2 = X1 + zu * 2.2;
      g.append(box(X1 - 60, Y1, 120, 16, 'bxa', 3), txt(X1, Y1 + 13, t('okuru'), 'm s'),
        box(X2 - 60, Y2 - 16, 120, 16, 'bxb', 3), txt(X2, Y2 - 3, t('ukeru'), 'm s'));
      for (let i = -2; i <= 2; i++) { const x = X1 + i * 26;
        g.append(path('M' + x + ' ' + Y1 + 'C' + (x - 14) + ' ' + ((Y1 + Y2) / 2) + ',' + (X2 + i * 26 + 14) + ' ' + ((Y1 + Y2) / 2) + ',' + (X2 + i * 26) + ' ' + Y2, k > 0.6 ? 'lna' : 'lng', { style: 'fill:none;opacity:' + (0.25 + k * 0.75) })); }
      const W = v => Math.max(4, v * 240);
      g.append(txt(20, 160, t('ketsugou') + '：' + k.toFixed(2), 's'),
        txt(20, 182, t('kouritsu'), 's'), box(120, 168, W(e), 18, e > 0.7 ? 'bxa' : 'bxr', 3), txt(126 + W(e), 182, Math.round(e * 100) + '%', 's'),
        txt(20, 206, t('netsu') + '：' + netsu + ' W（' + t('tenW') + '）', 's' + (netsu > 3 ? ' r' : '')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('ketsugou'), k.toFixed(2)), rd(t('kouritsu'), Math.round(e * 100) + '%', e > 0.7 ? 'ok' : 'bad'), rd(t('netsu'), netsu + ' W', netsu > 3 ? 'bad' : '')),
        msg(t(e > 0.74 ? 's_yoi' : e > 0.6 ? 's_chuu' : 's_warui')));
      view.dataset.v = [ky, zu, Math.round(e * 100)].join(); if (!u) return;
      if (e < 0.6) api.done(0); if (ky <= 3 && zu === 0) api.done(1);
    }
    draw();
  });

  add('talkback', (el, t, api) => {
    const M = [['m0', 1.0], ['m1', 1.6], ['m2', 0.5], ['m3', 0]];
    let i = 0, u = 0; const view = h('div'), mita = new Set([0]);
    el.append(h('div', { class: 'row' }, pick(M.map((x, j) => [String(j), t(x[0])]), '0', v => { i = +v; u = 1; mita.add(i); draw(); }).el), view);
    function draw() {
      const [na, bai] = M[i];
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria') });
      let d = '';
      for (let x = 0; x <= 440; x += 2) { const t2 = x / 440 * 12, ampl = 20 * (x > 180 && x < 330 ? bai || 0.15 : 1);
        d += (d ? 'L' : 'M') + (20 + x) + ' ' + (60 - Math.sin(t2 * Math.PI) * ampl).toFixed(1); }
      g.append(txt(20, 28, t('nami'), 's'), path(d, 'lna', { style: 'fill:none;stroke-width:1.6' }),
        line(200, 24, 200, 96, 'lng', { style: 'stroke-dasharray:3 3' }), line(350, 24, 350, 96, 'lng', { style: 'stroke-dasharray:3 3' }),
        txt(275, 112, t('kokode'), 'm s g'),
        txt(20, 144, t('imi') + '：' + t(na), 's ac'),
        txt(20, 170, t('setsumei'), 's'), txt(20, 192, t('setsumei2'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('message'), t(na)), rd(t('sousa'), t(bai > 1 ? 'fuyasu' : bai > 0 ? 'herasu' : 'tomeru')), rd(t('tsutawaru'), t('hai'), 'ok')),
        msg(t('s_' + na)));
      view.dataset.v = [na, bai].join(); if (!u) return;
      if (i === 3) api.done(0); if (mita.size >= 4) api.done(1);
    }
    draw();
  });

  add('fod', (el, t, api) => {
    let kin = 0, shikii = 0.5, u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['0', t('nashi')], ['1', t('ari')]], '0', v => { kin = +v; u = 1; draw(); }).el,
      ), slider(t('shikii'), 0.2, 2, 0.1, 0.5, v => (+v).toFixed(1) + ' W', v => { shikii = +v; u = 1; draw(); }).el, view);
    function draw() {
      const okutta = 10, uketa = kin ? 7.2 : 7.8, sa = Math.round((okutta - uketa) * 10) / 10;
      const futsuu = 2.2, kabun = Math.round((sa - futsuu) * 10) / 10;
      const tomeru = kabun >= shikii;
      const g = svg(480, 192, { 'data-fit': 1, 'aria-label': t('aria') });
      const W = v => Math.max(4, v * 26);
      g.append(txt(20, 34, t('okutta'), 's'), box(140, 20, W(okutta), 20, 'bxa', 3), txt(146 + W(okutta), 34, okutta + ' W', 's'),
        txt(20, 70, t('uketa'), 's'), box(140, 56, W(uketa), 20, 'bxb', 3), txt(146 + W(uketa), 70, uketa + ' W', 's'),
        txt(20, 106, t('sa'), 's'), box(140, 92, W(sa), 20, kabun >= shikii ? 'bxr' : 'bxg', 3), txt(146 + W(sa), 106, sa + ' W', 's'),
        txt(20, 134, t('kabun') + '：' + kabun.toFixed(1) + ' W　' + t('shikii') + '：' + shikii.toFixed(1) + ' W', 's'),
        txt(20, 160, t('handan') + '：' + t(tomeru ? 'tomeru' : 'tsuzukeru'), 's' + (tomeru ? ' r' : ' ac')),
        txt(20, 186, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kinzoku'), t(kin ? 'ari' : 'nashi')), rd(t('kabun'), kabun.toFixed(1) + ' W', kabun > 0.4 ? 'bad' : ''), rd(t('handan'), t(tomeru ? 'tomeru' : 'tsuzukeru'), tomeru ? 'bad' : 'ok')),
        msg(t(kin && tomeru ? 's_kenchi' : kin ? 's_minogashi' : 's_futsuu')));
      view.dataset.v = [kin, shikii, tomeru ? 1 : 0].join(); if (!u) return;
      if (kin && tomeru) api.done(0); if (kin && !tomeru) api.done(1);
    }
    draw();
  });
})();
