/* 技術紹介「同じ色に、ならない」 */
(() => {
  const { add, h, s, svg, txt, box, line, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);
  const sw = (x, y, w, hh, col) => s('rect', { x, y, width: w, height: hh, rx: 4, style: `fill:${col};stroke:#8886;stroke-width:1` });
  const hsv = (hh, s, v) => {
    const c = v * s, x = c * (1 - Math.abs((hh / 60) % 2 - 1)), m = v - c;
    const t = [[c, x, 0], [x, c, 0], [0, c, x], [0, x, c], [x, 0, c], [c, 0, x]][Math.floor(hh / 60) % 6];
    return t.map(u => Math.round((u + m) * 255));
  };

  add('mazeru2', (el, t, api) => {
    const D = {
      hikari: { moto: [['#f00', 'a_aka'], ['#0f0', 'a_midori'], ['#00f', 'a_ao']],
        pair: [['#ff0', 'p_ki'], ['#0ff', 'p_mizu'], ['#f0f', 'p_momo']], all: ['#fff', 'm_shiro'] },
      ink: { moto: [['#0ff', 'a_mizu'], ['#f0f', 'a_momo'], ['#ff0', 'a_ki']],
        pair: [['#00f', 'p_ao'], ['#f00', 'p_aka'], ['#0f0', 'p_midori']], all: ['#4a4038', 'm_kusunda'] }
    };
    let k = 'hikari', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['hikari', t('k_hikari')], ['ink', t('k_ink')]], 'hikari', v => { k = v; u = 1; draw(); }).el), view);
    function draw() {
      const d = D[k], hi = k === 'hikari';
      const g = svg(480, 214, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 18, t('jiku'), 's'));
      g.append(txt(20, 42, t('moto2'), 's g'));
      d.moto.forEach((m, i) => g.append(sw(20 + i * 86, 50, 78, 30, m[0]), txt(59 + i * 86, 96, t(m[1]), 'm s g')));
      g.append(txt(20, 124, t('futatsu2'), 's g'));
      d.pair.forEach((m, i) => g.append(sw(20 + i * 86, 132, 78, 30, m[0]), txt(59 + i * 86, 178, t(m[1]), 'm s g')));
      g.append(txt(300, 124, t('zenbu2'), 's g'), sw(300, 132, 160, 30, d.all[0]), txt(380, 178, t(d.all[1]), 'm s' + (hi ? ' g' : ' r')));
      g.append(txt(20, 206, t(hi ? 'h_hikari' : 'h_ink'), 's' + (hi ? ' ac' : ' r')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('zenbu2'), t(d.all[1]), hi ? 'ok' : 'bad')),
        msg(t(hi ? 's_hikari' : 's_ink')));
      view.dataset.v = [k].join(); if (!u) return;
      if (!hi) api.done(0); else api.done(1);
    }
    draw();
  });

  add('sanjiku', (el, t, api) => {
    let hh = 30, s = 100, v = 100, u = 0; const view = h('div');
    el.append(slider(t('iroai'), 0, 350, 10, 30, x => x + '°', x => { hh = +x; u = 1; draw(); }).el,
      slider(t('azayaka'), 0, 100, 5, 100, x => x + ' %', x => { s = +x; u = 1; draw(); }).el,
      slider(t('akarusa'), 10, 100, 5, 100, x => x + ' %', x => { v = +x; u = 1; draw(); }).el, view);
    function draw() {
      const c = hsv(hh, s / 100, v / 100), col = `rgb(${c.join()})`;
      const lum = (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255;
      const g = svg(480, 196, { 'data-fit': 1, 'aria-label': t('aria2') });
      g.append(txt(20, 18, t('jiku2'), 's'));
      g.append(sw(20, 30, 180, 80, col));
      for (let i = 0; i < 36; i++) g.append(sw(220 + i * 7, 30, 6, 22, `rgb(${hsv(i * 10, 1, 1).join()})`));
      g.append(line(220 + (hh / 10) * 7 + 3, 26, 220 + (hh / 10) * 7 + 3, 56, 'lnb'), txt(220, 70, t('iroai'), 's g'));
      for (let i = 0; i <= 20; i++) g.append(sw(220 + i * 12, 78, 11, 20, `rgb(${hsv(hh, i / 20, v / 100).join()})`));
      g.append(line(220 + (s / 5) * 12 + 5, 74, 220 + (s / 5) * 12 + 5, 102, 'lnb'), txt(220, 116, t('azayaka'), 's g'));
      g.append(txt(20, 136, 'R G B　' + c.join(' '), 's ac'),
        txt(20, 158, t('kanjiru') + '　' + (lum * 100).toFixed(0) + ' %　' + t('tanjun') + '　' + ((c[0] + c[1] + c[2]) / 3 / 255 * 100).toFixed(0) + ' %', 's g'),
        txt(20, 182, t('memo'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd('R G B', c.join(' ')), rd(t('kanjiru'), (lum * 100).toFixed(0) + ' %')),
        msg(t(s <= 10 ? 's2_hai' : v <= 30 ? 's2_kurai' : hh >= 90 && hh <= 160 ? 's2_midori' : 's2_futsuu')));
      view.dataset.v = [hh, s, v, c.join()].join(); if (!u) return;
      if (s <= 10) api.done(0); if (hh >= 90 && hh <= 160 && s > 10 && v > 30) api.done(1);
    }
    draw();
  });

  add('kuro', (el, t, api) => {
    let k = 'sanshoku', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['sanshoku', t('k_san')], ['yonshoku', t('k_yon')]], 'sanshoku', v => { k = v; u = 1; draw(); }).el), view);
    function draw() {
      const yon = k === 'yonshoku', col = yon ? '#0d0c0b' : '#4a4038';
      const g = svg(480, 202, { 'data-fit': 1, 'aria-label': t('aria3') });
      g.append(txt(20, 18, t('jiku3'), 's'));
      const inks = yon ? [['#0ff', 'i_c'], ['#f0f', 'i_m'], ['#ff0', 'i_y'], ['#111', 'i_k']] : [['#0ff', 'i_c'], ['#f0f', 'i_m'], ['#ff0', 'i_y']];
      inks.forEach((m, i) => g.append(sw(20 + i * 64, 32, 56, 26, m[0]), txt(48 + i * 64, 76, t(m[1]), 'm s g')));
      g.append(txt(20, 106, t('kasaneru'), 's g'), sw(20, 114, 200, 40, col), txt(120, 170, t(yon ? 'r_kuro' : 'r_kusunda'), 'm s' + (yon ? ' ac' : ' r')));
      g.append(txt(250, 130, t('mihon'), 's g'), sw(250, 114, 90, 40, '#000'), txt(295, 170, t('r_honmono'), 'm s g'));
      g.append(txt(20, 196, t(yon ? 'h_yon' : 'h_san'), 's' + (yon ? ' ac' : ' r')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kasaneru'), t(yon ? 'r_kuro' : 'r_kusunda'), yon ? 'ok' : 'bad')),
        msg(t(yon ? 's3_yon' : 's3_san')));
      view.dataset.v = [k].join(); if (!u) return;
      if (!yon) api.done(0); else api.done(1);
    }
    draw();
  });
})();
