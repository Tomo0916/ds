/* 技術紹介「縞を当てて、形を測る」 */
(() => {
  const { add, h, s, svg, txt, box, line, path, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('shima', (el, t, api) => {
    let katachi = 'taira', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['taira', t('taira')], ['dansa', t('dansa')], ['kyokumen', t('kyokumen')]], 'taira', v => { katachi = v; u = 1; draw(); }).el), view);
    function draw() {
      const f = x => katachi === 'taira' ? 0 : katachi === 'dansa' ? (x > 240 ? 26 : 0) : Math.sin((x - 30) / 420 * Math.PI) * 26;
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 26, t('jiku'), 's'));
      for (let i = 0; i < 12; i++) {
        let d = '';
        for (let y = 40; y <= 150; y += 5) { const x = 42 + i * 36 + f(42 + i * 36) * (y - 40) / 110 * 1.2;
          d += (y === 40 ? 'M' : 'L') + x.toFixed(1) + ' ' + y; }
        g.append(path(d, i % 2 ? 'lna' : 'lnb', { style: 'fill:none;stroke-width:3' }));
      }
      g.append(txt(20, 174, t(katachi === 'taira' ? 'z_taira' : 'z_magaru'), 's' + (katachi === 'taira' ? '' : ' ac')),
        txt(20, 196, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('katachi'), t(katachi)), rd(t('shima2'), t(katachi === 'taira' ? 'massugu' : 'magaru'), katachi === 'taira' ? '' : 'ok')),
        msg(t('s_' + katachi)));
      view.dataset.v = [katachi].join(); if (!u) return;
      if (katachi === 'taira') api.done(0); if (katachi !== 'taira') api.done(1);
    }
    draw();
  });

  add('bunkai', (el, t, api) => {
    let kyori = 300, kisen = 25, u = 0; const view = h('div');
    el.append(slider(t('kyori'), 100, 2000, 100, 300, v => v + ' mm', v => { kyori = +v; u = 1; draw(); }).el,
      slider(t('kisen'), 10, 100, 5, 25, v => v + ' mm', v => { kisen = +v; u = 1; draw(); }).el, view);
    function draw() {
      const f = (z, b) => z * z / (b * 600) * 0.05;
      const ima = f(kyori, kisen), komakai = ima <= 1;
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria') });
      const X = z => 30 + (z - 100) / 1900 * 420, Y = v => 150 - Math.min(140, Math.log10(Math.max(0.02, v) / 0.02) * 42);
      let d = '';
      for (let z = 100; z <= 2000; z += 20) d += (z === 100 ? 'M' : 'L') + X(z).toFixed(1) + ' ' + Y(f(z, kisen)).toFixed(1);
      g.append(line(30, 150, 456, 150, 'ln'), path(d, 'lna', { style: 'fill:none;stroke-width:2.6' }),
        s('circle', { cx: X(kyori), cy: Y(ima), r: 6, class: 'fa' }),
        txt(20, 26, t('jiku2'), 's'), txt(30, 170, '100 mm', 's'), txt(456, 170, '2000 mm', 'e s'),
        txt(20, 194, t('komakasa') + '：' + ima.toFixed(2) + ' mm　' + t('setsumei2'), 's' + (komakai ? ' ac' : ' r')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kyori'), kyori + ' mm'), rd(t('kisen'), kisen + ' mm'), rd(t('komakasa'), ima.toFixed(2) + ' mm', komakai ? 'ok' : 'bad')),
        msg(t(kyori <= 300 ? 's_chikai' : ima > 5 ? 's_tooi' : 's_chuu')));
      view.dataset.v = [kyori, kisen, ima.toFixed(2)].join(); if (!u) return;
      if (ima > 5) api.done(0); if (kisen >= 80) api.done(1);
    }
    draw();
  });

  add('nigate', (el, t, api) => {
    const M = { shiro: [0.8, 'ok'], kuro: [0.08, 'ng'], toumei: [0.05, 'ng'], kagami: [0.02, 'ng'] };
    let m = 'shiro', hi = 30, u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['shiro', t('shiro')], ['kuro', t('kuro')], ['toumei', t('toumei')], ['kagami', t('kagami')]], 'shiro', v => { m = v; u = 1; draw(); }).el),
      slider(t('hikari'), 0, 100, 10, 30, v => v + '%', v => { hi = +v; u = 1; draw(); }).el, view);
    function draw() {
      const [han] = M[m];
      const shingou = han * 100, zatsuon = 8 + hi * 0.9, hi_sn = shingou / zatsuon, yomeru = hi_sn >= 2;
      const g = svg(480, 190, { 'data-fit': 1, 'aria-label': t('aria') });
      const W = v => Math.max(2, Math.min(380, v * 3.6));
      [['shingou', shingou, 'bxa'], ['zatsuon', zatsuon, 'bxr']].forEach(([k, v, c], j) => {
        const y = 48 + j * 44;
        g.append(txt(20, y + 17, t(k), 's'), box(150, y, W(v), 24, c, 3), txt(158 + W(v), y + 17, Math.round(v) + '', 's'));
      });
      g.append(txt(20, 30, t('jiku3'), 's'),
        txt(20, 152, t('hiritsu') + '：' + hi_sn.toFixed(1), 's' + (yomeru ? ' ac' : ' r')),
        txt(200, 152, t(yomeru ? 'z_yomeru' : 'z_muri'), 's' + (yomeru ? ' ac' : ' r')),
        txt(20, 180, t('setsumei3'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('aite'), t(m)), rd(t('hikari'), hi + '%'), rd(t('kekka'), t(yomeru ? 'hakareru' : 'hakarenai'), yomeru ? 'ok' : 'bad')),
        msg(t(!yomeru ? (m === 'shiro' ? 's_mabushii' : 's_' + m) : 's_ok')));
      view.dataset.v = [m, hi, hi_sn.toFixed(1)].join(); if (!u) return;
      if (!yomeru) api.done(0); if (yomeru) api.done(1);
    }
    draw();
  });
})();
