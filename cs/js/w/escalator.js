/* 技術紹介「段になったり、平らになったり」 */
(() => {
  const { add, h, s, svg, txt, box, line, path, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('stepflat', (el, t, api) => {
    let pos = 50, u = 0; const view = h('div');
    el.append(slider(t('ichi'), 0, 100, 1, 50, v => v + '%', v => { pos = +v; u = 1; draw(); }).el, view);
    function draw() {
      // 0-20% 乗り口（平ら） 20-80% 斜面（段） 80-100% 降り口（平ら）
      const naka = pos > 22 && pos < 78, sa = naka ? 26 : 0;
      const g = svg(480, 210, { 'data-fit': 1, 'aria-label': t('aria') });
      const X = p => 40 + p * 3.9, Yb = p => 160 - Math.min(Math.max(p - 20, 0), 60) * 1.6;
      // レール2本
      let r1 = '', r2 = '';
      for (let p = 0; p <= 100; p += 2) { r1 += (p ? 'L' : 'M') + X(p) + ' ' + (Yb(p) + 22); r2 += (p ? 'L' : 'M') + X(p) + ' ' + (Yb(p) + 22 + (p > 22 && p < 78 ? 26 : 0)); }
      g.append(txt(20, 26, t('rail'), 's'), path(r1, 'lnb', { style: 'fill:none;stroke-width:2', opacity: .5 }), path(r2, 'lnb', { style: 'fill:none;stroke-width:2', opacity: .5 }));
      // 踏み段3つ
      [-14, 0, 14].forEach((d, k) => {
        const p = Math.min(100, Math.max(0, pos + d)), naka2 = p > 22 && p < 78;
        const y = Yb(p), h2 = naka2 ? 30 : 8;
        g.append(box(X(p) - 22, y - h2, 44, h2 + 6, k === 1 ? 'bxa' : 'bxb', 3));
      });
      g.append(s('circle', { cx: X(pos) - 16, cy: Yb(pos) + 22, r: 5, class: 'fa' }),
        s('circle', { cx: X(pos) + 16, cy: Yb(pos) + 22 + sa, r: 5, class: 'fb' }),
        txt(20, 186, t(naka ? 'z_dan' : 'z_taira') , 's' + (naka ? '' : ' ac')),
        txt(20, 206, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('ichi'), pos + '%'), rd(t('katachi'), t(naka ? 'dan' : 'taira'))),
        msg(t(pos <= 22 ? 's_noriguchi' : pos >= 78 ? 's_origuchi' : 's_shamen')));
      view.dataset.v = [pos, naka ? 1 : 0].join(); if (!u) return;
      if (!naka) api.done(0); if (naka) api.done(1);
    }
    draw();
  });

  add('unsou', (el, t, api) => {
    const TBL = { 600: { 50: 3600, 65: 4400, 75: 4900 }, 800: { 50: 4800, 65: 5900, 75: 6600 }, 1000: { 50: 6000, 65: 7300, 75: 8200 } };
    let haba = 800, hay = 50, u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['600', t('w600')], ['800', t('w800')], ['1000', t('w1000')]], '800', v => { haba = +v; u = 1; draw(); }).el),
      h('div', { class: 'row' }, pick([['50', '0.50 m/s'], ['65', '0.65 m/s'], ['75', '0.75 m/s']], '50', v => { hay = +v; u = 1; draw(); }).el), view);
    function draw() {
      const key = hay;
      const n = TBL[haba][key];
      const g = svg(480, 190, { 'data-fit': 1, 'aria-label': t('aria') });
      const W = v => v / 8200 * 400;
      [[600, 'w600'], [800, 'w800'], [1000, 'w1000']].forEach(([w, lab], j) => {
        const y = 40 + j * 44, v = TBL[w][key], ima = w === haba;
        g.append(txt(20, y + 18, t(lab), 's' + (ima ? '' : ' g')), box(130, y, Math.max(3, W(v)), 24, ima ? 'bxa' : 'bx', 3),
          txt(138 + W(v), y + 17, v.toLocaleString('ja-JP') + t('nin'), 's' + (ima ? '' : ' g')));
      });
      g.append(txt(20, 26, t('jiku'), 's'), txt(20, 186, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('haba'), haba + ' mm'), rd(t('hayasa'), (key / 100).toFixed(2) + ' m/s'), rd(t('nouryoku'), n.toLocaleString('ja-JP') + t('nin'))),
        msg(t(key === 50 ? 's_osoi' : key === 65 ? 's_futsuu' : 's_hayai')));
      view.dataset.v = [haba, key, n].join(); if (!u) return;
      if (haba === 1000 && key === 75) api.done(0); if (haba === 600) api.done(1);
    }
    draw();
  });

  add('kakudo', (el, t, api) => {
    let kaku = 30, taka = 6, u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['30', '30°'], ['35', '35°']], '30', v => { kaku = +v; u = 1; draw(); }).el),
      slider(t('takasa'), 3, 9, 1, 6, v => v + ' m', v => { taka = +v; u = 1; draw(); }).el, view);
    function draw() {
      const rad = kaku * Math.PI / 180, suihei = taka / Math.tan(rad) + 4.8, naname = taka / Math.sin(rad);
      const dame = kaku === 35 && taka > 6;
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria') });
      const S = 17, x0 = 40, y0 = 160;
      const x1 = x0 + suihei * S, y1 = y0 - taka * S;
      g.append(line(x0, y0, x1, y0, 'ln'), line(x0, y0, x1, y1, dame ? 'lnr' : 'lna'),
        line(x1, y0, x1, y1, 'dash'),
        txt(x0 + 10, y0 + 20, t('nagasa') + ' ' + suihei.toFixed(1) + ' m', 's'),
        txt(x1 + 6, (y0 + y1) / 2, t('takasa') + ' ' + taka + ' m', 's'),
        txt(20, 26, t('jiku2'), 's'),
        txt(20, 180, t('naname') + '：' + naname.toFixed(1) + ' m', 's'),
        txt(20, 198, t(dame ? 'z_dame' : 'z_ok'), 's' + (dame ? ' r' : ' ac')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kakudo'), kaku + '°'), rd(t('nagasa'), suihei.toFixed(1) + ' m', kaku === 35 ? 'ok' : ''), rd(t('kijun'), t(dame ? 'dame' : 'ok'), dame ? 'bad' : 'ok')),
        msg(t(dame ? 's_dame' : kaku === 35 ? 's_35' : 's_30')));
      view.dataset.v = [kaku, taka, suihei.toFixed(1)].join(); if (!u) return;
      if (dame) api.done(0); if (kaku === 35 && !dame) api.done(1);
    }
    draw();
  });
})();
