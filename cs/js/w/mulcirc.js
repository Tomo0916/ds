/* 講座「かけ算とわり算の回路」 */
(() => {
  const { add, h, s, svg, txt, line, path, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, m);

  add('mcgrid', (el, t, api) => {
    let A = 13, B = 5, u = 0; const view = h('div'); el.append(slider('A', 0, 31, 1, A, v => v, v => { A = +v; u = 1; draw(); }).el, slider('B', 0, 31, 1, B, v => v, v => { B = +v; u = 1; draw(); }).el, view);
    function draw() {
      const g = svg(480, 236, { 'data-fit': 1, 'aria-label': t('aria') }), X = c => 446 - c * 32, on = []; g.append(txt(X(9) - 22, 22, `A = ${A}`, 's')); for (let c = 0; c < 5; c++) g.append(txt(X(c), 23, String(A >> c & 1), 'm b')); g.append(line(X(4) - 18, 32, 462, 32, 'ln')); for (let r = 0; r < 5; r++) { const b = B >> r & 1, y = 40 + r * 29; if (b) on.push(A << r); g.append(txt(30, y + 18, t('keta', { n: 1 << r }), 's'), txt(108, y + 18, String(b), 'm b')); for (let c = 0; c < 5; c++) { const v = b & (A >> c & 1); g.append(s('rect', { x: X(c + r) - 14, y, width: 28, height: 24, rx: 3, class: v ? 'fa' : 'fs', opacity: v ? .85 : .18 }), txt(X(c + r), y + 17, String(v), 'm')); } } g.append(line(X(9) - 16, 190, 462, 190, 'ln')); for (let c = 0; c < 10; c++) g.append(txt(X(c), 210, String(A * B >> c & 1), 'm b')); g.append(txt(30, 210, t('kotae'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd('A × B', A * B), rd(t('gyou'), t('hon', { n: on.length }))), msg(on.length ? t(on.length === 1 ? 's_1' : 's_n', { f: on.join(' + '), n: A * B, m: on[0] / A || 0 }) : t('s_0'))); view.dataset.v = [A, B, A * B, on.length].join(); if (!u) return; if (on.length === 1 && A * B >= 80) api.done(0); if (on.length === 5 && A) api.done(1);
    }
    draw();
  });

  add('mcsave', (el, t, api) => {
    let n = 8, R, dan, u = 0, sum; const view = h('div'), r = rng(8), bit = k => { let v = 1n; for (let i = 1; i < k; i++) v = v * 2n + (r() < .6 ? 1n : 0n); return v | 1n; }; const init = () => { const a = bit(n), b = bit(n); R = Array.from({ length: n }, (_, i) => b >> BigInt(i) & 1n ? a << BigInt(i) : 0n); dan = 0; sum = a * b; }; const step = () => { u = 1; if (R.length > 2) { const N = []; let i = 0; for (; i + 2 < R.length; i += 3) { const [a, b, c] = [R[i], R[i + 1], R[i + 2]]; N.push(a ^ b ^ c, (a & b | b & c | a & c) << 1n); } for (; i < R.length; i++) N.push(R[i]); R = N; dan++; } else if (R.length === 2) R = [R[0] + R[1]]; draw(); };
    el.append(h('div', { class: 'row' }, h('span', { class: 'lab' }, t('haba')), pick([[8, t('keta', { n: 8 })], [16, t('keta', { n: 16 })], [32, t('keta', { n: 32 })]], n, v => { n = +v; u = 1; init(); draw(); }).el), view);
    function draw() {
      const W = 2 * n, cw = 440 / W, ch = n === 8 ? 18 : n === 16 ? 10.5 : 6.4, gp = n === 8 ? 7 : 3, H = 20 + n * ch + Math.ceil(n / 3) * gp, g = svg(480, H, { 'data-fit': 1, 'aria-label': t('aria') }), k = R.length, grp = i => k > 2 && i < Math.floor(k / 3) * 3 ? Math.floor(i / 3) : -1; let y = 8; R.forEach((v, i) => { if (i && i % 3 === 0) y += gp; const G = grp(i), cl = k === 1 ? 'fg' : G < 0 ? 'fk' : G % 2 ? 'fb' : 'fa'; for (let c = 0; c < W; c++) { const o = v >> BigInt(c) & 1n, x = 460 - (c + 1) * cw; g.append(s('rect', { x: x + .5, y, width: Math.max(1, cw - 1), height: ch - 1.4, class: o ? cl : 'fs', opacity: o ? .9 : .13 })); } y += ch; });
      view.replaceChildren(g, h('div', { class: 'row' }, btn(t(k > 2 ? 'susumu' : k === 2 ? 'saigo' : 'owari'), k > 1 ? step : () => { }, 'pri'), btn(t('modosu'), () => { u = 1; init(); draw(); })), h('div', { class: 'read' }, rd(t('gyou'), t('hon', { n: k })), rd(t('dan'), t('kai', { n: dan }))), h('div', { class: 'read' }, rd(t('goukei'), R.reduce((a, b) => a + b, 0n).toLocaleString('en-US'))), msg(t(k === 1 ? 's_owari' : k === 2 ? 's_2' : dan ? 's_go' : 's0', { n: k, d: dan, m: n - 1 }))); if (k === 1) view.querySelector('button').disabled = true; view.dataset.v = [n, k, dan, R.reduce((a, b) => a + b, 0n) === sum].join(); if (!u) return; if (n === 8 && k <= 2) api.done(0); if (n === 32 && k <= 2) api.done(1);
    }
    init(); draw();
  });

  const PR = [[22, 15], [13, 9], [40, 23], [31, 17], [19, 14], [50, 27]];
  add('mcdiv', (el, t, api) => {
    let p = 0, x, D, bad, amb, u = 0; const view = h('div'), N = 6, init = () => { x = PR[p][0] / PR[p][1]; D = []; bad = 0; amb = 0; }, ok = (q, v) => Math.abs(v - q) <= 2 / 3 + 1e-9, val = () => D.reduce((a, q, i) => a + q / 4 ** i, 0), Q = [2, 1, 0, -1, -2], sg = q => q < 0 ? '−' + -q : String(q);
    const go = q => { if (bad || D.length >= N) return; u = 1; const C = Q.filter(k => ok(k, x)).length; if (C > 1) amb++; D.push(q); const r = x - q; if (Math.abs(r) > 2 / 3 + 1e-9) bad = 1; x = r * 4; draw(); }; el.append(view);
    function draw() {
      const g = svg(480, 214, { 'data-fit': 1, 'aria-label': t('aria') }), X = v => 262 + v / 2.8 * 196, fin = D.length >= N && !bad, [a, b] = PR[p]; g.append(txt(4, 18, t('jiku'), 's')); Q.forEach((q, i) => { const y = 30 + i * 30, on = !bad && !fin && ok(q, x); g.append(s('rect', { x: X(q - 2 / 3), y, width: X(4 / 3) - X(0), height: 22, rx: 4, class: on ? 'fg' : 'fs', opacity: on ? .6 : .22 }), txt(56, y + 16, t('erabu', { q: sg(q) }), 'e s')); }); [-2, -1, 0, 1, 2].forEach(v => g.append(line(X(v), 180, X(v), 186, 'ln'), txt(X(v), 202, sg(v) + t('bai'), 'm s'))); g.append(line(X(-2.8), 180, X(2.8), 180, 'ln')); if (!fin) { const xx = Math.max(-2.8, Math.min(2.8, x)); g.append(line(X(xx), 24, X(xx), 180, bad ? 'lnr' : 'lna', { 'stroke-width': 3.4 })); }
      const V = val(), C = Q.filter(k => ok(k, x)).length; view.replaceChildren(h('p', { style: 'margin:0 0 6px;font-weight:700' }, t('mondai', { a, b })), g, h('div', { class: 'row' }, ...Q.slice().reverse().map(q => btn(sg(q), () => go(q)))), h('div', { class: 'row' }, btn(t('modosu'), () => { u = 1; init(); draw(); }), btn(t('betsu'), () => { u = 1; p = (p + 1) % PR.length; init(); draw(); })), h('div', { class: 'read' }, rd(t('eranda'), D.length ? D.map(sg).join(' , ') : '–')), h('div', { class: 'read' }, rd(t('ima'), D.length ? V.toFixed(4) : '–', bad ? 'bad' : fin ? 'ok' : ''), rd(t('honto'), (a / b).toFixed(4))), msg(t(bad ? 's_bad' : fin ? 's_fin' : C > 1 ? 's_2' : 's_1', { x: (x < 0 ? '−' : '') + Math.abs(x).toFixed(2), n: amb, m: N - D.length }))); view.dataset.v = [p, D.join('/'), V.toFixed(4), (a / b).toFixed(4), bad, amb].join(); if (!u) return; if (fin) api.done(0); if (bad) api.done(1);
    }
    init(); draw();
  });
})();
