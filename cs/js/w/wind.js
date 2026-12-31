/* 技術の紹介「風車」 */
(() => {
  const { add, h, s, svg, txt, line, path, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, m);
  const RATE = 2000, AR = Math.PI * 40 * 40, wp = v => .5 * 1.225 * AR * v ** 3 / 1000, made = v => v < 3 || v > 25 ? 0 : Math.min(RATE, wp(v) * .42), fmt = v => Math.round(v).toLocaleString() + 'kW';
  const mill = (g, x, y, r, rot, ch, op) => { g.append(path(`M${x - 4} ${y}L${x - 7} ${y + r * 1.55}H${x + 7}L${x + 4} ${y}Z`, 'fs')); for (let i = 0; i < 3; i++) { const a = rot + i * 2.0944; g.append(path(`M${x} ${y}L${(x + r * .3 * Math.cos(a) - ch * Math.sin(a)).toFixed(1)} ${(y + r * .3 * Math.sin(a) + ch * Math.cos(a)).toFixed(1)}L${(x + r * Math.cos(a)).toFixed(1)} ${(y + r * Math.sin(a)).toFixed(1)}Z`, 'fb', { opacity: op || 1, stroke: 'var(--blue)', 'stroke-width': 1.5 })); } g.append(s('circle', { cx: x, cy: y, r: 6, class: 'fk' })); };

  add('wdcurve', (el, t, api) => {
    let v = 6, u = 0; const view = h('div'), seen = {}; el.append(slider(t('kaze'), 0, 30, 1, v, q => t('ms', { n: q }), q => { v = +q; u = 1; draw(); }).el, view);
    function draw() {
      const W = wp(v), E = made(v), on = E > 0, full = E >= RATE, g = svg(480, 236, { 'data-fit': 1, 'aria-label': t('aria') }); mill(g, 74, 92, 74, .5, !on ? 1.5 : full ? Math.max(3, 12 - (v - 11) * .6) : 13); const X = q => 196 + q * 9, Y = q => 190 - Math.min(3000, q) / 3000 * 164; g.append(line(196, 190, 470, 190, 'ln'), line(196, 20, 196, 190, 'ln')); const P = f => { let d = ''; for (let q = 0; q <= 30; q += .25) { const y = f(q); if (y > 3000) break; d += (d ? 'L' : 'M') + X(q).toFixed(1) + ' ' + Y(y).toFixed(1); } return d; }; g.append(path(P(wp), 'dash', { style: 'fill:none' }), path(P(made), 'lna', { style: 'fill:none;stroke-width:3' }), s('circle', { cx: X(v), cy: Y(E), r: 7, class: 'fg' })); [0, 10, 20, 30].forEach(q => g.append(txt(X(q), 208, String(q), q === 30 ? 'e s' : 'm s'))); g.append(txt(333, 228, t('jiku'), 'm s'), txt(190, Y(2000) + 4, '2000', 'e s'), txt(202, 16, t('jiku2'), 's'), txt(X(13.2), 40, t('motu'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('motu'), fmt(W)), rd(t('tukuru'), fmt(E), on ? 'ok' : 'bad')), msg(t(v < 3 ? 's_yowai' : v > 25 ? 's_tomeru' : full ? 's_teikaku' : 's_zenryoku'))); view.dataset.v = [v, W.toFixed(0), E.toFixed(0)].join(); if (!u) return; seen[v] = 1; if (seen[4] && seen[8]) api.done(0); if (v > 25) api.done(1);
    }
    draw();
  });

  const cp = l => { if (l < 1 || l > 13) return 0; const q = l < 7 ? (l - 7) / 5.4 : (l - 7) / 5.2; return Math.max(0, .46 * (1 - q * q * (1 + .15 * Math.abs(q)))); };
  add('wdtsr', (el, t, api) => {
    let v = 6, n = 5, a = 'te', u = 0, busy = 0; const seen = {}, view = h('div'), best = q => 7 * q / 40 * 60 / 2 / Math.PI; const sn = slider(t('kaiten'), 3, 20, .5, n, q => t('rpm', { n: q }), q => { if (busy) return; n = +q; u = 1; draw(); }); el.append(slider(t('kaze'), 4, 11, 1, v, q => t('ms', { n: q }), q => { v = +q; u = 1; draw(); }).el, h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('dare')), pick([['te', t('te')], ['kikai', t('kikai')]], a, q => { a = q; u = 1; draw(); }).el), sn.el, view);
    function draw() {
      if (a === 'kikai') { n = Math.round(best(v) * 2) / 2; busy = 1; sn.set(n); busy = 0; } const tip = n / 60 * 2 * Math.PI * 40, l = tip / v, c = cp(l), g = svg(480, 210, { 'data-fit': 1, 'aria-label': t('aria') }), X = q => 44 + q / 14 * 416, Y = q => 160 - q / .62 * 136; let d = ''; for (let q = 0; q <= 14; q += .1) d += (d ? 'L' : 'M') + X(q).toFixed(1) + ' ' + Y(cp(q)).toFixed(1); g.append(line(44, 160, 462, 160, 'ln'), line(44, 18, 44, 160, 'ln'), line(44, Y(.593), 462, Y(.593), 'lnr', { 'stroke-dasharray': '6 5' }), txt(456, Y(.593) + 16, t('betz'), 'e s'), path(d, 'lnb', { style: 'fill:none;stroke-width:3' }), s('circle', { cx: X(Math.min(14, l)), cy: Y(c), r: 8, class: c > .437 ? 'fg' : 'fa' })); [0, 3, 7, 10, 14].forEach(q => g.append(txt(X(q), 178, t('bai', { n: q }), q === 14 ? 'e s' : 'm s'))); [0, .2, .4].forEach(q => g.append(txt(38, Y(q) + 4, q * 100 + '%', 'e s'))); g.append(txt(252, 202, t('jiku'), 'm s'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('saki'), t('jisoku', { n: Math.round(tip * 3.6) })), rd(t('toridasu'), (c * 100).toFixed(0) + '%', c > .437 ? 'ok' : '')), msg(t(a === 'kikai' ? 's_kikai' : c > .437 ? 's_yoi' : l < 7 ? 's_osoi' : 's_hayai'))); view.dataset.v = [v, n, a, l.toFixed(2), c.toFixed(3)].join(); if (!u) return; if (a === 'te' && c > .437) { seen[v] = 1; if (Object.keys(seen).length >= 2) api.done(0); } if (a === 'kikai') { seen['k' + v] = 1; if (Object.keys(seen).filter(q => q[0] === 'k').length >= 3) api.done(1); }
    }
    draw();
  });

  const CT = .8, KN = 5, okure = (x, y, g) => { if (x <= 0) return 0; const q = .04 * x + .25, m = 1 - CT * Math.cos(g) / (8 * q * q), c = .3 * g / Math.cos(g) * (1 - Math.sqrt(1 - CT * Math.cos(g))) * x; return (1 - Math.sqrt(Math.max(m, 0))) * Math.exp(-((y - c) ** 2) / (2 * q * q)); };
  const denki = (G, dir) => G.map((g, i) => { const c = Math.cos(dir), n = Math.sin(dir), heru = Math.sqrt(G.slice(0, i).reduce((z, q, j) => z + okure((i - j) * KN * c, (i - j) * KN * n, q) ** 2, 0)); return 100 * (1 - heru) ** 3 * Math.cos(g) ** 1.9; });
  add('wdyaw', (el, t, api) => {
    let a = 0, b = 0, dr = '0', u = 0; const R = Math.PI / 180, view = h('div'); el.append(slider(t('ichi'), 0, 40, 5, a, q => q + '°', q => { a = +q; u = 1; draw(); }).el, slider(t('ni'), 0, 40, 5, b, q => q + '°', q => { b = +q; u = 1; draw(); }).el, h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('muki')), pick([['0', t('mae')], ['12', t('naname')]], dr, q => { dr = q; u = 1; draw(); }).el), view);
    function draw() {
      const dir = +dr * R, G = [a * R, b * R, 0], p = denki(G, dir), z = denki([0, 0, 0], dir), S = p.reduce((q, v) => q + v), S0 = z.reduce((q, v) => q + v), up = (S / S0 - 1) * 100, g = svg(480, 206, { 'data-fit': 1, 'aria-label': t('aria') }), K = 26, Px = i => 58 + i * KN * K, Py = () => 96; const c = Math.cos(dir), n = Math.sin(dir);
      for (let i = 0; i < 48; i++) for (let j = 0; j < 17; j++) { const X = i * 10, Y = 10 + j * 10, wx = (X - 58) / K, wy = (Y + 5 - 96) / K; let q = 0; G.forEach((gg, k) => { const dx = wx - k * KN, dy = wy, x = dx * c + dy * n, y = -dx * n + dy * c; q += okure(x, -y, gg) ** 2; }); const o = Math.min(1, Math.sqrt(q) * 2.2); if (o > .04) g.append(s('rect', { x: X, y: Y, width: 10.4, height: 10.4, class: 'fa', opacity: (o * .8).toFixed(2) })); }
      G.forEach((gg, i) => { const L = 13, th = gg + dir, x = Px(i), y = Py(i); g.append(line(x + L * Math.sin(th), y - L * Math.cos(th), x - L * Math.sin(th), y + L * Math.cos(th), 'lnb', { 'stroke-width': 6, 'stroke-linecap': 'round' }), txt(x, 200, p[i].toFixed(0), 'm b')); }); g.append(path("M6 96h26", 'ln', { 'stroke-width': 2, transform: `rotate(${dr} 58 96)` }), path('M30 91L38 96L30 101Z', 'fk', { transform: `rotate(${dr} 58 96)` }), txt(6, 186, t('kakudai'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('goukei'), S.toFixed(0)), rd(t('kurabe'), (up >= 0 ? '+' : '') + up.toFixed(0) + '%', up >= 5 ? 'ok' : up < -.5 ? 'bad' : '')), msg(t(a + b === 0 ? dr === '0' ? 's_massugu' : 's_yoko' : up >= 5 ? 's_fueta' : up >= 0 ? 's_sukosi' : dr === '0' ? 's_hetta' : 's_muda'))); view.dataset.v = [a, b, dr, p.map(v => v.toFixed(0)).join('/'), up.toFixed(1)].join(); if (!u) return; if (dr === '0' && up >= 5) api.done(0); if (dr === '12' && up < -1) api.done(1);
    }
    draw();
  });
})();
