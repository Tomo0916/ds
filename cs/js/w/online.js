/* 講座「先のことを知らずに、決める」 */
(() => {
  const { add, h, s, svg, txt, line, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = (m, c) => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, c ? h('b', { class: c }, m) : m);

  add('skirent', (el, t, api) => {
    const B = 10; let b = 3, d = 5; const view = h('div'), cost = (b, d) => d >= b ? b - 1 + B : d; el.append(slider(t('b'), 1, 20, 1, b, v => t('me', { n: v }), v => { b = +v; draw(1); }).el, slider(t('d'), 1, 30, 1, d, v => t('ni', { n: v }), v => { d = +v; draw(2); }).el, view);
    function draw(u) {
      const g = svg(480, 214, { 'data-fit': 1, 'aria-label': t('aria', { n: cost(b, d), m: Math.min(d, B) }) }), X = q => 40 + (q - 1) * 14.6, Y = v => 180 - v * 5.2; g.append(line(40, 180, 474, 180, 'ln')); [10, 20, 30].forEach(v => g.append(line(40, Y(v), 474, Y(v), 'ln dash'), txt(34, Y(v) + 4, v, 'e s'))); let w = 0; for (let q = 1; q <= 30; q++) { const c = cost(b, q), o = Math.min(q, B); w = Math.max(w, c / o); g.append(s('rect', { x: X(q), y: Y(c), width: 12, height: 180 - Y(c), class: 'fa', style: q === d ? '' : 'opacity:.4' }), s('rect', { x: X(q) + 3, y: Y(o), width: 6, height: 180 - Y(o), class: 'fb', style: q === d ? '' : 'opacity:.6' })); } [1, 10, 20, 30].forEach(q => g.append(txt(X(q) + 6, 196, q, 'm s'))); g.append(txt(474, 212, t('ax'), 'e s'), txt(40, 14, t('lg'), 's'));
      const r = cost(b, d) / Math.min(d, B); view.replaceChildren(g, h('div', { class: 'read' }, rd(t('now'), t('bai', { n: r.toFixed(1) })), rd(t('wst'), t('bai', { n: w.toFixed(1) }), w <= 2 ? 'ok' : 'ng')), msg(t(b === 1 ? 's0' : b < 10 ? 's1' : b === 10 ? 's2' : 's3'), b === 10 ? 'ok' : '')); if (!u) return; if (u === 1 && b === 1) api.done(0); if (u === 1 && w < 2) api.done(1);
    }
    draw();
  });

  add('pagefoe', (el, t, api) => {
    /* 箱3つ、品4つ（A〜D）。いじわる：LRUの箱に、いま無い品を頼む */
    const K = 3, N = 30; let md = 0, sd = 1; const view = h('div'); el.append(h('div', { class: 'row' }, pick([['0', t('m0')], ['1', t('m1')], ['2', t('m2')]], '0', v => { md = +v; draw(1); }).el), h('div', { class: 'row' }, btn(t('re'), () => { sd++; draw(1); }, 'primary')), view);
    const lru = Q => { let C = []; return Q.map(q => { const hit = C.includes(q); C = C.filter(x => x !== q); C.push(q); if (C.length > K) C.shift(); return hit; }); }, foe = r => { let C = [0, 1, 2], Q = [0, 1, 2]; while (Q.length < N) { const q = [0, 1, 2, 3].find(x => !C.includes(x)); Q.push(q); C.shift(); C.push(q); } const p = [0, 1, 2, 3].sort(() => r() - .5); return Q.map(q => p[q]); }, opt = Q => { let C = []; return Q.map((q, i) => { if (C.includes(q)) return true; if (C.length >= K) { let w = 0, f = -1; C.forEach((x, j) => { let n = Q.indexOf(x, i + 1); if (n < 0) n = 1e9; if (n > f) { f = n; w = j; } }); C.splice(w, 1); } C.push(q); return false; }); }, mark = (Q, r) => { let C = [], M = new Set(); return Q.map(q => { if (C.includes(q)) { M.add(q); return true; } if (C.length >= K) { let L = C.filter(x => !M.has(x)); if (!L.length) { M.clear(); L = C.slice(); } const o = L[Math.floor(r() * L.length)]; C = C.filter(x => x !== o); } C.push(q); M.add(q); return false; }); };
    function draw(u) {
      const r = rng(sd * 37 + 5); let Q = foe(r); if (md === 2) { Q = []; let c = 0; for (let i = 0; i < N; i++) { if (r() < .22) c = Math.floor(r() * 6); Q.push(r() < .65 ? c : (c + 1) % 6); } } const me = md === 1 ? mark(Q, rng(sd * 91 + 3)) : lru(Q), op = opt(Q), miss = a => a.filter(x => !x).length, g = svg(480, 176, { 'data-fit': 1, 'aria-label': t('aria', { n: miss(me), m: miss(op) }) }), w = 31; Q.forEach((q, i) => { const x = 8 + (i % 15) * w, y = 24 + Math.floor(i / 15) * 78; g.append(txt(x + w / 2, y, 'ABCDEF'[q], 'm b'), s('rect', { x: x + 2, y: y + 8, width: w - 4, height: 18, rx: 3, class: me[i] ? 'bxg' : 'fr' }), s('rect', { x: x + 2, y: y + 30, width: w - 4, height: 18, rx: 3, class: op[i] ? 'bxg' : 'fr' })); }); g.append(txt(8, 168, t('lg'), 's'));
      const a = miss(me), o = miss(op); view.replaceChildren(g, h('div', { class: 'read' }, rd(t('me'), t('kai', { n: a }), a > o * 2 ? 'ng' : ''), rd(t('op'), t('kai', { n: o })), rd(t('ra'), t('bai', { n: (a / o).toFixed(1) }))), msg(t('s' + md))); if (!u) return; if (md === 1) api.done(0); if (md === 2) api.done(1);
    }
    draw();
  });

  add('pickone', (el, t, api) => {
    const N = 11; let sd = Math.floor(Math.random() * 1e6), A, i, got, W = 0, G = 0; const view = h('div'); const start = () => { const r = rng(sd++); const base = 20 + r() * 200; A = [...Array(N)].map(() => Math.round(base + r() * r() * 900)); i = 0; got = -1; }; el.append(view);
    const end = k => { got = k; G++; if (A[k] === Math.max(...A)) { W++; api.done(1); } if (G >= 3) api.done(0); draw(1); };
    function draw(foc) {
      const over = got >= 0, mx = Math.max(...A), g = svg(480, 170, { 'data-fit': 1, 'aria-label': t('aria', { n: i + 1, v: A[i] }) }), top = over ? mx : Math.max(...A.slice(0, i + 1)); A.forEach((v, j) => { const x = 10 + j * 42.4, on = over || j <= i; if (on) g.append(s('rect', { x, y: 140 - v / top * 105, width: 34, height: v / top * 105, class: over && v === mx ? 'fg' : j === (over ? got : i) ? 'fa' : 'fs', style: over && j > got ? 'opacity:.55' : '' }), txt(x + 17, 132 - v / top * 105, v, 'm s')); else g.append(s('rect', { x, y: 104, width: 34, height: 36, rx: 4, class: 'bx', 'stroke-dasharray': '4 3' }), txt(x + 17, 127, '?', 'm')); g.append(txt(x + 17, 158, j + 1, 'm s')); });
      const best = A[i] === Math.max(...A.slice(0, i + 1)), row = over ? [btn(t('nx'), () => { start(); draw(1); }, 'primary')] : [btn(t('ok'), () => end(i), 'primary'), btn(t('no'), () => { i++; if (i === N - 1) end(i); else draw(2); })]; view.replaceChildren(g, h('div', { class: 'row' }, ...row), msg(over ? t(A[got] === mx ? 'win' : got === N - 1 && i === N - 1 ? 'last' : 'lose', { n: 1 + A.filter(v => v > A[got]).length }) : t(best ? 'b1' : 'b0', { n: i + 1 }), over ? A[got] === mx ? 'ok' : 'ng' : ''), h('div', { class: 'read' }, rd(t('sc'), t('sv', { w: W, g: G })))); if (foc) row[foc === 2 && !over ? 1 : 0].focus({ preventScroll: true });
    }
    start(); draw();
  });

  add('skipfirst', (el, t, api) => {
    let r = 10, tot = {}, sd = 1; const N = 100, view = h('div'), P = r => { if (!r) return 1 / N; let a = 0; for (let k = r + 1; k <= N; k++) a += 1 / (k - 1); return r / N * a; }; el.append(slider(t('r'), 0, 95, 1, r, v => t('nin', { n: v }), v => { r = +v; draw(); }).el, h('div', { class: 'row' }, btn(t('go'), () => { const q = rng(sd++ * 77 + r); let w = 0; for (let k = 0; k < 1000; k++) { let m = -1, mx = -1, sel = -1, l = 0; for (let j = 0; j < N; j++) { const v = q(); l = v; if (j < r) m = Math.max(m, v); else if (sel < 0 && v > m) sel = v; mx = Math.max(mx, v); } if (sel < 0) sel = l; if (sel === mx) w++; } tot[r] = w / 1000; if (Object.keys(tot).length >= 4) api.done(0); if (tot[r] >= .36) api.done(1); draw(); }, 'primary')), view);
    function draw() { const g = svg(480, 180, { 'data-fit': 1, 'aria-label': t('aria', { n: Object.keys(tot).length }) }), X = v => 42 + v / 100 * 430, Y = v => 150 - v / .45 * 135;[0, .2, .4].forEach(v => g.append(line(42, Y(v), 472, Y(v), v ? 'ln dash' : 'ln'), txt(36, Y(v) + 4, v * 100 + '%', 'e s'))); [0, 20, 40, 60, 80, 100].forEach(v => g.append(txt(X(v), 168, v, (v === 100 ? 'e' : 'm') + ' s'))); if (Object.keys(tot).length >= 4) { let a = ''; for (let k = 0; k < 100; k++) a += (k ? 'L' : 'M') + X(k).toFixed(1) + ' ' + Y(P(k)).toFixed(1); g.append(s('path', { d: a, class: 'ln lnb', style: 'fill:none' })); } Object.entries(tot).forEach(([k, v]) => g.append(s('circle', { cx: X(+k), cy: Y(v), r: 5, class: 'fa' }))); g.append(line(X(r), 15, X(r), 150, 'ln lna dash')); const v = tot[r]; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('p'), v == null ? '—' : (v * 100).toFixed(1) + '%', v >= .36 ? 'ok' : '')), msg(t(v == null ? 's0' : r < 25 ? 's1' : r <= 50 ? 's2' : 's3'))); }
    draw();
  });
})();
