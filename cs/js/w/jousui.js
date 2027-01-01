/* 技術紹介「にごりを見て、薬の量を決める」 */
(() => {
  const { add, h, s, svg, txt, box, line, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('nigori', (el, t, api) => {
    let n = 100, u = 0; const view = h('div');
    el.append(slider(t('iri'), 30, 250, 10, 100, v => v + 'NTU', v => { n = +v; u = 1; draw(); }).el, view);
    function draw() {
      const deme = 2.5, bai = n / deme, lg = v => Math.log10(Math.max(0.5, v)) / Math.log10(500);
      const g = svg(480, 192, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 18, t('jiku'), 's'));
      const X = 130, W = 300;
      g.append(txt(20, 52, t('r_iri'), 's g'), box(X, 38, Math.max(3, W * lg(n)), 20, 'bxa', 3), txt(470, 52, n + 'NTU', 's e'));
      g.append(txt(20, 92, t('r_deme'), 's g'), box(X, 78, Math.max(3, W * lg(deme)), 20, 'bxg', 3), txt(470, 92, deme + 'NTU', 's e ac'));
      for (let i = 0; i <= 3; i++) { const x = X + W * Math.log10(Math.pow(10, i) / 0.5) / Math.log10(500);
        if (x <= X + W) g.append(line(x, 100, x, 105, 'lns'), txt(x, 118, Math.pow(10, i) + '', 'm s g')); }
      g.append(txt(20, 148, t('r_bai') + ' ' + bai.toFixed(0) + t('bun'), 's ac'));
      g.append(txt(20, 172, t('d_mokuhyou'), 's g'), txt(20, 190, t('memo'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('r_iri'), n + 'NTU'), rd(t('r_bai'), bai.toFixed(0) + t('bun'))),
        msg(t(n >= 200 ? 's_ooi' : n <= 50 ? 's_sukunai' : 's_futsuu')));
      view.dataset.v = [n, bai.toFixed(0)].join(); if (!u) return;
      if (n >= 200) api.done(0); if (n <= 50) api.done(1);
    }
    draw();
  });

  add('sakidori', (el, t, api) => {
    const D = { saki: [100, 0], ato: [100, 1], ryouhou: [88, 2] };
    let k = 'saki', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick(Object.keys(D).map(x => [x, t('k_' + x)]), 'saki', v => { k = v; u = 1; draw(); }).el), view);
    function draw() {
      const [kusuri, antei] = D[k];
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria2') });
      g.append(txt(20, 18, t('jiku2'), 's'));
      const X = 180, W = 250;
      g.append(txt(20, 52, t('r_kusuri'), 's g'), box(X, 38, W * kusuri / 100, 20, kusuri < 100 ? 'bxg' : 'bxa', 3), txt(470, 52, kusuri + '%', 's e ' + (kusuri < 100 ? 'ac' : '')));
      g.append(txt(20, 92, t('r_antei'), 's g'));
      for (let i = 0; i < 3; i++) g.append(box(X + i * 34, 78, 28, 20, i <= antei ? 'bxg' : 'bxs', 3));
      g.append(txt(20, 130, t('d_' + k), 's g'), txt(20, 152, t('d2_' + k), 's g'));
      g.append(txt(20, 196, t('memo2'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('r_kusuri'), kusuri + '%'), rd(t('r_antei'), (antei + 1) + ' / 3')),
        msg(t('s2_' + k)));
      view.dataset.v = [k, kusuri].join(); if (!u) return;
      if (k === 'ryouhou') api.done(0); if (k === 'ato') api.done(1);
    }
    draw();
  });

  add('todoku', (el, t, api) => {
    let hh = 4, u = 0; const view = h('div');
    el.append(slider(t('taizai'), 2, 6, 1, 4, v => v + t('ji'), v => { hh = +v; u = 1; draw(); }).el, view);
    function draw() {
      const g = svg(480, 196, { 'data-fit': 1, 'aria-label': t('aria3') });
      g.append(txt(20, 18, t('jiku3'), 's'));
      const X = 40, W = 400, Y = 70, SC = W / 8;
      g.append(line(X, Y + 30, X + W, Y + 30, 'lns'));
      for (let i = 0; i <= 8; i += 2) g.append(line(X + i * SC, Y + 30, X + i * SC, Y + 36, 'lns'), txt(X + i * SC, Y + 52, i + t('ji'), 'm s g'));
      g.append(box(X, Y, Math.max(4, hh * SC), 24, 'bxa', 3), txt(X + hh * SC / 2, Y + 17, t('naka'), 'm s'));
      g.append(line(X + hh * SC, Y - 14, X + hh * SC, Y + 30, 'lnr'), txt(X + hh * SC, Y - 20, t('deru'), 'm s r'));
      g.append(txt(20, 146, t('r_mae') + ' ' + hh + t('ji'), 's r'), txt(250, 146, t('r_yosoku'), 's ac'));
      g.append(txt(20, 172, t('d_yosoku'), 's g'), txt(20, 192, t('memo3'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('r_mae'), hh + t('ji'), 'r')),
        msg(t(hh >= 5 ? 's3_nagai' : hh <= 2 ? 's3_mijikai' : 's3_futsuu')));
      view.dataset.v = [hh].join(); if (!u) return;
      if (hh >= 5) api.done(0); if (hh <= 2) api.done(1);
    }
    draw();
  });
})();
