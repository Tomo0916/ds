/* 技術紹介「部品をのせる板が、回路の一部になる」 */
(() => {
  const { add, h, s, svg, txt, box, line, path, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('modorimichi', (el, t, api) => {
    let e = 6, u = 0; const view = h('div');
    const HZ = v => v >= 6 ? Math.pow(10, v - 6) + 'MHz' : v >= 3 ? Math.pow(10, v - 3) + 'kHz' : Math.pow(10, v) + 'Hz';
    el.append(slider(t('shuu'), 0, 8, 1, 6, HZ, v => { e = +v; u = 1; draw(); }).el, view);
    function draw() {
      const hai = e >= 7 ? 1 : e <= 2 ? 0 : (e - 2) / 5;
      const hirogari = 160 * (1 - hai) + 12 * hai, loop = Math.round(hirogari * 0.6);
      const g = svg(480, 196, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 18, t('jiku'), 's'));
      const Y1 = 46, Y2 = 120, X1 = 70, X2 = 410;
      g.append(box(20, Y2, 440, 14, 'bxg', 2), txt(240, Y2 + 42, t('gnd'), 'm s g'));
      g.append(line(X1, Y1, X2, Y1, 'lna'), txt(240, Y1 - 10, t('shingou'), 'm s ac'));
      g.append(line(X1, Y1, X1, Y2, 'lns'), line(X2, Y1, X2, Y2, 'lns'));
      g.append(path(`M ${X1} ${Y2 + 7} C ${X1 - hirogari} ${Y2 + 7 + hirogari * 0.35}, ${X2 + hirogari} ${Y2 + 7 + hirogari * 0.35}, ${X2} ${Y2 + 7}`, 'lnb'));
      g.append(txt(20, Y1 + 36, t('loop') + ' ' + (hai > 0.8 ? t('chiisai') : hai < 0.2 ? t('ookii') : t('chuukan')), 's ' + (hai > 0.8 ? 'ac' : 'r')));
      g.append(txt(20, 192, t('memo'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('shuu'), HZ(e)), rd(t('loop'), hai > 0.8 ? t('chiisai') : hai < 0.2 ? t('ookii') : t('chuukan'))),
        msg(t(e <= 2 ? 's_dc' : e >= 7 ? 's_takai' : 's_tochuu')));
      view.dataset.v = [e, loop].join(); if (!u) return;
      if (e >= 7) api.done(0); if (e <= 2) api.done(1);
    }
    draw();
  });

  add('kireme', (el, t, api) => {
    const K = { nashi: [0, 1], ari: [1, 9], hashi: [1, 2] };
    let k = 'nashi', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick(Object.keys(K).map(x => [x, t('k_' + x)]), 'nashi', v => { k = v; u = 1; draw(); }).el), view);
    function draw() {
      const [kire, men] = K[k];
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria2') });
      g.append(txt(20, 18, t('jiku2'), 's'));
      const Y1 = 44, Y2 = 104, XM = 240;
      g.append(box(20, Y2, 440, 16, 'bxg', 2));
      if (kire) g.append(box(XM - 5, Y2 - 2, 10, 20, 'bxr', 1), txt(XM, Y2 + 36, t('kiru'), 'm s r'));
      g.append(line(60, Y1, 420, Y1, 'lna'), txt(240, Y1 - 10, t('shingou'), 'm s ac'));
      if (!kire) g.append(path(`M 60 ${Y2 + 8} L 420 ${Y2 + 8}`, 'lnb'));
      else if (k === 'ari') g.append(path(`M 60 ${Y2 + 8} L 150 ${Y2 + 8} C 150 ${Y2 + 66}, 330 ${Y2 + 66}, 330 ${Y2 + 8} L 420 ${Y2 + 8}`, 'lnb'));
      else g.append(path(`M 60 ${Y2 + 8} L 215 ${Y2 + 8} C 215 ${Y2 + 26}, 265 ${Y2 + 26}, 265 ${Y2 + 8} L 420 ${Y2 + 8}`, 'lnb'), box(XM - 22, Y2 - 22, 44, 16, 'bxa', 3), txt(XM, Y2 - 10, t('con'), 'm s'));
      g.append(txt(20, Y1 + 28, t('r_men') + ' ' + men + t('bai'), 's ' + (men > 3 ? 'r' : 'ac')));
      g.append(txt(20, 196, t('memo2'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('r_men'), men + t('bai'), men > 3 ? 'r' : 'ac')),
        msg(t('s2_' + k)));
      view.dataset.v = [k, men].join(); if (!u) return;
      if (k === 'ari') api.done(0); if (k === 'hashi') api.done(1);
    }
    draw();
  });

  add('hirogari', (el, t, api) => {
    let d = 3, u = 0; const view = h('div');
    el.append(slider(t('kyori'), 1, 20, 1, 3, v => v + t('bai2'), v => { d = +v; u = 1; draw(); }).el, view);
    function draw() {
      const wari = 2 / Math.PI * Math.atan(d) * 100;
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria3') });
      g.append(txt(20, 18, t('jiku3'), 's'));
      const XM = 240, Y0 = 120, SC = 9;
      const pts = []; for (let x = -22; x <= 22; x += 0.5) pts.push(`${XM + x * SC},${Y0 - 80 / (1 + x * x)}`);
      g.append(s('polyline', { points: pts.join(' '), class: 'lna', style: 'fill:none' }));
      g.append(line(20, Y0, 460, Y0, 'lns'));
      g.append(line(XM - d * SC, 34, XM - d * SC, Y0, 'dash'), line(XM + d * SC, 34, XM + d * SC, Y0, 'dash'));
      g.append(txt(XM, Y0 + 18, t('shinchoku'), 'm s g'));
      g.append(txt(20, 150, t('r_wari') + ' ' + wari.toFixed(0) + '%', 's ac'), txt(240, 150, t('r_haba') + ' ' + d + t('bai2'), 's'));
      g.append(txt(20, 176, t('d_juu'), 's g'), txt(20, 196, t('memo3'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('r_wari'), wari.toFixed(0) + '%')),
        msg(t(d >= 10 ? 's3_juu' : d >= 3 ? 's3_san' : 's3_ichi')));
      view.dataset.v = [d, wari.toFixed(0)].join(); if (!u) return;
      if (d >= 10) api.done(0); if (d <= 2) api.done(1);
    }
    draw();
  });
})();
