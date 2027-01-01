/* 講座「倍々にふえる、ということ」 */
(() => {
  const { add, h, svg, txt, box, line, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);
  const KETA = v => v >= 1e12 ? (v / 1e12).toFixed(0) + '兆' : v >= 1e8 ? (v / 1e8).toFixed(0) + '億' : v >= 1e4 ? (v / 1e4).toFixed(0) + '万' : String(Math.round(v));

  add('baibai', (el, t, api) => {
    let n = 4, u = 0; const view = h('div');
    el.append(slider(t('kai'), 0, 40, 1, 4, v => v + t('kaime'), v => { n = +v; u = 1; draw(); }).el, view);
    function draw() {
      const bai = Math.pow(2, n), tasu = 2 * n, keta = bai < 10 ? 1 : Math.floor(Math.log10(bai)) + 1;
      const g = svg(480, 196, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 18, t('jiku'), 's'));
      const X = 150, W = 290, lg = v => Math.log10(Math.max(1, v)) / 13;
      g.append(txt(20, 50, t('r_tasu'), 's g'), box(X, 36, Math.max(2, W * lg(tasu)), 20, 'bxb', 3), txt(470, 50, String(tasu), 's e'));
      g.append(txt(20, 88, t('r_bai'), 's g'), box(X, 74, Math.max(2, W * lg(bai)), 20, 'bxa', 3), txt(470, 88, KETA(bai), 's e ac'));
      for (let i = 0; i <= 12; i += 3) { const x = X + W * i / 13; g.append(line(x, 96, x, 101, 'lns'), txt(x, 114, '10^' + i, 'm s g')); }
      g.append(txt(20, 146, t('r_keta') + ' ' + keta, 's ac'), txt(240, 146, t('r_maru') + ' ' + bai.toLocaleString('en-US'), 's'));
      g.append(txt(20, 192, t('memo'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('r_bai'), KETA(bai)), rd(t('r_keta'), String(keta))),
        msg(t(n >= 38 ? 's_40' : n >= 30 ? 's_30' : n >= 20 ? 's_20' : n >= 10 ? 's_10' : 's_chiisai')));
      view.dataset.v = [n, bai].join(); if (!u) return;
      if (n >= 20) api.done(0); if (n <= 3) api.done(1);
    }
    draw();
  });

  add('nanakai', (el, t, api) => {
    let r = 8, u = 0; const view = h('div');
    el.append(slider(t('fueru'), 1, 20, 1, 8, v => v + '%', v => { r = +v; u = 1; draw(); }).el, view);
    function draw() {
      const sei = Math.log(2) / Math.log(1 + r / 100), ap = 72 / r, zure = Math.abs(ap - sei) / sei * 100;
      const g = svg(480, 180, { 'data-fit': 1, 'aria-label': t('aria2') });
      g.append(txt(20, 18, t('jiku2'), 's'));
      const X = 170, W = 260, mx = Math.max(sei, ap) * 1.25;
      [[t('r_sei'), sei, 'bxa'], [t('r_72'), ap, 'bxb']].forEach((row, i) => { const y = 48 + i * 34;
        g.append(txt(20, y, row[0], 's g'), box(X, y - 14, Math.max(3, W * row[1] / mx), 20, row[2], 3), txt(470, y, row[1].toFixed(1), 's e')); });
      g.append(txt(20, 124, t('r_zure') + ' ' + zure.toFixed(1) + '%', 's ' + (zure < 3 ? 'ac' : 'r')));
      g.append(txt(20, 150, t('d_hanni'), 's g'), txt(20, 174, t('memo2'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('r_sei'), sei.toFixed(1)), rd(t('r_72'), ap.toFixed(1))),
        msg(t(r <= 2 ? 's2_chiisai' : r >= 15 ? 's2_ookii' : r >= 6 && r <= 10 ? 's2_choudo' : 's2_sonota')));
      view.dataset.v = [r, sei.toFixed(2)].join(); if (!u) return;
      if (r >= 15) api.done(0); if (r <= 2) api.done(1);
    }
    draw();
  });

  add('machijikan', (el, t, api) => {
    let k = 'bai', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['onaji', t('k_onaji')], ['bai', t('k_bai')]], 'bai', v => { k = v; u = 1; draw(); }).el), view);
    function draw() {
      const bai = k === 'bai', W8 = [];
      for (let i = 0; i < 8; i++) W8.push(bai ? Math.pow(2, i) : 1);
      let goukei = 0, kai = 1;
      for (let i = 0; ; i++) { const w = bai ? Math.pow(2, i) : 1; if (goukei + w > 60) break; goukei += w; kai++; }
      const g = svg(480, 212, { 'data-fit': 1, 'aria-label': t('aria3') });
      g.append(txt(20, 18, t('jiku3'), 's'));
      const X = 120, W = 250, mx = 128;
      W8.forEach((w, i) => { const y = 38 + i * 18;
        g.append(txt(20, y + 4, (i + 1) + t('kaime2'), 's g'), box(X, y - 6, Math.max(3, W * w / mx), 12, 'bxa', 3), txt(470, y + 4, w + t('byou'), 's e')); });
      g.append(line(20, 180, 460, 180, 'lns'));
      g.append(txt(20, 200, t('r_kai') + ' ' + kai, 's ac'), txt(250, 200, t('r_gou') + ' ' + goukei + t('byou'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('r_kai'), String(kai)), rd(t('r_gou'), goukei + t('byou'))),
        msg(t(bai ? 's3_bai' : 's3_onaji')));
      view.dataset.v = [k, kai, goukei].join(); if (!u) return;
      if (bai) api.done(0); else api.done(1);
    }
    draw();
  });
})();
