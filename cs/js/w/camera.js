/* 技術の紹介「カメラ」：光のつぶ、足りない色を補う、何枚も重ねる */
(() => {
  const { add, h, btn, pick, slider, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v));
  /* 小さな絵を、点を大きくして見せる */
  const pic = (W, H, label) => { const cv = h('canvas', { width: W, height: H, role: 'img', 'aria-label': label, style: 'width:100%;height:auto;display:block;border-radius:10px;image-rendering:pixelated;border:2px solid var(--line)' }); return { cv, put(f) { const c = cv.getContext && cv.getContext('2d'); if (!c) return; const im = c.createImageData(W, H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const v = f(x, y), q = (y * W + x) * 4; for (let k = 0; k < 3; k++) im.data[q + k] = Math.max(0, Math.min(255, v[k])); im.data[q + 3] = 255; } c.putImageData(im, 0, 0); } }; };
  const gas = r => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r()), poi = (r, m) => { if (m > 40) return Math.max(0, Math.round(m + Math.sqrt(m) * gas(r))); const L = Math.exp(-m); let k = 0, p = r(); while (p > L) { k++; p *= r(); } return k; };
  const sd = a => { const m = a.reduce((x, y) => x + y, 0) / a.length; return m ? 100 * Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / a.length) / m : 0; };

  add('photon', (el, t, api) => {
    const W = 72, H = 44, L = [2, 5, 10, 30, 100, 300, 1000, 3000]; let i = 3, seed = 1, low = false; const p = pic(W, H, t('aria')), info = h('div'), msg = h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }), on = (x, y) => Math.hypot(x - 36, y - 22) < 15;
    el.append(slider(t('lam'), 0, 7, 1, i, v => t('pn', { n: L[v] }), v => { i = v; draw(); }).el, h('div', { class: 'row' }, btn(t('again'), () => { seed++; draw(); }, 'primary')), info, p.cv, msg);
    function draw() { const r = rng(seed * 31 + i), m = L[i], D = Array.from({ length: W * H }, (_, q) => poi(r, on(q % W, q / W | 0) ? m : m * .25)), n = sd(D.filter((_, q) => on(q % W, q / W | 0))); p.put((x, y) => { const v = Math.min(1, D[y * W + x] / m / 1.15) ** .6 * 255; return [v, v, v]; }); info.replaceChildren(h('div', { class: 'read' }, rd(t('noise'), t('pc', { n: n.toFixed(n < 10 ? 1 : 0) })))); msg.textContent = t(m <= 10 ? 's0' : m < 1000 ? 's1' : 's2'); if (m === 10) { low = true; api.done(0); } if (m === 1000 && low) api.done(1); }
    draw();
  });

  const MW = 48, MH = 32, at = (x, y) => { if (x >= 30 && y < 14) return (x - 30 >> 1) % 2 ? [25, 25, 25] : [240, 240, 240]; if (Math.hypot(x - 14, y - 17) < 9) return Math.hypot(x - 11, y - 13) < 2.2 ? [255, 235, 230] : [205, 38, 34]; if (Math.hypot((x - 21) / 1.7, y - 6 + (x - 21) * .2) < 3) return [70, 150, 50]; if (y > 27) return [150, 105, 70]; if (Math.abs((x - 28) * .5 - (y - 17)) < 1.2 && x > 28) return [30, 30, 40]; return [205, 215, 230]; };
  const col = (x, y) => y % 2 ? x % 2 ? 2 : 1 : x % 2 ? 1 : 0;
  add('mosaic', (el, t, api) => {
    const I = Array.from({ length: MW * MH }, (_, q) => at(q % MW, q / MW | 0)), ix = (x, y) => y * MW + x, inn = (x, y) => x >= 0 && y >= 0 && x < MW && y < MH, S = I.map((c, q) => c[col(q % MW, q / MW | 0)]);
    const mean = (x, y, k, f) => { let a = 0, n = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) if (inn(x + i, y + j) && col(x + i, y + j) === k) { a += f(x + i, y + j); n++; } return a / n; }, s = (x, y) => S[ix(x, y)];
    const A = I.map((_, q) => { const x = q % MW, y = q / MW | 0, c = col(x, y); return [0, 1, 2].map(k => k === c ? s(x, y) : mean(x, y, k, s)); });
    const G = I.map((_, q) => { const x = q % MW, y = q / MW | 0; if (col(x, y) === 1) return s(x, y); const v = (a, b, d) => inn(x + a, y + b) ? s(x + a, y + b) : s(x - a * d, y - b * d), g = (a, b) => { const p = v(a, b, 1), n = v(-a, -b, 1), p2 = v(2 * a, 2 * b, 1), n2 = v(-2 * a, -2 * b, 1), e = 2 * s(x, y) - p2 - n2; return [Math.abs(p - n) + Math.abs(e), (p + n) / 2 + e / 4]; }, H0 = g(1, 0), V0 = g(0, 1); return Math.max(0, Math.min(255, H0[0] < V0[0] ? H0[1] : V0[0] < H0[0] ? V0[1] : (H0[1] + V0[1]) / 2)); });
    const B = I.map((_, q) => { const x = q % MW, y = q / MW | 0, c = col(x, y); return [0, 1, 2].map(k => k === 1 ? G[q] : k === c ? s(x, y) : Math.max(0, Math.min(255, G[q] + mean(x, y, k, (i, j) => s(i, j) - G[ix(i, j)])))); });
    const V = [I, I.map((_, q) => { const c = col(q % MW, q / MW | 0); return [0, 1, 2].map(k => k === c ? S[q] : 0); }), A, B], er = V.map(P => P.reduce((a, c, q) => a + c.reduce((b, v, k) => b + Math.abs(v - I[q][k]), 0) / 3, 0) / P.length);
    let v = 0, cx = 32, cy = 6; const p = pic(MW, MH, t('aria')), view = h('div'); p.cv.style.cursor = 'crosshair'; p.cv.addEventListener('click', e => { const r = p.cv.getBoundingClientRect(); if (!r.width) return; cx = Math.max(0, Math.min(MW - 1, Math.floor((e.clientX - r.left) / r.width * MW))); cy = Math.max(0, Math.min(MH - 1, Math.floor((e.clientY - r.top) / r.height * MH))); draw(); });
    el.append(pick([0, 1, 2, 3].map(i => [i, t('v' + i)]), 0, x => { v = x; draw(); }).el, view, p.cv);
    function draw() {
      p.put((x, y) => { const c = V[v][ix(x, y)]; return x === cx && y === cy ? c.map(q => 255 - q) : c; }); if (v === 2) api.done(0); if (v === 3) api.done(1);
      const sw = (lab, c) => h('div', { style: 'display:flex;align-items:center;gap:8px;flex-wrap:wrap' }, h('span', { style: `width:26px;height:26px;border-radius:6px;border:2px solid var(--line);background:rgb(${c.map(Math.round)})` }), h('span', { class: 'lbl' }, lab), h('span', { class: 'mono', style: 'font-size:.9em' }, t('val', { r: Math.round(c[0]), g: Math.round(c[1]), b: Math.round(c[2]) })));
      view.replaceChildren(h('div', { class: 'read' }, rd(t('err'), v === 1 ? '–' : er[v].toFixed(1), v === 2 ? 'ng' : '')), h('div', { style: 'display:grid;gap:6px;margin:8px 0;min-height:96px' }, h('span', {}, t('at', { c: t('RGB'[col(cx, cy)]) })), sw(t('orig'), I[ix(cx, cy)]), sw(t('now'), V[v][ix(cx, cy)])), h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, t('s' + v)));
    }
    draw();
  });

  add('burst', (el, t, api) => {
    const W = 96, H = 56, r0 = rng(4), OFF = Array.from({ length: 8 }, (_, i) => i ? [Math.round((r0() - .5) * 9), Math.round((r0() - .5) * 7)] : [0, 0]), sc = (x, y) => { if (Math.hypot(x - 24, y - 28) < 13) return Math.hypot(x - 24, y - 28) < 9 ? 1 : .15; if (x > 46 && x < 88 && y > 12 && y < 46) return ((x - 46) >> 2) % 2 ? .12 : .95; return .45; }; let n = 1, al = 0; const p = pic(W, H, t('aria')), info = h('div'), msg = h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' });
    el.append(slider(t('n'), 1, 8, 1, 1, v => t('nn', { n: v }), v => { n = v; draw(); }).el, h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('al')), pick([[0, t('a0')], [1, t('a1')]], 0, v => { al = v; draw(); }).el), info, p.cv, msg);
    function draw() { const D = new Float64Array(W * H); for (let k = 0; k < n; k++) { const r = rng(k + 21), [a, b] = al ? [0, 0] : OFF[k]; for (let q = 0; q < W * H; q++) D[q] += poi(r, 14 * sc(q % W + a, (q / W | 0) + b)); } const F = []; for (let y = 2; y < 9; y++) for (let x = 50; x < 90; x++) F.push(D[y * W + x]); p.put((x, y) => { const v = Math.min(1, D[y * W + x] / n / 17) ** .7 * 255; return [v, v * .95, v * .86]; }); info.replaceChildren(h('div', { class: 'read' }, rd(t('noise'), sd(F).toFixed(0) + '%'))); msg.textContent = t(n === 1 ? 'one' : al ? 'good' : 'blur'); if (n === 8) api.done(al); }
    draw();
  });
})();
