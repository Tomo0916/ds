/* 技術の紹介「電圧で、水門を開く」 */
(() => {
  const { add, h, s, svg, txt, box, line, path, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);
  const SS = 0.06, VT = 0.4;

  add('mosgate', (el, t, api) => {
    let vg = 0, u = 0; const view = h('div');
    el.append(slider(t('gate'), 0, 0.8, 0.05, 0, v => (+v).toFixed(2) + ' V', v => { vg = +v; u = 1; draw(); }).el, view);
    function draw() {
      const on = vg >= VT, cur = on ? Math.pow(vg - VT, 2) * 100 : Math.pow(10, -(VT - vg) / SS) * 0.4;
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria') });
      /* 断面図 */
      g.append(box(40, 70, 400, 44, 'bxs'), txt(240, 108, t('handoutai'), 'm s g'),
        box(60, 70, 80, 30, 'bxb'), txt(100, 90, t('source'), 'm s'),
        box(340, 70, 80, 30, 'bxb'), txt(380, 90, t('drain'), 'm s'),
        box(160, 44, 160, 20, on ? 'bxa' : 'bx'), txt(240, 59, t('gate2') + ' ' + vg.toFixed(2) + 'V', 'm s' + (on ? ' ac' : '')),
        line(160, 68, 320, 68, 'lnr', { style: 'stroke-width:3' }), txt(240, 36, t('zetsuen'), 'm s r'));
      if (on) g.append(box(160, 70, 160, 10, 'bxa'), txt(240, 130, t('michi'), 'm s ac'));
      else g.append(txt(240, 130, t('nashi'), 'm s g'));
      /* 電流の曲線 */
      const X = v => 30 + v / 0.8 * 400, Y = v => 190 - Math.min(1, Math.log10(Math.max(v, 1e-6) / 1e-6) / 8) * 48;
      let p = ''; for (let v = 0; v <= 0.8; v += 0.02) { const c = v >= VT ? Math.pow(v - VT, 2) * 100 : Math.pow(10, -(VT - v) / SS) * 0.4; p += (p ? 'L' : 'M') + X(v).toFixed(1) + ' ' + Y(c).toFixed(1); }
      g.append(path(p, 'lna', { style: 'fill:none;stroke-width:2' }), line(X(VT), 140, X(VT), 192, 'lng', { style: 'stroke-dasharray:3 3' }), txt(X(VT), 152, t('shikii'), 'm s g'),
        txt(30, 148, t('denryuu'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('gate'), vg.toFixed(2) + ' V'), rd(t('joutai'), t(on ? 'on' : 'off'), on ? 'ok' : ''), rd(t('denryuu'), cur < 1 ? cur.toFixed(3) : cur.toFixed(0), on ? 'ok' : 'bad')),
        msg(t(vg < 0.2 ? 's_off' : vg < VT ? 's_chikai' : 's_on')));
      view.dataset.v = [vg.toFixed(2), on ? 1 : 0].join(); if (!u) return;
      if (vg >= 0.7) api.done(0); if (vg > 0.2 && vg < VT) api.done(1);
    }
    draw();
  });

  add('leak', (el, t, api) => {
    let vt = 0.4, u = 0; const view = h('div');
    el.append(slider(t('shikii'), 0.15, 0.6, 0.05, 0.4, v => (+v).toFixed(2) + ' V', v => { vt = +v; u = 1; draw(); }).el, view);
    function draw() {
      const hayasa = Math.pow(0.8 - vt, 2) / Math.pow(0.4, 2), more2 = Math.pow(10, -(vt - 0.4) / SS);
      const g = svg(480, 180, { 'data-fit': 1, 'aria-label': t('aria') });
      const W = v => Math.max(3, Math.min(300, v));
      g.append(txt(20, 44, t('hayasa'), 's'), box(160, 30, W(hayasa * 100), 24, 'bxa'), txt(168 + W(hayasa * 100), 48, hayasa.toFixed(2) + t('bai'), 's'),
        txt(20, 94, t('more'), 's'), box(160, 80, W(Math.log10(Math.max(more2, 0.01)) * 60 + 60), 24, more2 > 50 ? 'bxr' : 'bxa'),
        txt(168 + W(Math.log10(Math.max(more2, 0.01)) * 60 + 60), 98, (more2 < 10 ? more2.toFixed(1) : Math.round(more2).toLocaleString()) + t('bai'), 's'),
        txt(20, 134, t('setsumei'), 's'), txt(20, 154, t('setsumei2'), 's'), txt(20, 174, t('setsumei3'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('shikii'), vt.toFixed(2) + ' V'), rd(t('hayasa'), hayasa.toFixed(2) + t('bai'), hayasa > 1 ? 'ok' : ''), rd(t('more'), (more2 < 10 ? more2.toFixed(1) : Math.round(more2).toLocaleString()) + t('bai'), more2 > 50 ? 'bad' : 'ok')),
        msg(t(vt <= 0.25 ? 's_hikui' : vt >= 0.55 ? 's_takai' : 's_chuu')));
      view.dataset.v = [vt.toFixed(2), Math.round(more2)].join(); if (!u) return;
      if (vt <= 0.2) api.done(0); if (vt >= 0.55) api.done(1);
    }
    draw();
  });

  add('finfet', (el, t, api) => {
    const K = [['heimen', 1], ['fin', 3], ['gaa', 4]];
    let i = 0, u = 0; const view = h('div'), mita = new Set([0]);
    el.append(h('div', { class: 'row' }, pick(K.map((k, j) => [String(j), t(k[0])]), '0', v => { i = +v; u = 1; mita.add(i); draw(); }).el), view);
    function draw() {
      const [na, men] = K[i], kiki = men / 4 * 100;
      const g = svg(480, 190, { 'data-fit': 1, 'aria-label': t('aria') });
      const cx = 240, cy = 80;
      if (na === 'heimen') { g.append(box(cx - 90, cy, 180, 40, 'bxs'), txt(cx, cy + 26, t('channel'), 'm s g'), box(cx - 90, cy - 20, 180, 16, 'bxa'), txt(cx, cy - 8, t('gate3'), 'm s')); }
      if (na === 'fin') { g.append(box(cx - 24, cy - 40, 48, 80, 'bxs'), txt(cx, cy + 56, t('channel'), 'm s g'),
        box(cx - 44, cy - 54, 88, 16, 'bxa'), box(cx - 44, cy - 54, 16, 94, 'bxa'), box(cx + 28, cy - 54, 16, 94, 'bxa'), txt(cx, cy - 42, t('gate3'), 'm s')); }
      if (na === 'gaa') { for (let k2 = 0; k2 < 3; k2++) { const y = cy - 36 + k2 * 30;
        g.append(box(cx - 60, y, 120, 14, 'bxs'), box(cx - 70, y - 6, 140, 26, 'bxa'), box(cx - 60, y, 120, 14, 'bxs')); }
        g.append(txt(cx, cy + 70, t('channel'), 'm s g'), txt(cx + 110, cy - 30, t('gate3'), 's')); }
      g.append(txt(20, 24, t('danmen'), 's'),
        txt(20, 150, t('men') + '：' + men + t('mensuu'), 's'), box(20, 158, kiki / 100 * 440, 16, men >= 3 ? 'bxa' : 'bxk'),
        txt(20, 186, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kouzou'), t(na)), rd(t('men'), men + t('mensuu')), rd(t('kiki'), Math.round(kiki) + '%', men >= 3 ? 'ok' : 'bad')),
        msg(t('s_' + na)));
      view.dataset.v = [na, men].join(); if (!u) return;
      if (i === 2) api.done(0); if (mita.size >= 3) api.done(1);
    }
    draw();
  });
})();
