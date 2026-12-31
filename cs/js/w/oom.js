/* 講座「メモリが足りなくなったら、何が起きるか」：オーバーコミットとOOM */
(() => {
  const { add, h, svg, txt, box, line, path, btn, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);
  const BUTSURI = 8;

  add('overcommit', (el, t, api) => {
    let kakuho = 6, sawaru = 30, u = 0; const view = h('div');
    el.append(slider(t('kakuho'), 1, 16, 1, 6, v => v + ' GB', v => { kakuho = +v; u = 1; draw(); }).el,
      slider(t('sawaru'), 0, 100, 10, 30, v => v + '%', v => { sawaru = +v; u = 1; draw(); }).el, view);
    function draw() {
      const tsukau = kakuho * sawaru / 100, afureru = tsukau > BUTSURI;
      const g = svg(480, 150, { 'data-fit': 1, 'aria-label': t('aria') });
      const W = v => Math.max(2, v / 16 * 380);
      g.append(txt(30, 34, t('kakuho'), 's'), box(30, 42, W(kakuho), 24, 'bx'), txt(30 + W(kakuho) + 6, 60, kakuho + ' GB', 's'),
        txt(30, 94, t('jissai'), 's'), box(30, 102, W(tsukau), 24, afureru ? 'bxr' : 'bxa'), txt(30 + W(tsukau) + 6, 120, tsukau.toFixed(1) + ' GB', 's' + (afureru ? ' r' : ' ac')),
        line(30 + W(BUTSURI), 36, 30 + W(BUTSURI), 132, 'lnr', { style: 'stroke-dasharray:4 4' }), txt(30 + W(BUTSURI) + 4, 32, t('butsuri'), 's r'),
        txt(30, 146, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kakuho'), kakuho + ' GB'), rd(t('jissai'), tsukau.toFixed(1) + ' GB', afureru ? 'bad' : 'ok'), rd(t('jotai'), t(afureru ? 'tarinai' : 'ugoku'), afureru ? 'bad' : 'ok')),
        msg(t(afureru ? 's_afureru' : kakuho > BUTSURI ? 's_koete' : 's_ippan')));
      view.dataset.v = [kakuho, sawaru, tsukau.toFixed(1)].join(); if (!u) return;
      if (kakuho > BUTSURI && !afureru) api.done(0); if (afureru) api.done(1);
    }
    draw();
  });

  add('oomscore', (el, t, api) => {
    const P = [['browser', 3.2, 0], ['db', 2.6, 0], ['log', 0.4, 0]];
    let mamoru = 'nashi', u = 0; const view = h('div'), mita = new Set(['nashi']);
    el.append(h('div', { class: 'row' }, pick([['nashi', t('nashi')], ['db', t('mamoru_db')], ['ryouhou', t('mamoru_ryou')]], mamoru, v => { mamoru = v; u = 1; mita.add(v); draw(); }).el), view);
    function draw() {
      const mamoru2 = mamoru === 'ryouhou' ? ['browser', 'db'] : [mamoru];
      const ten = P.map(([k, mem]) => [k, mem, Math.round(mem / BUTSURI * 1000) + (mamoru2.includes(k) ? -900 : 0)]);
      const korosu = ten.reduce((a, b) => a[2] >= b[2] ? a : b);
      const g = svg(480, 160, { 'data-fit': 1, 'aria-label': t('aria') });
      ten.forEach(([k, mem, sc], i) => { const y = 28 + i * 40, shinu = k === korosu[0];
        g.append(txt(120, y + 18, t(k), 'e s'), box(130, y, Math.max(2, Math.max(0, sc) / 450 * 240), 24, shinu ? 'bxr' : 'bxa'),
          txt(378, y + 18, Math.max(0, sc) + t('ten'), 'e s'), shinu ? txt(390, y + 18, t('korosu'), 's r') : txt(390, y + 18, '', 's')); });
      g.append(txt(30, 152, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('settei'), t(mamoru === 'nashi' ? 'nashi' : mamoru === 'db' ? 'mamoru_db' : 'mamoru_ryou')), rd(t('tomaru'), t(korosu[0]), korosu[0] === 'log' ? 'ok' : 'bad')),
        msg(t('s_' + korosu[0])));
      view.dataset.v = [mamoru, korosu[0]].join(); if (!u) return;
      if (korosu[0] === 'log') api.done(0); if (mita.size >= 3) api.done(1);
    }
    draw();
  });

  add('swapwall', (el, t, api) => {
    let tsukau = 6, u = 0; const view = h('div');
    el.append(slider(t('tsukau'), 4, 12, 1, 6, v => v + ' GB', v => { tsukau = +v; u = 1; draw(); }).el, view);
    function draw() {
      const koeru = Math.max(0, tsukau - BUTSURI);
      /* はみ出した分はディスクに置かれ、そこへのアクセスが全体を遅くする */
      const osoi = 1 + koeru * 60, byou = 0.5 * osoi;
      const thrash = koeru > 1.5;
      const g = svg(480, 150, { 'data-fit': 1, 'aria-label': t('aria') });
      const X = v => 40 + (v - 4) / 8 * 400, Y = s => 110 - Math.min(1, Math.log10(s + 1) / Math.log10(130)) * 86;
      let p = ''; for (let v = 4; v <= 12; v += .1) { const k = Math.max(0, v - BUTSURI), s = .5 * (1 + k * 60);
        p += (p ? 'L' : 'M') + X(v).toFixed(1) + ' ' + Y(s).toFixed(1); }
      g.append(path(p, 'lna', { style: 'fill:none;stroke-width:2.4' }), line(40, 110, 440, 110, 'ln'),
        line(X(BUTSURI), 20, X(BUTSURI), 116, 'lnr', { style: 'stroke-dasharray:4 4' }), txt(X(BUTSURI) + 4, 18, t('butsuri'), 's r'),
        box(X(tsukau) - 5, Y(byou) - 5, 10, 10, thrash ? 'bxr' : 'bxa'),
        txt(40, 128, '4 GB', 's'), txt(440, 128, '12 GB', 'e s'), txt(40, 16, t('tate'), 's'), txt(40, 144, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('tsukau'), tsukau + ' GB'), rd(t('jikan'), byou.toFixed(1) + t('byou'), thrash ? 'bad' : 'ok'), rd(t('jotai'), t(thrash ? 'thrash' : koeru > 0 ? 'sukoshi' : 'kaiteki'), thrash ? 'bad' : 'ok')),
        msg(t(thrash ? 's_thrash' : koeru > 0 ? 's_sukoshi' : 's_kaiteki')));
      view.dataset.v = [tsukau, byou.toFixed(1)].join(); if (!u) return;
      if (thrash) api.done(0); if (koeru === 0) api.done(1);
    }
    draw();
  });
})();
