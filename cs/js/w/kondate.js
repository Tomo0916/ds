/* 技術紹介「こんだてを、計算で決める」 */
(() => {
  const { add, h, svg, txt, box, line, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);
  const F = [[360, 9.0, 1.0, 20], [340, 22.0, 6.0, 60], [23, 1.3, 0.3, 15], [20, 2.2, 2.0, 40]];
  const NEED = [2000, 60, 7.5];

  add('eiyou', (el, t, api) => {
    let a = [300, 100, 100, 100], u = 0; const view = h('div');
    F.forEach((_, i) => el.append(slider(t('f' + i), 0, 800, 50, a[i], v => v + ' g', v => { a[i] = +v; u = 1; draw(); }).el));
    el.append(view);
    function draw() {
      const n = [0, 1, 2].map(j => a.reduce((s, x, i) => s + x / 100 * F[i][j], 0));
      const cost = a.reduce((s, x, i) => s + x / 100 * F[i][3], 0);
      const ok = n.every((v, j) => v >= NEED[j]);
      const g = svg(480, 196, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 20, t('jiku'), 's'));
      ['n0', 'n1', 'n2'].forEach((k, j) => {
        const y = 38 + j * 38, r = n[j] / NEED[j];
        g.append(txt(20, y + 14, t(k), 's g'), box(150, y, Math.max(3, Math.min(250, 180 * r)), 20, n[j] >= NEED[j] ? 'bxg' : 'bxr', 3),
          line(150 + 180, y - 4, 150 + 180, y + 24, 'lna'),
          txt(470, y + 14, Math.round(n[j] * 10) / 10 + ' / ' + NEED[j], 's e' + (n[j] >= NEED[j] ? '' : ' r')));
      });
      g.append(txt(20, 168, t('hiyou') + '：' + Math.round(cost) + ' 円', 's'),
        txt(20, 192, t(ok ? 'h_mitashita' : 'h_tarinai'), 's' + (ok ? ' ac' : ' r')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('hiyou'), Math.round(cost) + ' 円'), rd(t('kijun'), t(ok ? 'mitasu' : 'tarinai'), ok ? 'ok' : 'bad')),
        msg(t(ok ? (cost < 300 ? 's_yasui' : 's_takai') : 's_tarinai')));
      view.dataset.v = [a.join('-'), ok, Math.round(cost)].join(); if (!u) return;
      if (!ok) api.done(0); else api.done(1);
    }
    draw();
  });

  add('jouken2', (el, t, api) => {
    const R = { eiyou: [140, '小麦粉 550g、乾燥豆 50g'], cap: [160, '小麦粉 500g、乾燥豆 100g'], yasai: [182, '小麦粉 500g、乾燥豆 50g、キャベツ 350g'] };
    const K = ['eiyou', 'cap', 'yasai'];
    let k = 'eiyou', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick(K.map(x => [x, t('j_' + x)]), 'eiyou', v => { k = v; u = 1; draw(); }).el), view);
    function draw() {
      const [c] = R[k], base = R.eiyou[0];
      const g = svg(480, 196, { 'data-fit': 1, 'aria-label': t('aria2') });
      g.append(txt(20, 20, t('jiku2'), 's'));
      K.forEach((x, i) => {
        const y = 38 + i * 36, on = x === k;
        g.append(txt(20, y + 14, t('j_' + x), 's' + (on ? '' : ' g')),
          box(190, y, Math.max(3, 200 * R[x][0] / 200), 20, on ? 'bxa' : 'bxs', 3),
          txt(470, y + 14, R[x][0] + ' 円', 's e' + (on ? '' : ' g')));
      });
      g.append(txt(20, 160, t('naka') + '：' + R[k][1], 's'),
        txt(20, 184, t('sa') + '：' + (c - base >= 0 ? '+' : '') + (c - base) + ' 円', 's' + (c > base ? ' r' : ' ac')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('hiyou'), c + ' 円'), rd(t('sa'), (c - base >= 0 ? '+' : '') + (c - base) + ' 円', c > base ? 'bad' : 'ok')),
        msg(t('s2_' + k)));
      view.dataset.v = [k, c].join(); if (!u) return;
      if (k === 'eiyou') api.done(0); if (k === 'yasai') api.done(1);
    }
    draw();
  });

  add('seisuu', (el, t, api) => {
    let need = 7, u = 0; const view = h('div');
    el.append(slider(t('hitsuyou'), 1, 30, 1, 7, v => v + ' ' + t('ninbun'), v => { need = +v; u = 1; draw(); }).el, view);
    const PACK = 4, PRICE = 320;
    function draw() {
      const renzoku = need / PACK * PRICE, fukuro = Math.ceil(need / PACK), seisuu = fukuro * PRICE;
      const amari = fukuro * PACK - need, muda = seisuu - renzoku;
      const g = svg(480, 192, { 'data-fit': 1, 'aria-label': t('aria3') });
      g.append(txt(20, 20, t('jiku3'), 's'));
      const mx = Math.max(seisuu, 1);
      [[t('renzoku'), renzoku, 'bxs'], [t('fukuro'), seisuu, amari ? 'bxa' : 'bxg']].forEach((r, i) => {
        const y = 42 + i * 40;
        g.append(txt(20, y + 14, r[0], 's g'), box(170, y, Math.max(3, 250 * r[1] / mx), 20, r[2], 3),
          txt(470, y + 14, Math.round(r[1]) + ' 円', 's e'));
      });
      g.append(txt(20, 142, t('kazu') + '：' + fukuro + ' ' + t('fukuro2') + '　' + t('amari') + '：' + amari + ' ' + t('ninbun'), 's'),
        txt(20, 166, t('muda') + '：' + Math.round(muda) + ' 円', 's' + (muda > 0 ? ' r' : ' ac')),
        txt(20, 188, t(amari ? 'h_amaru' : 'h_pittari'), 's' + (amari ? ' r' : ' ac')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kazu'), fukuro + ' ' + t('fukuro2')), rd(t('muda'), Math.round(muda) + ' 円', amari ? 'bad' : 'ok')),
        msg(t(amari ? 's3_amaru' : 's3_pittari')));
      view.dataset.v = [need, fukuro, amari].join(); if (!u) return;
      if (amari) api.done(0); else api.done(1);
    }
    draw();
  });
})();
