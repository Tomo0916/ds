/* 技術の紹介「1秒に4000万回から、選ぶ」 */
(() => {
  const { add, h, s, svg, txt, line, path, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, m), fm = n => Math.round(n).toLocaleString('en-US');
  const erf = x => { const q = 1 / (1 + .3275911 * Math.abs(x)), y = 1 - (((((1.061405429 * q - 1.453152027) * q) + 1.421413741) * q - .284496736) * q + .254829592) * q * Math.exp(-x * x); return x < 0 ? -y : y; }, up = z => .5 * (1 - erf(z / Math.SQRT2));

  add('ltrig', (el, t, api) => {
    let E = 6, two = 0, u = 0; const view = h('div'); el.append(slider(t('sen'), 0, 50, 1, E, v => v, v => { E = +v; u = 1; draw(); }).el, h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('miru')), pick([['a', t('hitotsu')], ['b', t('futatsu')]], 'a', v => { two = v === 'b' ? 1 : 0; u = 1; draw(); }).el), view);
    const bg = e => 4e7 * Math.exp(-e / (two ? 2.1 : 3.6)), sg = e => two ? up((e - 24) / 9) * .97 : up((e - 27) / 9);
    function draw() {
      const g = svg(480, 236, { 'data-fit': 1, 'aria-label': t('aria') }), X = e => 62 + e * 8.1, Y = v => 186 - Math.max(0, Math.log10(Math.max(1, v))) * 21, Z = v => 186 - v * 160; [2, 4, 6].forEach(k => g.append(line(62, Y(10 ** k), 467, Y(10 ** k), 'ln', { opacity: .25 }), txt(56, Y(10 ** k) + 4, t('r' + k), 'e s'))); g.append(line(62, Y(1e5), 467, Y(1e5), 'dash'), txt(465, Y(1e5) - 5, t('gendo'), 'e s')); let A = '', B = ''; for (let e = 0; e <= 50; e++) { A += (e ? 'L' : 'M') + X(e) + ' ' + Y(bg(e)).toFixed(1); B += (e ? 'L' : 'M') + X(e) + ' ' + Z(sg(e)).toFixed(1); } g.append(path(A, 'lnr', { style: 'fill:none;stroke-width:3' }), path(B, 'lnb', { style: 'fill:none;stroke-width:3' }), line(X(E), 14, X(E), 186, 'lnk', { 'stroke-width': 2 }), s('circle', { cx: X(E), cy: Y(bg(E)), r: 5, class: 'fr' }), s('circle', { cx: X(E), cy: Z(sg(E)), r: 5, class: 'fb' }), line(62, 186, 467, 186, 'ln'), txt(62, 204, t('hikui'), 's'), txt(467, 204, t('takai'), 'e s'), txt(62, 228, t('aka'), 's', { style: 'fill:var(--ng)' }), txt(250, 228, t('ao'), 's', { style: 'fill:var(--blue)' }));
      const b = bg(E), k = sg(E) * 100, st = b > 1e5 ? 's_afure' : k < 60 ? 's_nogasu' : k < 85 ? 's_yoi' : 's_sugoi'; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('nokori'), t('kai', { n: fm(b) }), b > 1e5 ? 'bad' : 'ok'), rd(t('hiroeta'), Math.round(k) + '%', k < 60 ? 'bad' : '')), msg(t(st))); view.dataset.v = [E, two, Math.round(b), Math.round(k), st].join(); if (!u) return; if (b <= 1e5 && k >= 60) api.done(0); if (b <= 1e5 && k >= 80) api.done(1);
    }
    draw();
  });

  add('lpipe', (el, t, api) => {
    let us = 25, n = 40, tk = 0, u = 0; const view = h('div'); el.append(slider(t('kangaeru'), 5, 50, 5, us, v => t('us', { n: (v / 10).toFixed(1) }), v => { us = +v; u = 1; draw(); }).el, slider(t('hako'), 20, 200, 10, n, v => t('ko', { n: v }), v => { n = +v; u = 1; draw(); }).el, view);
    function draw() {
      const need = us * 4, C = 25, W = 456 / C, R = Math.ceil(200 / C), g = svg(480, R * 22 + 30, { 'data-fit': 1, 'aria-label': t('aria') }); for (let i = 0; i < 200; i++) { const x = 12 + i % C * W, y = 8 + Math.floor(i / C) * 22, has = i < n, wt = i < need; g.append(s('rect', { x, y, width: W - 2, height: 18, rx: 3, class: has ? (wt ? 'fb' : 'fs') : wt ? 'fr' : 'fs', opacity: has ? (wt ? .9 : .4) : wt ? .75 : .08 })); } g.append(txt(12, R * 22 + 24, t('setsu'), 's'));
      const lost = Math.max(0, need - n) / need * 100; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kuru'), t('kai', { n: need })), rd(t('kieru'), Math.round(lost) + '%', lost ? 'bad' : 'ok')), msg(t(lost ? 's_tarinai' : n - need > 20 ? 's_amari' : 's_pittari', { n: need, m: need - n }))); view.dataset.v = [us, n, need, Math.round(lost)].join(); if (!u) return; if (us === 25 && n === need) api.done(0); if (us >= 40 && lost) api.done(1);
    }
    draw();
  });

  const NB = 60, MU = i => 120 * Math.exp(-i / 26) + 4;
  add('lbump', (el, t, api) => {
    let sd = 1, sig = 0, x = 1, u = 0, H, pk = null; const view = h('div'), pois = (r, m) => { r(); if (m > 60) { return Math.max(0, Math.round(m + Math.sqrt(m) * Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.28319 * r()))); } const L = Math.exp(-m); let k = 0, p = 1; do { k++; p *= r(); } while (p > L); return k - 1; }, layer = q => { const r = rng(sd * 7717 + q * 131 + sig); return Array.from({ length: NB }, (_, i) => pois(r, MU(i) + (sig ? 8.5 * Math.exp(-(((i - 37) / 1.5) ** 2) / 2) : 0))); }, build = () => { H = Array(NB).fill(0); for (let q = 0; q < x; q++) layer(q).forEach((v, i) => { H[i] += v; }); }, scan = () => { let b = -9, at = 0; for (let i = 0; i + 4 <= NB; i++) { let n = 0, m = 0; for (let k = 0; k < 4; k++) { n += H[i + k]; m += MU(i + k) * x; } const z = (n - m) / Math.sqrt(m); if (z > b) { b = z; at = i; } } return [b, at]; }, zat = i => { let n = 0, m = 0; for (let k = 0; k < 4; k++) { n += H[i + k]; m += MU(i + k) * x; } return (n - m) / Math.sqrt(m); };
    el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('ryuushi')), pick([['0', t('inai')], ['1', t('iru')]], '0', v => { sig = +v; x = 1; pk = null; u = 1; build(); draw(); }).el), view);
    function draw() {
      const [z, at] = scan(), g = svg(480, 206, { 'data-fit': 1, 'aria-label': t('aria') }), mx = Math.max(...H, MU(0) * x), W = 440 / NB, Y = v => 172 - v / mx * 156; H.forEach((v, i) => g.append(s('rect', { x: 24 + i * W, y: Y(v), width: W - 1, height: 172 - Y(v), class: i >= at && i < at + 4 ? 'fa' : 'fb', opacity: i >= at && i < at + 4 ? 1 : .55 }))); let D = ''; for (let i = 0; i < NB; i++) D += (i ? 'L' : 'M') + (24 + (i + .5) * W).toFixed(1) + ' ' + Y(MU(i) * x).toFixed(1); g.append(path(D, 'lnk', { style: 'fill:none;stroke-width:2' }), line(24, 172, 464, 172, 'ln'), txt(24, 190, t('karui'), 's'), txt(464, 190, t('omoi'), 'e s')); if (pk !== null && x > 1) g.append(path(`M${24 + (pk + 2) * W - 6} ${Y(MU(pk + 1) * x) - 34}h12l-6 11z`, 'fr'));
      const zp = pk === null ? null : zat(pk); view.replaceChildren(g, h('div', { class: 'row' }, btn(t('fuyasu'), () => { if (x === 1) pk = at; if (x < 64) x *= 2; u = 1; build(); draw(); }, 'pri'), btn(t('yarinaosu'), () => { sd++; x = 1; pk = null; u = 1; build(); draw(); })), h('div', { class: 'read' }, rd(t('ryou'), t('bai', { n: x })), rd(t('yama'), z.toFixed(1), z >= 5 ? 'ok' : z >= 3 ? '' : '')), msg(t(z >= 5 ? 's_5' : x === 1 ? (z >= 3 ? 's_3' : 's_nai') : zp !== null && zp < 2 ? 's_kieta' : 's_tochu', { z: z.toFixed(1), p: zp === null ? '' : zp.toFixed(1) }))); view.dataset.v = [sig, sd, x, z.toFixed(2), at, pk, zp === null ? '' : zp.toFixed(2)].join(); if (!u) return; if (!sig && x === 1 && z >= 3) { el.dataset.f = sd; api.done(0); } if (sig && z >= 5) api.done(1);
    }
    build(); draw();
  });
})();
