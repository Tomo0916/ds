/* 技術の紹介「宇宙から、数センチを測る」 */
(() => {
  const { add, h, s, svg, txt, line, path, slider, pick, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, m), mod = (a, b) => ((a % b) + b) % b;

  add('irphase', (el, t, api) => {
    let d = 0, u = 0; const HF = 12, view = h('div'), zero = new Set(); el.append(slider(t('ugoki'), -30, 30, .2, d, v => t('cm', { n: (+v).toFixed(1) }), v => { d = +v; u = 1; draw(); }).el, view);
    function draw() {
      const ph = mod(d, HF) / HF, g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria') }), gy = 170 - d * 1.1; let D = ''; for (let y = 30; y <= gy; y += 2) D += (D ? 'L' : 'M') + (150 + 16 * Math.sin((y - 30) / 26 * 6.28319)).toFixed(1) + ' ' + y; g.append(s('rect', { x: 122, y: 8, width: 56, height: 16, rx: 3, class: 'fk' }), path(D, 'lnb', { style: 'fill:none;stroke-width:2.5' }), line(40, 170, 270, 170, 'dash'), line(40, gy, 270, gy, 'lna', { 'stroke-width': 5 }), txt(40, 194, t('mae'), 's'), txt(40, 22, t('eisei'), 's')); const cx = 385, cy = 96, a = ph * 6.28319 - 1.5708; g.append(s('circle', { cx, cy, r: 62, class: 'bx' }), line(cx, cy, cx + 54 * Math.cos(a), cy + 54 * Math.sin(a), 'lna', { 'stroke-width': 5 }), s('circle', { cx, cy, r: 5, class: 'fa' }), txt(cx, 182, t('hari'), 'm s'), txt(cx, 28, '0', 'm s'));
      const near = ph < .02 || ph > .98; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('yomi'), (ph * 360).toFixed(0) + '°'), rd(t('hontou'), t('cm', { n: d.toFixed(1) }))), msg(t(near ? (Math.abs(d) < 1 ? 's_zero' : 's_onaji') : Math.abs(d) < HF ? 's_sukoshi' : 's_isshuu'))); view.dataset.v = [d, (ph * 360).toFixed(0)].join(); if (!u) return; if (near && Math.abs(d) > 5) { api.done(0); zero.add(Math.round(d / HF)); if (zero.size >= 2) api.done(1); }
    }
    draw();
  });

  add('irfringe', (el, t, api) => {
    let dep = 30, w = 'l', nz = 0, u = 0; const view = h('div'), c = h('canvas', { width: 220, height: 220, style: 'width:100%;max-width:440px;display:block;margin:auto;border-radius:8px', role: 'img', 'aria-label': t('aria') }), info = h('div'); el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('denpa')), pick([['l', t('lb')], ['c', t('cb')]], w, v => { w = v; u = 1; draw(); }).el), slider(t('shizumi'), 0, 80, 1, dep, v => t('cm', { n: v }), v => { dep = +v; u = 1; draw(); }).el, slider(t('jouki'), 0, 6, 1, nz, v => t('cm', { n: v }), v => { nz = +v; u = 1; draw(); }).el, view); view.append(c, info);
    const R = rng(4), W = Array.from({ length: 7 }, () => [R() * .05 + .01, R() * .05 + .01, R() * 6.28, R()]);
    function draw() {
      const HF = w === 'l' ? 12 : 2.8, x = c.getContext && c.getContext('2d'); if (x && x.createImageData) { const im = x.createImageData(220, 220); if (im && im.data) { for (let j = 0; j < 220; j++) for (let i = 0; i < 220; i++) { const r2 = ((i - 110) / 46) ** 2 + ((j - 110) / 38) ** 2; let z = dep * Math.exp(-r2 / 2) + nz * W.reduce((a, q) => a + Math.sin(i * q[0] + j * q[1] + q[2]) * q[3], 0) / 2.4; const p = mod(z, HF) / HF * 6, k = Math.floor(p), f = p - k, q = [[255, 255 * f, 0], [255 - 255 * f, 255, 0], [0, 255, 255 * f], [0, 255 - 255 * f, 255], [255 * f, 0, 255], [255, 0, 255 - 255 * f]][k % 6], o = (j * 220 + i) * 4; im.data[o] = 60 + q[0] * .7; im.data[o + 1] = 60 + q[1] * .7; im.data[o + 2] = 60 + q[2] * .7; im.data[o + 3] = 255; } x.putImageData(im, 0, 0); } }
      const n = dep / HF, dense = n > 14; info.replaceChildren(h('div', { class: 'read' }, rd(t('shima'), t('hon', { n: n.toFixed(1) }), dense ? 'bad' : ''), rd(t('ippon'), t('cm', { n: HF }))), msg(t(dense ? 's_tsubure' : nz >= 3 && dep < 8 ? 's_magirawashii' : dep === 0 ? 's_nashi' : n < 1 ? 's_usui' : 's_kazoeru'))); view.dataset.v = [w, dep, nz, n.toFixed(2)].join(); if (!u) return; if (w === 'l' && Math.abs(n - 4) < .05) api.done(0); if (w === 'c' && dense) api.done(1); if (nz >= 3 && dep < 8) api.done(2);
    }
    draw();
  });

  add('irsynth', (el, t, api) => {
    const LL = [.01, .5, 1, 2, 3, 4, 6, 8, 12]; let k = 0, u = 0; const view = h('div'), lam = .24, R0 = 7e5, HO = [-22, 22], memo = {}; el.append(slider(t('nagasa'), 0, 8, 1, k, v => LL[v] < .1 ? t('m', { n: LL[v] * 1000 }) : t('km', { n: LL[v] }), v => { k = +v; u = 1; draw(); }).el, view);
    const img = q => memo[q] ??= (() => { const L = LL[q] * 1000, N = Math.max(1, Math.round(L / 40)), U = N === 1 ? [0] : Array.from({ length: N }, (_, i) => -L / 2 + L * i / (N - 1)), c = 4 * Math.PI / lam / 2 / R0, E = U.map(z => HO.reduce((a, b) => { const p = -c * (z - b) ** 2; return [a[0] + Math.cos(p), a[1] + Math.sin(p)]; }, [0, 0])), O = []; for (let x = -100; x <= 100; x += 1) { let a = 0, b = 0; U.forEach((z, i) => { const p = c * (z - x) ** 2, co = Math.cos(p), si = Math.sin(p); a += E[i][0] * co - E[i][1] * si; b += E[i][0] * si + E[i][1] * co; }); O.push(Math.hypot(a, b) / N); } return O; })();
    function draw() {
      const O = img(k), g = svg(480, 216, { 'data-fit': 1, 'aria-label': t('aria') }), X = x => 240 + x * 2.2, Y = v => 176 - v * 62, n = Math.min(24, 1 + k * 3); for (let i = 0; i < n; i++) { const x = 240 + (n === 1 ? 0 : (i / (n - 1) - .5) * (40 + k * 48)); g.append(s('rect', { x: x - 4, y: 10, width: 8, height: 8, class: 'fa', opacity: .8 })); } g.append(txt(14, 18, t('michi'), 's')); let D = ''; O.forEach((v, i) => { D += (i ? 'L' : 'M') + X(i - 100).toFixed(1) + ' ' + Y(v).toFixed(1); }); g.append(s('path', { d: D + 'L460 176L20 176Z', class: 'fb', opacity: .3 }), path(D, 'lnb', { style: 'fill:none;stroke-width:2.5' }), line(20, 176, 460, 176, 'ln')); HO.forEach(b => g.append(path(`M${X(b) - 9} 196v-10l9 -8l9 8v10z`, 'fg'))); g.append(txt(240, 212, t('ie'), 'm s'));
      const dip = O[100], pk = Math.max(O[78], O[122]), two = k > 0 && dip < pk * .7, res = lam * R0 / 2 / (LL[k] * 1000), rs = k === 0 ? lam * R0 / 10 : res; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('komakasa'), rs > 1000 ? t('km', { n: (rs / 1000).toFixed(0) }) : t('m', { n: rs.toFixed(0) }), two ? 'ok' : ''), rd(t('mieru'), t(two ? 'futatsu' : 'hitotsu'))), msg(t(k === 0 ? 's_hitotsu' : two ? (res < 12 ? 's_kukkiri' : 's_futatsu') : 's_boyake'))); view.dataset.v = [LL[k], two, rs.toFixed(0), dip.toFixed(2), pk.toFixed(2)].join(); if (!u) return; if (two) api.done(0); if (res < 12 && k) api.done(1);
    }
    draw();
  });
})();
