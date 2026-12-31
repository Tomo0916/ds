/* 追加の体験：色だけを粗くする／明るさだけを粗くする */
(() => {
  const { add, h, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v));
  add('chroma', (el, t, api) => {
    const W = 240, H = 150, n = W * H, Y = new Float32Array(n), B = new Float32Array(n), R = new Float32Array(n); let k = 1, m = 0;
    const hash = (a, b) => { const v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return v - Math.floor(v); };
    const px = (x, y) => { if (y < 62) { const q = .5 + .5 * Math.sin(x / 17) * Math.sin(y / 9); return [110 + 60 * q + y, 165 + 40 * q + y * .4, 235]; } const f = [[40, 95, 22, [226, 48, 60]], [98, 108, 26, [250, 190, 40]], [160, 92, 20, [232, 96, 170]], [208, 112, 24, [245, 245, 238]]]; for (const [cx, cy, r, c] of f) { const d = Math.hypot(x - cx, y - cy), a = Math.atan2(y - cy, x - cx), e = r * (.72 + .28 * Math.abs(Math.cos(a * 4))); if (d < r * .24) return [92, 58, 28]; if (d < e) { const z = .82 + .18 * Math.cos(a * 8) + d / r * .06; return c.map(v => v * z); } } const g = hash(Math.floor(x / 2), Math.floor(y / 5)); return [38 + g * 50, 104 + g * 70, 40 + g * 30]; };
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const [r, g, b] = px(x, y), i = y * W + x; Y[i] = .299 * r + .587 * g + .114 * b; B[i] = .564 * (b - Y[i]); R[i] = .713 * (r - Y[i]); }
    const pool = (A, q) => { if (q === 1) return A; const O = new Float32Array(n); for (let y = 0; y < H; y += q) for (let x = 0; x < W; x += q) { let s = 0, c = 0; for (let j = y; j < Math.min(H, y + q); j++) for (let i = x; i < Math.min(W, x + q); i++) { s += A[j * W + i]; c++; } for (let j = y; j < Math.min(H, y + q); j++) for (let i = x; i < Math.min(W, x + q); i++) O[j * W + i] = s / c; } return O; };
    const cv = h('canvas', { width: W, height: H, role: 'img', 'aria-label': t('aria'), style: 'display:block;width:100%;max-width:480px;height:auto;border-radius:10px;image-rendering:pixelated' }), g = cv.getContext && cv.getContext('2d'), info = h('div'), KS = [1, 2, 4, 8, 16]; let vw = 0;
    el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('m')), pick([0, 1].map(i => [i, t('m' + i)]), 0, v => { m = +v; draw(1); }).el), slider(t('k'), 0, 4, 1, 0, v => t('ten', { n: KS[v] }), v => { k = KS[v]; draw(1); }).el, h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('v')), pick([0, 1, 2].map(i => [i, t('v' + i)]), 0, v => { vw = +v; draw(1); }).el), cv, info);
    function draw(u) {
      const y = m ? pool(Y, k) : Y, b = m ? B : pool(B, k), r = m ? R : pool(R, k); if (g) { const im = g.createImageData(W, H); for (let i = 0; i < n; i++) { const Q = vw === 2 ? 140 : y[i], cb = vw === 1 ? 0 : b[i], cr = vw === 1 ? 0 : r[i], bb = Q + cb / .564, rr = Q + cr / .713; im.data[i * 4] = rr; im.data[i * 4 + 1] = (Q - .299 * rr - .114 * bb) / .587; im.data[i * 4 + 2] = bb; im.data[i * 4 + 3] = 255; } g.putImageData(im, 0, 0); }
      const pct = m ? (1 / (k * k) + 2) / 3 : (1 + 2 / (k * k)) / 3; info.replaceChildren(h('div', { class: 'read' }, rd(t('sz'), Math.round(pct * 100) + '%')), h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, t(vw === 1 ? 's4' : vw === 2 ? 's5' : k === 1 ? 's0' : m ? 's2' : k <= 4 ? 's1' : 's3'))); if (!u) return; draw.z = draw.z || new Set(); draw.z.add(vw); if (vw === 0 && k >= 4) draw.z.add('m' + m); if (draw.z.has('m0') && draw.z.has('m1')) api.done(0); if (draw.z.has(1) && draw.z.has(2)) api.done(1);
    }
    draw();
  });
})();
