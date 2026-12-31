/* 技術の紹介「切る場所を、1か所に決める」：ゲノム編集の設計 */
(() => {
  const { add, h, s, svg, txt, line, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m), DNA = 'ACGT';
  /* 位置ごとの重み：PAMに近いほど、1文字のちがいが効く（MITスコアの考え方） */
  const W = [0, 0, .014, 0, 0, .395, .317, 0, .389, .079, .445, .508, .613, .851, .732, .828, .615, .804, .685, .583];
  const sc = pos => { if (!pos.length) return 1; let p = 1; pos.forEach(i => p *= 1 - W[i]); const d = pos.length > 1 ? (pos[pos.length - 1] - pos[0]) / (pos.length - 1) : 19, dd = ((19 - d) / 19 * 4 + 1); return p / (dd * dd) / (pos.length * pos.length); };

  add('crmis', (el, t, api) => {
    let k = 0, u = 0; const view = h('div'), D = new Set(), G = 3e9;
    el.append(slider(t('chigai'), 0, 4, 1, 0, v => t('moji', { n: v }), v => { k = +v; u = 1; draw(); }).el, view);
    function draw() {
      const C = (n, r) => { let x = 1; for (let i = 0; i < r; i++) x = x * (n - i) / (i + 1); return x; };
      const pat = C(20, k) * Math.pow(3, k), exp = G / Math.pow(4, 20) * pat * 1 / 16 * 2;
      const g = svg(480, 120, { 'data-fit': 1, 'aria-label': t('aria') }), X = v => 30 + (Math.log10(Math.max(.1, v)) + 1) / 11 * 430;
      g.append(line(30, 76, 460, 76, 'ln')); [0, 2, 4, 6, 8, 10].forEach(e => g.append(line(X(10 ** e), 70, X(10 ** e), 82, 'ln'), txt(X(10 ** e), 98, e ? '10^' + e : '1', 'm s')));
      g.append(s('circle', { cx: X(pat), cy: 76, r: 7, class: 'fb' }), txt(X(pat), 60, t('katachi'), 'm s'), s('circle', { cx: X(Math.max(.2, exp)), cy: 76, r: 9, class: exp > 50 ? 'fr' : 'fg' }), txt(X(Math.max(.2, exp)), 32, t('mitsukaru'), 'm s'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('katachi'), Math.round(pat).toLocaleString('en-US')), rd(t('mitsukaru'), exp < 1 ? exp.toFixed(2) : Math.round(exp).toLocaleString('en-US') + t('kasho'), exp > 50 ? 'bad' : 'ok')), msg(t(k === 0 ? 's_zero' : k >= 3 ? 's_ooi' : 's_sukoshi'))); view.dataset.v = [k, Math.round(pat), Math.round(exp)].join(); if (!u) return; if (k === 0) D.add(1); if (k >= 3) D.add(2); if (D.size === 2) api.done(0);
    }
    draw();
  });

  add('crpos', (el, t, api) => {
    const P = [19, 10, 2]; let i = 1, u = 0; const view = h('div'), D = new Set();
    el.append(slider(t('basho'), 1, 20, 1, 1, v => t('ban', { n: v }), v => { i = +v; u = 1; draw(); }).el, view);
    function draw() {
      const pos = [20 - i], v = sc(pos), g = svg(480, 150, { 'data-fit': 1, 'aria-label': t('aria') }), X = q => 16 + q * 20.4;
      for (let q = 0; q < 20; q++) { const on = q === 20 - i; g.append(s('rect', { x: X(q), y: 40, width: 19, height: 30, rx: 3, class: on ? 'fr' : 'fb', opacity: on ? .85 : .3 }), txt(X(q) + 9.5, 60, 'ACGT'[(q * 7 + 3) % 4], 'm s mono' + (on ? ' inv' : '')), txt(X(q) + 9.5, 32, 20 - q, 'm s')); }
      g.append(s('rect', { x: X(20) + 2, y: 40, width: 44, height: 30, rx: 3, class: 'fa', opacity: .6 }), txt(X(20) + 24, 60, 'PAM', 'm s'), txt(16, 88, t('tooi'), 's'), txt(X(20) + 46, 88, t('chikai'), 'e s'));
      const bw = 400 * v; g.append(s('rect', { x: 16, y: 104, width: Math.max(2, bw), height: 22, class: v > .3 ? 'fr' : 'fg', opacity: .6 }), txt(16, 142, t('nokoru'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kiru'), (v * 100).toFixed(0) + '%', v > .3 ? 'bad' : 'ok')), msg(t(i <= 5 ? 's_chikai' : i >= 16 ? 's_tooi' : 's_mannaka'))); view.dataset.v = [i, (v * 100).toFixed(0)].join(); if (!u) return; if (i >= 16) D.add(1); if (i <= 5) D.add(2); if (D.size === 2) api.done(0); void P;
    }
    draw();
  });

  add('crpick', (el, t, api) => {
    let g0 = 0, u = 0, sd = 5; const view = h('div'), D = new Set();
    const make = sd2 => { const r = rng(sd2), G = []; for (let q = 0; q < 4; q++) { const O = [], n = 2 + Math.floor(r() * 14); for (let j = 0; j < n; j++) { const mm = 1 + Math.floor(r() * 4), pos = []; while (pos.length < mm) { const p = Math.floor(r() * 20); if (!pos.includes(p)) pos.push(p); } pos.sort((a, b) => a - b); O.push([pos, sc(pos)]); } G.push(O); } return G; };
    el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('kouho')), pick([0, 1, 2, 3].map(q => [String(q), t('g', { n: q + 1 })]), '0', v => { g0 = +v; u = 1; draw(); }).el, btn(t('betsu'), () => { sd++; u = 1; draw(); })), view);
    function draw() {
      const G = make(sd), SP = G.map(O => 100 / (1 + O.reduce((a, q) => a + q[1], 0) * 100)), O = G[g0], gg = svg(480, 170, { 'data-fit': 1, 'aria-label': t('aria') }), X = v => 30 + Math.max(0, Math.log10(Math.max(1e-4, v)) + 4) / 4 * 420;
      G.forEach((Q, q) => { const y = 24 + q * 20; gg.append(txt(8, y + 4, t('g', { n: q + 1 }), 's'), s('rect', { x: 36, y: y - 8, width: Math.max(2, SP[q] / 100 * 410), height: 15, rx: 3, class: q === g0 ? 'fa' : 'fs', opacity: q === g0 ? .85 : .35 }), txt(452, y + 4, SP[q].toFixed(0), 'e s')); });
      gg.append(txt(36, 118, t('tokuten'), 's'), line(30, 140, 460, 140, 'ln'), txt(30, 162, '0.0001', 's'), txt(460, 162, '1', 'e s'));
      O.forEach(([pos, v]) => gg.append(s('circle', { cx: X(v), cy: 140, r: 4, class: v > .1 ? 'fr' : 'fg', opacity: .8 })));
      const bad = O.filter(q => q[1] > .1).length, best = SP.indexOf(Math.max(...SP));
      view.replaceChildren(gg, h('div', { class: 'read' }, rd(t('nita'), t('ko', { n: O.length })), rd(t('abunai'), t('ko', { n: bad }), bad ? 'bad' : 'ok'), rd(t('tokuten'), SP[g0].toFixed(0), SP[g0] > 70 ? 'ok' : 'bad')), msg(t(bad === 0 ? 's_yoi' : bad > 2 ? 's_dame' : 's_futsuu'))); view.dataset.v = [sd, g0, O.length, bad, SP[g0].toFixed(0)].join(); if (!u) return; if (SP[g0] > 70 && !bad) api.done(0); if (bad > 2) api.done(1); void D; void best;
    }
    draw();
  });
})();
