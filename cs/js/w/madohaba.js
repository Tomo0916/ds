/* 講座「いつと、何ヘルツは、両立しない」 */
(() => {
  const { add, h, s, svg, txt, box, line, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('madonaga', (el, t, api) => {
    let ms = 25, u = 0; const view = h('div');
    el.append(slider(t('mado'), 5, 200, 5, 25, v => v + 'ms', v => { ms = +v; u = 1; draw(); }).el, view);
    function draw() {
      const hz = 1000 / ms, seki = ms * hz / 1000;
      const g = svg(480, 192, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 18, t('jiku'), 's'));
      const X = 180, W = 260;
      g.append(txt(20, 52, t('r_toki'), 's g'), box(X, 38, Math.max(3, W * ms / 200), 20, 'bxa', 3), txt(470, 52, ms + 'ms', 's e ac'));
      g.append(txt(20, 92, t('r_hz'), 's g'), box(X, 78, Math.max(3, W * Math.min(1, hz / 200)), 20, 'bxb', 3), txt(470, 92, hz.toFixed(0) + 'Hz', 's e ac'));
      g.append(txt(20, 124, t('r_seki') + ' ' + seki.toFixed(0), 's'));
      g.append(txt(20, 152, t('d_katahou'), 's g'), txt(20, 174, t('memo'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('r_toki'), ms + 'ms'), rd(t('r_hz'), hz.toFixed(0) + 'Hz')),
        msg(t(ms <= 15 ? 's_mijikai' : ms >= 120 ? 's_nagai' : 's_chuukan')));
      view.dataset.v = [ms, hz.toFixed(0)].join(); if (!u) return;
      if (ms <= 15) api.done(0); if (ms >= 120) api.done(1);
    }
    draw();
  });

  add('futatsune', (el, t, api) => {
    let k = 'mijikai', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['mijikai', t('k_mijikai')], ['nagai', t('k_nagai')]], 'mijikai', v => { k = v; u = 1; draw(); }).el), view);
    function draw() {
      const mij = k === 'mijikai', ms = mij ? 10 : 100, hz = 1000 / ms;
      const tokiOK = mij, hzOK = !mij;
      const g = svg(480, 208, { 'data-fit': 1, 'aria-label': t('aria2') });
      g.append(txt(20, 18, t('jiku2'), 's'));
      const X = 150, Y = 40, W = 240, H = 64;
      g.append(box(X, Y, W, H, 'bxs', 3), txt(20, Y + 20, t('q_toki'), 's g'), txt(20, Y + 40, '20ms ' + t('chigai'), 's g'));
      [0, 1].forEach(i => { const w = tokiOK ? 26 : 96, x = X + 40 + i * (tokiOK ? 80 : 30);
        g.append(box(x, Y + 20, w, 22, 'bxa', 3)); });
      g.append(txt(470, Y + 36, t(tokiOK ? 'wakaru' : 'kasanaru'), 's e ' + (tokiOK ? 'ac' : 'r')));
      const Y2 = 124;
      g.append(box(X, Y2, W, H, 'bxs', 3), txt(20, Y2 + 20, t('q_hz'), 's g'), txt(20, Y2 + 40, '20Hz ' + t('chigai'), 's g'));
      [0, 1].forEach(i => { const hh = hzOK ? 22 : 54, y = hzOK ? Y2 + 8 + i * 30 : Y2 + 6;
        g.append(box(X + 40 + i * 70, y, 60, hh, 'bxb', 3)); });
      g.append(txt(470, Y2 + 36, t(hzOK ? 'wakaru' : 'kasanaru'), 's e ' + (hzOK ? 'ac' : 'r')));
      g.append(txt(20, 204, t('memo2') + ' ' + ms + 'ms / ' + hz + 'Hz', 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('q_toki'), t(tokiOK ? 'wakaru' : 'kasanaru'), tokiOK ? 'ac' : 'r'), rd(t('q_hz'), t(hzOK ? 'wakaru' : 'kasanaru'), hzOK ? 'ac' : 'r')),
        msg(t(mij ? 's2_mijikai' : 's2_nagai')));
      view.dataset.v = [k, tokiOK ? 1 : 0, hzOK ? 1 : 0].join(); if (!u) return;
      if (!mij) api.done(0); else api.done(1);
    }
    draw();
  });

  add('hitsuyou', (el, t, api) => {
    let hz = 20, u = 0; const view = h('div');
    el.append(slider(t('hoshii'), 1, 100, 1, 20, v => v + 'Hz', v => { hz = +v; u = 1; draw(); }).el, view);
    function draw() {
      const ms = 1000 / hz;
      const g = svg(480, 180, { 'data-fit': 1, 'aria-label': t('aria3') });
      g.append(txt(20, 18, t('jiku3'), 's'));
      const X = 40, W = 400, SC = W / 1000;
      g.append(line(X, 80, X + W, 80, 'lns'));
      for (let i = 0; i <= 1000; i += 200) g.append(line(X + i * SC, 80, X + i * SC, 86, 'lns'), txt(X + i * SC, 102, i + 'ms', 'm s g'));
      g.append(box(X, 52, Math.max(3, Math.min(W, ms * SC)), 24, 'bxa', 3), txt(X + 6, 68, t('mado2'), 's'));
      g.append(txt(20, 132, t('r_ms') + ' ' + ms.toFixed(0) + 'ms', 's ac'), txt(250, 132, t('r_uchi'), 's g'));
      g.append(txt(20, 160, t('memo3'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('hoshii'), hz + 'Hz'), rd(t('r_ms'), ms.toFixed(0) + 'ms')),
        msg(t(hz <= 3 ? 's3_komakai' : hz >= 50 ? 's3_arai' : 's3_chuukan')));
      view.dataset.v = [hz, ms.toFixed(0)].join(); if (!u) return;
      if (hz <= 3) api.done(0); if (hz >= 50) api.done(1);
    }
    draw();
  });
})();
