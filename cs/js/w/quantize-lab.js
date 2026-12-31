/* 技術：量子化の、追加の体験。丸めのずれは、打ち消し合うか */
(() => {
  const { h, svg, txt, line, path, slider, pick, rng, s } = window.CS;
  const read = (a, b) => h('div', { class: 'read' }, h('span', {}, a), h('b', {}, b));
  const NS = [1, 4, 16, 64, 256, 1024, 4096];

  window.CS.add('qcancel', (el, t, api) => {
    const view = h('div'), R = rng(2024), T = 120, res = { near: [], floor: [], all: [] }; let k = 2, m = 'near', u = false;
    /* 1個ごとのずれ（単位は、1目盛り）× 入力（0〜1）を足す */
    for (const n of NS) { let a = 0, b = 0, c = 0; for (let q = 0; q < T; q++) { let e1 = 0, e2 = 0, w = 0; for (let i = 0; i < n; i++) { const f = R(), x = R(), d = Math.round(f) - f; e1 += d * x; w += Math.abs(d) * x; e2 += -f * x; } a += Math.abs(e1); b += Math.abs(e2); c += w; } res.near.push(a / T); res.floor.push(b / T); res.all.push(c / T); }
    const X = i => 62 + i * 62, Y = v => 196 - (Math.log10(v) + 1) * 38, f = v => v >= 100 ? Math.round(v).toLocaleString('en-US') : v.toFixed(v < 10 ? 1 : 0);
    const poly = a => a.map((v, i) => (i ? 'L' : 'M') + X(i) + ',' + Y(v).toFixed(1)).join(' ');
    function draw() {
      const g = svg(480, 236, { 'data-fit': 1, 'aria-label': t('aria') });
      for (let e = -1; e <= 3; e++) g.append(line(56, Y(10 ** e), 446, Y(10 ** e), 'ln dash'), txt(50, Y(10 ** e) + 4, String(10 ** e).replace(/(\d)(\d{3})$/, '$1,$2'), 'e s'));
      NS.forEach((n, i) => g.append(txt(X(i), 216, n.toLocaleString('en-US'), 'm s' + (i === k ? ' b' : ''))));
      g.append(line(X(k), 20, X(k), 198, 'ln'), path(poly(res.all), 'ln', { 'stroke-width': 2 }), path(poly(res[m]), m === 'near' ? 'lnb' : 'lnr', { 'stroke-width': 3 }));
      g.append(s('circle', { cx: X(k), cy: Y(res.all[k]), r: 5, class: 'fs' }), s('circle', { cx: X(k), cy: Y(res[m][k]), r: 6, class: m === 'near' ? 'fb' : 'fr' }), txt(250, 233, t('yoko'), 'm s'));
      const r = res[m][k] / res.all[k];
      view.replaceChildren(g, h('div', { class: 'reads' }, read(t('zenbu'), t('me', { n: f(res.all[k]) })), read(t('kotae'), t('me', { n: f(res[m][k]) })), read(t('noko'), t('pc', { n: r * 100 >= 10 ? Math.round(r * 100) : (r * 100).toFixed(1) }))), h('p', { class: 'msg' }, t(m === 'floor' ? 's_floor' : k === 0 ? 's_one' : 's_near')));
      if (u && m === 'near' && k === 6) api.done(0); if (u && m === 'floor' && k >= 5) api.done(1);
    }
    el.append(slider(t('ko'), 0, 6, 1, k, v => t('kon', { n: NS[v].toLocaleString('en-US') }), v => { u = true; k = v; draw(); }).el, h('div', { class: 'row' }, h('span', {}, t('maru')), pick([['near', t('near')], ['floor', t('floor')]], m, v => { u = true; m = v; draw(); }).el), view); draw();
  });
})();
