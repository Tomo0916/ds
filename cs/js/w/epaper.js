/* 技術の紹介「電子ペーパー」 */
(() => {
  const { add, h, s, svg, txt, pick, slider, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x);
  const INK = v => { const k = Math.round(38 + Math.max(0, Math.min(15, v)) / 15 * 192); return `rgb(${k},${k},${k - 6})`; };
  const pic = (W, H, label) => { const cv = h('canvas', { width: W, height: H, role: 'img', 'aria-label': label, style: 'width:100%;height:auto;display:block;border-radius:8px;image-rendering:pixelated;border:2px solid var(--line)' }); return { cv, put(f) { const c = cv.getContext && cv.getContext('2d'); if (!c) return; const im = c.createImageData(W, H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const v = 38 + f(x, y) * 192, q = (y * W + x) * 4; im.data[q] = im.data[q + 1] = v; im.data[q + 2] = v - 6; im.data[q + 3] = 255; } c.putImageData(im, 0, 0); } }; };

  add('capsule', (el, t, api) => {
    let v = 6, n = 0, off = false; const R = rng(5), P = Array.from({ length: 26 }, (_, i) => [54 + (i % 13) * 14.3 + R() * 6, R(), i < 13 ? 0 : 1]), view = h('div'); el.append(view);
    const go = d => { v = Math.max(0, Math.min(15, v + d)); n++; off = false; draw(1); };
    function draw(u) {
      const g = svg(480, 214, { 'aria-label': t('aria') }), Y = f => 172 - f * 118; g.append(s('rect', { x: 34, y: 14, width: 236, height: 10, rx: 3, style: `fill:${INK(v)};stroke:var(--sub)` }), s('rect', { x: 34, y: 34, width: 236, height: 160, rx: 78, style: 'fill:rgb(150,176,196);stroke:var(--sub);stroke-width:2' }));
      const f = v / 15; P.forEach(([x, j, c]) => { const up = c ? 1 - f : f, y = Math.max(.02, Math.min(1, up * .84 + j * .16)), ed = Math.abs(y - .5) * 2, X = 152 + (x - 152) * (1 - ed * ed * .24); g.append(s('circle', { cx: X, cy: Y(y), r: 8.5, style: c ? 'fill:rgb(38,38,34);stroke:rgb(15,15,15)' : 'fill:rgb(240,240,232);stroke:rgb(120,120,120)' })); });
      g.append(txt(300, 26, t('v'), 's'), s('rect', { x: 300, y: 38, width: 150, height: 110, rx: 10, style: `fill:${INK(v)};stroke:var(--sub);stroke-width:2` }), txt(375, 176, v + ' / 15', 'm b xl'));
      view.replaceChildren(g, h('div', { class: 'row' }, btn(t('up'), () => go(1), 'sm'), btn(t('dn'), () => go(-1), 'sm'), btn(t('zz'), () => { off = true; draw(1); }, 'sm')), h('div', { class: 'read' }, rd(t('n'), t('ti', { n }))), msg(off ? t('off') : !n ? t('s0') : t(v === 15 ? 'sw' : v === 0 ? 'sb' : 'sg')));
      if (!u) return; if (v === 15) api.done(0); if (off && n) api.done(1); if (n && (v === 7 || v === 8)) api.done(2);
    }
    draw();
  });

  const F = { 0: ['01110', '10001', '10011', '10101', '11001', '10001', '01110'], 1: ['00100', '01100', '00100', '00100', '00100', '00100', '01110'], 2: ['01110', '10001', '00001', '00110', '01000', '10000', '11111'], 3: ['11111', '00010', '00100', '00010', '00001', '10001', '01110'], 4: ['00010', '00110', '01010', '10010', '11111', '00010', '00010'], 5: ['11111', '10000', '11110', '00001', '00001', '10001', '01110'], 7: ['11111', '00001', '00010', '00100', '01000', '01000', '01000'], 8: ['01110', '10001', '10001', '01110', '10001', '10001', '01110'] };
  add('ghost', (el, t, api) => {
    const W = 17, H = 9, PG = [[8, 5], [1, 7], [2, 0], [4, 1], [3, 8], [7, 2], [0, 4]].map(d => Array.from({ length: W * H }, (_, i) => { const x = i % W - 2, y = (i / W | 0) - 1, k = x >= 8 ? 1 : 0, c = x - k * 8; return y >= 0 && y < 7 && c >= 0 && c < 5 && F[d[k]][y][c] === '1' ? 3 : 12; })), R = rng(8), G = Array.from({ length: W * H }, () => .93 + R() * .12), D = Array.from({ length: W * H }, () => .93 + R() * .12);
    let p = 0, n = 0, md = 0, tm = 0, A = [...PG[0]], had = false, st = 's0'; const view = h('div'); el.append(row(t('md'), pick([[0, t('m0')], [1, t('m1')]], 0, v => { md = +v; }).el), view); const er = () => Math.max(...A.map((a, i) => Math.abs(a - PG[p][i])));
    const go = () => { const q = (p + 1) % PG.length; A = A.map((a, i) => { const d = PG[q][i] - PG[p][i]; if (md) return PG[q][i]; return Math.max(0, Math.min(15, a + d * (d > 0 ? G[i] : D[i]))); }); if (md && had) api.done(1); p = q; n++; tm += md ? .6 : .12; const e = er(); st = md ? 'cl' : e >= 2 ? 'bad' : 'ok0'; if (!md && e >= 2) { had = true; api.done(0); } if (md) had = false; draw(); };
    function draw() {
      const g = svg(480, 262, { 'aria-label': t('aria') }); g.append(s('rect', { x: 2, y: 2, width: 476, height: 258, rx: 8, style: `fill:${INK(12)}` })); A.forEach((a, i) => g.append(s('rect', { x: 6 + i % W * 27.6, y: 7 + (i / W | 0) * 27.6, width: 27.2, height: 27.2, style: `fill:${INK(a)}` })));
      view.replaceChildren(g, h('div', { class: 'row' }, btn(t('go'), go, 'sm')), h('div', { class: 'read' }, rd(t('pg'), t('ti', { n })), rd(t('er'), t('lv', { n: er().toFixed(1) }), er() >= 2 ? 'ng' : 'ok'), rd(t('t'), t('se', { n: tm.toFixed(2) }))), msg(t(st)));
    }
    draw();
  });

  add('epdither', (el, t, api) => {
    const W = 120, H = 88, O = new Float32Array(W * H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let v = .12 + .76 * x / (W - 1); const dx = (x - 58) / 30, dy = (y - 42) / 30, r = dx * dx + dy * dy; if (r < 1) { const z = Math.sqrt(1 - r); v = .06 + .9 * Math.max(0, -.45 * dx - .55 * dy + .7 * z); } else if (((x - 70) / 34) ** 2 + ((y - 74) / 8) ** 2 < 1) v *= .45; O[y * W + x] = Math.min(1, v); }
    const B = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]; let m = 0, l = 2; const seen = new Set(), a = pic(W, H, t('aria')), b = pic(W, H, t('aria')), info = h('div'); a.put((x, y) => O[y * W + x]);
    el.append(row(t('m'), pick([0, 1, 2].map(i => [i, t('m' + i)]), 0, v => { m = +v; draw(1); }).el), row(t('l'), pick([2, 4, 16].map(i => [i, t('n', { n: i })]), 2, v => { l = +v; draw(1); }).el), h('div', { style: 'display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:8px 0' }, a.cv, b.cv), info);
    function draw(u) {
      const q = v => Math.max(0, Math.min(1, Math.round(v * (l - 1)) / (l - 1))), Z = new Float32Array(W * H), E = Float32Array.from(O); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (m === 0) Z[i] = q(O[i]); else if (m === 1) Z[i] = q(O[i] + ((B[y % 4][x % 4] + .5) / 16 - .5) / (l - 1)); else { Z[i] = q(E[i]); const e = E[i] - Z[i]; if (x + 1 < W) E[i + 1] += e * 7 / 16; if (y + 1 < H) { if (x) E[i + W - 1] += e * 3 / 16; E[i + W] += e * 5 / 16; if (x + 1 < W) E[i + W + 1] += e / 16; } } }
      let D = 0, n = 0; for (let y = 0; y < H; y += 8) for (let x = 0; x < W; x += 8) { let d = 0; for (let j = 0; j < 8; j++) for (let k = 0; k < 8; k++) d += O[(y + j) * W + x + k] - Z[(y + j) * W + x + k]; D += Math.abs(d / 64); n++; } D = D / n * 100; b.put((x, y) => Z[y * W + x]);
      info.replaceChildren(h('div', { class: 'read' }, rd(t('d'), t('p', { n: D.toFixed(1) }), D < 3 ? 'ok' : D > 8 ? 'ng' : '')), msg(t(m === 0 && l > 2 ? 's' + l : 's' + m))); if (l === 2) seen.add(m); if (!u) return; if (seen.has(0) && seen.has(2)) api.done(0); if (l === 2 && D < 3) api.done(1);
    }
    draw();
  });

  add('epower', (el, t, api) => {
    const S = [.1, .5, 1, 5, 30, 60, 300, 3600, 21600, 86400]; let i = 5; const view = h('div'), nm = v => v < 60 ? t('sec', { n: v }) : v < 3600 ? t('mi', { n: v / 60 }) : v < 86400 ? t('hr', { n: v / 3600 }) : t('dy', { n: v / 86400 });
    el.append(slider(t('d'), 0, S.length - 1, 1, 5, v => nm(S[v]), v => { i = +v; draw(1); }).el, view);
    function draw(u) {
      const a = 86400 / S[i], b = 43200, g = svg(480, 132, { 'aria-label': t('aria') }), X = v => 6 + Math.log10(Math.max(1, v)) / 6 * 320; [[a, 'a', '--acc', '--accsoft'], [b, 'b', '--blue', '--bluesoft']].forEach(([v, k, c, f], j) => { const y = 4 + j * 64; g.append(txt(4, y + 15, t(k), 'b'), s('rect', { x: 4, y: y + 23, width: X(v), height: 28, rx: 5, style: `fill:var(${f});stroke:var(${c});stroke-width:2` }), txt(12 + X(v), y + 43, t('j', { n: Math.round(v).toLocaleString('en') }), 's b')); });
      view.replaceChildren(g, msg(a > b ? t('l') : t('e', { n: Math.round(b / a).toLocaleString('en') }))); if (!u) return; if (a > b) api.done(0); if (a * 1000 < b) api.done(1);
    }
    draw();
  });
})();
