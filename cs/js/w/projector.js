/* 技術の紹介「プロジェクター」 */
(() => {
  const { add, h, s, svg, txt, line, box, path, slider, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, m);
  const W = [128, 64, 32, 16, 8, 4, 2, 1];
  // 128→16×8、64→16×4、32→16×2 に分けて、散らばらせる
  const split = v => [7, 6, 7, 5, 7, 6, 7, 4, 7, 6, 7, 5, 7, 6, 7].map(i => [16, v >> i & 1]).concat([3, 2, 1, 0].map(i => [1 << i, v >> i & 1])), plain = v => W.map((w, i) => [w, v >> (7 - i) & 1]);
  const on = (L, t) => { let a = 0; for (const [w, b] of L) { a += w / 255; if (t < a) return b; } return L[L.length - 1][1]; };

  add('pjbits', (el, t, api) => {
    let v = 100, u = 0; const seen = {}, view = h('div'); el.append(slider(t('akaru'), 0, 255, 1, v, x => String(x), x => { v = +x; u = 1; draw(); }).el, view);
    function draw() {
      const g = svg(480, 214, { 'data-fit': 1, 'aria-label': t('aria') }); let x = 20; const K = 440 / 255; plain(v).forEach(([w, b], i) => { g.append(s('rect', { x: x + .5, y: 52, width: Math.max(1.2, w * K - 1), height: 44, class: b ? 'fa' : 'fs', opacity: b ? 1 : .3 })); if (w >= 32) g.append(txt(x + w * K / 2, 42, String(w), 'm s')); x += w * K; }); g.append(txt(466, 42, '16 8 4 2 1', 'e s'), txt(20, 18, t('jikan'), 's')); g.append(s('rect', { x: 330, y: 122, width: 110, height: 70, rx: 6, style: `fill:rgb(${v},${v},${v});stroke:var(--line);stroke-width:2` }), txt(320, 162, t('mieru'), 'e s'));
      [0, 1].forEach(q => { const X = 60 + q * 110, a = (q ? 14 : -14) * Math.PI / 180; g.append(line(X - 24 * Math.cos(a), 150 - 24 * Math.sin(a), X + 24 * Math.cos(a), 150 + 24 * Math.sin(a), q ? 'lna' : 'ln', { 'stroke-width': 6 }), txt(X, 190, t(q ? 'on' : 'off'), 'm s')); });
      const n = plain(v).filter(q => q[1]).length; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('nisin'), v.toString(2).padStart(8, '0')), rd(t('wariai'), (v / 255 * 100).toFixed(0) + '%')), msg(t(v === 127 || v === 128 ? 's_kyoukai' : n === 0 ? 's_kuro' : n === 8 ? 's_siro' : 's_mazeru'))); view.dataset.v = [v, n].join(); if (!u) return; if (n === 1) seen[v] = 1; if (Object.keys(seen).length >= 1 && n === 1) api.done(0); if (v === 127) seen.a = 1; if (v === 128) seen.b = 1; if (seen.a && seen.b) api.done(1);
    }
    draw();
  });

  add('pjcont', (el, t, api) => {
    let e = 0, k = 'plain', u = 0; const view = h('div'); el.append(slider(t('me'), 0, 24, 1, e, x => t('ten', { n: x }), x => { e = +x; u = 1; draw(); }).el, h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('nara')), pick([['plain', t('plain')], ['split', t('split')]], k, x => { k = x; u = 1; draw(); }).el), view);
    function draw() {
      const F = k === 'plain' ? plain : split, A = F(127), B = F(128), P = [], N = 510; for (let x = -30; x < 30; x++) { let q = 0; for (let i = 0; i < N; i++) { const z = (i + .5) / N; q += on(x + .5 + e * z - e / 2 < 0 ? A : B, z); } P.push(q / N * 255); }
      const g = svg(480, 220, { 'data-fit': 1, 'aria-label': t('aria') }), X = i => 40 + i * 7; P.forEach((q, i) => { const c = Math.round(q); g.append(s('rect', { x: X(i), y: 14, width: 7.6, height: 66, style: `fill:rgb(${c},${c},${c})` })); }); g.append(line(40, 196, 460, 196, 'ln'), line(40, 100, 40, 196, 'ln'), txt(34, 200, '0', 'e s'), txt(34, 108, '255', 'e s'), txt(34, 154, '127', 'e s'), path('M' + P.map((q, i) => `${X(i) + 3.5} ${(196 - q / 255 * 92).toFixed(1)}`).join('L'), 'lna', { style: 'fill:none;stroke-width:3' }));
      const d = Math.max(...P.map(q => Math.abs(q - 127.5))) - .5; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('zure'), Math.max(0, d).toFixed(0), d > 60 ? 'bad' : d < 40 ? 'ok' : '')), msg(t(e === 0 ? 's_tome' : k === 'plain' ? 's_suji' : 's_bun'))); view.dataset.v = [e, k, d.toFixed(1)].join(); if (!u) return; if (k === 'plain' && e >= 8) api.done(0); if (k === 'split' && e >= 8) api.done(1);
    }
    draw();
  });

  add('pjrain', (el, t, api) => {
    let v = 1200, m = 1, u = 0; const view = h('div'); el.append(slider(t('hayasa'), 0, 2400, 100, v, x => t('mai', { n: x.toLocaleString() }), x => { v = +x; u = 1; draw(); }).el, slider(t('kaiten'), 1, 10, 1, m, x => t('bai', { n: x }), x => { m = +x; u = 1; draw(); }).el, view);
    function draw() {
      const d = v / 60 / m / 3, g = svg(480, 150, { 'data-fit': 1, 'aria-label': t('aria') }), w = 60, S = 3; g.append(s('rect', { x: 10, y: 10, width: 460, height: 100, rx: 6, style: 'fill:#000' })); const x0 = 240 - w * S / 4; ['#f00', '#0f0', '#00f'].forEach((c, i) => g.append(s('rect', { x: x0 + (i - 1) * d * S, y: 24, width: w * S / 2, height: 72, style: `fill:${c};mix-blend-mode:screen` }))); g.append(txt(240, 136, t('siro'), 'm s'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('zure'), t('ten', { n: d.toFixed(d < 1 && d > 0 ? 2 : 1) }), d > 3 ? 'bad' : d < 1 ? 'ok' : '')), msg(t(v === 0 ? 's_tome' : d > 3 ? 's_niji' : d >= 1 ? 's_sukosi' : 's_kieta'))); view.dataset.v = [v, m, d.toFixed(2)].join(); if (!u) return; if (d > 3) api.done(0); if (v >= 1200 && d < 1) api.done(1);
    }
    draw();
  });
})();
