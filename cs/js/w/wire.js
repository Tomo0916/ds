/* 技術の紹介「チップの大半は、配線でできている」 */
(() => {
  const { add, h, svg, txt, box, line, path, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);
  const K = 1.0, TB = 0.05;
  const chien = (L, n) => (n + 1) * K * Math.pow(L / (n + 1), 2) + n * TB;

  add('rcdelay', (el, t, api) => {
    let n = 0, u = 0; const view = h('div'); const L = 10;
    el.append(slider(t('chuukei'), 0, 80, 4, 0, v => v + t('ko'), v => { n = +v; u = 1; draw(); }).el, view);
    function draw() {
      const d = chien(L, n), best = Math.round(L * Math.sqrt(K / TB)) - 1, dbest = chien(L, best);
      const g = svg(480, 180, { 'data-fit': 1, 'aria-label': t('aria') });
      /* 配線と中継器 */
      g.append(line(30, 50, 450, 50, 'lna', { style: 'stroke-width:3' }));
      const miseru = Math.min(n, 20);
      for (let i = 1; i <= miseru; i++) { const x = 30 + (420 * i) / (miseru + 1);
        g.append(box(x - 5, 42, 10, 16, 'bxa')); }
      g.append(txt(30, 36, L + ' mm' + t('nohaisen'), 's'), n > 20 ? txt(450, 36, t('ichibu'), 'e s g') : txt(450, 36, '', 's'));
      /* 遅れの曲線 */
      const X = v => 30 + v / 80 * 400, Y = v => 160 - Math.min(1, v / 30) * 90;
      let p = ''; for (let k = 0; k <= 80; k += 2) p += (p ? 'L' : 'M') + X(k).toFixed(1) + ' ' + Y(chien(L, k)).toFixed(1);
      g.append(line(30, 160, 440, 160, 'ln'), path(p, 'lna', { style: 'fill:none;stroke-width:2' }),
        box(X(n) - 4, Y(d) - 4, 8, 8, 'bxa'), line(X(best), 80, X(best), 164, 'lng', { style: 'stroke-dasharray:3 3' }),
        txt(X(best), 78, t('saiteki'), 'm s g'), txt(30, 176, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('chuukei'), n + t('ko')), rd(t('okure'), d.toFixed(1) + ' ns', d < dbest * 1.1 ? 'ok' : 'bad'), rd(t('saiteki'), best + t('ko'))),
        msg(t(n === 0 ? 's_nashi' : d < dbest * 1.1 ? 's_best' : n > best ? 's_ooi' : 's_sukunai')));
      view.dataset.v = [n, d.toFixed(1)].join(); if (!u) return;
      if (d < dbest * 1.1) api.done(0); if (n >= 76) api.done(1);
    }
    draw();
  });

  add('layers', (el, t, api) => {
    const L = [['m1', 1, 'kyokusho'], ['m5', 3, 'chuukan'], ['m10', 9, 'chouKyori'], ['mtop', 20, 'denGen']];
    let i = 0, u = 0; const view = h('div'), mita = new Set([0]);
    el.append(h('div', { class: 'row' }, pick(L.map((l, k) => [String(k), t(l[0])]), '0', v => { i = +v; u = 1; mita.add(i); draw(); }).el), view);
    function draw() {
      const [na, futosa, youto] = L[i];
      const g = svg(480, 190, { 'data-fit': 1, 'aria-label': t('aria') });
      L.slice().reverse().forEach(([k, f], j) => { const y = 24 + j * 30, ima = k === na;
        g.append(box(40, y, 300, 22, ima ? 'bxa' : 'bx'));
        for (let x = 0; x < 300; x += Math.max(8, f * 2.5)) g.append(line(44 + x, y + 3, 44 + x, y + 19, ima ? 'lna' : 'lng', { style: 'stroke-width:' + Math.max(1, f / 4) }));
        g.append(txt(350, y + 16, t(k), 's' + (ima ? ' ac' : ' g'))); });
      g.append(box(40, 144, 300, 20, 'bx'), txt(190, 159, t('trans'), 'm s'),
        txt(40, 182, t('youto') + '：' + t(youto), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('sou'), t(na)), rd(t('futosa'), futosa + '×'), rd(t('youto'), t(youto))),
        msg(t('s_' + na)));
      view.dataset.v = [na].join(); if (!u) return;
      if (i === 3) api.done(0); if (mita.size >= 4) api.done(1);
    }
    draw();
  });

  add('movecost', (el, t, api) => {
    const E = [['keisan', 10], ['cache1', 20], ['cache2', 100], ['dram', 1500]];
    let i = 0, u = 0; const view = h('div'), mita = new Set([0]);
    el.append(h('div', { class: 'row' }, pick(E.map((e, k) => [String(k), t(e[0])]), '0', v => { i = +v; u = 1; mita.add(i); draw(); }).el), view);
    function draw() {
      const [na, pj] = E[i], bai = pj / 10;
      const g = svg(480, 180, { 'data-fit': 1, 'aria-label': t('aria') });
      E.forEach(([k, v], j) => { const y = 26 + j * 36, w = Math.log10(v) / Math.log10(2000) * 320;
        g.append(txt(10, y + 18, t(k), 's' + (k === na ? ' ac' : '')), box(120, y, Math.max(2, w), 26, k === na ? 'bxa' : 'bx'),
          txt(128 + w, y + 18, v + ' pJ', 's')); });
      g.append(txt(10, 18, t('enerugii'), 's'), txt(10, 176, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('sousa'), t(na)), rd(t('enerugii'), pj + ' pJ'), rd(t('hi'), bai.toFixed(0) + t('bai'), bai > 50 ? 'bad' : 'ok')),
        msg(t('s_' + na)));
      view.dataset.v = [na, pj].join(); if (!u) return;
      if (i === 3) api.done(0); if (mita.size >= 4) api.done(1);
    }
    draw();
  });
})();
