/* 技術の紹介「タッチパネル」：格子での測り方、重心、ゆれと遅れ */
(() => {
  const { add, h, s, svg, txt, line, path, btn, pick, slider, rng } = window.CS;
  const rd = (l, v, c) => h('div', {}, h('span', {}, l), h('b', { class: c || '' }, v)), gauss = R => { let a = 0; for (let i = 0; i < 6; i++) a += R(); return (a - 3) / .707; };

  add('grid', (el, t, api) => {
    const C = 12, R = 7, P = 52, X0 = 74, Y0 = 60; let m = 0, F = [[3, 1]]; const seen = new Set(), view = h('div'), msg = h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }), k2 = () => F.map(f => f.join()).sort().join('|');
    el.append(h('div', { class: 'row' }, pick([[0, t('m0')], [1, t('m1')]], 0, v => { m = v; draw(); }).el, btn(t('clear'), () => { F = []; draw(); }, 'sm')), view, msg);
    function draw() {
      const g = svg(720, 440, { 'aria-label': t('aria') }), X = i => X0 + i * P, Y = j => Y0 + j * P, cx = F.map(f => f[0]), cy = F.map(f => f[1]), near = (a, i) => Math.max(0, ...a.map(x => 1 - Math.abs(x - i) * .62));
      for (let i = 0; i < C; i++) { const v = m ? 0 : near(cx, i); g.append(line(X(i), 34, X(i), Y(R - 1) + 26, 'ln lns')); if (v > 0) g.append(s('line', { x1: X(i), y1: 34, x2: X(i), y2: Y(R - 1) + 26, style: `stroke:var(--acc);stroke-width:${(v * 9).toFixed(1)};opacity:${(.25 + v * .5).toFixed(2)}` })); g.append(txt(X(i), 22, i + 1, 'm s mono')); }
      for (let j = 0; j < R; j++) { const v = m ? 0 : near(cy, j); g.append(line(46, Y(j), X(C - 1) + 26, Y(j), 'ln lns')); if (v > 0) g.append(s('line', { x1: 46, y1: Y(j), x2: X(C - 1) + 26, y2: Y(j), style: `stroke:var(--blue);stroke-width:${(v * 9).toFixed(1)};opacity:${(.25 + v * .5).toFixed(2)}` })); g.append(txt(32, Y(j) + 5, j + 1, 'm s mono')); }
      if (m) for (let i = 0; i < C; i++) for (let j = 0; j < R; j++) { const v = Math.max(0, ...F.map(f => 1 - Math.hypot(f[0] - i, f[1] - j) * .55)); if (v > .05) g.append(s('circle', { cx: X(i), cy: Y(j), r: 6 + v * 14, class: 'fa', opacity: (.25 + v * .7).toFixed(2) })); }
      const ux = [...new Set(cx)], uy = [...new Set(cy)], cand = m ? F : ux.flatMap(x => uy.map(y => [x, y]));
      F.forEach(f => g.append(s('circle', { cx: X(f[0]), cy: Y(f[1]), r: 25, style: 'fill:none;stroke:var(--ink);stroke-width:3' }))); cand.forEach(c => { const real = F.some(f => f[0] === c[0] && f[1] === c[1]); g.append(txt(X(c[0]), Y(c[1]) + 7, real ? '●' : '?', 'm l b' + (real ? '' : ' r'))); if (!real) g.append(s('circle', { cx: X(c[0]), cy: Y(c[1]), r: 25, style: 'fill:none;stroke:var(--ng);stroke-width:3;stroke-dasharray:6 5' })); });
      for (let i = 0; i < C; i++) for (let j = 0; j < R; j++) g.append(s('rect', { x: X(i) - P / 2, y: Y(j) - P / 2, width: P, height: P, fill: 'transparent', style: 'cursor:pointer', 'data-hit': 1, onclick: () => { const k = F.findIndex(f => f[0] === i && f[1] === j); if (k >= 0) F.splice(k, 1); else { if (F.length > 1) F.shift(); F.push([i, j]); } draw(); } }));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('count'), t('cv', { n: m ? C * R : C + R })), rd(t('found'), t('fv', { n: cand.length }), cand.length > F.length ? 'ng' : F.length ? 'ok' : '')));
      const gh = cand.length > F.length; msg.textContent = t(!F.length ? 'n0' : F.length === 1 ? 'one' : m ? 'two' : gh ? 'ghost' : 'same'); if (F.length === 2 && !m && gh) { seen.add(k2()); api.done(0); } if (F.length === 2 && m && seen.has(k2())) api.done(1);
    }
    draw();
  });

  add('centroid', (el, t, api) => {
    const N = 10, P = 5; let x = 21, z = 2, cut = 0, seed = 3; const ds = new Set(), view = h('div');
    el.append(slider(t('x'), 10, 35, .5, x, v => t('xv', { n: v.toFixed(1) }), v => { x = v; draw(); }).el, slider(t('noise'), 0, 12, 1, z, v => v, v => { z = v; draw(); }).el, h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('use')), pick([[0, t('u0')], [1, t('u1')]], 0, v => { cut = v; draw(); }).el, btn(t('again'), () => { seed++; draw(); }, 'sm')), view);
    function draw() {
      const R = rng(seed * 97 + 5), V = Array.from({ length: N }, (_, i) => Math.max(0, 100 * Math.exp(-((i * P - x) ** 2) / (2 * 4.2 ** 2)) + Math.abs(gauss(R)) * z)), U = V.map(v => cut && v < 25 ? 0 : v), pk = V.indexOf(Math.max(...V)), S = U.reduce((a, b) => a + b, 0), c = U.reduce((a, v, i) => a + v * i * P, 0) / S, e = Math.abs(c - x);
      const g = svg(720, 250, { 'aria-label': t('aria') }), X = v => 60 + v / 45 * 600, Y = v => 200 - v / 115 * 160; g.append(line(40, 200, 690, 200, 'ln'));
      V.forEach((v, i) => { g.append(s('rect', { x: X(i * P) - 16, y: Y(v), width: 32, height: 200 - Y(v), rx: 4, class: U[i] ? 'fb' : 'fx', opacity: U[i] ? .8 : 1 }), txt(X(i * P), 218, i * P, 'm s mono')); });
      g.append(line(X(x), 24, X(x), 200, 'ln'), txt(X(x), 16, t('real'), 'm b s'), line(X(c), 34, X(c), 200, 'ln lna'), s('circle', { cx: X(c), cy: 34, r: 6, class: 'fa' }), txt(688, 240, 'mm', 'e s'));
      const f = v => t('mm', { n: v.toFixed(2) }); view.replaceChildren(h('div', { class: 'read' }, rd(t('peak'), f(pk * P)), rd(t('cen'), f(c)), rd(t('err'), f(e), e < .5 ? 'ok' : 'ng')), g, h('p', { class: 'msg', 'aria-live': 'polite' }, t(e < .5 ? 'good' : 'bad')));
      if (Math.abs(x % 5 - 2.5) < .01) api.done(0); if (z >= 8) { ds.add(cut); if (ds.size === 2) api.done(1); }
    }
    draw();
  });

  add('smooth', (el, t, api) => {
    let a = .3, m = 0, u = false; const view = h('div'), N = 360, dt = 1 / 120, R = rng(11), real = [], raw = []; for (let i = 0; i < N; i++) { const T = i * dt, k = Math.max(0, Math.min(1, (T - 1) / .6)), x = 10 + 60 * (k * k * (3 - 2 * k)); real.push(x); raw.push(x + gauss(R) * .45); }
    el.append(pick([[0, t('m0')], [1, t('m1')]], 0, v => { m = v; u = true; draw(); }).el, slider(t('a'), .02, 1, .02, a, v => v.toFixed(2), v => { a = v; u = true; draw(); }).el, view);
    const run = () => { let y = raw[0], v = 0, p = raw[0]; return raw.map(x => { v += .15 * ((x - p) / dt - v); p = x; const k = m ? Math.min(1, a + Math.max(0, Math.abs(v) - 18) / 60) : a; y += k * (x - y); return y; }); };
    function draw() {
      const o = run(), jit = Math.sqrt(o.slice(60, 118).reduce((q, y) => q + (y - 10) ** 2, 0) / 58), lag = o.slice(135, 178).reduce((q, y, i) => Math.max(q, real[i + 135] - y), 0), g = svg(720, 290, { 'aria-label': t('aria') }), X = i => 50 + i * dt / 3 * 650, Y = v => 262 - v / 80 * 240; [0, 1, 2, 3].forEach(q => g.append(line(X(q * 120), 22, X(q * 120), 262, 'ln lns'), txt(X(q * 120), 282, q + t('sec'), 'm s'))); [0, 40, 80].forEach(v => g.append(txt(42, Y(v) + 5, v, 'e s mono')));
      raw.forEach((v, i) => { if (i % 2 === 0) g.append(s('circle', { cx: X(i).toFixed(1), cy: Y(v).toFixed(1), r: 2.6, style: 'fill:var(--sub);opacity:.55' })); }); g.append(path('M' + o.map((v, i) => X(i).toFixed(1) + ',' + Y(v).toFixed(1)).join('L'), 'ln lna', { style: 'fill:none;stroke-width:3' }));
      const Z = svg(720, 120, { 'aria-label': t('jit') }), YZ = v => 60 - (v - 10) / 1.6 * 50; Z.append(line(50, 60, 700, 60, 'ln lns')); for (let i = 0; i < 116; i++) Z.append(s('circle', { cx: 50 + i / 116 * 650, cy: YZ(raw[i]).toFixed(1), r: 3.4, style: 'fill:var(--sub);opacity:.5' })); Z.append(path('M' + o.slice(0, 116).map((v, i) => (50 + i / 116 * 650).toFixed(1) + ',' + YZ(v).toFixed(1)).join('L'), 'ln lna', { style: 'fill:none;stroke-width:3' }));
      const f = v => t('mm', { n: v.toFixed(2) }), J = jit <= .2, L = lag <= 2; view.replaceChildren(h('div', { class: 'read' }, rd(t('jit'), f(jit), J ? 'ok' : jit > .25 ? 'ng' : ''), rd(t('lag'), f(lag), L ? 'ok' : lag > 5 ? 'ng' : '')), g, h('p', { class: 'lbl', style: 'margin-bottom:0' }, t('jit')), Z, h('p', { class: 'msg', 'aria-live': 'polite' }, t(J && L ? 'win' : jit > .25 ? 'jitter' : lag > 5 ? 'late' : 'mid')));
      if (!u) return; if (!m && J) api.done(0); if (!m && L) api.done(1); if (m && J && L) api.done(2);
    }
    draw();
  });
})();
