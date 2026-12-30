/* 技術の紹介「手ぶれ補正」 */
(() => {
  const { add, h, s, svg, txt, line, arrow, pick, slider, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x);

  add('shakeblur', (el, t, api) => {
    const T = [1000, 500, 250, 125, 60, 30, 15, 8, 4, 2]; let k = 4, z = 1, o = 0; const S = new Set(), view = h('div'), r = rng(21), L = Array.from({ length: 26 }, () => [30 + r() * 420, 26 + r() * 150, 1.6 + r() * 1.6]);
    el.append(slider(t('s'), 0, 9, 1, k, v => t('sf', { n: T[v] }), v => { k = +v; draw(1); }).el, slider(t('z'), 1, 10, 1, z, v => t('zf', { n: v }), v => { z = +v; draw(1); }).el, row(t('o'), pick([[0, t('o0')], [1, t('o1')]], 0, v => { o = +v; draw(1); }).el), view);
    function draw(u) {
      const px = 2 / T[k] * 57 * z / (o ? 8 : 1), g = svg(480, 206, { 'aria-label': t('aria') }); g.append(s('rect', { x: 2, y: 2, width: 476, height: 202, rx: 8, style: 'fill:#10131c;stroke:var(--sub);stroke-width:1' })); const P = [[0, 0], [.22, -.1], [.38, .06], [.5, .3], [.7, .28], [.86, .12], [1, .2]], q = Math.min(px, 130) * .9;
      L.forEach(([x, y, w]) => { const d = P.map(p => (x + (p[0] - .5) * q).toFixed(1) + ',' + (y + p[1] * q).toFixed(1)).join(' '); g.append(s('polyline', { points: d, style: `fill:none;stroke:#ffe08a;stroke-width:${w * 1.7};stroke-linecap:round;stroke-linejoin:round;opacity:${Math.max(.32, Math.min(1, 9 / (q + 4))).toFixed(2)}` })); if (q < 3) g.append(s('circle', { cx: x, cy: y, r: w, style: 'fill:#fff4cf' })); });
      const st = px < 3 ? 0 : px < 12 ? 1 : 2; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('bl'), t('px', { n: px < 10 ? px.toFixed(1) : Math.round(px) }), st === 0 ? 'ok' : st === 2 ? 'ng' : '')), msg(t('m' + st))); if (!u) return; if (z === 1 && T[k] === 15) { S.add(o); if (S.size === 2) api.done(0); } if (z === 5 && o && px >= 3) api.done(1);
    }
    draw();
  });

  add('smoothpath', (el, t, api) => {
    const N = 150, raw = Array.from({ length: N }, (_, i) => (i < 50 ? 0 : i > 95 ? 90 : 45 - 45 * Math.cos((i - 50) / 45 * Math.PI)) + 4.2 * Math.sin(i * .9 + 1) + 2.6 * Math.sin(i * 1.73) + 1.8 * Math.sin(i * 2.6 + 2) + 2.2 * Math.sin(i * .41)), at = i => raw[Math.max(0, Math.min(N - 1, i))], rough = a => { let q = 0; for (let i = 1; i < N - 1; i++) q += (a[i + 1] - 2 * a[i] + a[i - 1]) ** 2; return Math.sqrt(q); }; let la = 0, w = 2, m = 10; const view = h('div');
    el.append(row(t('l'), pick([[0, t('l0')], [1, t('l1')]], 0, v => { la = +v; draw(1); }).el), slider(t('w'), 1, 24, 1, w, v => t('wf', { n: v * 2 + 1 }), v => { w = +v; draw(1); }).el, slider(t('m'), 2, 20, 1, m, v => t('mf', { n: v }), v => { m = +v; draw(1); }).el, view);
    function draw(u) {
      const S = raw.map((_, i) => { let a = 0, b = 0; for (let j = la ? -w : -2 * w; j <= (la ? w : 0); j++) { const k = la ? Math.exp(-(j * j) / (2 * (w / 2) ** 2)) : 1; a += at(i + j) * k; b += k; } return a / b; }); let bad = 0; const B = [], O = raw.map((r, i) => { const c = S[i] - r; if (Math.abs(c) > m) { bad++; B.push(i); } return r + Math.max(-m, Math.min(m, c)); }), R = Math.round(rough(O) / rough(raw) * 100);
      const g = svg(480, 240, { 'aria-label': t('aria') }), X = i => 10 + i / (N - 1) * 460, Y = v => 196 - (v + 12) * 1.42, P = a => a.map((v, i) => X(i).toFixed(1) + ',' + Y(v).toFixed(1)); g.append(s('polygon', { points: [...P(raw.map(v => v + m)), ...P(raw.map(v => v - m)).reverse()].join(' '), style: 'fill:var(--accsoft)' }), s('polyline', { points: P(raw).join(' '), class: 'ln lna', style: 'stroke-width:1.5' }), s('polyline', { points: P(O).join(' '), class: 'ln lnb', style: 'stroke-width:3' })); B.forEach(i => g.append(s('rect', { x: X(i) - 1.6, y: 218, width: 3.2, height: 10, class: 'fr' }))); g.append(txt(470, 238, t('x') + ' →', 'e s'), txt(10, 214, t('b'), 's'));
      const ok = R <= 10 && !bad, st = bad > 3 ? (la ? 3 : 1) : R > 10 ? 0 : m > 12 ? 4 : 2; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('r'), t('pc', { n: R }), R <= 10 ? 'ok' : ''), rd(t('b'), t('ko', { n: bad }), bad ? 'ng' : 'ok'), rd(t('a'), t('pc', { n: Math.round((1 - m / 50) ** 2 * 100) }))), msg(t('m' + st))); if (!u) return; if (!la && bad >= 20) api.done(0); if (la && ok && m <= 10) api.done(1);
    }
    draw();
  });

  add('whomoves', (el, t, api) => {
    let n = 20; const view = h('div'); el.append(slider(t('n'), 0, 90, 5, n, v => t('pc', { n: v }), v => { n = +v; draw(1); }).el, view);
    function draw(u) {
      const C = 12, R = 7, g = svg(480, 236, { 'aria-label': t('aria') }), W = 38, H = 32, M = [], tot = Math.round(C * R * n / 100), cells = []; for (let i = 0; i < R; i++) for (let j = 0; j < C; j++) cells.push([i, j, Math.abs(i - 3) * 20 + Math.abs(j - 5.5)]); const T = new Set([...cells].sort((a, b) => a[2] - b[2]).slice(0, tot).map(c => c[0] * C + c[1]));
      for (const [i, j] of cells) { const tr = T.has(i * C + j), v = tr ? 5 : -3; M.push(v); const x = 12 + j * W, y = 6 + i * H; g.append(s('rect', { x, y, width: W - 2, height: H - 2, rx: 4, style: `fill:var(${tr ? '--accsoft' : '--soft'})` }), arrow(x + W / 2 - 1 - v * 2.2, y + H / 2 - 1, x + W / 2 - 1 + v * 2.2, y + H / 2 - 1, tr ? 'ln lna' : 'ln')); }
      M.sort((a, b) => a - b); const est = -M[M.length >> 1], bad = est !== 3, f = v => (v > 0 ? '+' : '−') + Math.abs(v); view.replaceChildren(g, h('div', { class: 'read' }, rd(t('img'), f(est), bad ? 'ng' : 'ok'), rd(t('gy'), f(3), 'ok')), msg(t(bad ? 'm1' : 'm0'))); if (u && bad) api.done(0);
    }
    draw();
  });

  add('rollshutter', (el, t, api) => {
    let v = 0, f = 0; const view = h('div'); el.append(slider(t('v'), -90, 90, 10, v, x => t('vf', { n: Math.abs(x) }), x => { v = +x; draw(1); }).el, row(t('f'), pick([[0, t('f0')], [1, t('f1')], [2, t('f2')]], 0, x => { f = +x; draw(1); }).el), view);
    function draw(u) {
      const g = svg(480, 250, { 'aria-label': t('aria') }), R = 44, H = 5, e = v * .03 * 57, K = e / 154 * 150; g.append(s('rect', { x: 2, y: 2, width: 476, height: 246, rx: 8, style: 'fill:var(--soft);stroke:var(--sub);stroke-width:1' })); for (let i = 0; i < R; i++) { const q = i / (R - 1), d = -K * q + (f === 1 ? K / 2 : f === 2 ? K * q : 0), y = 14 + i * H; if (i < 40) { g.append(s('rect', { x: 180 + d, y, width: 120, height: H + .4, class: 'fb' })); if (i % 8 > 2 && i > 2) for (let j = 0; j < 4; j++) g.append(s('rect', { x: 192 + j * 27 + d, y, width: 15, height: H + .4, style: 'fill:#fff3c4' })); } else g.append(s('rect', { x: Math.max(3, 40 + d), y, width: 380, height: H + .4, style: 'fill:var(--sub)' })); }
      const left = f === 2 ? 0 : Math.abs(Math.round(e)); view.replaceChildren(g, h('div', { class: 'read' }, rd(t('e'), t('px', { n: left }), left > 20 ? 'ng' : 'ok')), msg(t(!v ? 'm0' : 'm' + (f + 1)))); if (!u) return; if (Math.abs(v) >= 60 && !f) api.done(0); if (Math.abs(v) >= 30 && f === 2) api.done(1);
    }
    draw();
  });
})();
