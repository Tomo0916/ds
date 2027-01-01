/* 講座「使える量に、上限をつける」 */
(() => {
  const { add, h, s, svg, txt, box, line, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('wariate', (el, t, api) => {
    let wari = 40, hoshii = 250, u = 0; const KIKAN = 100; const view = h('div');
    el.append(slider(t('wari'), 10, 100, 10, 40, v => v + t('ms'), v => { wari = +v; u = 1; draw(); }).el,
      slider(t('hoshii'), 50, 400, 50, 250, v => v + t('ms'), v => { hoshii = +v; u = 1; draw(); }).el, view);
    function draw() {
      let nokori = hoshii, keika = 0; const seg = [];
      while (nokori > 0 && seg.length < 12) { const use = Math.min(wari, nokori); nokori -= use;
        seg.push([keika, use, 1]); keika += use;
        if (nokori > 0) { seg.push([keika, KIKAN - wari, 0]); keika += KIKAN - wari; } }
      const bai = keika / hoshii;
      const g = svg(480, 186, { 'data-fit': 1, 'aria-label': t('aria') });
      const X = ms => 28 + ms / Math.max(keika, 100) * 420;
      g.append(txt(20, 20, t('jiku'), 's'));
      seg.forEach(([st, len, on]) => g.append(box(X(st), 40, Math.max(1, X(st + len) - X(st)), 26, on ? 'bxg' : 'bxr', 2)));
      g.append(line(28, 80, 448, 80, 'ln'), txt(28, 96, '0', 's g'), txt(448, 96, keika + t('ms'), 'e s g'),
        txt(28, 126, t('hitsuyou') + '：' + hoshii + t('ms'), 's'),
        txt(28, 150, t('jissai') + '：' + keika + t('ms') + '（' + bai.toFixed(1) + t('bai') + '）', 's' + (bai > 1.5 ? ' r' : ' ac')),
        txt(28, 174, t(wari >= 100 ? 'h_nashi' : bai > 2 ? 'h_osoi' : 'h_futsuu'), 's' + (bai > 2 ? ' r' : ' g')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('jissai'), keika + t('ms')), rd(t('bai2'), bai.toFixed(1) + t('bai'), bai > 2 ? 'bad' : 'ok')),
        msg(t(wari >= 100 ? 's_nashi' : bai > 2 ? 's_osoi' : 's_futsuu')));
      view.dataset.v = [wari, hoshii, keika].join(); if (!u) return;
      if (bai > 2) api.done(0); if (wari >= 100) api.done(1);
    }
    draw();
  });

  add('futadan', (el, t, api) => {
    let tsukau = 600, u = 0; const HIGH = 700, MAX = 900; const view = h('div');
    el.append(slider(t('tsukau'), 100, 1100, 50, 600, v => v + ' MB', v => { tsukau = +v; u = 1; draw(); }).el, view);
    function draw() {
      const jotai = tsukau >= MAX ? 'korosu' : tsukau >= HIGH ? 'shiboru' : 'futsuu';
      const X = v => 28 + v / 1200 * 420;
      const g = svg(480, 192, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 20, t('jiku2'), 's'),
        box(28, 44, X(tsukau) - 28, 26, jotai === 'korosu' ? 'bxr' : jotai === 'shiboru' ? 'bxa' : 'bxg', 3),
        line(X(HIGH), 36, X(HIGH), 80, 'lna'), txt(X(HIGH), 96, t('ue'), 'm s ac'),
        line(X(MAX), 36, X(MAX), 80, 'lnr'), txt(X(MAX), 114, t('saigo'), 'm s r'),
        txt(28, 134, t('tsukau') + '：' + tsukau + ' MB', 's'),
        txt(28, 158, t('okoru') + '：' + t('j_' + jotai), 's' + (jotai === 'korosu' ? ' r' : jotai === 'shiboru' ? ' ac' : ' g')),
        txt(28, 182, t('h_' + jotai), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('tsukau'), tsukau + ' MB'), rd(t('okoru'), t('j_' + jotai), jotai === 'korosu' ? 'bad' : jotai === 'shiboru' ? 'bad' : 'ok')),
        msg(t('s_' + jotai)));
      view.dataset.v = [tsukau, jotai].join(); if (!u) return;
      if (jotai === 'shiboru') api.done(0); if (jotai === 'korosu') api.done(1);
    }
    draw();
  });

  add('kiku', (el, t, api) => {
    const R = ['cpu', 'memhigh', 'memmax', 'io'];
    let k = 'cpu', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick(R.map(x => [x, t('r_' + x)]), 'cpu', v => { k = v; u = 1; draw(); }).el), view);
    function draw() {
      const korosu = k === 'memmax', modoru = !korosu;
      const g = svg(480, 180, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 20, t('jiku3'), 's'),
        txt(28, 50, t('shigen') + '：' + t('r_' + k), 's'),
        box(28, 60, 420, 24, korosu ? 'bxr' : 'bxa', 3), txt(238, 77, t('k_' + k), 'm s'),
        txt(28, 112, t('ato') + '：' + t(modoru ? 'modoru' : 'owari'), 's' + (modoru ? ' ac' : ' r')),
        txt(28, 140, t('kaifuku') + '：' + t(modoru ? 'jidou' : 'tehai'), 's' + (modoru ? '' : ' r')),
        txt(28, 172, t('h_' + k), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('shigen'), t('r_' + k)), rd(t('okoru2'), t(korosu ? 'owari' : 'modoru'), korosu ? 'bad' : 'ok')),
        msg(t('s_' + k)));
      view.dataset.v = [k, korosu].join(); if (!u) return;
      if (k === 'memmax') api.done(0); if (k === 'memhigh') api.done(1);
    }
    draw();
  });
})();
