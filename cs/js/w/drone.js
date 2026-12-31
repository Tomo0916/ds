/* 技術の紹介「ドローン」 */
(() => {
  const { add, h, s, svg, txt, line, path, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = (m, c) => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, c ? h('b', { class: c }, m) : m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x);

  add('motormix', (el, t, api) => {
    /* 0 左前（右回り） 1 右前（左回り） 2 左後ろ（左回り） 3 右後ろ（右回り）。回る向きは上から見て */
    const M = [50, 50, 50, 50], D = [1, -1, -1, 1], P = [[0, 0], [1, 0], [0, 1], [1, 1]], view = h('div'), SL = M.map((v, i) => slider(t('m' + i), 30, 70, 5, v, x => `${x}%`, x => { M[i] = +x; draw(1); })); el.append(view, ...SL.map(x => x.el), h('div', { class: 'row' }, btn(t('re'), () => { SL.forEach(x => x.set(50)); M.fill(50); draw(); })));
    function draw(u) {
      const up = M.reduce((a, b) => a + b) - 200, roll = M[1] + M[3] - M[0] - M[2], pit = M[2] + M[3] - M[0] - M[1], yaw = -(D.reduce((a, d, i) => a + d * M[i], 0)), g = svg(480, 250, { 'aria-label': t('aria') }); g.append(txt(240, 16, t('front'), 'm s')); P.forEach(([a, b]) => g.append(s('line', { x1: 240, y1: 130, x2: 160 + a * 160, y2: 74 + b * 112, style: 'stroke:var(--sub);stroke-width:7' }))); g.append(s('rect', { x: 212, y: 104, width: 56, height: 52, rx: 10, style: 'fill:var(--soft);stroke:var(--sub);stroke-width:2' }), s('path', { d: 'M240 112l9 14h-18z', style: 'fill:var(--ink)' }));
      P.forEach(([a, b], i) => { const x = 160 + a * 160, y = 74 + b * 112, r = 24 + (M[i] - 30) * .42, c = D[i] > 0 ? 'var(--acc)' : 'var(--blue)'; g.append(s('circle', { cx: x, cy: y, r, style: `fill:var(--card);stroke:${c};stroke-width:4` })); const w = D[i], ax = x + r * Math.cos(-.8), ay = y + r * Math.sin(-.8), th = -.8 + (w > 0 ? Math.PI / 2 : -Math.PI / 2), pt = q => `${ax + 11 * Math.cos(th + q)} ${ay + 11 * Math.sin(th + q)}`; g.append(s('path', { d: `M${pt(0)}L${pt(2.4)}L${pt(-2.4)}Z`, style: `fill:${c}` }), txt(x, y + 5, `${M[i]}`, 'm b')); });
      const say = (v, a, b) => !v ? t('zero') : t(v > 0 ? a : b), z = [up, roll, pit, yaw], st = !z.some(Boolean) ? 's0' : up > 0 && !roll && !pit && !yaw ? 's1' : yaw && !up && !roll && !pit ? 's2' : !up && !yaw && (roll || pit) && !(roll && pit) ? 's3' : 's4'; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('up'), say(up, 'u1', 'u0'), up ? '' : 'ok'), rd(t('pit'), say(pit, 'p1', 'p0'), pit ? '' : 'ok'), rd(t('roll'), say(roll, 'r1', 'r0'), roll ? '' : 'ok'), rd(t('yaw'), say(yaw, 'y1', 'y0'), yaw ? '' : 'ok')), msg(t(st), st === 's4' || st === 's0' ? '' : 'ok')); if (!u) return; if (st === 's3') api.done(0); if (st === 's2') api.done(1);
    }
    draw();
  });

  add('gyrofuse', (el, t, api) => {
    const N = 600, R = rng(8), gs = () => Math.sqrt(-2 * Math.log(1 - R())) * Math.cos(6.283185 * R()), T = [], G = [], A = []; for (let i = 0; i < N; i++) { const x = i * .1; T.push(12 * Math.sin(x / 4) + 6 * Math.sin(x / 1.7)); } for (let i = 0; i < N; i++) { G.push((i ? (T[i] - T[i - 1]) / .1 : 0) + .35 + gs() * .4); A.push(T[i] + gs() * 7); } const K = [0, .5, 1, 2, 3, 5, 10, 20, 50, 100]; let k = 0; const view = h('div'), seen = new Set(); el.append(slider(t('k'), 0, K.length - 1, 1, k, v => `${K[v]}%`, v => { k = +v; draw(1); }).el, view);
    function draw(u) {
      const a = K[k] / 100, E = []; let e = 0; for (let i = 0; i < N; i++) { e = (1 - a) * (e + G[i] * .1) + a * A[i]; E.push(e); } const err = Math.sqrt(E.reduce((q, v, i) => q + (v - T[i]) ** 2, 0) / N), g = svg(480, 220, { 'aria-label': t('aria') }), X = i => 34 + i / N * 440, Y = v => Math.max(6, Math.min(194, 100 - v * 1.75)); [-40, 0, 40].forEach(v => g.append(line(34, Y(v), 474, Y(v), v ? 'lns' : 'ln'), txt(30, Y(v) + 5, `${v}°`, 'e s'))); [0, 30, 60].forEach(v => g.append(txt(X(v * 10), 213, t('sec', { n: v }), v === 60 ? 'e s' : 's'))); [[T, 'var(--ok)', 5, .65], [E, 'var(--acc)', 2, 1]].forEach(([L, c, w, o]) => { const p = path('M' + L.map((v, i) => i % 2 ? '' : `${X(i).toFixed(1)} ${Y(v).toFixed(1)}`).filter(Boolean).join('L'), 'ln'); p.setAttribute('style', `fill:none;stroke:${c};stroke-width:${w};opacity:${o};stroke-linejoin:round`); g.append(p); });
      const ok = err < 1.5; view.replaceChildren(g, h('div', { class: 'row', style: 'gap:1em' }, ...[['var(--ok)', 'tr'], ['var(--acc)', 'es']].map(([c, n]) => h('span', { style: 'display:inline-flex;gap:.35em;align-items:center;font-size:.92em' }, h('i', { style: `width:20px;height:5px;background:${c}` }), t(n)))), h('div', { class: 'read' }, rd(t('err'), t('deg', { n: err.toFixed(1) }), ok ? 'ok' : 'ng')), msg(t(k === 0 ? 's0' : a >= .2 ? 's1' : ok ? 's2' : 's3'), ok ? 'ok' : '')); if (!u) return; seen.add(k === 0 ? 0 : a === 1 ? 1 : 2); if (seen.has(0) && seen.has(1)) api.done(0); if (ok) api.done(1);
    }
    draw(); seen.add(0);
  });

  add('looprate', (el, t, api) => {
    const F = [5, 8, 10, 15, 20, 30, 50, 100, 200, 500, 1000]; let k = 2, w = 0; const view = h('div'), seen = new Set(); el.append(slider(t('f'), 0, F.length - 1, 1, k, v => t('hz', { n: F[v] }), v => { k = +v; draw(1); }).el, row(t('w'), pick([0, 1].map(i => [i, t('w' + i)]), w, v => { w = +v; draw(1); }).el), view);
    /* 傾きの角加速度を、測るたびに直す。1周期前に測った値を使う。モーターは少し遅れて応える */
    const sim = (f, w) => { const dt = .001, P = [], R = rng(5); let a = 0, v = 0, u = 0, m = 0, sa = 0, sv = 0, nx = 0, gust = 0, fell = 0; for (let i = 0; i < 4000; i++) { const x = i * dt; if (x >= nx) { u = -(100 * sa + 16 * sv); sa = a; sv = v; nx += 1 / f; } if (w && i % 150 === 0) gust = (R() - .5) * 260; const d = (x > .5 && x < .6 ? 400 : 0) + gust; m += (Math.max(-1500, Math.min(1500, u)) - m) * dt / .02; v += (m + d) * dt; a += v * dt; if (Math.abs(a) > 60) { fell = x; P.push([x, a]); break; } if (i % 10 === 0) P.push([x, a]); } return { P, fell }; };
    function draw(u) {
      const { P, fell } = sim(F[k], w), late = P.filter(p => p[0] > 2), mx = Math.max(...P.map(p => Math.abs(p[1]))), g = svg(480, 200, { 'aria-label': t('aria') }), X = x => 40 + x * 108, Y = a => 92 - a * 1.38; [-60, -30, 0, 30, 60].forEach(v => g.append(line(40, Y(v), 474, Y(v), v ? 'lns' : 'ln'), v % 60 ? '' : txt(34, Y(v) + 5, `${v}°`, 'e s'))); [0, 1, 2, 3, 4].forEach(v => g.append(txt(X(v), 194, t('sec', { n: v }), v === 4 ? 'e s' : 'm s'))); const p = path('M' + P.map(([x, a]) => `${X(x).toFixed(1)} ${Y(Math.max(-60, Math.min(60, a))).toFixed(1)}`).join('L'), 'ln'); p.setAttribute('style', `fill:none;stroke:var(--${fell ? 'ng' : 'acc'});stroke-width:3;stroke-linejoin:round`); g.append(p); if (fell) g.append(s('circle', { cx: X(fell), cy: Y(P[P.length - 1][1] > 0 ? 60 : -60), r: 7, class: 'fr' }));
      const amp = late.length ? Math.max(...late.map(p => Math.abs(p[1]))) : 60, st = fell ? 's0' : amp > 8 ? 's1' : 's2'; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('mx'), fell ? t('flip') : t('deg', { n: mx.toFixed(1) }), fell ? 'ng' : ''), rd(t('am'), fell ? '－' : t('deg', { n: amp.toFixed(1) }), st === 's2' ? 'ok' : 'ng')), msg(t(st), st === 's2' ? 'ok' : 'ng')); if (!u) return; if (fell) api.done(0); if (w && st === 's2') api.done(1);
    }
    draw();
  });
})();
