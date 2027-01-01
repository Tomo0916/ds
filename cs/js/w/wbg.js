/* 技術紹介「小さい充電器が、熱くならないわけ」 */
(() => {
  const { add, h, s, svg, txt, box, line, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);
  const MAT = { si: { ec: 3e5, eg: 1.12, lam: 1.5 }, sic: { ec: 2.2e6, eg: 3.26, lam: 4.9 }, gan: { ec: 2.0e6, eg: 3.45, lam: 1.3 } };

  add('atsusa', (el, t, api) => {
    let v = 600, m = 'si', u = 0; const view = h('div');
    el.append(slider(t('taiatsu'), 200, 1700, 100, 600, x => x + 'V', x => { v = +x; u = 1; draw(); }).el,
      h('div', { class: 'row' }, pick([['si', t('si')], ['sic', t('sic')], ['gan', t('gan')]], 'si', x => { m = x; u = 1; draw(); }).el), view);
    function draw() {
      const um = v / MAT[m].ec * 1e4, siUm = v / MAT.si.ec * 1e4, hi = um / siUm;
      const g = svg(480, 170, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 20, t('jiku'), 's'));
      const w = x => Math.max(3, Math.min(300, x / 60 * 300));
      [['si', 46], [m, 96]].forEach(([k, y], i) => { const a = v / MAT[k].ec * 1e4;
        g.append(txt(24, y + 4, t(k), 's'), box(140, y - 10, w(a), 20, k === 'si' ? 'bxr' : 'bxg', 3), txt(146 + w(a), y + 4, a.toFixed(1) + ' um', 's')); });
      g.append(txt(24, 136, t('hiritsu') + '：' + hi.toFixed(2), 's' + (hi < 0.5 ? ' ac' : ' g')),
        txt(24, 164, t(m === 'si' ? 'h_si' : 'h_wbg'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('atsusa2'), um.toFixed(1) + ' um', hi < 0.5 ? 'ok' : 'bad'), rd(t('hiritsu'), hi.toFixed(2))),
        msg(t('s_' + m)));
      view.dataset.v = [v, m, um.toFixed(1)].join(); if (!u) return;
      if (m === 'si') api.done(0); if (m !== 'si') api.done(1);
    }
    draw();
  });

  add('shuhasu', (el, t, api) => {
    let khz = 20, m = 'si', u = 0; const view = h('div');
    el.append(slider(t('shu'), 20, 500, 10, 20, x => x + ' kHz', x => { khz = +x; u = 1; draw(); }).el,
      h('div', { class: 'row' }, pick([['si', t('si')], ['sic', t('sic')], ['gan', t('gan')]], 'si', x => { m = x; u = 1; draw(); }).el), view);
    function draw() {
      const ookisa = 20 / khz, muri = m === 'si' && khz > 20;
      const g = svg(480, 180, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 20, t('jiku2'), 's'));
      const side = Math.max(8, Math.sqrt(ookisa) * 80);
      g.append(box(40, 34, 80, 80, 'bx', 4), txt(80, 126, '20 kHz', 'm s g'),
        box(240, 34 + (80 - side), side, side, muri ? 'bxr' : 'bxg', 4), txt(240 + side / 2, 126, khz + ' kHz', 'm s'),
        txt(24, 152, t('ookisa') + '：' + (ookisa * 100).toFixed(0) + '%', 's' + (muri ? ' r' : ' ac')),
        txt(24, 176, t(muri ? 'h_muri' : m === 'si' ? 'h_si20' : 'h_ok'), 's' + (muri ? ' r' : ' g')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('ookisa'), (ookisa * 100).toFixed(0) + '%'), rd(t('zairyou'), t(m), muri ? 'bad' : 'ok')),
        msg(t(muri ? 's_muri' : m === 'si' ? 's_si' : 's_wbg')));
      view.dataset.v = [khz, m, muri].join(); if (!u) return;
      if (muri) api.done(0); if (m !== 'si' && khz >= 200) api.done(1);
    }
    draw();
  });

  add('nigasu', (el, t, api) => {
    let w = 20, m = 'sic', u = 0; const view = h('div');
    el.append(slider(t('hatsunetsu'), 5, 100, 5, 20, x => x + 'W', x => { w = +x; u = 1; draw(); }).el,
      h('div', { class: 'row' }, pick([['si', t('si')], ['sic', t('sic')], ['gan', t('gan')]], 'sic', x => { m = x; u = 1; draw(); }).el), view);
    function draw() {
      const joushou = w / MAT[m].lam * 1.2, atsui = joushou > 40;
      const g = svg(480, 170, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 20, t('jiku3'), 's'),
        txt(24, 48, t('netsudendo') + '：' + MAT[m].lam + ' W/cm･K', 's'),
        txt(24, 78, t('hatsunetsu') + '：' + w + ' W', 's g'));
      const bw = Math.max(3, Math.min(300, joushou / 90 * 300));
      g.append(txt(24, 112, t('joushou'), 's'), box(140, 98, bw, 20, atsui ? 'bxr' : 'bxg', 3), txt(146 + bw, 112, joushou.toFixed(0) + t('do'), 's' + (atsui ? ' r' : '')),
        txt(24, 146, t(m === 'sic' ? 'h_sic' : m === 'gan' ? 'h_gan' : 'h_si2'), 's g'),
        txt(24, 168, t('chu'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('zairyou'), t(m)), rd(t('joushou'), joushou.toFixed(0) + t('do'), atsui ? 'bad' : 'ok')),
        msg(t('n_' + m)));
      view.dataset.v = [w, m, joushou.toFixed(0)].join(); if (!u) return;
      if (m === 'gan') api.done(0); if (m === 'sic') api.done(1);
    }
    draw();
  });
})();
