/* 技術の紹介「絵の下に、別の絵がある」：絵画の科学調査 */
(() => {
  const { add, h, svg, txt, box, line, path, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('artlayer', (el, t, api) => {
    const M = ['kashi', 'sekigai', 'xsen'];
    let mode = 'kashi', u = 0; const view = h('div'), mita = new Set(['kashi']);
    el.append(h('div', { class: 'row' }, pick(M.map(k => [k, t(k)]), mode, v => { mode = v; u = 1; mita.add(v); draw(); }).el), view);
    function draw() {
      const g = svg(480, 180, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(box(140, 20, 200, 140, 'bx'));
      if (mode === 'kashi') {
        /* 完成した絵：人物の輪郭 */
        g.append(box(190, 50, 100, 90, 'bxb'), txt(240, 100, t('jinbutsu'), 'm s'), txt(240, 174, t('mieru_k'), 'm s'));
      } else if (mode === 'sekigai') {
        g.append(box(190, 50, 100, 90, 'bx'), txt(240, 100, t('jinbutsu'), 'm s g'));
        /* 下描きの線 */
        [[200, 60, 280, 60], [200, 80, 280, 76], [205, 100, 275, 104], [210, 125, 270, 125]].forEach(([x1, y1, x2, y2]) => g.append(line(x1, y1, x2, y2, 'lna', { style: 'stroke-width:1.6' })));
        g.append(txt(240, 174, t('mieru_s'), 'm s ac'));
      } else {
        g.append(box(190, 50, 100, 90, 'bx'), txt(240, 100, t('jinbutsu'), 'm s g'),
          box(160, 70, 70, 60, 'bxa'), txt(195, 104, t('ude'), 'm s ac'), txt(240, 174, t('mieru_x'), 'm s ac'));
      }
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('torikata'), t(mode)), rd(t('wakaru'), t(mode === 'kashi' ? 'hyoumen' : mode === 'sekigai' ? 'shitagaki' : 'kakinaoshi')), rd(t('mita'), mita.size + '/3')),
        msg(t('s_' + mode)));
      view.dataset.v = [mode].join(); if (!u) return;
      if (mode === 'xsen') api.done(0); if (mita.size >= 3) api.done(1);
    }
    draw();
  });

  add('xrfdate', (el, t, api) => {
    const G = [['namari', 'Pb', -3000], ['prussian', 'Fe', 1704], ['titan', 'Ti', 1921], ['cadmium', 'Cd', 1840]];
    let sel = 0, u = 0; const view = h('div'), SAKU = 1650, mita = new Set([0]);
    el.append(h('div', { class: 'row' }, pick(G.map(([k], i) => [i, t(k)]), 0, v => { sel = +v; u = 1; mita.add(sel); draw(); }).el), view);
    function draw() {
      const [k, gen, nen] = G[sel], mujun = nen > SAKU;
      const g = svg(480, 150, { 'data-fit': 1, 'aria-label': t('aria') });
      const X = y => 40 + (y + 200) / 2200 * 400;
      g.append(line(40, 92, 440, 92, 'ln'), txt(40, 110, '1800', 's'), txt(440, 110, '2000', 'e s'),
        line(X(SAKU), 40, X(SAKU), 100, 'lnb', { style: 'stroke-width:2' }), txt(X(SAKU), 34, t('sakuhin'), 'm s'),
        line(X(Math.max(-150, nen)), 52, X(Math.max(-150, nen)), 100, mujun ? 'lnr' : 'lna', { style: 'stroke-width:2' }),
        txt(X(Math.max(-150, nen)), 126, nen < 0 ? t('kodai') : nen + t('nen'), 'm s' + (mujun ? ' r' : ' ac')),
        txt(X(Math.max(-150, nen)), 46, t('tsukaihajime'), 'm s'),
        txt(40, 146, t(mujun ? 'ato' : 'mae'), 's' + (mujun ? ' r' : '')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('genso'), gen), rd(t('tsukaihajime'), nen < 0 ? t('kodai') : nen + t('nen')), rd(t('hantei'), t(mujun ? 'gansaku' : 'mujun_nashi'), mujun ? 'bad' : 'ok')),
        msg(t('s_' + k)));
      view.dataset.v = [k, mujun ? 'x' : 'o'].join(); if (!u) return;
      if (mujun) api.done(0); if (mita.size >= 3) api.done(1);
    }
    draw();
  });

  add('unmix', (el, t, api) => {
    const HA = [450, 500, 550, 600, 650, 700];
    const EN = { namari: [88, 90, 91, 91, 90, 89], azurite: [62, 48, 26, 14, 12, 18] };
    const SOK = [52, 45, 34, 36, 40, 44];
    let hi = 60, u = 0; const view = h('div');
    el.append(slider(t('wariai'), 0, 100, 10, 60, v => v + '%', v => { hi = +v; u = 1; draw(); }).el, view);
    function draw() {
      const mix = HA.map((_, i) => EN.namari[i] * hi / 100 + EN.azurite[i] * (1 - hi / 100));
      const zure = Math.sqrt(mix.reduce((s, v, i) => s + (v - SOK[i]) ** 2, 0));
      const atari = zure < 28;
      const g = svg(480, 160, { 'data-fit': 1, 'aria-label': t('aria') });
      const X = i => 60 + i / 5 * 360, Y = v => 112 - v / 100 * 86;
      const hiku = (arr, cls, w) => { let p = ''; arr.forEach((v, i) => p += (p ? 'L' : 'M') + X(i) + ' ' + Y(v).toFixed(1)); return path(p, cls, { style: 'fill:none;stroke-width:' + w }); };
      g.append(hiku(SOK, 'lnr', 2.4), hiku(mix, 'lna', 2), line(60, 112, 440, 112, 'ln'));
      HA.forEach((h2, i) => g.append(txt(X(i), 130, h2 + '', 'm s')));
      g.append(txt(60, 16, t('tate'), 's'), txt(64, 28, t('aka'), 's r'), txt(64, 44, t('ao'), 's ac'), txt(60, 150, t('yoko'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('wariai'), hi + '%'), rd(t('zure'), zure.toFixed(1), atari ? 'ok' : 'bad'), rd(t('hantei'), t(atari ? 'au' : 'awanai'), atari ? 'ok' : 'bad')),
        msg(t(atari ? 's_au' : hi >= 80 ? 's_shiro' : 's_awanai')));
      view.dataset.v = [hi, zure.toFixed(1)].join(); if (!u) return;
      if (atari) api.done(0); if (hi >= 90) api.done(1);
    }
    draw();
  });
})();
