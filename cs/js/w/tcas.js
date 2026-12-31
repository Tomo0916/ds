/* 技術の紹介「飛行機が、ぶつからないしくみ」 */
(() => {
  const { add, h, s, svg, txt, line, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = (m, c) => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, c ? h('b', { class: c }, m) : m), J = v => Math.round(v).toLocaleString('ja-JP');
  const plane = (x, y, dir, cls) => s('path', { d: `M${x + 13 * dir} ${y}L${x - 9 * dir} ${y - 4}L${x - 13 * dir} ${y - 11}L${x - 9 * dir} ${y}L${x - 9 * dir} ${y + 4}Z`, class: cls });

  add('timeleft', (el, t, api) => {
    let d = 12, v = 800; const view = h('div'); el.append(slider(t('d'), 1, 30, 1, d, q => q + ' km', q => { d = +q; draw(1); }).el, slider(t('v'), 100, 1900, 100, v, q => t('kmh', { n: J(q) }), q => { v = +q; draw(1); }).el, view);
    function draw(u) {
      const tau = d / v * 3600, a = d <= 8, ra = tau <= 25, ta = tau <= 40, g = svg(480, 150, { 'data-fit': 1, 'aria-label': t('aria', { n: Math.round(tau) }) }), X = q => 60 + q / 30 * 380; g.append(plane(46, 40, 1, 'fb'), plane(X(d), 40, -1, 'fa'), line(62, 40, X(d) - 16, 40, 'ln dash'), txt((62 + X(d)) / 2, 28, d + ' km', 'm s'), txt(20, 84, t('bar'), 's')); const T = q => 20 + Math.min(120, q) / 120 * 440; g.append(s('rect', { x: 20, y: 92, width: 440, height: 22, rx: 5, class: 'bx' }), s('rect', { x: 20, y: 92, width: T(25) - 20, height: 22, class: 'fr', opacity: .45 }), s('rect', { x: T(25), y: 92, width: T(40) - T(25), height: 22, class: 'fa', opacity: .35 }), s('rect', { x: T(tau) - 3, y: 86, width: 6, height: 34, rx: 3, class: 'fk' })); [0, 25, 40, 80, 120].forEach(q => g.append(txt(T(q), 134, q + (q === 120 ? '+' : ''), 'm s')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('left'), t('byo', { n: tau > 600 ? '600+' : Math.round(tau) }), ra ? 'ng' : ''), rd(t('ra'), t(a ? 'on' : 'off'), a ? 'ng' : ''), rd(t('rb'), t(ra ? 'on2' : ta ? 'on1' : 'off'), ra ? 'ng' : '')), msg(t(!a && ra ? 's1' : a && !ta ? 's2' : a && ra ? 's3' : 's0'), !a && ra ? 'ng' : '')); if (!u) return; if (!a && ra) api.done(0); if (a && !ta) api.done(1);
    }
    draw();
  });

  add('talkfirst', (el, t, api) => {
    /* 高度の差のみかけ（誤差あり）で、それぞれ上か下かを選ぶ。相談あり：先に決めたほうの逆 */
    let talk = false, seed = 3, F = null, tot = [0, 0]; const view = h('div'); el.append(h('div', { class: 'row' }, pick([['0', t('m0')], ['1', t('m1')]], '0', v => { talk = v === '1'; F = null; tot = [0, 0]; draw(); }).el), h('div', { class: 'row' }, btn(t('go'), () => { one(); draw(1); }, 'primary'), btn(t('go50'), () => { for (let i = 0; i < 50; i++) one(); draw(1); })), view);
    function one() { const r = rng(seed++ * 101), g = () => (r() + r() + r() - 1.5) * 2, dh = (r() - .5) * 200, ea = g() * 60, eb = g() * 60; let a = -(dh + ea) >= 0 ? 1 : -1, b = dh + eb >= 0 ? 1 : -1; const clash = a === b; if (talk && clash) b = -a; const sep = Math.abs(dh + b * 400 - a * 400); F = { dh, a, b, sep, bad: sep < 250, fixed: talk && clash }; tot[0]++; tot[1] += F.bad; }
    function draw(u) {
      const g = svg(480, 190, { 'data-fit': 1, 'aria-label': t('aria') }), Y = q => 95 - q * .14; if (F) { const y1 = Y(-F.dh / 2), y2 = Y(F.dh / 2), e1 = Y(-F.dh / 2 + F.a * 400), e2 = Y(F.dh / 2 + F.b * 400), P = (x0, x1, ya, yb, c) => s('path', { d: `M${x0} ${ya}C${(x0 + x1) / 2} ${ya} ${(x0 + x1) / 2} ${yb} ${x1} ${yb}`, class: 'ln ' + c, style: 'fill:none;stroke-width:3' }); g.append(P(20, 240, y1, e1, 'lnb'), P(460, 240, y2, e2, 'lna'), plane(24, y1, 1, 'fb'), plane(456, y2, -1, 'fa'), plane(232, e1, 1, 'fb'), plane(248, e2, -1, 'fa'), s('line', { x1: 240, y1: 10, x2: 240, y2: 172, class: 'ln dash', opacity: .5 }), txt(240, 186, t('cpa'), 'm s'), txt(24, 18, t(F.a > 0 ? 'up' : 'dn'), 'b s'), txt(456, 18, t(F.b > 0 ? 'up' : 'dn'), 'e b s')); } else g.append(plane(24, 95, 1, 'fb'), plane(456, 90, -1, 'fa'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('sep'), F ? J(F.sep) + ' ft' : '—', F ? F.bad ? 'ng' : 'ok' : ''), rd(t('cnt'), t('kai', { n: tot[0], m: tot[1] }), tot[1] ? 'ng' : '')), msg(t(!F ? 's0' : F.bad ? 's1' : F.fixed ? 's3' : 's2'), F ? F.bad ? 'ng' : 'ok' : '')); if (!u) return; if (!talk && tot[1]) api.done(0); if (talk && tot[0] >= 50 && !tot[1]) api.done(1);
    }
    draw();
  });

  add('alertplan', (el, t, api) => {
    /* 状態：あと何秒(0〜40)、相手との高さの差 h(-12〜12, 1=100ft)。手：何もしない／上へ／下へ。後ろから解く */
    const N = 12, T = 40, CS_ = [1, 3, 10, 30, 100, 300, 1000]; let k = 3; const view = h('div'), MV = { 0: [[-1, .2], [0, .6], [1, .2]], 1: [[-1, .55], [0, .35], [1, .1]], 2: [[1, .55], [0, .35], [-1, .1]] }, cl = x => Math.max(-N, Math.min(N, x)); el.append(slider(t('c'), 0, 6, 1, k, v => t('c' + v), v => { k = +v; draw(1); }).el, view);
    const cache = {}, solve = c => { if (cache[c]) return cache[c]; const V = [[...Array(2 * N + 1)].map((_, i) => Math.abs(i - N) <= 1 ? 10000 : 0)], P = [null]; for (let q = 1; q <= T; q++) { V.push([]); P.push([]); for (let i = 0; i <= 2 * N; i++) { const Q = [0, 1, 2].map(a => (a ? c : 0) + MV[a].reduce((z, [d, p]) => z + p * V[q - 1][cl(i - N + d) + N], 0)); let b = 0; if (Q[1] < Q[b] - 1e-9) b = 1; if (Q[2] < Q[b] - 1e-9) b = 2; V[q][i] = Q[b]; P[q][i] = b; } }
      const run = (pol, only) => { let m = [Array(2 * N + 1).fill(0), Array(2 * N + 1).fill(0)]; let z = 0; for (let i = 0; i <= 2 * N; i++) z += m[0][i] = Math.exp(-((i - N) ** 2) / 50); m[0] = m[0].map(x => x / z); for (let q = T; q >= 1; q--) { const n = [Array(2 * N + 1).fill(0), Array(2 * N + 1).fill(0)]; for (const f of [0, 1]) m[f].forEach((w, i) => { if (!w) return; const a = pol ? P[q][i] : 0, f2 = f || a ? 1 : 0; MV[a].forEach(([d, p]) => { n[f2][cl(i - N + d) + N] += w * p; }); }); m = n; } const col = [0, 1].reduce((a, f) => a + m[f][N - 1] + m[f][N] + m[f][N + 1], 0); return [col, m[1].reduce((a, x) => a + x, 0)]; }; return cache[c] = { P, R: run(1), Z: run(0) }; };
    function draw(u) {
      const S = solve(CS_[k]), g = svg(480, 236, { 'data-fit': 1, 'aria-label': t('aria', { n: (S.R[0] * 100).toFixed(1) }), 'shape-rendering': 'crispEdges' }), W = 10.2, Hh = 7.6; for (let q = 1; q <= T; q++) for (let i = 0; i <= 2 * N; i++) { const a = S.P[q][i]; g.append(s('rect', { x: 52 + (T - q) * W, y: 8 + (2 * N - i) * Hh, width: W - .8, height: Hh - .8, ...(a ? { class: a === 1 ? 'fb' : 'fa' } : { style: 'fill:var(--rule)' }) })); } g.append(s('rect', { x: 52 + T * W, y: 8 + (N - 1) * Hh, width: 10, height: Hh * 3, class: 'fr' }), txt(46, 8 + N * Hh + 8, '0', 'e s'), txt(46, 18, '+1200', 'e s'), txt(46, 8 + 25 * Hh, '−1200', 'e s'), txt(52, 214, t('x0'), 's'), txt(470, 214, t('x1'), 'e s'), txt(52, 231, t('lg'), 's'));
      const r = S.R[0] * 100, al = S.R[1] * 100, ok = r < 1 && al < 55; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('z'), (S.Z[0] * 100).toFixed(1) + '%'), rd(t('r'), r.toFixed(r < .1 ? 3 : 2) + '%', r < 1 ? 'ok' : 'ng'), rd(t('al'), Math.round(al) + '%', al > 60 ? 'ng' : '')), msg(t(ok ? 's2' : al >= 55 ? 's0' : 's1'), ok ? 'ok' : 'ng')); if (!u) return; if (al > 60) api.done(0); if (ok) api.done(1);
    }
    draw();
  });
})();
