/* 技術の紹介「シンセサイザー」 */
(() => {
  const { add, h, s, svg, txt, line, pick, slider, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x);
  const SR = 44100; let ac, cur; const play = x => { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ac = ac || new A(); if (ac.state === 'suspended') ac.resume(); if (cur) try { cur.stop(); } catch (e) { /* 止まっている */ } let m = 0; for (let i = 0; i < x.length; i++) m = Math.max(m, Math.abs(x[i])); const g = m ? .28 / m : 0, y = new Float32Array(x.length), F = 220; for (let i = 0; i < x.length; i++) y[i] = x[i] * g * Math.min(1, i / F, (x.length - i) / F); const b = ac.createBuffer(1, y.length, SR); b.getChannelData(0).set(y); cur = ac.createBufferSource(); cur.buffer = b; cur.connect(ac.destination); cur.start(); };
  const wave = (g, f, x0, w, yc, a, cls, n) => { let d = ''; for (let i = 0; i <= n; i++) d += (i ? 'L' : 'M') + (x0 + i / n * w).toFixed(1) + ',' + (yc - a * f(i / n)).toFixed(1); g.append(s('path', { d, class: 'ln ' + cls, style: 'fill:none;stroke-width:2.4' })); };

  add('wavefilt', (el, t, api) => {
    let w = 2, fi = 14; const FC = Array.from({ length: 21 }, (_, i) => Math.round(200 * 2 ** (i / 4))), view = h('div'), N = 24, amp = k => (w === 0 ? (k === 1 ? 1 : 0) : w === 1 ? (k % 2 ? 1 / k : 0) : 1 / k), out = k => amp(k) / Math.sqrt(1 + (220 * k / FC[fi]) ** 4), sgn = k => (w === 2 ? (k % 2 ? 1 : -1) : 1);
    el.append(row(t('w'), pick([0, 1, 2].map(i => [i, t('w' + i)]), 2, v => { w = +v; draw(1); }).el), slider(t('f'), 0, 20, 1, fi, v => t('hz', { n: FC[v].toLocaleString('en') }), v => { fi = +v; draw(1); }).el, view);
    function draw(u) {
      const A = Array.from({ length: 60 }, (_, i) => out(i + 1)), y = p => A.reduce((a, v, i) => a + v * sgn(i + 1) * Math.sin(2 * Math.PI * p * (i + 1)), 0), g = svg(480, 270, { 'aria-label': t('aria') }); g.append(s('line', { x1: 6, y1: 66, x2: 474, y2: 66, style: 'stroke:var(--line);stroke-width:1' })); wave(g, x => y(x * 3), 6, 468, 66, 34, 'lna', 360);
      for (let k = 1; k <= N; k++) { const v = Math.sqrt(A[k - 1]) * 96, x = 10 + (k - 1) * 19.4; g.append(s('rect', { x, y: 240 - Math.max(1, v), width: 13, height: Math.max(1, v), rx: 2, class: 'fb' })); if (k === 1 || k % 4 === 0) g.append(txt(x + 6.5, 256, String(k), 'm s mono')); } g.append(txt(474, 269, t('x'), 'e s'));
      const rest = Math.sqrt(A.slice(1).reduce((a, v) => a + v * v, 0)) / A[0]; view.replaceChildren(g, h('div', { class: 'row' }, btn(t('pl'), () => { const x = new Float32Array(SR); for (let i = 0; i < SR; i++) x[i] = y(220 * i / SR % 1); play(x); }, 'sm')), msg(t(w === 0 ? 'm0' : rest < .2 ? 'm3' : 'm' + w))); if (!u) return; if (w === 1) api.done(0); if (w === 2 && rest < .2) api.done(1);
    }
    draw();
  });

  add('adsr', (el, t, api) => {
    const AT = [2, 5, 10, 30, 80, 150, 300, 500], RL = [10, 50, 150, 300, 600, 1000]; let a = 3, S = 70, r = 2; const view = h('div'), HOLD = .8, env = (x, A, R) => { const D = .25, q = S / 100, on = z => z < A ? z / A : q + (1 - q) * Math.exp(-(z - A) / D * 3); return x < HOLD ? on(x) : on(HOLD) * Math.exp(-(x - HOLD) / R * 4); };
    el.append(slider(t('a'), 0, 7, 1, a, v => t('ms', { n: AT[v] }), v => { a = +v; draw(1); }).el, slider(t('s'), 0, 100, 10, S, v => t('pc', { n: v }), v => { S = +v; draw(1); }).el, slider(t('r'), 0, 5, 1, r, v => t('ms', { n: RL[v] }), v => { r = +v; draw(1); }).el, view);
    function draw(u) {
      const A = AT[a] / 1000, R = RL[r] / 1000, T = 2, g = svg(480, 170, { 'aria-label': t('aria') }), X = x => 8 + x / T * 464, Y = v => 140 - v * 122; let d = `M${X(0)},${Y(0)}`; for (let i = 0; i <= 400; i++) d += `L${X(i / 400 * T).toFixed(1)},${Y(env(i / 400 * T, A, R)).toFixed(1)}`; g.append(s('path', { d: d + `L${X(T)},${Y(0)}Z`, style: 'fill:var(--accsoft);stroke:var(--acc);stroke-width:2.4' }), line(X(HOLD), 12, X(HOLD), 140, 'ln lns dash'), txt(X(HOLD) + 6, 24, t('of'), 's'), txt(8, 160, '0', 's mono'), txt(X(1), 160, '1', 'm s mono'), txt(472, 160, '2', 'e s mono'));
      view.replaceChildren(g, h('div', { class: 'row' }, btn(t('pl'), () => { const n = SR * T, x = new Float32Array(n); for (let i = 0; i < n; i++) { let v = 0; for (let k = 1; k < 10; k++) v += Math.sin(2 * Math.PI * 262 * k * i / SR) / k ** 1.4; x[i] = v * env(i / SR, A, R); } play(x); }, 'sm')), msg(t(AT[a] >= 150 ? 'm1' : S <= 20 ? 'm0' : 'm2'))); if (!u) return; if (AT[a] <= 10 && !S) api.done(0); if (AT[a] >= 300) api.done(1);
    }
    draw();
  });

  const string = (n, k, loops, keep) => { const R = rng(77), z = Array.from({ length: n }, () => R() * 2 - 1), m = z.reduce((a, b) => a + b) / n, st = z.map(v => v - m), out = keep ? new Float32Array(keep) : null; const total = keep || loops * n; for (let i = 0; i < total; i++) { const j = i % n; if (out) out[i] = st[j]; let v = .5 * (st[j] + st[(j + 1) % n]); if (k && R() < .5) v = -v; st[j] = v; } return out || st; };
  add('pluckit', (el, t, api) => {
    const FQ = [110, 147, 196, 247, 330, 440], LP = [0, 1, 2, 5, 10, 20, 30, 50, 100, 200]; let k = 0, f = 2, c = 0; const view = h('div');
    el.append(row(t('k'), pick([[0, t('k0')], [1, t('k1')]], 0, v => { k = +v; draw(1); }).el), slider(t('f'), 0, 5, 1, f, v => t('hz', { n: FQ[v] }), v => { f = +v; draw(1); }).el, slider(t('c'), 0, LP.length - 1, 1, c, v => t('sh', { n: LP[v] }), v => { c = +v; draw(1); }).el, view);
    function draw(u) {
      const n = Math.round(SR / FQ[f] / 2), st = string(n, k, LP[c]), g = svg(480, 170, { 'aria-label': t('aria') }); g.append(s('line', { x1: 6, y1: 85, x2: 474, y2: 85, style: 'stroke:var(--line);stroke-width:1' })); wave(g, p => st[Math.min(n - 1, Math.floor(p * n))], 6, 468, 85, 74, k ? 'lnb' : 'lna', n);
      view.replaceChildren(g, h('div', { class: 'row' }, btn(t('pl'), () => play(string(Math.round(SR / FQ[f]), k, 0, k ? SR * .7 | 0 : SR * 2)), 'sm')), msg(t(k && c ? 'm3' : !c ? 'm0' : LP[c] >= 30 ? 'm2' : 'm1'))); if (!u) return; if (!k && LP[c] >= 30) api.done(0); if (k && c) api.done(1);
    }
    draw();
  });

  add('fmlab', (el, t, api) => {
    const RT = [1, 2, 1.41], J = (n, x) => { let a = 0; for (let i = 0; i < 200; i++) { const z = (i + .5) / 200 * Math.PI; a += Math.cos(n * z - x * Math.sin(z)); } return a / 200; }; let r = 0, d = 1; const view = h('div');
    el.append(row(t('r'), pick([0, 1, 2].map(i => [i, t('r' + i)]), 0, v => { r = +v; draw(1); }).el), slider(t('d'), 0, 6, .5, d, v => v, v => { d = +v; draw(1); }).el, view);
    function draw(u) {
      const P = {}; for (let k = -12; k <= 12; k++) { const f = 220 + k * 220 * RT[r], a = J(k, d), q = Math.round(Math.abs(f)); if (q < 1) continue; P[q] = (P[q] || 0) + (f < 0 ? -a : a); } const L = Object.keys(P).map(f => [+f, Math.abs(P[f])]).filter(x => x[0] < 3000), n = L.filter(x => x[1] > .05).length, g = svg(480, 250, { 'aria-label': t('aria') }), X = f => 10 + f / 3000 * 460; g.append(s('line', { x1: 6, y1: 58, x2: 474, y2: 58, style: 'stroke:var(--line);stroke-width:1' })); wave(g, p => { const z = p * 4 / 220; return Math.sin(2 * Math.PI * 220 * z + d * Math.sin(2 * Math.PI * 220 * RT[r] * z)); }, 6, 468, 58, 44, 'lna', 500);
      g.append(line(10, 218, 474, 218, 'ln lns')); L.forEach(([f, a]) => { if (a > .004) g.append(s('rect', { x: X(f) - 3, y: 218 - a * 100, width: 6, height: a * 100, rx: 2, class: 'fb' })); }); [0, 1000, 2000].forEach(v => g.append(txt(X(v), 236, v.toLocaleString('en'), (v ? 'm' : '') + ' s mono'))); g.append(txt(474, 236, t('x'), 'e s'));
      view.replaceChildren(g, h('div', { class: 'row' }, btn(t('pl'), () => { const N = SR * 2, x = new Float32Array(N); for (let i = 0; i < N; i++) { const z = i / SR, e = Math.exp(-z * 2); x[i] = Math.sin(2 * Math.PI * 220 * z + d * Math.exp(-z * 1.5) * Math.sin(2 * Math.PI * 220 * RT[r] * z)) * e; } play(x); }, 'sm')), h('div', { class: 'read' }, rd(t('n'), t('ho', { n }))), msg(t(!d ? 'm0' : r === 2 ? 'm2' : 'm1'))); if (!u) return; if (d >= 3 && n >= 6) api.done(0); if (r === 2 && d >= 1) api.done(1);
    }
    draw();
  });
})();
