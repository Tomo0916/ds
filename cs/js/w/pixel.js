/* 講座「絵を、数で表す：点と、色と、明るさ」 */
(() => {
  const { add, h, s, svg, txt, line, path, slider, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = (m, c) => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, c ? h('b', { class: c }, m) : m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x), nf = n => n.toLocaleString('en-US');
  const lin = v => { const c = v / 255; return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; }, enc = x => 255 * (x <= .0031308 ? x * 12.92 : 1.055 * x ** (1 / 2.4) - .055), mix = (a, b, f) => a.map((v, i) => v + (b[i] - v) * Math.max(0, Math.min(1, f)));
  /* 気球の絵：x は 0〜4/3、y は 0〜1 */
  function scene(x, y) {
    let c = mix([58, 112, 196], [214, 232, 246], y * 1.15); const cl = (a, b, r) => Math.hypot((x - a) / 1.9, y - b) < r; if (cl(.2, .3, .055) || cl(.3, .27, .05) || cl(1.12, .5, .05) || cl(1.02, .53, .04)) c = [250, 252, 255];
    const g1 = .82 + .07 * Math.sin(x * 4.2 + .6), g2 = .9 + .04 * Math.sin(x * 6 + 2); if (y > g1) c = mix([96, 158, 84], [70, 124, 70], (y - g1) * 6); if (y > g2) c = [52, 96, 62];
    const bx = .68, by = .36, r = .235, dx = x - bx, dy = y - by, w = dy > 0 ? r * Math.sqrt(Math.max(0, 1 - (dy / .33) ** 2)) : Math.sqrt(Math.max(0, r * r - dy * dy)); if (dy > -r && dy < .27 && Math.abs(dx) < w) { const u = Math.asin(Math.max(-1, Math.min(1, dx / w))) / Math.PI + .5, k = Math.floor(u * 7) % 7; c = [[214, 48, 49], [255, 200, 60], [240, 240, 236], [38, 110, 190], [240, 240, 236], [255, 200, 60], [214, 48, 49]][k]; c = mix(c, [30, 20, 40], Math.max(0, u - .55) * .7); }
    if (dy >= .27 && dy < .37) { const q = (dy - .27) / .1, e = .134 * (1 - q) + .045 * q; if (Math.abs(Math.abs(dx) - e) < .005 || Math.abs(Math.abs(dx) - e * .35) < .004) c = [60, 44, 34]; } if (dy >= .37 && dy < .45 && Math.abs(dx) < .05) c = Math.floor(dy * 60) % 2 ? [128, 84, 44] : [152, 104, 58];
    return c;
  }
  const shot = (W, H, n) => { const o = [], q = n || 1; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const a = [0, 0, 0]; for (let i = 0; i < q; i++) for (let j = 0; j < q; j++) scene((x + (i + .5) / q) / W * 4 / 3, (y + (j + .5) / q) / H).forEach((v, k) => { a[k] += lin(v) / q / q; }); o.push(a.map(enc)); } return o; };
  const canvas = (W, H, px, lb) => { const c = h('canvas', { width: W, height: H, role: 'img', 'aria-label': lb, style: 'width:100%;max-width:440px;height:auto;display:block;border-radius:8px;image-rendering:pixelated;margin:12px 0' }), x = c.getContext && c.getContext('2d'); if (x) { const im = x.createImageData(W, H); px.forEach((p, i) => im.data.set([p[0], p[1], p[2], 255], i * 4)); x.putImageData(im, 0, 0); } return c; };

  add('pixsample', (el, t, api) => {
    const N = [8, 12, 16, 24, 32, 48, 80, 160], M = {}; let k = 4, b = 8; const view = h('div'); el.append(slider(t('n'), 0, N.length - 1, 1, k, v => t('nn', { n: N[v] }), v => { k = +v; draw(1); }).el, row(t('b'), pick([1, 2, 3, 4, 8].map(i => [i, t('bn', { n: i })]), b, v => { b = +v; draw(1); }).el), view);
    function draw(u) {
      const W = N[k], H = W * 3 / 4, L = 2 ** b - 1, P = (M[W] || (M[W] = shot(W, H, W > 48 ? 2 : 3))).map(p => p.map(v => Math.round(Math.round(v / 255 * L) / L * 255))), B = Math.ceil(W * H * 3 * b / 8);
      view.replaceChildren(canvas(W, H, P, t('aria')), h('div', { class: 'read' }, rd(t('cols'), t('cn', { n: nf(2 ** (3 * b)) })), rd(t('size'), B < 10000 ? t('by', { n: nf(B) }) : t('kb', { n: (B / 1000).toFixed(1) }))), msg(t(b <= 3 ? 's1' : W <= 16 ? 's0' : W >= 160 ? 's2' : 's3'))); if (!u) return; if (W <= 16) api.done(0); if (b <= 2) api.done(1);
    }
    draw();
  });

  add('rgbmix', (el, t, api) => {
    const G = [[240, 130, 40], [90, 60, 150], [40, 160, 150], [230, 120, 160], [120, 90, 50]]; let c = [120, 120, 120], g = 0; const view = h('div'), S = ['r', 'g', 'b'].map((k, i) => slider(t(k), 0, 255, 1, c[i], v => v, v => { c[i] = +v; draw(1); })), rgb = a => `rgb(${a.join()})`; el.append(...S.map(x => x.el), view);
    function draw(u) {
      const T = G[g], q = svg(480, 200, { 'aria-label': t('aria') }), C = [[120, 72], [84, 130], [156, 130]], cv = s('g', { style: 'isolation:isolate' }); cv.append(s('rect', { x: 20, y: 2, width: 200, height: 196, rx: 10, style: 'fill:#000' })); C.forEach(([x, y], i) => { const a = [0, 0, 0]; a[i] = c[i]; cv.append(s('circle', { cx: x, cy: y, r: 60, style: `fill:${rgb(a)};mix-blend-mode:screen` })); }); q.append(cv);
      q.append(s('rect', { x: 246, y: 26, width: 112, height: 130, style: `fill:${rgb(c)}` }), s('rect', { x: 358, y: 26, width: 112, height: 130, style: `fill:${rgb(T)}` }), s('rect', { x: 246, y: 26, width: 224, height: 130, style: 'fill:none;stroke:var(--line);stroke-width:2' }), txt(302, 18, t('now'), 'm s'), txt(414, 18, t('goal'), 'm s'), txt(358, 184, '#' + c.map(v => v.toString(16).padStart(2, '0').toUpperCase()).join(''), 'm b xl mono'));
      const d = Math.round(Math.hypot(...c.map((v, i) => v - T[i]))), yel = c[0] >= 240 && c[1] >= 240 && c[2] <= 20, w = d <= 10 ? 's3' : !Math.max(...c) ? 's0' : c[0] > 200 && c[1] > 200 && c[2] < 60 ? 's1' : Math.max(...c) - Math.min(...c) < 6 ? 's2' : 's4'; view.replaceChildren(q, h('div', { class: 'read' }, rd(t('gap'), d, d <= 10 ? 'ok' : '')), h('div', { class: 'row' }, btn(t('nx'), () => { g = (g + 1) % G.length; draw(); }, 'sm')), msg(t(w), w === 's3' ? 'ok' : '')); if (!u) return; if (yel) api.done(0); if (d <= 10) api.done(1);
    }
    draw();
  });

  add('gammahalf', (el, t, api) => {
    let v = 90; const view = h('div'); el.append(slider(t('v'), 0, 255, 1, v, x => x, x => { v = +x; draw(1); }).el, view);
    function draw(u) {
      const L = lin(v) * 100, g = svg(480, 222, { 'aria-label': t('aria') }), X = a => 56 + a / 255 * 400, Y = p => 180 - p / 100 * 156; [0, 50, 100].forEach(p => g.append(line(56, Y(p), 456, Y(p), p ? 'lns' : 'ln'), txt(50, Y(p) + 5, p + '%', 'e s mono'))); [0, 64, 128, 192, 255].forEach(a => g.append(txt(X(a), 198, a, 'm s mono'))); g.append(txt(456, 218, t('xax'), 'e s'), txt(56, 14, t('yax'), 's'));
      const c = path(Array.from({ length: 52 }, (_, i) => (i ? 'L' : 'M') + X(i * 5) + ' ' + Y(lin(i * 5) * 100).toFixed(1)).join(''), 'ln lna'); c.style.cssText = 'fill:none;stroke-width:3.5'; g.append(line(X(0), Y(0), X(255), Y(100), 'lns dash'), c, line(X(v), Y(0), X(v), Y(L), 'ln lnb'), line(56, Y(L), X(v), Y(L), 'ln lnb dash'), s('circle', { cx: X(v), cy: Y(L), r: 7, class: 'fb' }));
      const ok = Math.abs(L - 50) <= 1; view.replaceChildren(h('div', { style: 'display:flex;height:150px;border-radius:10px;overflow:hidden;margin:12px 0;max-width:440px' }, h('i', { style: 'flex:1;background:repeating-linear-gradient(0deg,#000 0 1px,#fff 1px 2px)' }), h('i', { style: `flex:1;background:rgb(${v},${v},${v})` })), h('div', { class: 'read' }, rd(t('half'), t('pc', { n: '50.0' })), rd(t('light'), t('pc', { n: L.toFixed(1) }), ok ? 'ok' : '')), g, msg(t(ok ? 's1' : v === 128 ? 's3' : L < 50 ? 's0' : 's2'), ok ? 'ok' : '')); if (!u) return; if (v === 128) api.done(0); if (ok) api.done(1);
    }
    draw();
  });

  add('upscale', (el, t, api) => {
    const W = 20, H = 15, A = shot(W, H, 4), full = {}; let m = 0, k = 1; const K = [2, 4, 8], view = h('div'); el.append(row(t('m'), pick([0, 1, 2].map(i => [i, t('m' + i)]), m, v => { m = +v; draw(1); }).el), row(t('k'), pick(K.map((x, i) => [i, t('kn', { n: x })]), k, v => { k = +v; draw(1); }).el), view);
    function draw(u) {
      const q = K[k], w = W * q, hh = H * q, at = (x, y) => A[Math.max(0, Math.min(H - 1, y)) * W + Math.max(0, Math.min(W - 1, x))]; let P; if (m === 2) P = full[q] || (full[q] = shot(w, hh, 2)); else { P = []; for (let y = 0; y < hh; y++) for (let x = 0; x < w; x++) { if (!m) { P.push(at(Math.floor(x / q), Math.floor(y / q))); continue; } const X = (x + .5) / q - .5, Y = (y + .5) / q - .5, i = Math.floor(X), j = Math.floor(Y), a = X - i, b = Y - j; P.push([0, 1, 2].map(c => enc((lin(at(i, j)[c]) * (1 - a) + lin(at(i + 1, j)[c]) * a) * (1 - b) + (lin(at(i, j + 1)[c]) * (1 - a) + lin(at(i + 1, j + 1)[c]) * a) * b))); } }
      view.replaceChildren(canvas(w, hh, P, t('aria')), h('div', { class: 'read' }, rd(t('have'), t('pc', { n: m === 2 ? 100 : +(100 / q / q).toFixed(1) }))), msg(t('s' + m))); if (!u) return; if (m === 1 && q === 8) api.done(0); if (m === 2) api.done(1);
    }
    draw();
  });
})();
