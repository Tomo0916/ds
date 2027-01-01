/* 技術紹介「測っているのは、脂肪ではない」 */
(() => {
  const { add, h, s, svg, txt, box, line, slider, pick, arrow} = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('tooshi', (el, t, api) => {
    const SO = { kinniku: [0.85, 1], mizu: [0.95, 2], shibou: [0.15, 3], hone: [0.05, 4] };
    let so = 'kinniku', khz = 50, u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['kinniku', t('kinniku')], ['mizu', t('mizu')], ['shibou', t('shibou')], ['hone', t('hone')]], 'kinniku', v => { so = v; u = 1; draw(); }).el),
      slider(t('shuuha'), 5, 200, 5, 50, v => v + ' kHz', v => { khz = +v; u = 1; draw(); }).el, view);
    function draw() {
      const [base] = SO[so];
      const maku = so === 'kinniku' || so === 'shibou' ? Math.min(1, 0.65 + khz / 200 * 0.35) : 1;
      const tooru = Math.min(0.99, base * (so === 'kinniku' || so === 'shibou' ? maku : 1));
      const g = svg(480, 180, { 'data-fit': 1, 'aria-label': t('aria') });
      const W = 400;
      g.append(txt(20, 26, t('bar'), 's'), box(20, 40, W, 26, 'bxs', 3), box(20, 40, Math.max(3, W * tooru), 26, tooru > 0.5 ? 'bxg' : 'bxr', 3),
        txt(20, 92, t('tooru') + '：' + Math.round(tooru * 100) + '%', 's' + (tooru > 0.5 ? ' ac' : ' r')),
        txt(20, 120, t('z_' + so), 's'),
        txt(20, 152, t('maku'), 's'),
        txt(20, 174, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('soshiki'), t(so)), rd(t('tooru'), Math.round(tooru * 100) + '%', tooru > 0.5 ? 'ok' : 'bad')),
        msg(t(so === 'shibou' ? 's_shibou' : so === 'hone' ? 's_hone' : khz <= 20 ? 's_hikui' : 's_takai')));
      view.dataset.v = [so, khz, Math.round(tooru * 100)].join(); if (!u) return;
      if (so === 'shibou') api.done(0); if (khz >= 150) api.done(1);
    }
    draw();
  });

  add('hydration', (el, t, api) => {
    const J = { asa: [525, 'asa'], hiru: [500, 'hiru'], undou: [545, 'undou'], shokugo: [475, 'shokugo'] };
    let j = 'hiru', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['asa', t('asa')], ['hiru', t('hiru')], ['undou', t('undou')], ['shokugo', t('shokugo')]], 'hiru', v => { j = v; u = 1; draw(); }).el), view);
    function draw() {
      const Z = J[j][0], H = 170, W = 65;
      const ffm = 0.5 * (H * H / Z) + 0.3 * W + 3, ritsu = (W - ffm) / W * 100;
      const kijun = 0.5 * (H * H / 500) + 0.3 * W + 3, kritsu = (W - kijun) / W * 100;
      const sa = ritsu - kritsu;
      const g = svg(480, 180, { 'data-fit': 1, 'aria-label': t('aria') });
      const X = v => 40 + (v - 14) * 36;
      g.append(line(40, 96, 440, 96, 'ln'), txt(20, 26, t('jiku'), 's'));
      [16, 18, 20, 22, 24].forEach(v => g.append(line(X(v), 92, X(v), 100, 'ln'), txt(X(v), 116, v + '%', 'm s')));
      if (j !== 'hiru') g.append(s('circle', { cx: X(kritsu), cy: 96, r: 6, class: 'fs' }), txt(X(kritsu), 80, t('kijun'), 'm s g'));
      g.append(s('circle', { cx: X(ritsu), cy: 96, r: 8, class: Math.abs(sa) > 1.5 ? 'fr' : 'fa' }), txt(X(ritsu), 62, t(j), 'm s' + (Math.abs(sa) > 1.5 ? ' r' : ' ac')),
        txt(20, 146, t('kekka') + '：' + ritsu.toFixed(1) + '%（' + (sa >= 0 ? '+' : '') + sa.toFixed(1) + t('pt') + '）', 's' + (Math.abs(sa) > 1.5 ? ' r' : '')),
        txt(20, 174, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('taijuu'), W + ' kg'), rd(t('tooranikusa'), Z + ' Ω'), rd(t('shibouritsu'), ritsu.toFixed(1) + '%', Math.abs(sa) > 1.5 ? 'bad' : 'ok')),
        msg(t('s_' + j)));
      view.dataset.v = [j, Z, ritsu.toFixed(1)].join(); if (!u) return;
      if (j === 'undou' || j === 'asa') api.done(0); if (j === 'shokugo') api.done(1);
    }
    draw();
  });

  add('keiro', (el, t, api) => {
    let k = 'ashi', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['ashi', t('ashi')], ['te', t('te')], ['ryouhou', t('ryouhou')]], 'ashi', v => { k = v; u = 1; draw(); }).el), view);
    function draw() {
      const toru = k === 'ashi' ? ['kashi'] : k === 'te' ? ['joushi'] : ['kashi', 'joushi', 'taikan'];
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria') });
      const B = [['joushi', 200, 40, 80, 34], ['taikan', 200, 80, 80, 48], ['kashi', 200, 132, 80, 44]];
      B.forEach(([name, x, y, w, hh]) => { const hakaru = toru.includes(name);
        g.append(box(x, y, w, hh, hakaru ? 'bxa' : 'bxk', 4), txt(x + w / 2, y + hh / 2 + 5, t(name), 'm s' + (hakaru ? '' : ' g'))); });
      if (k !== 'te') g.append(arrow(160, 154, 200, 154, 'arr'), arrow(280, 154, 320, 154, 'arr'));
      if (k !== 'ashi') g.append(arrow(160, 58, 200, 58, 'arr'), arrow(280, 58, 320, 58, 'arr'));
      g.append(txt(20, 26, t('denryuu'), 's'),
        txt(20, 192, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('houhou'), t(k)), rd(t('hakaru'), toru.length + t('ko') + ' / 3' + t('ko'), toru.length === 3 ? 'ok' : 'bad')),
        msg(t('s_' + k)));
      view.dataset.v = [k, toru.length].join(); if (!u) return;
      if (k === 'ashi' || k === 'te') api.done(0); if (k === 'ryouhou') api.done(1);
    }
    draw();
  });
})();
