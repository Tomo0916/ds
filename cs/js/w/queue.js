/* 待ち行列：忙しさと待ち時間、並び方、あふれ */
(() => {
  const { add, h, s, svg, txt, box, line, path, pick, slider, rng } = window.CS;
  const rd = (l, v, c) => h('div', {}, h('span', {}, l), h('b', { class: c || '' }, v)), n1 = v => v < 10 ? v.toFixed(1) : String(Math.round(v)), row = (l, p) => h('div', { class: 'row' }, h('span', { class: 'lbl', style: 'min-width:6em' }, l), p.el);
  const LONG = 11, SHORT = .45 / .95, exp = R => -Math.log(1 - R()), job = (R, j) => j === 0 ? 1 : j === 1 ? exp(R) : R() < .05 ? LONG : SHORT;
  const memo = {}, simW = (rho, a, j) => { const k = [rho, a, j].join(); if (memo[k] !== undefined) return memo[k]; const R = rng(9), n = 60000; let now = 0, free = 0, t = 0; for (let i = 0; i < n; i++) { now += (a ? exp(R) : 1) / rho; const b = Math.max(now, free); t += b - now; free = b + job(R, j); } return (memo[k] = t / n); };
  const W = (rho, a, j) => !a && !j ? 0 : a ? rho / (1 - rho) * [1, 2, .05 * LONG ** 2 + .95 * SHORT ** 2][j] / 2 : simW(rho, a, j);

  add('waiting', (el, t, api) => {
    let b = 80, a = 1, j = 1, u = false, was80 = false; const view = h('div');
    el.append(slider(t('busy'), 30, 98, 1, b, v => v + '%', v => { b = v; u = true; draw(); }).el, row(t('arr'), pick([[0, t('a0')], [1, t('a1')]], a, v => { a = v; u = true; draw(); })), row(t('job'), pick([0, 1, 2].map(i => [i, t('j' + i)]), j, v => { j = v; u = true; draw(); })), view);
    function draw() {
      const r = b / 100, w = W(r, a, j), g = svg(480, 270, { 'aria-label': t('aria') }), X = v => 44 + (v - 30) / 70 * 424, Y = v => 232 - Math.min(40, v) / 40 * 214, P = []; [0, 10, 20, 30, 40].forEach(v => g.append(line(44, Y(v), 468, Y(v), 'ln lns'), txt(38, Y(v) + 5, v, 'e s mono'))); [30, 40, 50, 60, 70, 80, 90, 100].forEach(v => g.append(txt(X(v), 250, v + '%', 'm s mono'))); g.append(txt(256, 268, t('x'), 'm s'));
      for (let v = 30; v <= 98; v += 2) { const y = W(v / 100, a, j); P.push(X(v).toFixed(1) + ',' + Y(y).toFixed(1)); if (y > 40) break; } g.append(path('M' + P.join('L'), 'ln lnb', { style: 'fill:none;stroke-width:3' }), line(X(b), 232, X(b), Y(w), 'ln lna dash'), s('circle', { cx: X(b), cy: Y(w), r: 8, class: 'fa' }));
      const R = rng(4), ev = []; let now = 0, free = 0; while (now < 480) { now += (a ? exp(R) : 1) / r; const st = Math.max(now, free); free = st + job(R, j); if (st > now + 1e-9) ev.push([now, 1], [st, -1]); } ev.sort((x, y) => x[0] - y[0]);
      let q = 0; const pts = [[0, 0]]; ev.forEach(([x, d]) => { if (x > 480) return; pts.push([x, q]); q += d; pts.push([x, q]); }); pts.push([480, q]); const mx = Math.max(10, ...pts.map(p => p[1])), g2 = svg(480, 120, { 'aria-label': t('aria2') }), X2 = v => 44 + v / 480 * 424, Y2 = v => 100 - v / mx * 84; g2.append(line(44, 100, 468, 100, 'ln'), line(44, Y2(mx), 468, Y2(mx), 'ln lns'), txt(38, Y2(mx) + 5, mx, 'e s mono'), txt(38, 105, 0, 'e s mono'), path('M44,100L' + pts.map(p => X2(p[0]).toFixed(1) + ',' + Y2(p[1]).toFixed(1)).join('L') + 'L468,100Z', '', { style: 'fill:var(--accsoft);stroke:var(--acc);stroke-width:1.5' }));
      view.replaceChildren(h('div', { class: 'read' }, rd(t('wait'), t('min', { n: n1(w) }), w > 8 ? 'ng' : w < 1.5 ? 'ok' : ''), rd(t('len'), t('ppl', { n: n1(w * r) })), rd(t('idle'), 100 - b + '%')), g, h('p', { class: 'lbl', style: 'margin-bottom:0' }, t('day')), g2, h('p', { class: 'msg', 'aria-live': 'polite' }, t(!a && !j ? 'none' : b < 70 ? 'low' : b < 88 ? 'mid' : 'high')));
      if (!u) { was80 = true; return; } if (b === 80 && a && j === 1) was80 = true; if (b === 90 && a && was80) api.done(0); if (!a && !j && b >= 95) api.done(1); if (j === 2 && a) api.done(2);
    }
    draw();
  });

  const runLines = (() => { const C = {}; return (m, rho) => { const k = m + ',' + rho; if (C[k]) return C[k]; const R = rng(6), R2 = rng(77), c = 4, D = Array.from({ length: c }, () => []), one = Array(c).fill(0), wt = []; let now = 0, shot = null;
    for (let i = 0; i < 40000; i++) { now += exp(R) / (rho * c); const sv = exp(R); let st; if (m === 0) { let b = 0; for (let x = 1; x < c; x++) if (one[x] < one[b]) b = x; st = Math.max(now, one[b]); one[b] = st + sv; if (!shot && i > 400) { const busy = one.map(f => f > now); const Q = wt.slice(-60).filter(x => x[0] + x[1] > now).length; if (Q >= 5) shot = { busy, q: [Q] }; } }
      else { D.forEach(d => { while (d.length && d[0] <= now) d.shift(); }); let b = R2() * c | 0; if (m === 1) { const mn = Math.min(...D.map(d => d.length)); if (D[b].length > mn) b = D.findIndex(d => d.length === mn); } if (!shot && i > 400) { const L = D.map(d => d.length); if (L.some(x => !x) && L.some(x => x >= (m === 1 ? 2 : 4))) shot = { busy: L.map(x => x > 0), q: L.map(x => Math.max(0, x - 1)) }; } const d = D[b]; st = d.length ? d.at(-1) : now; d.push(st + sv); }
      wt.push([now, st - now]); }
    const w = wt.map(x => x[1]).sort((a, b) => a - b); return (C[k] = { avg: w.reduce((a, b) => a + b, 0) / w.length, p95: w[w.length * .95 | 0], max: w[w.length * .99 | 0], shot }); }; })();
  add('lines', (el, t, api) => {
    let m = 0, b = 80, u = false; const seen = new Set(), view = h('div');
    el.append(pick([0, 1, 2].map(i => [i, t('l' + i)]), m, v => { m = v; u = true; draw(); }).el, slider(t('busy'), 50, 95, 5, b, v => v + '%', v => { b = v; u = true; draw(); }).el, view);
    function draw() {
      const A = [0, 1, 2].map(i => runLines(i, b / 100)), mx = Math.max(...A.map(a => a.max)), g = svg(480, 236, { 'aria-label': t('aria') }), K = [['avg', 'fb'], ['p95', 'fa'], ['max', 'fr']];
      A.forEach((a, i) => { const y = 8 + i * 78; g.append(txt(8, y + 34, t('l' + i), i === m ? 'b' : 's')); K.forEach(([k, c], x) => { const w = Math.max(3, a[k] / mx * 250); g.append(s('rect', { x: 152, y: y + x * 22, width: w, height: 18, rx: 4, class: c, opacity: i === m ? 1 : .4 }), txt(158 + w, y + x * 22 + 14, t('min', { n: n1(a[k]) }), 's' + (i === m ? ' b' : ''))); }); });
      const S = A[m].shot, g2 = svg(480, 210, { 'aria-label': t('aria2') }); if (S) { for (let i = 0; i < 4; i++) { const x = 75 + i * 110; g2.append(box(x - 40, 8, 80, 40, 'bx ' + (S.busy[i] ? 'bxb' : 'bxg'), 8)); if (S.busy[i]) g2.append(s('circle', { cx: x, cy: 70, r: 13, class: 'fb' })); if (m) for (let q = 0; q < Math.min(4, S.q[i]); q++) g2.append(s('circle', { cx: x, cy: 106 + q * 29, r: 12, class: 'fa' })); } if (!m) for (let q = 0; q < Math.min(16, S.q[0]); q++) g2.append(s('circle', { cx: 240 + (q - (Math.min(16, S.q[0]) - 1  ) / 2) * 28, cy: 130, r: 12, class: 'fa' })); }
      const key = (c, l) => h('span', { style: 'display:inline-flex;align-items:center;gap:6px;margin-right:14px' }, h('i', { style: `width:16px;height:12px;border-radius:3px;background:var(${c})` }), l), a = A[m];
      view.replaceChildren(g, h('p', { class: 'lbl' }, key('--blue', t('avg')), key('--acc', t('p95')), key('--ng', t('max'))), ...(S ? [h('p', { class: 'lbl', style: 'margin-bottom:0' }, t('now')), g2] : []), h('p', { class: 'msg', 'aria-live': 'polite' }, t(['one', 'short', 'idle'][m])));
      if (b === 90) seen.add(m); if (seen.size === 3) api.done(0); if (u && m === 2 && S) api.done(1);
    }
    draw();
  });

  const over = (mode, burst, RT) => { const dt = .05, cap = 100, TO = 2, T = 90, G = [], L = []; let q = [], hd = 0, wake = [], good = 0, c = 0, acc = 0; const len = () => q.length - hd;
    for (let i = 0; i < T / dt; i++) { const now = i * dt; c += (now >= 10 && now < 20 ? burst : 80) * dt;
      const put = k => { if (mode === 1 && len() >= 60) { if (k < RT) wake.push([now + TO, k + 1, null]); return; } const r = { b: now, ok: false }; q.push(r); if (k < RT) wake.push([now + TO, k + 1, r]); };
      while (c >= 1) { c--; put(0); } const W2 = []; wake.forEach(x => { if (x[0] > now) W2.push(x); else if (!x[2] || !x[2].ok) put(x[1]); }); wake = W2.concat(wake.filter(x => x[0] > now && !W2.includes(x)));
      acc += cap * dt; while (acc >= 1) { acc--; if (!len()) { acc = 0; break; } const r = mode === 2 ? q.pop() : q[hd++]; if (now - r.b <= TO) { r.ok = true; good++; } } if (hd > 5000) { q = q.slice(hd); hd = 0; }
      if ((i + 1) % 20 === 0) { G.push(good); L.push(len()); good = 0; } }
    return { G, L }; };
  window.CS.over = over;
  add('overload', (el, t, api) => {
    let m = 0, bu = 110, re = 1, u = false; const view = h('div'), C = {};
    el.append(slider(t('burst'), 80, 200, 10, bu, v => t('bv', { n: v }), v => { bu = v; u = true; draw(); }).el, row(t('how'), pick([0, 1, 2].map(i => [i, t('m' + i)]), m, v => { m = v; u = true; draw(); })), row(t('again'), pick([[1, t('r1')], [0, t('r0')]], re, v => { re = v; u = true; draw(); })), view);
    function draw() {
      const k = [m, bu, re].join(), r = C[k] || (C[k] = over(m, bu, re ? 3 : 0)), X = i => 44 + i / 90 * 424, chart = (D, mx, cls, lab, H) => { const g = svg(480, H, { 'aria-label': lab }), Y = v => H - 24 - v / mx * (H - 40); g.append(s('rect', { x: X(10), y: 12, width: X(20) - X(10), height: H - 36, style: 'fill:var(--ngbg)' }), line(44, Y(0), 468, Y(0), 'ln'), line(44, Y(mx), 468, Y(mx), 'ln lns'), txt(38, Y(mx) + 6, mx, 'e s mono'), txt(38, Y(0) + 5, 0, 'e s mono')); [0, 30, 60, 90].forEach(x => g.append(txt(X(x), H - 4, x + t('sec'), 'm s'))); g.append(path('M' + D.map((v, i) => X(i + 1).toFixed(1) + ',' + Y(Math.min(mx, v)).toFixed(1)).join('L'), 'ln ' + cls, { style: 'fill:none;stroke-width:3' })); return g; };
      const end = Math.round(r.G.slice(-5).reduce((a, b) => a + b, 0) / 5), ql = r.L.at(-1), low = Math.min(...r.G.slice(10)), mx = Math.max(100, ...r.L), nice = 10 ** Math.floor(Math.log10(mx)), top = Math.ceil(mx / nice) * nice, over100 = bu > 100;
      view.replaceChildren(h('div', { class: 'read' }, rd(t('end'), t('ps', { n: end }), end < 20 ? 'ng' : 'ok'), rd(t('qend'), t('qv', { n: ql.toLocaleString() }), ql > 100 ? 'ng' : '')), h('p', { class: 'lbl', style: 'margin-bottom:0' }, `${t('good')}（${t('busy')}）`), chart(r.G, 100, 'lng', t('good'), 170), h('p', { class: 'lbl', style: 'margin-bottom:0' }, t('q')), chart(r.L, top, 'lna', t('q'), 150), h('p', { class: 'msg', 'aria-live': 'polite' }, t(end < 20 ? 'stuck' : !over100 ? 'calm' : low < 50 ? 'back' : 'fine')));
      if (!u) return; if (!m && re && end < 20) api.done(0); if (!m && !re && bu >= 130 && end > 70) api.done(1); if (m === 1 && re && bu >= 130 && low >= 70) api.done(2);
    }
    draw();
  });
})();
