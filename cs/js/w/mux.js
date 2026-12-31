/* 講座「たくさんの中から、1本を選ぶ」：セレクタとデコーダ */
(() => {
  const { add, h, s, svg, txt, box, line, path, btn, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('mux4', (el, t, api) => {
    const NE = ['A', 'B', 'C', 'D']; let sel = 0, u = 0; const view = h('div'), mita = new Set();
    el.append(h('div', { class: 'row' }, pick([[0, '00'], [1, '01'], [2, '10'], [3, '11']], sel, v => { sel = +v; u = 1; mita.add(sel); draw(); }).el), view);
    function draw() {
      const s1 = sel & 1, s0 = (sel >> 1) & 1;                 /* 上の桁で上下、下の桁で左右 */
      const g = svg(480, 190, { 'data-fit': 1, 'aria-label': t('aria') });
      const ue = NE[s1], shita = NE[2 + s1], deru = s0 ? shita : ue;
      /* 入力4本 */
      NE.forEach((n, i) => {
        const y = 30 + i * 42, on = (i % 2) === s1;
        g.append(box(30, y - 13, 46, 26, on ? 'bxa' : 'bx'), txt(53, y + 5, n, 'm b' + (on ? ' ac' : ' g')));
        g.append(line(76, y, 150, y, on ? 'lna' : 'lng', { style: on ? 'stroke-width:2.4' : '' }));
      });
      /* 1段目：2つのセレクタ */
      [0, 1].forEach(k => {
        const y = 51 + k * 84, kachi = NE[2 * k + s1], tsukau = (s0 === k);
        g.append(box(150, y - 26, 58, 52, tsukau ? 'bxa' : 'bx'), txt(179, y - 4, t('sen'), 'm s'), txt(179, y + 14, kachi, 'm b ac'));
        g.append(line(208, y, 290, y, tsukau ? 'lna' : 'lng', { style: tsukau ? 'stroke-width:2.4' : '' }));
      });
      /* 2段目 */
      g.append(box(290, 55, 58, 76, 'bxa'), txt(319, 86, t('sen'), 'm s'), txt(319, 106, deru, 'm b ac'),
        line(348, 93, 410, 93, 'lna', { style: 'stroke-width:2.4' }), box(410, 73, 50, 40, 'bxa'), txt(435, 99, deru, 'm xl ac'),
        txt(435, 128, t('deru'), 'm s'), txt(179, 160, t('dan1'), 'm s'), txt(319, 160, t('dan2'), 'm s'),
        txt(30, 180, t('erabi') + '：' + s0 + s1 + t('kudari'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('erabi'), s0 + '' + s1), rd(t('deru'), deru, 'ok'), rd(t('mita'), mita.size + '/4')),
        msg(t(sel === 0 ? 's_00' : mita.size >= 4 ? 's_zenbu' : 's_ippan')));
      view.dataset.v = [s0 + '' + s1, deru].join(); if (!u) return;
      if (deru === 'D') api.done(0); if (mita.size >= 4) api.done(1);
    }
    draw();
  });

  add('decoder', (el, t, api) => {
    let bit = [0, 0, 0], u = 0; const view = h('div'), mita = new Set();
    const row = h('div', { class: 'row' });
    bit.forEach((_, i) => row.append(btn(t('bit') + (2 - i), () => { bit[i] ^= 1; u = 1; mita.add(bit[0] * 4 + bit[1] * 2 + bit[2]); draw(); })));
    el.append(row, view);
    function draw() {
      const n = bit[0] * 4 + bit[1] * 2 + bit[2];
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria') });
      bit.forEach((b, i) => { const x = 60 + i * 44; g.append(box(x - 20, 14, 40, 28, b ? 'bxa' : 'bx'), txt(x, 33, String(b), 'm b' + (b ? ' ac' : ' g')), txt(x, 58, t('bit') + (2 - i), 'm s')); });
      g.append(box(30, 70, 150, 40, 'bxb'), txt(105, 95, t('kairo'), 'm b'));
      for (let i = 0; i < 8; i++) {
        const y = 24 + i * 21, on = i === n;
        g.append(line(180, 90, 250, y, on ? 'lna' : 'lng', { style: on ? 'stroke-width:2.4' : 'opacity:.35' }),
          box(250, y - 10, 34, 20, on ? 'bxa' : 'bx'), txt(267, y + 5, String(i), 'm s' + (on ? ' ac' : ' g')),
          txt(296, y + 5, on ? '1' : '0', 'b' + (on ? ' ac' : ' g')),
          box(320, y - 10, 130, 20, on ? 'bxa' : 'bx'), txt(330, y + 5, t('gyou') + i, 's' + (on ? ' ac' : ' g')));
      }
      g.append(txt(30, 130, t('setsumei'), 's'), txt(30, 150, t('setsumei2'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('adress'), bit.join('')), rd(t('hiraku'), t('gyou') + n, 'ok'), rd(t('tsuketa'), '1' + t('hon'))),
        msg(t(n === 5 ? 's_5' : mita.size >= 4 ? 's_itsumo' : 's_ippan')));
      view.dataset.v = [bit.join(''), n].join(); if (!u) return;
      if (n === 5) api.done(0); if (mita.size >= 4) api.done(1);
    }
    draw();
  });

  add('muxsize', (el, t, api) => {
    let keta = 2, u = 0; const view = h('div');
    el.append(slider(t('keta'), 2, 27, 1, 2, v => v + t('hon'), v => { keta = +v; u = 1; draw(); }).el, view);
    function draw() {
      const n = Math.pow(2, keta), kazu = n - 1;
      const g = svg(480, 120, { 'data-fit': 1, 'aria-label': t('aria') }), X = k => 30 + (k - 2) / 25 * 400;
      g.append(line(30, 96, 440, 96, 'ln'));
      for (let k = 2; k <= 27; k++) { const hi = k / 27 * 70, c = k === keta ? 'fa' : 'fs';
        g.append(box(X(k) - 6, 96 - hi, 12, hi, c === 'fa' ? 'bxa' : 'bx')); }
      g.append(txt(30, 112, '4' + t('bon'), 's'), txt(440, 112, '1' + t('oku') + t('bon'), 'e s'), txt(30, 16, t('tate'), 's'),
        txt(X(keta), 92 - keta / 27 * 70, keta + t('dan'), 'm s ac'));
      const comma = x => x.toLocaleString('ja-JP');
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('iri'), comma(n) + t('bon')), rd(t('erabi'), keta + t('hon')), rd(t('soshi'), comma(kazu) + t('ko')), rd(t('dansuu'), keta + t('dan'), 'ok')),
        msg(t(keta >= 24 ? 's_ookii' : keta <= 3 ? 's_chiisai' : 's_ippan')));
      view.dataset.v = [keta, kazu].join(); if (!u) return;
      if (keta >= 24) api.done(0); if (keta <= 3) api.done(1);
    }
    draw();
  });
})();
