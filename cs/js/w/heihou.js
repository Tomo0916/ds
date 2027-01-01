/* 講座「面積から、一辺を戻す」 */
(() => {
  const { add, h, svg, txt, box, line, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('menseki', (el, t, api) => {
    const A = [1, 2, 4, 9, 100];
    let a = 1, u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick(A.map(v => [String(v), String(v)]), '1', v => { a = +v; u = 1; draw(); }).el), view);
    function draw() {
      const s = Math.sqrt(a), g = svg(480, 212, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 18, t('jiku'), 's'));
      const P = 150 / 10, w = P * s, Y0 = 40, B = 150;
      g.append(box(20, Y0, B, B, 'bxs', 3), txt(24, Y0 + B + 16, t('waku'), 's g'));
      g.append(box(20, Y0 + (B - w), w, w, 'bxb', 3));
      g.append(txt(20 + w + 10, Y0 + B - w / 2 + 5, t('hen') + ' ' + s.toFixed(s === Math.round(s) ? 0 : 4), 's ac'));
      g.append(txt(230, 70, t('m_men') + ' ' + a, 's'), txt(230, 96, t('m_hen') + ' ' + s.toFixed(4), 's ac'));
      g.append(txt(230, 130, t('memo'), 's g'), txt(230, 152, t('memo2'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('m_men'), String(a)), rd(t('m_hen'), s.toFixed(4))),
        msg(t(a === 2 ? 's_ni' : a === 100 ? 's_hyaku' : a === 1 ? 's_ichi' : 's_seisuu')));
      view.dataset.v = [a, s.toFixed(4)].join(); if (!u) return;
      if (a === 2) api.done(0); if (a === 100) api.done(1);
    }
    draw();
  });

  add('heron', (el, t, api) => {
    let a = 2, n = 0, u = 0; const view = h('div');
    el.append(slider(t('kazu'), 2, 200, 1, 2, v => String(v), v => { a = +v; n = 0; u = 1; draw(); }).el,
      h('div', { class: 'row' }, ...[0, 1, 2, 3, 4].map(i => h('button', { type: 'button', class: 'sw', onclick: () => { n = i; u = 1; draw(); } }, (i + 1) + t('ho')))), view);
    function draw() {
      const ans = Math.sqrt(a), rows = []; let x = 1;
      for (let i = 0; i <= n; i++) { rows.push([i, x, a / x, (x + a / x) / 2]); x = (x + a / x) / 2; }
      const last = rows[rows.length - 1], kekka = last[3];
      const aa = ans.toFixed(10), kk = kekka.toFixed(10); let keta = 0;
      while (keta < 12 && aa[keta] === kk[keta]) keta++;
      const au = aa.slice(0, keta).replace('.', '').length;
      const g = svg(480, 96 + Math.min(4, n + 1) * 24, { 'data-fit': 1, 'aria-label': t('aria2') });
      g.append(txt(20, 18, t('jiku2'), 's'));
      g.append(txt(20, 42, t('h_ho'), 's g'), txt(130, 42, t('h_ate'), 's g'), txt(260, 42, t('h_watta'), 's g'), txt(400, 42, t('h_hei'), 's g'));
      const shown = rows.slice(-4);
      shown.forEach((r, i) => { const y = 66 + i * 24;
        g.append(txt(20, y, String(r[0] + 1), 's'), txt(130, y, r[1].toFixed(5), 's'), txt(260, y, r[2].toFixed(5), 's'), txt(400, y, r[3].toFixed(5), 's ac')); });
      const ly = 56 + shown.length * 24;
      g.append(line(20, ly, 460, ly, 'lns'));
      g.append(txt(20, ly + 22, t('h_hontou'), 's g'), txt(160, ly + 22, ans.toFixed(5), 's'), txt(280, ly + 22, t('h_au') + ' ' + au, 's ac'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('h_kekka'), kekka.toFixed(5)), rd(t('h_au'), String(au))),
        msg(t(n === 0 ? 's2_zero' : au >= 8 ? 's2_pittari' : au >= 4 ? 's2_hayai' : n >= 2 ? 's2_tooi' : 's2_tochuu')));
      view.dataset.v = [a, n, au].join(); if (!u) return;
      if (n >= 2) api.done(0); if (a >= 50) api.done(1);
    }
    draw();
  });

  add('yonbai', (el, t, api) => {
    let n = 100, u = 0; const view = h('div');
    el.append(slider(t('kosuu'), 1, 4, 1, 2, v => String(Math.pow(10, +v)), v => { n = Math.pow(10, +v); u = 1; draw(); }).el, view);
    function draw() {
      const sd = 10, se = sd / Math.sqrt(n), hitsuyou = n * 4;
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria3') });
      g.append(txt(20, 18, t('jiku3'), 's'));
      const X = 240, W = 200, sc = 200 / 10;
      g.append(line(X, 44, X, 116, 'lns'), txt(X, 38, t('y_hontou'), 'm s g'));
      g.append(box(X - se * sc, 58, se * sc * 2, 28, 'bxa', 3));
      g.append(txt(X, 108, t('y_haba') + ' ' + (se * 2).toFixed(2), 'm s ac'));
      g.append(txt(20, 76, t('y_kosuu') + ' ' + n, 's'));
      g.append(txt(20, 146, t('y_ima') + ' ' + se.toFixed(3), 's'), txt(20, 170, t('y_han') + ' ' + hitsuyou, 's ac'));
      g.append(txt(20, 196, t('memo3'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('y_ima'), se.toFixed(3)), rd(t('y_han'), String(hitsuyou))),
        msg(t(n === 10000 ? 's3_man' : n === 10 ? 's3_sukunai' : n === 1000 ? 's3_sen' : 's3_hyaku')));
      view.dataset.v = [n, se.toFixed(3)].join(); if (!u) return;
      if (n >= 1000) api.done(0); if (n === 10) api.done(1);
    }
    draw();
  });
})();
