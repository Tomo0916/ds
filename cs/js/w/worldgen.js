/* 技術の紹介「数式から、世界を作る」 */
(() => {
  const { add, h, s, svg, txt, line, slider, pick, btn, rng, path } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = (m, c) => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, c ? h('b', { class: c }, m) : m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x);
  /* 場所と種から、いつも同じ「でたらめ」を作る（0〜1）。32ビットの整数でかきまぜる */
  const H = (x, y, sd) => { let v = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(sd | 0, 1274126177); v = Math.imul(v ^ v >>> 15, 2246822519); v = Math.imul(v ^ v >>> 13, 3266489917); return ((v ^ v >>> 16) >>> 0) / 4294967296; };
  const sm = t => t * t * t * (t * (t * 6 - 15) + 10), N = (x, y, sd) => { const i = Math.floor(x), j = Math.floor(y), u = sm(x - i), v = sm(y - j), a = H(i, j, sd), b = H(i + 1, j, sd), c = H(i, j + 1, sd), d = H(i + 1, j + 1, sd); return (a + (b - a) * u) * (1 - v) + (c + (d - c) * u) * v; };
  const F = (x, y, sd, o, g = .5) => { let q = 0, a = 1, m = 0; for (let i = 0; i < o; i++) { q += a * N(x, y, sd + i * 101); m += a; a *= g; x *= 2; y *= 2; } return q / m; };

  add('noiseline', (el, t, api) => {
    let m = 0, o = 1, sd = 7; const view = h('div'), so = slider(t('o'), 1, 7, 1, o, v => t('mai', { n: v }), v => { o = +v; draw(1); }); el.append(row(t('m'), pick([0, 1, 2].map(i => [i, t('m' + i)]), 0, v => { m = +v; draw(1); }).el), so.el, view, h('div', { class: 'row' }, btn(t('re'), () => { sd++; draw(1); })));
    function draw(u) {
      so.el.style.display = m === 2 ? '' : 'none'; const g = svg(480, 236, { 'aria-label': t('aria') }), P = []; for (let i = 0; i <= 240; i++) { const x = i / 240 * 6; P.push(m === 0 ? H(i, 3, sd) : m === 1 ? N(x, .5, sd) : F(x, .5, sd, o)); } const Y = v => 206 - v * 180; let d = 'M4 232'; P.forEach((v, i) => { d += 'L' + (4 + i * 1.967).toFixed(1) + ' ' + Y(v).toFixed(1); }); const p = path(d + 'L476 232Z', 'lng'); p.setAttribute('style', 'fill:var(--okbg);stroke:var(--ok);stroke-width:2'); g.append(p); if (m === 1) for (let i = 0; i <= 6; i++) g.append(s('circle', { cx: 4 + i * 78.7, cy: Y(N(i, .5, sd)), r: 5, class: 'fa' })); view.replaceChildren(g, msg(t(m === 2 ? (o < 3 ? 's2' : 's3') : 's' + m))); if (!u) return; (draw.z = draw.z || new Set()).add(m); if (draw.z.size === 3) api.done(0); if (m === 2 && o >= 5) api.done(1);
    }
    draw();
  });

  const COL = [[.36, [28, 62, 128]], [.46, [52, 112, 190]], [.5, [226, 208, 148]], [.62, [104, 170, 76]], [.72, [52, 120, 58]], [.8, [128, 118, 108]], [2, [244, 246, 250]]];
  add('landmap', (el, t, api) => {
    let sd = 2026, x0 = 0, y0 = 0, z = 1, sea = 50, vis = new Set(); const W = 240, HH = 160, cv = h('canvas', { width: W, height: HH, role: 'img', 'aria-label': t('aria'), style: 'display:block;width:100%;height:auto;border-radius:10px;image-rendering:pixelated' }), c = cv.getContext && cv.getContext('2d'), view = h('div'), inp = h('input', { type: 'text', inputmode: 'numeric', value: String(sd), maxlength: 10, 'aria-label': t('sd'), style: 'width:8em' }); let first = null, back = false; const code = v => { const q = v.replace(/[０-９]/g, a => String.fromCharCode(a.charCodeAt(0) - 0xfee0)).trim(); if (/^\d+$/.test(q)) return +q % 2147483647; let r = 7; for (const a of q) r = Math.imul(r, 31) + a.codePointAt(0) | 0; return Math.abs(r); };
    const mv = (a, b) => () => { x0 += a * 80 / z; y0 += b * 80 / z; draw(1); }; inp.addEventListener('input', () => { sd = code(inp.value); draw(1, 1); }); el.append(row(t('sd'), inp, btn(t('rnd'), () => { sd = Math.floor(H(sd, 17, vis.size + 3) * 1e6); inp.value = String(sd); draw(1, 1); })), cv, h('div', { class: 'row' }, btn('←', mv(-1, 0)), btn('→', mv(1, 0)), btn('↑', mv(0, -1)), btn('↓', mv(0, 1)), btn(t('home'), () => { x0 = y0 = 0; back = true; draw(1); })), slider(t('sea'), 20, 75, 1, sea, v => v + '%', v => { sea = +v; draw(1); }).el, view); el.querySelectorAll('button').forEach(b => { const a = { '←': 'w', '→': 'e', '↑': 'n', '↓': 's' }[b.textContent]; if (a) b.setAttribute('aria-label', t('d' + a)); });
    function draw(u, sch) {
      const E = new Float32Array(W * HH), off = (sea - 50) / 100 * .55; let sum = 0; for (let j = 0; j < HH; j++) for (let i = 0; i < W; i++) { const e = (F((x0 + i / z) / 46 + 500, (y0 + j / z) / 46 + 500, sd, 6) - .5) * 1.75 + .5 - off; E[j * W + i] = e; if (e < .46) sum++; } if (c) { const im = c.createImageData(W, HH); for (let j = 0; j < HH; j++) for (let i = 0; i < W; i++) { const k = j * W + i, e = E[k], q = COL.find(v => e < v[0])[1], sh = e > .5 ? Math.max(.62, Math.min(1.3, 1 + (e - E[Math.max(0, k - 1)] + e - E[Math.max(0, k - W)]) * 6)) : 1; for (let a = 0; a < 3; a++) im.data[k * 4 + a] = q[a] * sh; im.data[k * 4 + 3] = 255; } c.putImageData(im, 0, 0); }
      vis.add(sd + ':' + Math.round(x0) + ':' + Math.round(y0)); view.replaceChildren(h('div', { class: 'read' }, rd(t('at'), t('xy', { x: Math.round(x0), y: Math.round(y0) })), rd(t('umi'), Math.round(sum / E.length * 100) + '%')), msg(t(sch ? 's1' : back && !x0 && !y0 ? 's3' : x0 || y0 ? 's2' : 's0'))); if (!u) return; if (sch) { (draw.sd = draw.sd || new Set()).add(sd); if (draw.sd.size >= 3) api.done(0); } if (Math.abs(x0) + Math.abs(y0) >= 160) first = true; if (first && back && !x0 && !y0) api.done(1); if (x0 || y0) back = false;
    }
    draw();
  });

  add('cavegen', (el, t, api) => {
    let p = 52, k = 0, sd = 3, G; const W = 48, HH = 30, cv = h('canvas', { width: W * 4, height: HH * 4, role: 'img', 'aria-label': t('aria'), style: 'display:block;width:100%;height:auto;border-radius:10px;image-rendering:pixelated' }), c = cv.getContext && cv.getContext('2d'), view = h('div'); const make = () => { G = Array.from({ length: W * HH }, (_, i) => { const x = i % W, y = i / W | 0; return !x || !y || x === W - 1 || y === HH - 1 || H(x, y, sd * 977) * 100 < p ? 1 : 0; }); k = 0; }; const step = () => { G = G.map((v, i) => { const x = i % W, y = i / W | 0; if (!x || !y || x === W - 1 || y === HH - 1) return 1; let n = 0; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if (a || b) n += G[i + b * W + a]; return n >= 5 || (n === 4 && v) ? 1 : 0; }); k++; };
    const rooms = () => { const L = Array(W * HH).fill(-1), S = []; for (let i = 0; i < G.length; i++) { if (G[i] || L[i] >= 0) continue; const Q = [i]; L[i] = S.length; let n = 0; while (Q.length) { const q = Q.pop(); n++; for (const d of [1, -1, W, -W]) if (!G[q + d] && L[q + d] < 0) { L[q + d] = S.length; Q.push(q + d); } } S.push(n); } return { L, S }; };
    el.append(slider(t('p'), 30, 60, 1, p, v => v + '%', v => { p = +v; make(); draw(1); }).el, cv, h('div', { class: 'row' }, btn(t('go'), () => { step(); draw(1); }), btn(t('re'), () => { sd++; make(); draw(1); })), view);
    function draw(u) {
      const { L, S } = rooms(), big = S.indexOf(Math.max(...S, 0)), op = S.reduce((a, b) => a + b, 0), f = op ? S[big] / op : 0; if (c) { for (let i = 0; i < G.length; i++) { c.fillStyle = G[i] ? '#3a3f4a' : L[i] === big ? '#ffb27a' : '#7aa6ff'; c.fillRect(i % W * 4, (i / W | 0) * 4, 4, 4); } } view.replaceChildren(h('div', { class: 'read' }, rd(t('k'), t('kai', { n: k })), rd(t('r'), t('ko', { n: S.length }), S.length <= 3 && f > .9 ? 'ok' : ''), rd(t('f'), Math.round(f * 100) + '%')), msg(t(k === 0 ? 's0' : k < 4 ? 's1' : f > .9 && op > 400 ? 's2' : op < 400 ? 's4' : 's3'), k >= 4 && f > .9 && op > 400 ? 'ok' : '')); if (!u) return; if (k >= 4) api.done(0); if (k >= 4 && f > .9 && op > 400) api.done(1);
    }
    make(); draw();
  });
})();
