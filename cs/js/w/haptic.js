/* 技術紹介「押した感じを、作る」 */
(() => {
  const { add, h, s, svg, txt, box, line, path, slider, pick, arrow} = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('actuator', (el, t, api) => {
    const A = { henshin: [60, 1, 300], kyoushin: [25, 175, 175], atsuden: [1, 1, 300] };
    let k = 'henshin', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['henshin', t('henshin')], ['kyoushin', t('kyoushin')], ['atsuden', t('atsuden')]], 'henshin', v => { k = v; u = 1; draw(); }).el), view);
    function draw() {
      const [tachi, f0, f1] = A[k], nokori = 80 - tachi * 2, dekiru = nokori > 0;
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria') });
      const X = ms => 30 + ms * 3.4;
      g.append(txt(20, 28, t('jiku'), 's'),
        box(X(0), 44, Math.max(3, X(tachi) - X(0)), 26, 'bxr', 3),
        box(X(tachi), 44, Math.max(3, dekiru ? nokori * 3.4 : 3), 26, dekiru ? 'bxa' : 'bxk', 3),
        dekiru ? box(X(tachi + nokori), 44, tachi * 3.4, 26, 'bxr', 3) : txt(X(tachi) + 10, 63, '', 's'),
        line(X(80), 38, X(80), 84, 'dash'), txt(X(80), 100, '80', 'm s'),
        txt(20, 130, t('tachiagari') + '：' + tachi + t('ms'), 's' + (tachi > 30 ? ' r' : ' ac')),
        txt(20, 154, t('shuuha') + '：' + (f0 === f1 ? f0 + ' Hz' : f0 + '〜' + f1 + ' Hz'), 's'),
        txt(20, 178, t(dekiru ? 'z_dekiru' : 'z_muri'), 's' + (dekiru ? ' ac' : ' r')),
        txt(20, 198, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('houshiki'), t(k)), rd(t('tachiagari'), tachi + t('ms'), tachi > 30 ? 'bad' : 'ok'), rd(t('kotsu'), t(dekiru ? 'dekiru' : 'muri'), dekiru ? 'ok' : 'bad')),
        msg(t('s_' + k)));
      view.dataset.v = [k, tachi, dekiru ? 1 : 0].join(); if (!u) return;
      if (k === 'henshin') api.done(0); if (k === 'atsuden') api.done(1);
    }
    draw();
  });

  add('okure', (el, t, api) => {
    let oku = 20, u = 0; const view = h('div');
    el.append(slider(t('okure'), 0, 200, 10, 20, v => v + t('ms'), v => { oku = +v; u = 1; draw(); }).el, view);
    function draw() {
      const ittai = oku <= 50, betsu = oku > 120;
      const g = svg(480, 190, { 'data-fit': 1, 'aria-label': t('aria') });
      const X = ms => 30 + ms * 2.0;
      g.append(txt(20, 28, t('jiku2'), 's'),
        line(X(0), 50, X(0), 96, 'lna'), txt(X(0) + 6, 44, t('fureta'), 's ac'),
        line(X(oku), 50, X(oku), 96, betsu ? 'lnr' : 'lnb'), txt(X(oku) + 6, 112, t('shindou'), 's' + (betsu ? ' r' : '')),
        arrow(X(0), 76, X(oku), 76, 'arr'),
        txt(20, 140, t('okure') + '：' + oku + t('ms'), 's' + (betsu ? ' r' : '')),
        txt(20, 164, t(ittai ? 'z_ittai' : betsu ? 'z_betsu' : 'z_chuu'), 's' + (ittai ? ' ac' : betsu ? ' r' : '')),
        txt(20, 186, t('setsumei2'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('okure'), oku + t('ms')), rd(t('kanji'), t(ittai ? 'ittai' : betsu ? 'betsu' : 'chuu'), ittai ? 'ok' : betsu ? 'bad' : '')),
        msg(t(ittai ? 's_hayai' : betsu ? 's_osoi' : 's_chuu')));
      view.dataset.v = [oku, ittai ? 1 : 0].join(); if (!u) return;
      if (betsu) api.done(0); if (oku <= 20) api.done(1);
    }
    draw();
  });

  add('hakei', (el, t, api) => {
    let nagasa = 40, brake = 1, u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['1', t('tomeru')], ['0', t('hanasu')]], '1', v => { brake = +v; u = 1; draw(); }).el),
      slider(t('nagasa'), 10, 200, 10, 40, v => v + t('ms'), v => { nagasa = +v; u = 1; draw(); }).el, view);
    function draw() {
      const shippo = brake ? 10 : 120, zentai = nagasa + shippo;
      const kotsu = zentai <= 80;
      const g = svg(480, 190, { 'data-fit': 1, 'aria-label': t('aria') });
      const X = ms => 30 + ms * 2.4, Y0 = 90;
      let d = '';
      for (let ms = 0; ms <= 175; ms += 1) {
        let a = 0;
        if (ms <= nagasa) a = 1; else a = Math.exp(-(ms - nagasa) / (shippo / 2.5));
        d += (ms ? 'L' : 'M') + X(ms).toFixed(1) + ' ' + (Y0 - Math.sin(ms / 3.2) * 34 * a).toFixed(1);
      }
      g.append(line(30, Y0, 450, Y0, 'ln'), path(d, 'lna', { style: 'fill:none;stroke-width:2' }),
        txt(20, 28, t('jiku3'), 's'),
        txt(20, 144, t('zentai') + '：' + zentai + t('ms'), 's' + (kotsu ? ' ac' : ' r')),
        txt(20, 166, t(kotsu ? 'z_kotsu' : 'z_buun'), 's' + (kotsu ? ' ac' : ' r')),
        txt(20, 186, t('setsumei3'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('tomekata'), t(brake ? 'tomeru' : 'hanasu')), rd(t('zentai'), zentai + t('ms'), kotsu ? 'ok' : 'bad'), rd(t('kanji2'), t(kotsu ? 'kotsu' : 'buun'), kotsu ? 'ok' : 'bad')),
        msg(t(!brake ? 's_hanasu' : kotsu ? 's_kotsu' : 's_nagai')));
      view.dataset.v = [brake, nagasa, zentai].join(); if (!u) return;
      if (!brake) api.done(0); if (brake && kotsu) api.done(1);
    }
    draw();
  });
})();
