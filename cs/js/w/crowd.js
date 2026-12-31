/* 技術の紹介「人の流れを、計算する」 */
(() => {
  const { add, h, s, svg, txt, line, path, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, m);
  /* 1人ずつに、行きたい向き・人どうし・壁の力をかけて動かす（2000年の論文と同じ式と数） */
  const run = (v0, door, N, seed, rec, maxT = 90) => {
    const r = rng(seed), W = 8, H = 8, P = []; let g = 0; while (P.length < N && g++ < 9e4) { const q = { x: .4 + r() * (W - 1.2), y: .4 + r() * (H - .8), vx: 0, vy: 0, r: .25 + r() * .06 }; if (P.every(p => Math.hypot(p.x - q.x, p.y - q.y) > p.r + q.r)) P.push(q); }
    const m = 80, tau = .5, A = 2000, B = .08, K = 1.2e5, Kp = 2.4e5, dt = .004, yl = H / 2 - door / 2, yh = H / 2 + door / 2, F = [], T = [], fx = new Float64Array(N), fy = new Float64Array(N), every = Math.round(rec / dt); let st = 0, out = 0;
    const pair = (i, qx, qy, qvx, qvy, qr, j) => { const p = P[i], dx = p.x - qx, dy = p.y - qy, S = p.r + qr; if (dx > S + .5 || dx < -S - .5 || dy > S + .5 || dy < -S - .5) return; const d = Math.hypot(dx, dy) || 1e-6, nx = dx / d, ny = dy / d; let f = A * Math.exp((S - d) / B), ft = 0; if (d < S) { f += K * (S - d); ft = Kp * (S - d) * ((qvx - p.vx) * -ny + (qvy - p.vy) * nx); } const ax = f * nx - ft * ny, ay = f * ny + ft * nx; fx[i] += ax; fy[i] += ay; if (j >= 0) { fx[j] -= ax; fy[j] -= ay; } };
    while (out < P.length && st * dt < maxT) { if (st % every === 0) F.push(P.filter(p => !p.o).map(p => [p.x, p.y, p.r])); for (let i = 0; i < P.length; i++) { const p = P[i]; if (p.o) continue; let tx = W + .6, ty = H / 2; if (p.x < W - .05) { ty = Math.max(yl + p.r, Math.min(yh - p.r, p.y)); tx = W + .1; } const d = Math.hypot(tx - p.x, ty - p.y) || 1; fx[i] = m * (v0 * (tx - p.x) / d - p.vx) / tau; fy[i] = m * (v0 * (ty - p.y) / d - p.vy) / tau; }
      for (let i = 0; i < P.length; i++) { const p = P[i]; if (p.o) continue; for (let j = i + 1; j < P.length; j++) { const q = P[j]; if (!q.o) pair(i, q.x, q.y, q.vx, q.vy, q.r, j); } if (p.x < W) { if (p.y < yl || p.y > yh) pair(i, W, p.y, 0, 0, 0, -1); pair(i, W, yl, 0, 0, 0, -1); pair(i, W, yh, 0, 0, 0, -1); } else { pair(i, p.x, yl, 0, 0, 0, -1); pair(i, p.x, yh, 0, 0, 0, -1); } pair(i, p.x, 0, 0, 0, 0, -1); pair(i, p.x, H, 0, 0, 0, -1); pair(i, 0, p.y, 0, 0, 0, -1); }
      for (let i = 0; i < P.length; i++) { const p = P[i]; if (p.o) continue; p.vx += fx[i] / m * dt; p.vy += fy[i] / m * dt; const v = Math.hypot(p.vx, p.vy); if (v > 8) { p.vx *= 8 / v; p.vy *= 8 / v; } p.x += p.vx * dt; p.y += p.vy * dt; if (p.x > W + .5) { p.o = 1; out++; T.push(st * dt); } } st++; }
    F.push(P.filter(p => !p.o).map(p => [p.x, p.y, p.r])); return { F, T, t: st * dt, out, n: P.length }; };
  window.CScw = run;

  add('cwexit', (el, t, api) => {
    let door = 10, q = null, k = 0, u = 0, id = 0; const N = 60, seen = new Set(), view = h('div'), top = h('div'), stop = () => { clearInterval(id); id = 0; }; let sl = null; el.append(slider(t('haba'), 8, 30, 1, door, v => t('m', { n: (v / 10).toFixed(1) }), v => { door = +v; stop(); q = null; k = 0; draw(); }).el, h('div', { class: 'row' }, btn(t('akeru'), () => { u = 1; stop(); q = run(1.8, door / 10, N, 5, .5); k = 0; sl = slider(t('jikan'), 0, q.F.length - 1, 1, 0, v => t('byou', { n: (v * .5).toFixed(1) }), v => { k = +v; draw(); }); top.replaceChildren(sl.el); draw(); id = setInterval(() => { if (!view.isConnected || k >= q.F.length - 1) return stop(); sl.set(k + 1); }, 90); }, 'pri')), top, view);
    const first = run(1.8, 1, N, 5, .5, .004).F[0];
    function draw() {
      if (!q) top.replaceChildren(); const P = q ? q.F[k] : first, g = svg(480, 300, { 'data-fit': 1, 'aria-label': t('aria') }), X = x => 60 + x * 35, Y = y => 10 + y * 35, d = door / 10; g.append(path(`M${X(8)} ${Y(4 - d / 2)}V${Y(0)}H${X(0)}V${Y(8)}H${X(8)}V${Y(4 + d / 2)}`, 'lnk', { style: 'fill:none;stroke-width:4' })); P.forEach(p => g.append(s('circle', { cx: X(p[0]).toFixed(1), cy: Y(p[1]).toFixed(1), r: (p[2] * 35).toFixed(1), class: p[0] > 6.4 && Math.abs(p[1] - 4) < 1.6 ? 'fa' : 'fb', opacity: .85 }))); g.append(txt(X(8) + 14, Y(4) + 5, t('soto'), 's'));
      const end = q && k >= q.F.length - 1; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('nokori'), t('nin', { n: P.length })), rd(t('kakaru'), q ? t('byou', { n: q.t.toFixed(0) }) : '？')), msg(t(!q ? 's0' : !end ? 's_ima' : door < 12 ? 's_semai' : door < 20 ? 's_naka' : 's_hiroi'))); view.dataset.v = [door, k, P.length, q ? q.t.toFixed(1) : '-'].join(); if (!u || !end) return; seen.add(door); if (seen.size >= 2) api.done(0); if (q.t < 14) api.done(1);
    }
    draw();
  });

  const VV = [1, 2, 3, 4, 6, 8, 10], TB = { a: [105, 57, 50, 54, 58, 65, 108], b: [49, 27, 23, 22, 23, 65, 43] };
  add('cwfast', (el, t, api) => {
    let i = 1, u = 0; const view = h('div'); el.append(slider(t('isogi'), 0, 6, 1, i, v => t('ms', { n: VV[v] }), v => { i = +v; u = 1; draw(); }).el, view); const seen = new Set();
    function draw() {
      const g = svg(480, 214, { 'data-fit': 1, 'aria-label': t('aria') }), X = v => 50 + (v - 1) / 9 * 410, Y = v => 180 - v / 120 * 165; [0, 40, 80, 120].forEach(v => g.append(line(50, Y(v), 462, Y(v), 'ln', { opacity: .25 }), txt(45, Y(v) + 4, v, 'e s'))); let D = ''; VV.forEach((v, k) => { D += (k ? 'L' : 'M') + X(v) + ' ' + Y(TB.a[k]); }); g.append(path(D, 'lna', { style: 'fill:none;stroke-width:3' })); VV.forEach((v, k) => g.append(s('circle', { cx: X(v), cy: Y(TB.a[k]), r: k === i ? 9 : 4, class: 'fa' }))); g.append(txt(50, 200, t('x0'), 's'), txt(462, 200, t('x1'), 'e s'), txt(54, 14, t('y'), 's'));
      const m = Math.min(...TB.a); view.replaceChildren(g, h('div', { class: 'read' }, rd(t('zenin'), t('byou', { n: TB.a[i] }), TB.a[i] === m ? 'ok' : TB.a[i] > 80 ? 'bad' : '')), msg(t(VV[i] === 1 ? 's_yukkuri' : VV[i] <= 3 ? 's_hayai' : VV[i] <= 6 ? 's_kawaranai' : 's_osoi'))); view.dataset.v = [VV[i], TB.a[i]].join(); if (!u) return; seen.add(i); if (TB.a[i] === m) api.done(0); if (VV[i] >= 8) api.done(1);
    }
    draw();
  });

  add('cwdens', (el, t, api) => {
    let d = 5, u = 0; const view = h('div'), V = r => 1.34 * (1 - Math.exp(-1.913 * (1 / r - 1 / 5.4))); el.append(slider(t('mitsudo'), 1, 27, 1, d, v => t('nin', { n: (v / 5).toFixed(1) }), v => { d = +v; u = 1; draw(); }).el, view);
    function draw() {
      const p = d / 5, v = Math.max(0, V(p)), f = p * v, g = svg(480, 210, { 'data-fit': 1, 'aria-label': t('aria') }), R = rng(3), pts = []; const n = Math.round(p * 6); let c = 0; const rr = Math.min(17, 60 / Math.sqrt(p) * .42); while (pts.length < n && c++ < 4e4) { const q = [14 + rr + R() * (180 - 2 * rr), 14 + rr + R() * (120 - 2 * rr)]; if (pts.every(z => Math.hypot(z[0] - q[0], z[1] - q[1]) > rr * (c > 2e4 ? 1.5 : 1.9))) pts.push(q); }
      g.append(s('rect', { x: 14, y: 14, width: 180, height: 120, class: 'fs', opacity: .15 })); pts.forEach(q => g.append(s('circle', { cx: q[0], cy: q[1], r: rr, class: p > 4 ? 'fr' : 'fb', opacity: .85 }))); g.append(txt(104, 154, t('hiro'), 'm s')); const X = q => 226 + q / 5.4 * 236, Y = q => 150 - q / 1.4 * 130; let D = ''; for (let q = .1; q <= 5.4; q += .1) D += (D ? 'L' : 'M') + X(q).toFixed(1) + ' ' + Y(q * V(q)).toFixed(1); g.append(line(226, 150, 464, 150, 'ln'), line(226, 14, 226, 150, 'ln'), path(D, 'lng', { style: 'fill:none;stroke-width:3' }), s('circle', { cx: X(p), cy: Y(f), r: 8, class: 'fa' }), txt(232, 12, t('y'), 's'), txt(464, 168, t('x'), 'e s'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('hayasa'), t('ms', { n: v.toFixed(2) })), rd(t('tooru'), t('nin', { n: f.toFixed(2) }), f > 1.2 ? 'ok' : f < .5 && p > 3 ? 'bad' : '')), msg(t(p < 1.2 ? 's_suki' : p < 2.4 ? 's_ichiban' : p < 4 ? 's_komi' : 's_abunai'))); view.dataset.v = [p, v.toFixed(2), f.toFixed(3)].join(); if (!u) return; if (f > 1.2) api.done(0); if (p >= 4) api.done(1);
    }
    draw();
  });
})();
