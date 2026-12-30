/* 技術の紹介「広告オークション」 */
(() => {
  const { add, h, s, svg, txt, line, path, pick, slider, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x);
  const gl = (x1, y1, x2, y2) => s('line', { x1, y1, x2, y2, style: 'stroke:var(--line);stroke-width:1' }), key = (c, l, d) => h('span', { style: 'display:inline-flex;align-items:center;gap:6px;margin-right:14px' }, h('i', { style: `width:16px;height:12px;border-radius:3px;${d ? `border:2px dashed var(${c})` : `background:var(${c});border:1px solid var(--sub)`}` }), l);

  add('sawbid', (el, t, api) => {
    let r = 0, st = 1; const view = h('div'), A = 60, B = 50, LO = 10, N = 240;
    el.append(row(t('rl'), pick([[0, t('r0')], [1, t('r1')]], 0, v => { r = +v; draw(1); }).el), slider(t('st'), 1, 6, 1, 1, v => t('yen', { n: v }), v => { st = +v; draw(1); }).el, view);
    function draw(u) {
      const P = []; let drops = 0; if (!r) for (let i = 0; i < N; i++) P.push(B); else { let a = LO + st, b = LO; for (let i = 0; i < N; i++) { if (i % 2) { b = a + st <= B ? a + st : LO; } else { a = Math.min(A, b + st); } P.push(Math.max(a, b)); } for (let i = 1; i < N; i++) if (P[i] < P[i - 1] - 10) drops++; }
      const g = svg(480, 200, { 'aria-label': t('aria') }), X = i => 46 + i / (N - 1) * 424, Y = v => 172 - v / 70 * 160; [0, 20, 40, 60].forEach(v => g.append(gl(46, Y(v), 470, Y(v)), txt(40, Y(v) + 5, String(v), 'e s mono'))); g.append(path('M' + P.map((v, i) => (i ? `H${X(i).toFixed(1)}V` : `${X(i)},`) + Y(v).toFixed(1)).join(''), 'ln lna', { style: 'fill:none;stroke-width:2.6' }), txt(470, 194, t('x'), 'e s'));
      view.replaceChildren(h('div', { class: 'read' }, rd(t('av'), t('yen', { n: Math.round(P.reduce((x, y) => x + y) / N) })), rd(t('dr'), t('ti', { n: drops }))), g, msg(t(r ? 'saw' : 'flat'))); if (u && r) { api.done(0); if (drops >= 6) api.done(1); }
    }
    draw();
  });

  add('honest', (el, t, api) => {
    const V = 100, R = rng(12), C = Array.from({ length: 24 }, () => 5 * Math.round((10 + R() * 145) / 5) + 2), gain = (b, r) => C.reduce((a, c) => a + (c < b ? V - (r ? b : c) : 0), 0), best = [0, 1].map(r => Math.max(...Array.from({ length: 41 }, (_, i) => gain(i * 5, r)))); let b = 60, r = 0; const view = h('div');
    el.append(row(t('rl'), pick([[0, t('r0')], [1, t('r1')]], 0, v => { r = +v; draw(1); }).el), slider(t('b'), 0, 200, 5, 60, v => t('yen', { n: v }), v => { b = +v; draw(1); }).el, view);
    function draw(u) {
      const g = svg(480, 236, { 'aria-label': t('aria') }), Y = v => 226 - v / 200 * 214, G = gain(b, r); let w = 0, loss = 0; [0, 50, 150, 200].forEach(v => g.append(gl(34, Y(v), 474, Y(v)), txt(30, Y(v) + 5, String(v), 'e s mono')));
      C.forEach((c, i) => { const x = 40 + i * 18, win = c < b, p = r ? b : c, bar = (a, z, f, x2) => g.append(s('rect', { x, y: Y(Math.max(a, z)), width: 13, height: Math.max(1.5, Math.abs(Y(a) - Y(z))), rx: 2, style: f, ...(x2 || {}) })); bar(0, c, `fill:var(--soft);stroke:var(--sub);stroke-width:1`); if (win) { w++; if (p > V) loss++; if (p !== V) bar(V, p, `fill:var(${p > V ? '--ng' : '--ok'});opacity:.85`); } else if (c < V) bar(V, c, 'fill:none;stroke:var(--acc);stroke-width:2;stroke-dasharray:4 3'); });
      g.append(line(34, Y(V), 474, Y(V), 'ln lnb'), line(34, Y(b), 474, Y(b), 'ln lna dash'), txt(30, Y(V) + 5, '100', 'e s mono b'));
      const top = G === best[r]; view.replaceChildren(h('div', { class: 'read' }, rd(t('w'), t('ti', { n: w })), rd(t('g'), t('yen', { n: G }), G < 0 ? 'ng' : top ? 'ok' : ''), rd(t('bst'), t('yen', { n: best[r] }))), g, h('p', { class: 'lbl' }, key('--ok', t('k0')), key('--ng', t('k1')), key('--acc', t('k2'), 1), key('--soft', t('k3'))), msg(t(r ? (top ? 'm4' : 'm3') : top ? 'm0' : b > V ? 'm1' : 'm2')));
      if (!u) return; if (!r && loss) api.done(0); if (!r && top) api.done(1); if (r && top) api.done(2);
    }
    draw();
  });

  add('adrank', (el, t, api) => {
    let b = 100, c = 2; const view = h('div'), f = x => String(Math.round(x * 10) / 10);
    el.append(slider(t('b'), 10, 150, 5, 100, v => t('yen', { n: v }), v => { b = +v; draw(1); }).el, slider(t('c'), .5, 10, .5, 2, v => t('pc', { n: v }), v => { c = +v; draw(1); }).el, view);
    function draw(u) {
      const L = [['me', b, c], ['n1', 60, 5], ['n2', 80, 3], ['n3', 30, 4]].map(x => [...x, x[1] * x[2] / 100]).sort((x, y) => y[3] - x[3] || (x[0] === 'me' ? 1 : -1)), mx = Math.max(...L.map(x => x[3])), g = svg(480, 244, { 'aria-label': t('aria') }), k = L.findIndex(x => x[0] === 'me'), pay = i => L[i + 1][3] / L[i][2] * 100;
      L.forEach((x, i) => { const y = 4 + i * 60, me = i === k, off = i === 3; g.append(txt(4, y + 28, off ? '−' : t('pos', { n: i + 1 }), 'b'), txt(46, y + 15, t(x[0]) + '  ' + t('yen', { n: x[1] }) + ' × ' + t('pc', { n: x[2] }), 's' + (me ? ' b' : '')), txt(476, y + 15, off ? t('out') : t('pay', { n: f(pay(i)) }), 'e s b'), s('rect', { x: 46, y: y + 22, width: Math.max(4, x[3] / mx * 330), height: 22, rx: 4, style: `fill:var(${off ? '--soft' : me ? '--accsoft' : '--bluesoft'});stroke:var(${off ? '--sub' : me ? '--acc' : '--blue'});stroke-width:1.8` }), txt(54 + Math.max(4, x[3] / mx * 330), y + 38, t('sc', { n: x[3].toFixed(2) }), 's mono')); });
      view.replaceChildren(g, msg(k === 3 ? t('m0') : k === 0 ? t('m1', { n: f(pay(0)) }) : t('m2', { p: k + 1, n: f(pay(k)) }))); if (!u) return; if (k === 0) { if (b <= 80) api.done(0); if (pay(0) <= 40) api.done(1); } if (k === 3 && b > 80) api.done(2);
    }
    draw();
  });

  add('rtbwait', (el, t, api) => {
    const C = [[35, 20], [48, 45], [62, 30], [75, 70], [95, 55], [120, 90], [180, 110], [320, 130]], win = d => Math.max(0, ...C.filter(c => c[0] <= d).map(c => c[1])), inc = d => win(d) * (1 - d / 1000) * 100, top = Math.max(...Array.from({ length: 77 }, (_, i) => inc(20 + i * 5))); let d = 60; const view = h('div');
    el.append(slider(t('d'), 20, 400, 5, 60, v => t('ms', { n: v }), v => { d = +v; draw(1); }).el, view);
    function draw(u) {
      const g = svg(480, 220, { 'aria-label': t('aria') }), X = v => 40 + v / 400 * 430, Y = v => 188 - v / 140 * 176, w = win(d), n = C.filter(c => c[0] <= d).length, I = inc(d); g.append(s('rect', { x: X(d), y: 8, width: X(400) - X(d), height: 180, style: 'fill:var(--soft)' })); [0, 50, 100].forEach(v => g.append(gl(40, Y(v), 470, Y(v)), txt(35, Y(v) + 5, String(v), 'e s mono'))); [0, 100, 200, 300, 400].forEach(v => g.append(txt(X(v), 210, String(v), (v === 400 ? 'e' : 'm') + ' s mono'))); g.append(line(X(d), 8, X(d), 188, 'ln lna')); if (d < 300) g.append(txt(470, 184, t('late'), 'e s'));
      C.forEach(([x, y]) => { const ok = x <= d, W = ok && y === w; g.append(s('circle', { cx: X(x), cy: Y(y), r: W ? 10 : 7, style: `fill:var(${W ? '--ok' : ok ? '--blue' : '--card'});stroke:var(${W ? '--ok' : ok ? '--blue' : '--sub'});stroke-width:2` })); });
      view.replaceChildren(h('div', { class: 'read' }, rd(t('ar'), t('co', { n })), rd(t('wn'), t('yen', { n: w })), rd(t('in'), t('yen', { n: Math.round(I).toLocaleString('en') }), I === top ? 'ok' : '')), g, msg(t(!n ? 'no' : I === top ? 'm1' : n === 8 ? 'm2' : 'm0'))); if (!u) return; if (d <= 100 && w === 70) api.done(0); if (n === 8) api.done(1); if (I === top) api.done(2);
    }
    draw();
  });
})();
