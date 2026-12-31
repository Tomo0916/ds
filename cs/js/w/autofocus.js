/* 技術の紹介「オートフォーカス」 */
(() => {
  const { add, h, s, svg, txt, line, path, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, m);
  const cl = (v, a, b) => Math.max(a, Math.min(b, v));

  add('afrays', (el, t, api) => {
    const A = { c50: 500, m2: 2000, m10: 10000 }, f = 50; let a = 'm2', e = 3, u = 0; const need = k => 1 / (1 / f - 1 / A[k]) - f, view = h('div'); el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('made')), pick(Object.keys(A).map(k => [k, t(k)]), a, x => { a = x; u = 1; draw(); }).el), slider(t('dasu'), 0, 6.5, .05, e, x => (+x).toFixed(2) + 'mm', x => { e = +x; u = 1; draw(); }).el, view);
    function draw() {
      const n = need(a), xb = 60 + n * 58, xs = 60 + e * 58, sl = .2, Y = 92, d = xs - xb, blur = 25 * Math.abs(e - n) / (f + n), ok = blur < .06; const g = svg(480, 190, { 'data-fit': 1, 'aria-label': t('aria') }), end = 474; g.append(line(6, Y, end, Y, 'dash')); const y0 = Math.min((xb - 6) * sl, 78), k0 = y0 / (xb - 6 || 1); g.append(line(6, Y - y0, xb, Y, 'lnb', { 'stroke-width': 3 }), line(xb, Y, Math.min(end, xs + 40), Y + (Math.min(end, xs + 40) - xb) * k0 * (xs + 40 > xb ? 1 : 0), 'lnb', { 'stroke-width': 3 }), line(6, Y + y0, xb, Y, 'lna', { 'stroke-width': 3 }), line(xb, Y, Math.min(end, xs + 40), Y - (Math.min(end, xs + 40) - xb) * k0 * (xs + 40 > xb ? 1 : 0), 'lna', { 'stroke-width': 3 })); g.append(line(xs, 14, xs, 170, 'ln', { 'stroke-width': 4 }), txt(xs, 186, t('sensa'), 'm s')); const r = Math.abs(d) * k0; g.append(s('circle', { cx: xs, cy: Y - r, r: 6, class: d < 0 ? 'fb' : 'fa' }), s('circle', { cx: xs, cy: Y + r, r: 6, class: d < 0 ? 'fa' : 'fb' }), txt(10, 12, t('renzu'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('boke'), blur.toFixed(2) + 'mm', ok ? 'ok' : 'bad'), rd(t('pinto'), t(ok ? 'atta' : 'zure'))), msg(t(ok ? 's_atta' : e < n ? 's_mijikai' : 's_nagai'))); view.dataset.v = [a, e, blur.toFixed(3), ok].join(); if (!u) return; if (ok && a === 'c50') api.done(0); if (ok && a === 'm10') api.done(1);
    }
    draw();
  });

  const OBJ = { hana: i => [.2, .2, .25, .9, .9, .85, .3, .2, .6, .7, .2, .15, .15, .5, .95, .9, .4, .3, .3, .75, .2, .2, .55, .5][Math.floor(((i % 96) + 96) % 96 / 4)], kabe: i => .62 + .008 * Math.sin(i / 9), sima: i => Math.floor(((i % 8) + 8) % 8 / 4) ? .85 : .2 };
  const blurAt = (o, i, w) => { let q = 0, n = 0; const W = Math.max(0, w); for (let k = -Math.ceil(W); k <= Math.ceil(W); k++) { const c = cl(W + 1 - Math.abs(k), 0, 1); q += c * o(i + k); n += c; } return q / n; };
  const strip = (g, o, w, y, hh, sh) => { for (let i = 0; i < 96; i++) { const v = Math.round(cl(blurAt(o, i + (sh || 0), w), 0, 1) * 255); g.append(s('rect', { x: 24 + i * 4.5, y, width: 5, height: hh, style: `fill:rgb(${v},${v},${v})` })); } };

  add('afhunt', (el, t, api) => {
    let sub = 'hana', x0 = 57, p = 12, H, u = 0, auto; const view = h('div'), rnd = rng(7); el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('toru')), pick([['hana', t('hana')], ['kabe', t('kabe')]], sub, v => { sub = v; reset(); }).el), view);
    const sc = q => { const w = Math.abs(q - x0) / 9, L = []; for (let i = 0; i < 96; i++) L.push(blurAt(OBJ[sub], i, w) + (rnd() - .5) * .012); let z = 0; for (let i = 1; i < 96; i++) z += (L[i] - L[i - 1]) ** 2; return z * 100 / 1.6; };
    function reset() { x0 = sub === 'hana' ? 57 : 45; p = 12; H = [[p, sc(p)]]; u = 0; auto = 0; draw(); }
    function go(d) { p = cl(p + d, 0, 100); H.push([p, sc(p)]); u = 1; draw(); }
    function run() { H = [[12, sc(12)]]; p = 12; let d = 16, n = 0; while (Math.abs(d) >= 1 && n < 40) { const q = cl(p + d, 0, 100), v = sc(q), old = H.at(-1)[1]; H.push([q, v]); n++; p = q; if (v <= old) d = -d / 2; } const b = H.reduce((a, c) => c[1] > a[1] ? c : a); p = b[0]; H.push([p, b[1]]); auto = 1; u = 1; draw(); }
    function draw() {
      const g = svg(480, 250, { 'data-fit': 1, 'aria-label': t('aria') }), w = Math.abs(p - x0) / 9, mx = Math.max(12, ...H.map(q => q[1])) * 1.1, X = q => 40 + q * 4.2, Y = v => 206 - v / mx * 110; strip(g, OBJ[sub], w, 6, 54); g.append(line(40, 206, 462, 206, 'ln'), line(40, 90, 40, 206, 'ln'), txt(44, 84, t('hakkiri'), 's'), txt(40, 224, t('tikaku'), 's'), txt(462, 224, t('tooku'), 'e s')); H.forEach((q, i) => { if (i) g.append(line(X(H[i - 1][0]), Y(H[i - 1][1]), X(q[0]), Y(q[1]), 'lnb')); }); H.forEach((q, i) => g.append(s('circle', { cx: X(q[0]), cy: Y(q[1]), r: i === H.length - 1 ? 7 : 4, class: i === H.length - 1 ? 'fa' : 'fb' })));
      const ok = Math.abs(p - x0) <= 2, bs = [[-10, 'hb'], [-2, 'sb'], [2, 'sf'], [10, 'hf']]; view.replaceChildren(g, h('div', { class: 'row' }, ...bs.map(([d, k]) => btn(t(k), () => go(d)))), h('div', { class: 'row' }, btn(t('jido'), run, 'pri'), btn(t('hajime'), reset)), h('div', { class: 'read' }, rd(t('hakkiri'), H.at(-1)[1].toFixed(1)), rd(t('satuei'), t('kai', { n: H.length }))), msg(t(!u ? 's_mada' : sub === 'kabe' ? 's_kabe' : auto ? 's_auto' : ok ? 's_ok' : H.length > 1 && H.at(-1)[1] < H.at(-2)[1] ? 's_sagatta' : 's_agatta'))); view.dataset.v = [sub, p, ok, H.length, auto].join(); if (!u) return; if (sub === 'hana' && ok && !auto) api.done(0); if (auto && sub === 'hana') api.done(1); if (auto && sub === 'kabe') api.done(2);
    }
    reset();
  });

  add('afphase', (el, t, api) => {
    let sub = 'hana', d = 9, z = 0, moved = 0, u = 0; const view = h('div'); el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('toru')), pick(['hana', 'sima', 'kabe'].map(k => [k, t(k)]), sub, v => { sub = v; moved = 0; draw(); }).el), h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('ima')), pick([[9, t('mae')], [-6, t('ato')]], d, v => { d = +v; moved = 0; draw(); }).el)); const sl = slider(t('zurasu'), -14, 14, 1, 0, x => (x > 0 ? '+' : '') + x, x => { z = +x; moved = 0; u = 1; draw(); }); el.append(sl.el, view);
    function draw() {
      const o = OBJ[sub], w = Math.abs(d) / 4, L = [], R = []; for (let i = -20; i < 116; i++) { L[i] = blurAt(o, i, w); R[i] = blurAt(o, i - d, w); } const diff = q => { let e = 0; for (let i = 14; i < 82; i++) e += Math.abs(L[i] - R[i + q]); return e; }, E = []; for (let q = -14; q <= 14; q++) E.push(diff(q)); const mx = Math.max(4, ...E), g = svg(480, 262, { 'data-fit': 1, 'aria-label': t('aria') }), X = i => 24 + (i - 14) * 6.4, Y = v => 104 - v * 84, dl = (F, q) => { let D = ''; for (let i = 14; i < 82; i++) D += (i === 14 ? 'M' : 'L') + X(i).toFixed(1) + ' ' + Y(F[i + q]).toFixed(1); return D; }; g.append(txt(24, 14, t('nami'), 's'), path(dl(L, 0), 'lnb', { style: 'fill:none;stroke-width:3' }), path(dl(R, z), 'lna', { style: 'fill:none;stroke-width:3' })); const BX = q => 24 + (q + 14) * 15, BY = v => 236 - v / mx * 88; g.append(txt(24, 136, t('tigai'), 's'), line(24, 236, 459, 236, 'ln')); E.forEach((v, k) => g.append(s('rect', { x: BX(k - 14), y: Math.min(BY(v), 233), width: 12, height: Math.max(3, 236 - BY(v)), class: k - 14 === z ? 'fa' : 'fs' }))); [-14, 0, 14].forEach(q => g.append(txt(BX(q) + 6, 254, String(q), 'm s')));
      const res = d - z, kids = [g, h('div', { class: 'row' }, btn(t('ugokasu'), () => { moved = 1; u = 1; if (sub === 'hana' && z === d) api.done(d > 0 ? 0 : 1); if (sub === 'sima' && z !== d && diff(z) < 1) api.done(2); draw(); }, 'pri'))]; if (moved) { const v = svg(480, 60, { 'data-fit': 1, 'aria-label': t('syasin') }); strip(v, o, Math.abs(res) / 2, 4, 52); kids.push(v); } const flat = mx <= 4, m = !moved ? flat ? 's_kabe' : diff(z) < 1 ? 's_kasanari' : 's_tigau' : res === 0 ? flat ? 's_mgure' : 's_atari' : sub === 'sima' && diff(z) < 1 ? 's_simaz' : 's_hazure'; view.replaceChildren(...kids, h('div', { class: 'read' }, rd(t('tigai2'), diff(z).toFixed(1)), rd(t('nokori'), moved ? String(Math.abs(res)) : '？', moved ? res ? 'bad' : 'ok' : '')), msg(t(m))); view.dataset.v = [sub, d, z, diff(z).toFixed(2), moved, m].join();
    }
    draw();
  });
})();
