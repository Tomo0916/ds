/* 技術の紹介「壊れた瞬間に、気づく」 */
(() => {
  const { add, h, s, svg, txt, box, line, slider, pick, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('batchsize', (el, t, api) => {
    let n = 5, u = 0; const view = h('div');
    el.append(slider(t('kosuu'), 1, 40, 1, 5, v => v + t('ken'), v => { n = +v; u = 1; draw(); }).el, view);
    function draw() {
      const shirabe = Math.ceil(Math.log2(n + 1)), jikan = n * 4;
      const g = svg(480, 180, { 'data-fit': 1, 'aria-label': t('aria') });
      const miseru = Math.min(n, 40), W = Math.min(22, 420 / miseru);
      for (let i = 0; i < miseru; i++) { const x = 20 + i * W, kowashita = i === Math.floor(miseru * 0.6);
        g.append(box(x, 40, W - 2, 28, kowashita ? 'bxr' : 'bxa')); }
      g.append(txt(20, 32, t('matome'), 's'), txt(20, 86, t('dore'), 's r'),
        txt(20, 118, t('shirabe') + '：' + shirabe + t('kai'), 's'),
        box(20, 126, Math.min(440, jikan * 2.6), 20, jikan > 60 ? 'bxr' : 'bxa'), txt(20, 160, t('jikan') + '：' + jikan + t('fun'), 's'),
        txt(20, 176, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kosuu'), n + t('ken')), rd(t('shirabe'), shirabe + t('kai')), rd(t('jikan'), jikan + t('fun'), jikan > 60 ? 'bad' : 'ok')),
        msg(t(n <= 3 ? 's_chiisai' : n <= 15 ? 's_chuu' : 's_ookii')));
      view.dataset.v = [n, shirabe].join(); if (!u) return;
      if (n >= 30) api.done(0); if (n <= 2) api.done(1);
    }
    draw();
  });

  add('citime', (el, t, api) => {
    const K = [['zenbu', 60], ['heiretsu', 20], ['cache', 9], ['eikyou', 4]];
    let i = 0, u = 0; const view = h('div'), mita = new Set([0]);
    el.append(h('div', { class: 'row' }, pick(K.map((k, j) => [String(j), t(k[0])]), '0', v => { i = +v; u = 1; mita.add(i); draw(); }).el), view);
    function draw() {
      const [na, fun] = K[i], kaisuu = Math.floor(480 / (fun + 5));
      const g = svg(480, 180, { 'data-fit': 1, 'aria-label': t('aria') });
      K.forEach(([k, f], j) => { const y = 30 + j * 32, ima = j === i;
        const bw = Math.max(4, f / 60 * 200);
        g.append(txt(20, y + 18, t('k_' + k), 's' + (ima ? ' ac' : ' g')), box(220, y, bw, 22, ima ? (f > 15 ? 'bxr' : 'bxa') : 'bxk'),
          txt(228 + bw, y + 17, f + t('fun'), 's' + (ima ? '' : ' g'))); });
      g.append(txt(20, 22, t('kakaru'), 's'), txt(20, 168, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('houshiki'), t(na)), rd(t('kakaru'), fun + t('fun'), fun > 15 ? 'bad' : 'ok'), rd(t('ichinichi'), kaisuu + t('kai'), kaisuu < 10 ? 'bad' : 'ok')),
        msg(t('s_' + na)));
      view.dataset.v = [na, fun].join(); if (!u) return;
      if (i === 3) api.done(0); if (mita.size >= 4) api.done(1);
    }
    draw();
  });

  add('flaky', (el, t, api) => {
    let n = 1000, p = 0.1, u = 0; const view = h('div');
    el.append(slider(t('kazu'), 100, 5000, 100, 1000, v => (+v).toLocaleString() + t('ko'), v => { n = +v; u = 1; draw(); }).el,
      slider(t('futei'), 0, 0.5, 0.05, 0.1, v => (+v).toFixed(2) + '%', v => { p = +v; u = 1; draw(); }).el, view);
    function draw() {
      const aka = (1 - Math.pow(1 - p / 100, n)) * 100;
      const g = svg(480, 180, { 'data-fit': 1, 'aria-label': t('aria') });
      /* 10回のCIのうち、何回赤くなるか */
      const r = rng(9), kekka = Array.from({ length: 10 }, () => r() * 100 < aka);
      kekka.forEach((x, i) => { const xx = 20 + i * 44;
        g.append(box(xx, 34, 38, 38, x ? 'bxr' : 'bxg'), txt(xx + 19, 58, t(x ? 'aka' : 'ao'), 'm s' + (x ? ' r' : ' g'))); });
      g.append(txt(20, 26, t('juukai'), 's'),
        txt(20, 100, t('kakuritsu') + '：' + aka.toFixed(1) + '%', 's' + (aka > 30 ? ' r' : '')),
        box(20, 110, Math.max(3, aka / 100 * 440), 20, aka > 30 ? 'bxr' : 'bxa'),
        txt(20, 152, t('setsumei'), 's'), txt(20, 172, t('setsumei2'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kazu'), n.toLocaleString() + t('ko')), rd(t('futei'), p.toFixed(2) + '%'), rd(t('kakuritsu'), aka.toFixed(1) + '%', aka > 30 ? 'bad' : 'ok')),
        msg(t(aka < 10 ? 's_sukunai' : aka < 50 ? 's_chuu' : 's_ooi')));
      view.dataset.v = [n, p, aka.toFixed(1)].join(); if (!u) return;
      if (aka > 50) api.done(0); if (p === 0) api.done(1);
    }
    draw();
  });
})();
