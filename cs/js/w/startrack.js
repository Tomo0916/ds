/* 技術：星を見て、向きを知る */
(() => {
  const { h, s, svg, txt, line, path, btn, slider, pick, rng } = window.CS;
  const read = (a, b) => h('div', { class: 'read' }, h('span', {}, a), h('b', {}, b));
  const dot = (x, y, r, c) => s('circle', { cx: x, cy: y, r, class: c });
  const gauss = R => Math.sqrt(-2 * Math.log(1 - R())) * Math.cos(6.2832 * R());

  /* 1. わざとぼかすと、細かく測れる */
  const N = 11, erf = x => { const k = 1 / (1 + .3275911 * Math.abs(x)), v = 1 - (((((1.061405429 * k - 1.453152027) * k) + 1.421413741) * k - .284496736) * k + .254829592) * k * Math.exp(-x * x); return x < 0 ? -v : v; };
  function shot(cx, cy, b, R) { const f = c => [...Array(N)].map((_, i) => (erf((i + 1 - c) / b / 1.4142) - erf((i - c) / b / 1.4142)) / 2), X = f(cx), Y = f(cy); return Y.map(v => X.map(u => u * v * 1000 + gauss(R) * (2 + Math.sqrt(Math.max(0, u * v * 1000)) * .6))); }
  function center(P) { let m = 0, mx = 0, my = 0; P.forEach((r, y) => r.forEach((v, x) => { if (v > m) { m = v; mx = x; my = y; } })); let a = 0, X = 0, Y = 0; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const v = Math.max(0, P[y][x] - 7); if (Math.hypot(x - mx, y - my) > 4.3) continue; a += v; X += v * (x + .5); Y += v * (y + .5); } return [X / a, Y / a, mx + .5, my + .5]; }
  window.CS.add('stpix', (el, t, api) => {
    const R = rng(Date.now() % 90007), view = h('div'), BL = [.1, .2, .3, .4, .5, .6, .8, 1, 1.3, 1.6, 2, 2.5, 3], AV = BL.map(b => { const Q = rng(77); let e = 0; for (let i = 0; i < 150; i++) { const x = 5 + Q(), y = 5 + Q(), c = center(shot(x, y, b, Q)); e += Math.hypot(c[0] - x, c[1] - y); } return e / 150; }); let k = 0, x, y, P, u = false; const tried = new Set();
    const fresh = () => { x = 5 + R(); y = 5 + R(); P = shot(x, y, BL[k], R); };
    function draw() {
      const g = svg(480, 224, { 'data-fit': 1, 'aria-label': t('aria') }), z = 18, G = s('g', { 'shape-rendering': 'crispEdges' }), mx = Math.max(...P.flat()); P.forEach((r, j) => r.forEach((v, i) => G.append(s('rect', { x: 10 + i * z, y: 8 + j * z, width: z, height: z, style: `fill:hsl(45,60%,${(6 + 88 * Math.sqrt(Math.max(0, v / mx))).toFixed(0)}%)` })))); g.append(G);
      const c = center(P), px = v => 10 + v * z, py = v => 8 + v * z, cross = (a, b, cl) => g.append(line(px(a) - 9, py(b), px(a) + 9, py(b), cl), line(px(a), py(b) - 9, px(a), py(b) + 9, cl)); g.append(s('circle', { cx: px(x), cy: py(y), r: 8, class: 'lng', 'stroke-width': 3, style: 'fill:none' })); cross(c[0], c[1], 'lnr');
      const X = i => 262 + i * 16.5, Y = v => 170 - v * 330; g.append(line(256, 170, 470, 170, 'ln'), line(256, 170, 256, 20, 'ln'), txt(262, 16, t('tate'), 's'), txt(364, 190, t('yoko'), 'm s'), path(AV.map((v, i) => (i ? 'L' : 'M') + X(i) + ',' + Y(v).toFixed(1)).join(' '), 'lnb', { 'stroke-width': 2.5 }), dot(X(k), Y(AV[k]), 6, 'fa'));
      const e = Math.hypot(c[0] - x, c[1] - y); view.replaceChildren(g, h('div', { class: 'reads' }, read(t('kon'), t('masu', { n: e.toFixed(2) })), read(t('hei'), t('masu', { n: AV[k].toFixed(2) }))), h('p', { class: 'msg' }, t(k <= 2 ? 's_sharp' : AV[k] < .06 ? 's_good' : k > 8 ? 's_blur' : 's_mid')));
      if (u) { tried.add(k); if (AV[k] < .06) api.done(0); if (k === BL.length - 1) api.done(1); }
    }
    fresh(); el.append(slider(t('boke'), 0, BL.length - 1, 1, 0, v => t('masu', { n: BL[v] }), v => { u = true; k = v; P = shot(x, y, BL[k], R); draw(); }).el, view, h('div', { class: 'row' }, btn(t('betsu'), () => { fresh(); draw(); }))); draw();
  });

  /* 2. 3つの星で、空のどこかを決める */
  window.CS.add('stmatch', (el, t, api) => {
    const R = rng(Date.now() % 81001), view = h('div'); let C, F, S, tol = .6, u = 0, nf = 0;
    function fresh() { for (;;) { C = []; while (C.length < 70) { const p = [3 + R() * 144, 3 + R() * 74]; if (C.every(q => Math.hypot(p[0] - q[0], p[1] - q[1]) > 3)) C.push(p); } const cx = 24 + R() * 102, cy = 20 + R() * 40, a = R() * 6.2832, id = C.map((p, i) => i).filter(i => Math.hypot(C[i][0] - cx, C[i][1] - cy) < 17); if (id.length < 6 || id.length > 9) continue; F = { cx, cy, P: id.map(i => { const dx = C[i][0] - cx, dy = C[i][1] - cy; return [dx * Math.cos(a) - dy * Math.sin(a) + gauss(R) * .12, dx * Math.sin(a) + dy * Math.cos(a) + gauss(R) * .12]; }) }; S = []; return; } }
    const D = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), turn = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    function match() { if (S.length < 2) return S.length ? C.map((_, i) => [i]) : []; const Q = S.map(i => F.P[i]), o = []; const go = m => { if (m.length === Q.length) { o.push(m); return; } const k = m.length; for (let i = 0; i < C.length; i++) { if (m.includes(i)) continue; if (!m.every((v, j) => Math.abs(D(C[v], C[i]) - D(Q[j], Q[k])) < tol)) continue; if (k === 2 && Math.abs(turn(...Q)) > 25 && turn(C[m[0]], C[m[1]], C[i]) * turn(...Q) < 0) continue; go([...m, i]); } }; go([]); return o; }
    function draw() {
      const M = match(), n = S.length === 2 ? M.length : M.length, g1 = svg(480, 210, { 'data-fit': 1, 'aria-label': t('aria1') }), X = p => 240 + p[0] * 5.6, Y = p => 104 + p[1] * 5.6; g1.append(s('circle', { cx: 240, cy: 104, r: 100, class: 'bx' }));
      S.forEach((a, i) => S.slice(i + 1).forEach(b => g1.append(line(X(F.P[a]), Y(F.P[a]), X(F.P[b]), Y(F.P[b]), 'lna')))); F.P.forEach((p, i) => { const on = S.includes(i), tg = () => { u++; if (on) S = S.filter(q => q !== i); else if (S.length < 5) S.push(i); draw(); }; g1.append(s('g', { style: 'cursor:pointer', role: 'button', tabindex: 0, 'aria-label': t('hoshi', { n: i + 1 }), 'aria-pressed': String(on), onclick: tg, onkeydown: e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tg(); } } }, s('circle', { cx: X(p), cy: Y(p), r: 15, style: 'fill:transparent' }), dot(X(p), Y(p), on ? 7 : 5, on ? 'fa' : 'fk'))); });
      const g2 = svg(480, 262, { 'data-fit': 1, 'aria-label': t('aria2') }), k = 3.15; g2.append(s('rect', { x: 2, y: 2, width: 476, height: 256, rx: 6, class: 'bx' })); C.forEach(p => g2.append(dot(5 + p[0] * k, 5 + p[1] * k, 2.4, 'fs')));
      if (S.length > 1) M.slice(0, 400).forEach(m => { m.forEach((a, i) => m.slice(i + 1).forEach(b => g2.append(line(5 + C[a][0] * k, 5 + C[a][1] * k, 5 + C[b][0] * k, 5 + C[b][1] * k, M.length === 1 ? 'lng' : 'lna')))); }); if (M.length === 1 && S.length > 2) g2.append(s('circle', { cx: 5 + F.cx * k, cy: 5 + F.cy * k, r: 17 * k, class: 'lng', style: 'fill:none', 'stroke-width': 2.5 }));
      view.replaceChildren(h('p', { class: 's' }, t('shashin')), g1, h('p', { class: 's' }, t('chizu')), g2, h('div', { class: 'reads' }, read(t('eranda'), t('ko', { n: S.length })), read(t('koho'), t('toori', { n: S.length ? n : '—' }))), h('p', { class: 'msg' }, t(S.length === 0 ? 's0' : S.length === 1 ? 's1' : M.length === 1 ? 's_ok' : M.length === 0 ? 's_no' : S.length === 2 ? 's2' : 's3')));
      if (u && S.length > 2 && M.length === 1) { api.done(0); if (nf++ === 0) draw.f = 1; } if (u && tol >= 2 && S.length === 3 && M.length > 5) api.done(1);
    }
    fresh(); el.append(slider(t('gosa'), .4, 3, .2, tol, v => v.toFixed(1), v => { u++; tol = v; draw(); }).el, view, h('div', { class: 'row' }, btn(t('muki'), () => { fresh(); draw(); }))); draw();
  });

  /* 3. 回転計と星。ずれが大きいとき、どちらを疑うか */
  window.CS.add('stgyro', (el, t, api) => {
    let b = 1, gap = 0, rej = true, u = false; const view = h('div');
    function draw() {
      let e = 0, be = b; const E = [0], V = []; for (let m = 1; m <= 120; m++) { e += be / 60; if (m % 4 === 0) { const no = m <= gap; if (no) V.push([m, e, 0]); else if (rej && Math.abs(e) >= 1) V.push([m, e, 1]); else { V.push([m, e, 2]); be *= .8; e *= .15; } } E.push(e); }
      const g = svg(480, 220, { 'data-fit': 1, 'aria-label': t('aria') }), X = m => 44 + m * 3.55, mx = Math.max(2, Math.min(45, Math.max(...E) * 1.1)), Y = v => 180 - Math.min(v, mx) / mx * 150; g.append(line(44, 180, 472, 180, 'ln'), line(44, 180, 44, 24, 'ln'), line(44, Y(1), 472, Y(1), 'lnr dash'), txt(470, Y(1) - 5, t('ichido'), 'e s'), txt(48, 16, t('tate'), 's')); for (const m of [0, 30, 60, 90, 120]) g.append(txt(m === 120 ? 474 : X(m), 198, t('fun', { n: m }), (m === 120 ? 'e' : 'm') + ' s'));
      if (gap) g.append(s('rect', { x: X(0), y: 24, width: gap * 3.55, height: 156, class: 'bxs', style: 'opacity:.5' }), txt(X(0) + 6, 38, t('mienai'), 's')); g.append(path(E.map((v, m) => (m ? 'L' : 'M') + X(m).toFixed(1) + ',' + Y(v).toFixed(1)).join(' '), 'lna', { 'stroke-width': 3 })); for (const [m, v, q] of V) if (q) g.append(dot(X(m), Y(v), 4.5, q === 2 ? 'fg' : 'fr'));
      const end = E[120], ng = V.filter(v => v[2] === 1).length; view.replaceChildren(g, h('p', { class: 's' }, t('hanrei')), h('div', { class: 'reads' }, read(t('zure'), t('do', { n: end.toFixed(1) })), read(t('suteta'), t('kai', { n: ng }))), h('p', { class: 'msg' }, t(ng > 3 ? 's_lock' : end < 1 && !rej && Math.max(...E) >= 1 ? 's_modoru' : end < 1 ? 's_ok' : 's_mada')));
      if (u && ng > 3) { api.done(0); draw.saw = 1; } if (u && draw.saw && !rej && end < 1) api.done(1);
    }
    el.append(slider(t('kurui'), 0, 20, .5, b, v => t('doji', { n: v }), v => { u = true; b = v; draw(); }).el, slider(t('ma'), 0, 60, 4, gap, v => t('fun', { n: v }), v => { u = true; gap = v; draw(); }).el, h('p', {}, t('toki')), pick([[true, t('r1')], [false, t('r0')]], rej, v => { u = true; rej = v; draw(); }).el, view); draw();
  });
})();
