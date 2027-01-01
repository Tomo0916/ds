/* 技術紹介「落ちても、読めるようにする箱」 */
(() => {
  const { add, h, s, svg, txt, box, line, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('taeru', (el, t, api) => {
    const TEST = { shock: { max: 6000, std: 3400, step: 100, v: 1000, u: 'g' }, fire: { max: 1600, std: 1100, step: 50, v: 400, u: 'c' }, water: { max: 8000, std: 6096, step: 100, v: 1000, u: 'm' } };
    let k = 'shock', u = 0; const view = h('div'), hold = h('div');
    el.append(h('div', { class: 'row' }, pick([['shock', t('shock')], ['fire', t('fire')], ['water', t('water')]], 'shock', v => { k = v; u = 1; bar(); }).el), hold, view);
    function bar() { const c = TEST[k]; hold.replaceChildren(slider(t('ookisa'), 0, c.max, c.step, c.v, x => x.toLocaleString() + t(c.u), x => { c.v = +x; u = 1; draw(); }).el); draw(); }
    function draw() {
      const c = TEST[k], ok = c.v <= c.std, w = x => 24 + Math.min(420, x / c.max * 420);
      const g = svg(480, 170, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 22, t('jiku'), 's'), box(24, 40, Math.max(3, w(c.v) - 24), 28, ok ? 'bxg' : 'bxr', 3),
        txt(20, 92, t('kijun') + '：' + c.std.toLocaleString() + t(c.u), 's ac'),
        line(w(c.std), 34, w(c.std), 100, 'lna'),
        txt(24, 122, t('kakeru') + '：' + c.v.toLocaleString() + t(c.u), 's'),
        txt(24, 148, t(ok ? 'mamoru' : 'kowareru'), 's' + (ok ? '' : ' r')),
        txt(24, 166, t('j_' + k), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('shiken'), t(k)), rd(t('kekka'), t(ok ? 'mamoru' : 'kowareru'), ok ? 'ok' : 'bad')), msg(t((ok ? 'o_' : 'x_') + k)));
      view.dataset.v = [k, c.v, ok].join(); if (!u) return;
      if (ok) api.done(0); if (!ok) api.done(1);
    }
    bar();
  });

  add('nokoru', (el, t, api) => {
    let mae = 1, u = 0; const view = h('div');
    el.append(slider(t('mae'), 0, 30, 1, 1, v => v + t('jikanmae'), v => { mae = +v; u = 1; draw(); }).el, view);
    function draw() {
      const koe = mae <= 2, data = mae <= 25, x = 444 - mae / 30 * 400;
      const g = svg(480, 180, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 22, t('jiku2'), 's'));
      [[t('koe'), 2, 48, koe], [t('data'), 25, 96, data]].forEach(([nm, h2, y, keep]) => {
        const x0 = 444 - h2 / 30 * 400;
        g.append(txt(24, y - 6, nm, 's'), box(44, y, 400, 22, 'bx', 3), box(Math.max(44, x0), y, 444 - Math.max(44, x0), 22, 'bxg', 3),
          txt(448, y + 16, '', 's'));
      });
      g.append(line(x, 38, x, 126, 'lnr'), txt(x, 140, t('ijou'), 'm s r'),
        txt(44, 160, t('furui'), 's g'), txt(444, 160, t('owari'), 'e s g'),
        txt(24, 178, t(koe ? 'h_both' : data ? 'h_data' : 'h_none'), 's' + (koe ? '' : ' r')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('koe'), t(koe ? 'aru' : 'nai'), koe ? 'ok' : 'bad'), rd(t('data'), t(data ? 'aru' : 'nai'), data ? 'ok' : 'bad')),
        msg(t(koe ? 's_both' : data ? 's_data' : 's_none')));
      view.dataset.v = [mae, koe, data].join(); if (!u) return;
      if (!koe && data) api.done(0); if (!data) api.done(1);
    }
    draw();
  });

  add('sagasu', (el, t, api) => {
    let hi = 5, fukasa = 3000, u = 0; const view = h('div');
    el.append(slider(t('hi'), 0, 45, 1, 5, v => v + t('nichi'), v => { hi = +v; u = 1; draw(); }).el,
      slider(t('fukasa'), 200, 8000, 200, 3000, v => v.toLocaleString() + t('m'), v => { fukasa = +v; u = 1; draw(); }).el, view);
    function draw() {
      const naru = hi <= 30, todoku = fukasa <= 4267, nokoru = fukasa <= 6096, mitsukaru = naru && todoku;
      const g = svg(480, 190, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 22, t('jiku3'), 's'),
        txt(24, 52, t('denchi') + '：' + (naru ? t('natteru') : t('kireta')), 's' + (naru ? '' : ' r')),
        txt(24, 78, t('oto') + '：' + (todoku ? t('kikoeru') : t('tookai')), 's' + (todoku ? '' : ' r')),
        txt(24, 104, t('hako') + '：' + (nokoru ? t('buji') : t('tsubureru')), 's' + (nokoru ? '' : ' r')));
      const y = 126, h2 = 48, dy = y + Math.min(h2, fukasa / 8000 * h2);
      g.append(line(24, y, 444, y, 'ln'), txt(24, y - 4, t('umi'), 's g'),
        line(24, y + 4267 / 8000 * h2, 444, y + 4267 / 8000 * h2, 'lna'), txt(448, y + 4267 / 8000 * h2 + 4, '', 's'),
        box(230, dy - 5, 22, 10, mitsukaru ? 'bxg' : 'bxr', 2),
        txt(24, 188, t(mitsukaru ? 'h_ok' : naru ? 'h_fukai' : 'h_osoi'), 's' + (mitsukaru ? ' ac' : ' r')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('shingou'), t(mitsukaru ? 'aru' : 'nai'), mitsukaru ? 'ok' : 'bad'), rd(t('hako'), t(nokoru ? 'buji' : 'tsubureru'), nokoru ? 'ok' : 'bad')),
        msg(t(mitsukaru ? 's_ok' : !naru ? 's_osoi' : nokoru ? 's_fukai' : 's_tsubure')));
      view.dataset.v = [hi, fukasa, mitsukaru].join(); if (!u) return;
      if (!naru) api.done(0); if (naru && !todoku && nokoru) api.done(1);
    }
    draw();
  });
})();
