/* 講座「途中で止まっても、やり直せるように作る」 */
(() => {
  const { add, h, s, svg, txt, box, line, slider, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('rerun', (el, t, api) => {
    let uwa = 1, kai = 0, u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['1', t('uwagaki')], ['0', t('tasu')]], '1', v => { uwa = +v; kai = 0; u = 1; draw(); }).el,
      btn(t('ugokasu'), () => { kai++; u = 1; draw(); if (kai >= 2) api.done(uwa ? 1 : 0); }, 'primary'),
      btn(t('modosu'), () => { kai = 0; u = 1; draw(); }, 'sm')), view);
    function draw() {
      const gyou = kai === 0 ? 0 : uwa ? 3 : 3 * kai, goukei = gyou / 3 * 245;
      const RW = Math.ceil(Math.min(gyou, 9) / 3), BASE = 40 + RW * 34, g = svg(480, BASE + 62, { 'data-fit': 1, 'aria-label': t('aria') });
      for (let i = 0; i < Math.min(gyou, 9); i++) { const x = 20 + (i % 3) * 150, y = 40 + Math.floor(i / 3) * 34;
        g.append(box(x, y, 140, 28, i < 3 ? 'bxa' : 'bxr', 3), txt(x + 70, y + 19, t('gyou') + (i % 3 + 1), 'm s')); }
      g.append(txt(20, 32, t('hyou'), 's'),
        txt(20, BASE + 28, t('kaisuu') + '：' + kai + t('kai') + '　' + t('gyousuu') + '：' + gyou + '　' + t('goukei') + '：' + goukei, 's' + (kai >= 2 && !uwa ? ' r' : '')),
        txt(20, BASE + 54, t(uwa ? 'z_uwa' : 'z_tasu'), 's' + (uwa ? ' ac' : ' r')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('yarikata'), t(uwa ? 'uwagaki' : 'tasu')), rd(t('kaisuu'), kai + t('kai')), rd(t('goukei'), String(goukei), kai >= 2 && !uwa ? 'bad' : 'ok')),
        msg(t(kai === 0 ? 's_mae' : kai === 1 ? 's_ichi' : uwa ? 's_uwa' : 's_tasu')));
      view.dataset.v = [uwa, kai, goukei].join();
    }
    draw();
  });

  add('backfill', (el, t, api) => {
    let kugiri = 1, u = 0; const view = h('div');
    const N = 30, KOWARETA = [11];
    el.append(h('div', { class: 'row' }, pick([['1', t('hibetsu')], ['0', t('matomete')]], '1', v => { kugiri = +v; u = 1; draw(); }).el), view);
    function draw() {
      const naosu = kugiri ? KOWARETA.length : N, jikan = naosu * 4;
      const g = svg(480, 170, { 'data-fit': 1, 'aria-label': t('aria') });
      const W = 440 / N;
      for (let i = 0; i < N; i++) { const yarinaosu = kugiri ? KOWARETA.includes(i) : true;
        g.append(box(20 + i * W, 40, W - 1.5, 26, yarinaosu ? 'bxr' : 'bxa', 2)); }
      g.append(txt(20, 32, t('hiduke'), 's'),
        txt(20, 86, t('kowareta') + '：12' + t('nichime'), 's'),
        txt(20, 112, t('naosu') + '：' + naosu + t('nichibun') + '　' + t('jikan') + '：' + jikan + t('fun'), 's' + (kugiri ? ' ac' : ' r')),
        txt(20, 142, t(kugiri ? 'z_hibetsu' : 'z_matomete'), 's'),
        txt(20, 166, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kugiri'), t(kugiri ? 'hibetsu' : 'matomete')), rd(t('naosu'), naosu + t('nichibun'), kugiri ? 'ok' : 'bad'), rd(t('jikan'), jikan + t('fun'), kugiri ? 'ok' : 'bad')),
        msg(t(kugiri ? 's_hibetsu' : 's_matomete')));
      view.dataset.v = [kugiri, naosu].join(); if (!u) return;
      if (!kugiri) api.done(0); if (kugiri) api.done(1);
    }
    draw();
  });

  add('qguard', (el, t, api) => {
    let gyou = 10000, shikii = 30, u = 0; const view = h('div');
    el.append(slider(t('kyou'), 1000, 12000, 500, 10000, v => (+v).toLocaleString() + t('gyou2'), v => { gyou = +v; u = 1; draw(); }).el,
      slider(t('shikii'), 10, 90, 10, 30, v => v + '%', v => { shikii = +v; u = 1; draw(); }).el, view);
    function draw() {
      const kinou = 10000, hengen = Math.round((gyou - kinou) / kinou * 100), tomeru = Math.abs(hengen) > shikii;
      const g = svg(480, 180, { 'data-fit': 1, 'aria-label': t('aria') });
      const W = v => Math.max(4, v / 12000 * 380);
      g.append(txt(20, 36, t('kinou'), 's'), box(120, 22, W(kinou), 20, 'bx', 3), txt(126 + W(kinou), 36, kinou.toLocaleString(), 's'),
        txt(20, 76, t('kyou'), 's'), box(120, 62, W(gyou), 20, tomeru ? 'bxr' : 'bxa', 3), txt(126 + W(gyou), 76, gyou.toLocaleString(), 's'),
        txt(20, 110, t('hengen') + '：' + (hengen >= 0 ? '+' : '') + hengen + '%　' + t('shikii') + '：±' + shikii + '%', 's'),
        txt(20, 138, t('handan') + '：' + t(tomeru ? 'tomeru' : 'tosu'), 's' + (tomeru ? ' r' : ' ac')),
        txt(20, 168, t(tomeru ? 'z_tomeru' : 'z_tosu'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('hengen'), (hengen >= 0 ? '+' : '') + hengen + '%'), rd(t('shikii'), '±' + shikii + '%'), rd(t('handan'), t(tomeru ? 'tomeru' : 'tosu'), tomeru ? 'bad' : 'ok')),
        msg(t(tomeru ? 's_tomeru' : Math.abs(hengen) > 20 ? 's_abunai' : 's_futsuu')));
      view.dataset.v = [gyou, shikii, tomeru ? 1 : 0].join(); if (!u) return;
      if (tomeru) api.done(0); if (Math.abs(hengen) > 20 && !tomeru) api.done(1);
    }
    draw();
  });
})();
