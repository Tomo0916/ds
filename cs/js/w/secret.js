/* 講座「合言葉を、どこに置くか」 */
(() => {
  const { add, h, s, svg, txt, box, line, slider, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('where', (el, t, api) => {
    const P = [['p0', 3, 0], ['p1', 2, 1], ['p2', 1, 1], ['p3', 1, 2]];
    let i = 0, u = 0; const view = h('div'), mita = new Set([0]);
    el.append(h('div', { class: 'row' }, pick(P.map((x, j) => [String(j), t(x[0])]), '0', v => { i = +v; u = 1; mita.add(i); draw(); }).el), view);
    function draw() {
      const [na, hirogari, keseru] = P[i];
      const g = svg(480, 190, { 'data-fit': 1, 'aria-label': t('aria') });
      const R = [['r0', 1], ['r1', 2], ['r2', 3]];
      R.forEach(([k, lv], j) => { const x = 20 + j * 150, mieru = hirogari >= lv;
        g.append(box(x, 34, 130, 40, mieru ? 'bxr' : 'bxk', 4), txt(x + 65, 58, t(k), 'm s' + (mieru ? '' : ' g'))); });
      g.append(txt(20, 26, t('mieru'), 's'),
        txt(20, 104, t('keseru') + '：' + t(keseru === 2 ? 'kantan' : keseru === 1 ? 'tetsuzuki' : 'muri'), 's' + (keseru ? '' : ' r')),
        txt(20, 134, t(na === 'p0' ? 'z_p0' : na === 'p1' ? 'z_p1' : na === 'p2' ? 'z_p2' : 'z_p3'), 's'),
        txt(20, 166, t('setsumei'), 's'), txt(20, 188, t('setsumei2'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('okiba'), t(na)), rd(t('mieru'), t(hirogari >= 3 ? 'sekai' : hirogari >= 2 ? 'chiimu' : 'jibun'), hirogari >= 3 ? 'bad' : 'ok'), rd(t('keseru'), t(keseru === 2 ? 'kantan' : keseru === 1 ? 'tetsuzuki' : 'muri'), keseru ? 'ok' : 'bad')),
        msg(t('s_' + na)));
      view.dataset.v = [na, hirogari].join(); if (!u) return;
      if (i === 0) api.done(0); if (mita.size >= 4) api.done(1);
    }
    draw();
  });

  add('keyscope', (el, t, api) => {
    let zen = 1, u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['1', t('zenbu')], ['0', t('shiboru')]], '1', v => { zen = +v; u = 1; draw(); }).el), view);
    function draw() {
      const K = [['k0', 1], ['k1', 1], ['k2', 0], ['k3', 0]];
      const g = svg(480, 190, { 'data-fit': 1, 'aria-label': t('aria') });
      K.forEach(([k, hitsuyou], j) => { const y = 32 + j * 34, dekiru = zen || hitsuyou;
        g.append(box(20, y, 300, 26, dekiru ? 'bxr' : 'bxk', 3), txt(30, y + 18, t(k), 's' + (dekiru ? '' : ' g')),
          txt(340, y + 18, t(dekiru ? 'dekiru' : 'dekinai'), 's' + (dekiru ? ' r' : ' g'))); });
      const higai = zen ? 4 : 2;
      g.append(txt(20, 24, t('moreta'), 's'),
        txt(20, 186, t(zen ? 'z_zen' : 'z_shibori'), 's' + (zen ? ' r' : ' ac')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kengen'), t(zen ? 'zenbu' : 'shiboru')), rd(t('higai'), higai + t('ko'), zen ? 'bad' : 'ok'), rd(t('fukkyuu'), t(zen ? 'taihen' : 'karui'), zen ? 'bad' : 'ok')),
        msg(t(zen ? 's_zen' : 's_shibori')));
      view.dataset.v = [zen, higai].join(); if (!u) return;
      if (zen) api.done(0); if (!zen) api.done(1);
    }
    draw();
  });

  add('rotation', (el, t, api) => {
    const D = [365, 90, 30, 7, 1];
    let i = 0, u = 0; const view = h('div');
    el.append(slider(t('kankaku'), 0, 4, 1, 0, v => D[+v] + t('nichi'), v => { i = +v; u = 1; draw(); }).el, view);
    function draw() {
      const nichi = D[i], roshutsu = nichi / 2, tema = Math.round(365 / nichi);
      const g = svg(480, 180, { 'data-fit': 1, 'aria-label': t('aria') });
      const W = v => Math.max(4, Math.min(240, Math.log10(v + 1) * 100));
      g.append(txt(20, 42, t('roshutsu'), 's'), box(160, 28, W(roshutsu), 22, roshutsu > 20 ? 'bxr' : 'bxa', 3),
        txt(166 + W(roshutsu), 42, roshutsu >= 1 ? Math.round(roshutsu) + t('nichi') : Math.round(roshutsu * 24) + t('jikan'), 's'),
        txt(20, 88, t('tema'), 's'), box(160, 74, W(tema), 22, tema > 50 ? 'bxr' : 'bxa', 3), txt(166 + W(tema), 88, tema + t('kai'), 's'),
        txt(20, 124, t('kankaku') + '：' + nichi + t('nichi'), 's'),
        txt(20, 150, t(nichi >= 365 ? 'z_nagai' : nichi <= 1 ? 'z_mijikai' : 'z_chuu'), 's' + (nichi >= 365 || nichi <= 1 ? ' r' : ' ac')),
        txt(20, 176, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kankaku'), nichi + t('nichi')), rd(t('roshutsu'), roshutsu >= 1 ? Math.round(roshutsu) + t('nichi') : Math.round(roshutsu * 24) + t('jikan'), roshutsu > 20 ? 'bad' : 'ok'), rd(t('tema'), tema + t('kai'), tema > 50 ? 'bad' : 'ok')),
        msg(t(nichi >= 365 ? 's_nagai' : nichi <= 1 ? 's_mijikai' : 's_chuu')));
      view.dataset.v = [nichi, roshutsu].join(); if (!u) return;
      if (nichi <= 1) api.done(0); if (nichi >= 365) api.done(1);
    }
    draw();
  });
})();
