/* 技術の紹介「形を、小さな三角形に分ける」 */
(() => {
  const { add, h, s, svg, txt, box, line, path, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);
  const HONTO = 2 * Math.log(2);
  const yuugen = n => { let v = 0; for (let i = 0; i < n; i++) { const c = (i + 0.5) / n; v += (1 / n) / (1 - 0.5 * c); } return v; };

  add('mesh', (el, t, api) => {
    let k = 0, u = 0; const N = [1, 2, 4, 8, 16, 32, 64], view = h('div');
    el.append(slider(t('yousosuu'), 0, 6, 1, 0, v => N[+v] + t('ko'), v => { k = +v; u = 1; draw(); }).el, view);
    function draw() {
      const n = N[k], v = yuugen(n), gosa = Math.abs(v - HONTO) / HONTO * 100;
      const g = svg(480, 180, { 'data-fit': 1, 'aria-label': t('aria') });
      /* 先細りの棒を、n個に分ける */
      const X0 = 30, W = 400, H = v => 60 * (1 - 0.5 * v);
      for (let i = 0; i < Math.min(n, 64); i++) { const x = X0 + i * W / n, w = W / n, c = (i + 0.5) / n, hh = H(c) * 0.9;
        g.append(s('rect', { x: x + 0.5, y: 70 - hh / 2, width: Math.max(1, w - 1), height: hh, rx: 1, class: 'bxa' })); }
      g.append(path(`M${X0} ${70 - H(0) / 2}L${X0 + W} ${70 - H(1) / 2}`, 'lng', { style: 'fill:none' }),
        path(`M${X0} ${70 + H(0) / 2}L${X0 + W} ${70 + H(1) / 2}`, 'lng', { style: 'fill:none' }),
        txt(30, 24, t('bou'), 's'), txt(440, 74, t('hiku'), 'e s g'));
      /* 誤差の棒 */
      const bw = Math.min(290, Math.max(2, gosa / 4 * 290));
      g.append(txt(30, 126, t('gosa'), 's'), box(110, 112, bw, 20, gosa > 1 ? 'bxr' : 'bxa'), txt(118 + bw, 128, gosa.toFixed(3) + '%', 's'),
        txt(30, 158, t('setsumei'), 's'), txt(30, 176, t('setsumei2'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('yousosuu'), n + t('ko')), rd(t('keisan'), v.toFixed(5)), rd(t('gosa'), gosa.toFixed(3) + '%', gosa > 1 ? 'bad' : 'ok')),
        msg(t(n === 1 ? 's_arai' : n <= 4 ? 's_chuu' : 's_komakai')));
      view.dataset.v = [n, gosa.toFixed(3)].join(); if (!u) return;
      if (n >= 32) api.done(0); if (n === 1) api.done(1);
    }
    draw();
  });

  add('sparse', (el, t, api) => {
    let n = 6, u = 0; const view = h('div');
    el.append(slider(t('setten'), 4, 16, 2, 6, v => v + t('ko'), v => { n = +v; u = 1; draw(); }).el, view);
    function draw() {
      let hizero = 0; const cell = Math.min(18, 300 / n);
      const g = svg(480, 190, { 'data-fit': 1, 'aria-label': t('aria') });
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const aru = Math.abs(i - j) <= 1;
        if (aru) hizero++;
        g.append(s('rect', { x: 150 + j * cell, y: 20 + i * cell, width: cell - 1, height: cell - 1, rx: 1, class: aru ? 'fa' : 'fs' })); }
      const zero = (1 - hizero / (n * n)) * 100;
      /* 節点の列 */
      for (let i = 0; i < n; i++) { const x = 20 + i * Math.min(16, 110 / n);
        g.append(s('circle', { cx: x, cy: 150, r: 4, class: 'fa' }));
        if (i) g.append(line(x - Math.min(16, 110 / n) + 4, 150, x - 4, 150, 'lna')); }
      g.append(txt(20, 140, t('setten'), 's'), txt(150, 14, t('gyouretsu'), 's'),
        txt(20, 176, t('setsumei'), 's'), txt(20, 190, t('setsumei2'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('setten'), n + t('ko')), rd(t('hizero'), hizero + t('ko')), rd(t('zero'), zero.toFixed(0) + '%', zero > 60 ? 'ok' : '')),
        msg(t(n <= 6 ? 's_chiisai' : n <= 12 ? 's_chuu' : 's_ookii')));
      view.dataset.v = [n, hizero].join(); if (!u) return;
      if (n >= 14) api.done(0); if (n <= 4) api.done(1);
    }
    draw();
  });

  add('stress', (el, t, api) => {
    const M = [['arai', 4, 1.9], ['chuu', 8, 2.5], ['komakai', 16, 2.9], ['tekiou', 16, 3.0]];
    let i = 0, u = 0; const view = h('div'), mita = new Set([0]);
    el.append(h('div', { class: 'row' }, pick(M.map((m, k) => [String(k), t(m[0])]), '0', v => { i = +v; u = 1; mita.add(i); draw(); }).el), view);
    function draw() {
      const [na, bun, kt] = M[i], tekiou = na === 'tekiou';
      const g = svg(480, 190, { 'data-fit': 1, 'aria-label': t('aria') });
      const X0 = 120, Y0 = 20, W = 240, H = 140, cx = X0 + W / 2, cy = Y0 + H / 2, R = 30;
      g.append(box(X0, Y0, W, H, 'bx'));
      for (let a = 0; a <= bun; a++) { const x = X0 + a * W / bun; g.append(line(x, Y0, x, Y0 + H, 'lng')); }
      for (let b = 0; b <= Math.round(bun * 0.6); b++) { const y = Y0 + b * H / Math.round(bun * 0.6); g.append(line(X0, y, X0 + W, y, 'lng')); }
      if (tekiou) for (let a = 0; a < 12; a++) { const th = a * Math.PI / 6;
        g.append(line(cx + Math.cos(th) * R, cy + Math.sin(th) * R, cx + Math.cos(th) * (R + 22), cy + Math.sin(th) * (R + 22), 'lna')); 
        g.append(s('circle', { cx: cx + Math.cos(th) * (R + 8), cy: cy + Math.sin(th) * (R + 8), r: 2, class: 'fa' })); }
      g.append(s('circle', { cx, cy, r: R, class: 'fk' }), s('circle', { cx, cy, r: R, class: 'lnr', style: 'fill:none' }),
        txt(cx, cy + 5, t('ana'), 'm s g'),
        txt(40, Y0 + H / 2 + 5, t('hiku'), 's g'), txt(440, Y0 + H / 2 + 5, t('hiku'), 'e s g'),
        txt(cx, Y0 - 6, t(tekiou ? 'z_tekiou' : 'z_ichiyou'), 'm s' + (tekiou ? ' ac' : ' g')),
        txt(120, 176, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('mesh2'), t(na)), rd(t('kt'), kt.toFixed(1) + t('bai'), kt >= 2.9 ? 'ok' : 'bad'), rd(t('honto'), '3.0' + t('bai'))),
        msg(t('s_' + na)));
      view.dataset.v = [na, kt].join(); if (!u) return;
      if (i === 3) api.done(0); if (mita.size >= 4) api.done(1);
    }
    draw();
  });
})();
