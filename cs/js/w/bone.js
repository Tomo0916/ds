/* 技術紹介「耳をふさがずに、音を届ける」 */
(() => {
  const { add, h, s, svg, txt, box, line, path, slider, pick, arrow} = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('futamichi', (el, t, api) => {
    let basho = 'nashi', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['nashi', t('nashi')], ['gaiji', t('gaiji')], ['chuuji', t('chuuji')], ['naiji', t('naiji')]], 'nashi', v => { basho = v; u = 1; draw(); }).el), view);
    function draw() {
      const kuukiOK = basho === 'nashi';
      const honeOK = basho !== 'naiji';
      const g = svg(480, 210, { 'data-fit': 1, 'aria-label': t('aria') });
      const PART = [['gaiji', 40], ['chuuji', 170], ['naiji', 300]];
      g.append(txt(20, 26, t('kuukinomichi'), 's'));
      PART.forEach(([k, x]) => { const warui = basho === k;
        g.append(box(x, 40, 110, 32, warui ? 'bxr' : 'bxb', 4), txt(x + 55, 61, t(k), 'm s'));
        if (x < 300) g.append(arrow(x + 112, 56, x + 126, 56, 'arr')); });
      g.append(line(40, 92, 300, 92, kuukiOK ? 'lna' : 'lnr'), txt(310, 96, t(kuukiOK ? 'todoku' : 'todokanai'), 's' + (kuukiOK ? ' ac' : ' r')),
        txt(20, 126, t('honenomichi'), 's'),
        box(40, 138, 240, 32, 'bxs', 4), txt(160, 159, t('zugaikotsu'), 'm s'),
        arrow(282, 154, 300, 154, 'arr'),
        box(300, 138, 110, 32, basho === 'naiji' ? 'bxr' : 'bxb', 4), txt(355, 159, t('naiji'), 'm s'),
        txt(20, 192, t(honeOK ? 'z_kiku' : 'z_kikanai'), 's' + (honeOK ? ' ac' : ' r')),
        txt(20, 208, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('basho'), t(basho)), rd(t('kuuki'), t(kuukiOK ? 'todoku' : 'todokanai'), kuukiOK ? 'ok' : 'bad'), rd(t('hone'), t(honeOK ? 'todoku' : 'todokanai'), honeOK ? 'ok' : 'bad')),
        msg(t('s_' + basho)));
      view.dataset.v = [basho, kuukiOK ? 1 : 0, honeOK ? 1 : 0].join(); if (!u) return;
      if (basho === 'naiji') api.done(0); if (basho === 'gaiji' || basho === 'chuuji') api.done(1);
    }
    draw();
  });

  add('jibunkoe', (el, t, api) => {
    let hone = 50, u = 0; const view = h('div');
    el.append(slider(t('honeritsu'), 0, 80, 5, 50, v => v + '%', v => { hone = +v; u = 1; draw(); }).el, view);
    function draw() {
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria') });
      const X = i => 50 + i * 78, BAND = ['b0', 'b1', 'b2', 'b3', 'b4'];
      // 骨の道は低い音をよく通す、という形をモデルで表す
      const kuuki = [0.55, 0.85, 1.0, 0.95, 0.8];
      const honeF = [1.0, 0.8, 0.45, 0.2, 0.08];
      g.append(txt(20, 26, t('jiku'), 's'));
      BAND.forEach((b, i) => {
        const k = kuuki[i] * (1 - hone / 100), ho = honeF[i] * (hone / 100);
        const H = v => Math.max(2, v * 96);
        g.append(box(X(i) - 26, 140 - H(k), 24, H(k), 'bxb', 2), box(X(i), 140 - H(ho), 24, H(ho), 'bxa', 2),
          txt(X(i), 158, t(b), 'm s'));
      });
      const teion = (kuuki[0] * (1 - hone / 100) + honeF[0] * (hone / 100)) / (kuuki[3] * (1 - hone / 100) + honeF[3] * (hone / 100));
      g.append(txt(250, 26, t('ao'), 's'), txt(370, 26, t('orange'), 's ac'),
        txt(20, 180, t('teion') + '：' + teion.toFixed(2), 's' + (teion > 1 ? ' ac' : '')),
        txt(20, 198, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('honeritsu'), hone + '%'), rd(t('teion'), teion.toFixed(2), teion > 1 ? 'ok' : '')),
        msg(t(hone === 0 ? 's_rokuon' : hone >= 60 ? 's_ooi' : 's_chuu')));
      view.dataset.v = [hone, teion.toFixed(2)].join(); if (!u) return;
      if (hone === 0) api.done(0); if (hone >= 60) api.done(1);
    }
    draw();
  });

  add('openear', (el, t, api) => {
    let kata = 'hone', mawari = 60, u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['hone', t('honegata')], ['fusagu', t('fusagu')]], 'hone', v => { kata = v; u = 1; draw(); }).el),
      slider(t('mawari'), 30, 90, 5, 60, v => v + ' dB', v => { mawari = +v; u = 1; draw(); }).el, view);
    function draw() {
      const herasu = kata === 'fusagu' ? 25 : 2;
      const kikoeru = mawari - herasu;
      const anzen = kikoeru >= 45;
      const g = svg(480, 190, { 'data-fit': 1, 'aria-label': t('aria') });
      const W = v => Math.max(3, (v - 20) * 5.4);
      g.append(txt(20, 26, t('jiku2'), 's'),
        txt(20, 58, t('mawari'), 's'), box(150, 42, W(mawari), 24, 'bxb', 3), txt(158 + W(mawari), 59, mawari + ' dB', 's'),
        txt(20, 102, t('mimini'), 's'), box(150, 86, W(kikoeru), 24, anzen ? 'bxg' : 'bxr', 3), txt(158 + W(kikoeru), 103, kikoeru + ' dB', 's' + (anzen ? '' : ' r')),
        txt(20, 140, t('herasu') + '：' + herasu + ' dB', 's'),
        txt(20, 164, t(anzen ? 'z_kikoeru' : 'z_kikoenai'), 's' + (anzen ? ' ac' : ' r')),
        txt(20, 186, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('katachi'), t(kata === 'hone' ? 'honegata' : 'fusagu')), rd(t('mimini'), kikoeru + ' dB', anzen ? 'ok' : 'bad'), rd(t('kiduku'), t(anzen ? 'kiduku' : 'kidukanai'), anzen ? 'ok' : 'bad')),
        msg(t(kata === 'hone' ? 's_hone' : anzen ? 's_fusagu' : 's_kiken')));
      view.dataset.v = [kata, mawari, kikoeru].join(); if (!u) return;
      if (kata === 'fusagu' && !anzen) api.done(0); if (kata === 'hone') api.done(1);
    }
    draw();
  });
})();
