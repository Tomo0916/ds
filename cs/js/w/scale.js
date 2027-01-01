/* 講座「その数字で、平均を取ってよいか」 */
(() => {
  const { add, h, s, svg, txt, box, line, slider, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('shakudo', (el, t, api) => {
    const D = { yuubin: [1, 0, 0, 0], manzoku: [1, 1, 0, 0], kion: [1, 1, 1, 0], uriage: [1, 1, 1, 1] };
    const OP = ['onaji', 'junban', 'sa', 'hi'];
    let cur = 'manzoku', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick(Object.keys(D).map(k => [k, t(k)]), 'manzoku', v => { cur = v; u = 1; draw(); }).el), view);
    function draw() {
      const v = D[cur], kazu = v.reduce((a, b) => a + b, 0);
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 26, t('jiku'), 's'));
      OP.forEach((k, i) => { const y = 44 + i * 30;
        g.append(txt(24, y + 17, t(k), 's'), box(200, y, 54, 24, v[i] ? 'bxg' : 'bxr', 4),
          txt(227, y + 17, v[i] ? '○' : '×', 'm s' + (v[i] ? ' ac' : ' r')),
          txt(270, y + 17, t(k + '_' + (v[i] ? 'ok' : 'ng')), 's' + (v[i] ? ' g' : ' r'))); });
      g.append(txt(20, 180, t('shu') + '：' + t('n_' + cur), 's ac'), txt(20, 198, t('chui') + '：' + t('m_' + cur), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('data'), t(cur)), rd(t('shu'), t('n_' + cur)), rd(t('dekiru'), kazu + ' / 4')), msg(t('s_' + cur)));
      view.dataset.v = [cur, kazu].join(); if (!u) return;
      if (cur === 'yuubin') api.done(0); if (cur === 'kion') api.done(1);
    }
    draw();
  });

  add('junjo', (el, t, api) => {
    const TEN = { hitoshii: [0, 25, 50, 75, 100], ue: [0, 20, 40, 60, 100], shita: [0, 40, 60, 80, 100] };
    const RAB = ['r1', 'r2', 'r3', 'r4', 'r5'];
    let oki = 'hitoshii', totemo = 15, u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick(Object.keys(TEN).map(k => [k, t(k)]), 'hitoshii', v => { oki = v; u = 1; draw(); }).el),
      slider(t('totemo'), 0, 40, 5, 15, v => v + t('nin'), v => { totemo = +v; u = 1; draw(); }).el, view);
    function draw() {
      const N = [5, 10, 30, 40, totemo], ten = TEN[oki], goukei = N.reduce((a, b) => a + b, 0);
      const heikin = N.reduce((a, n, i) => a + n * ten[i], 0) / goukei;
      let c = 0, chuuou = 0; for (let i = 0; i < 5; i++) { c += N[i]; if (c >= goukei / 2) { chuuou = i; break; } }
      const g = svg(480, 210, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 26, t('jiku2'), 's'));
      N.forEach((n, i) => { const y = 40 + i * 28, w = Math.max(2, n * 5.6);
        g.append(txt(20, y + 16, t(RAB[i]), 's' + (i === chuuou ? ' ac' : '')),
          box(120, y, w, 20, i === chuuou ? 'bxa' : 'bxb', 3), txt(126 + w, y + 16, n + t('nin'), 's'),
          txt(462, y + 16, ten[i] + t('ten'), 'e s g')); });
      g.append(txt(20, 196, t('heikin') + '：' + heikin.toFixed(1) + t('ten') + '　' + t('chuuou') + '：' + t(RAB[chuuou]), 's ac'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('heikin'), heikin.toFixed(1) + t('ten')), rd(t('chuuou'), t(RAB[chuuou]))), msg(t('s_' + oki)));
      view.dataset.v = [oki, totemo, heikin.toFixed(1), chuuou].join(); if (!u) return;
      if (oki === 'ue') api.done(0); if (oki === 'shita') api.done(1);
    }
    draw();
  });

  add('onehot', (el, t, api) => {
    const NAME = { junjo: ['matsu', 'take', 'ume'], suuji: ['aka', 'ao', 'midori'], onehot: ['aka', 'ao', 'midori'] };
    let hou = 'junjo', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['junjo', t('m_junjo')], ['suuji', t('m_suuji')], ['onehot', t('m_onehot')]], 'junjo', v => { hou = v; u = 1; draw(); }).el), view);
    function draw() {
      const suu = hou !== 'onehot', IRO = NAME[hou], warui = hou === 'suuji';
      const kyori = (i, j) => suu ? Math.abs(i - j) : (i === j ? 0 : Math.SQRT2);
      const g = svg(480, 214, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 26, t('jk_' + hou), 's'));
      IRO.forEach((k, i) => { const x = 150 + i * 90;
        g.append(txt(x, 56, t(k), 'm s'), txt(x, 74, suu ? (i + 1) + '' : t('v' + i), 'm s g')); });
      IRO.forEach((k, i) => { const y = 96 + i * 34;
        g.append(txt(24, y + 16, t(k), 's'));
        IRO.forEach((k2, j) => { const x = 150 + j * 90, d = kyori(i, j);
          g.append(box(x - 34, y, 68, 24, i === j ? 'bxs' : (warui && d > 1 ? 'bxr' : 'bxb'), 4),
            txt(x, y + 16, d.toFixed(2), 'm s' + (warui && d > 1 ? ' r' : ''))); }); });
      g.append(txt(20, 208, t('st_' + hou), 's' + (warui ? ' r' : ' ac')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('hashi'), kyori(0, 2).toFixed(2), warui ? 'bad' : 'ok'), rd(t('tonari'), kyori(0, 1).toFixed(2))), msg(t('s_' + hou)));
      view.dataset.v = [hou, kyori(0, 2).toFixed(2)].join(); if (!u) return;
      if (hou === 'suuji') api.done(0); if (hou === 'onehot') api.done(1);
    }
    draw();
  });
})();
