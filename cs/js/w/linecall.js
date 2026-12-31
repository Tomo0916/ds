/* 技術の紹介「入ったか、出たか：ボールの判定」 */
(() => {
  const { add, h, s, svg, txt, line, path, slider, pick, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = (m, c) => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, c ? h('b', { class: c }, m) : m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x);
  const gs = r => { let u = 0; while (!u) u = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r()); };

  add('triang', (el, t, api) => {
    let sp = 20, n = 2, e = 8; const view = h('div'); el.append(slider(t('sp'), 5, 150, 5, sp, v => t('do', { n: v }), v => { sp = +v; draw(1); }).el, slider(t('n'), 2, 10, 1, n, v => t('dai', { n: v }), v => { n = +v; draw(1); }).el, slider(t('e'), 1, 20, 1, e, v => t('mm', { n: v }), v => { e = +v; draw(1); }).el, view);
    function draw(u) {
      const r = rng(3), A = [...Array(n)].map((_, i) => (-90 + sp * (i / (n - 1) - .5)) * Math.PI / 180), M = 250, pts = []; /* 視線：法線 (sin,-cos)・位置 ＝ ずれ。最小二乗で交点を求める */
      let a = 0, b = 0, c = 0; A.forEach(q => { const x = Math.sin(q), y = -Math.cos(q); a += x * x; b += x * y; c += y * y; }); const D = a * c - b * b; for (let k = 0; k < M; k++) { let p = 0, q = 0; A.forEach(w => { const x = Math.sin(w), y = -Math.cos(w), z = gs(r) * e; p += x * z; q += y * z; }); pts.push([(c * p - b * q) / D, (a * q - b * p) / D]); } const err = pts.reduce((v, [x, y]) => v + Math.hypot(x, y), 0) / M;
      const g = svg(480, 268, { 'aria-label': t('aria') }), cx = 130, cy = 176; A.forEach(q => { const X = cx + 148 * Math.cos(q), Y = cy + 148 * Math.sin(q); const L = line(cx, cy, X, Y, 'lnb'); L.style.strokeWidth = 1.6; g.append(L, s('rect', { x: X - 8, y: Y - 6, width: 16, height: 12, rx: 3, class: 'fb' })); }); g.append(s('circle', { cx, cy, r: 7, class: 'fa' }), txt(cx, 262, t('l0'), 'm s'), s('rect', { x: 268, y: 26, width: 206, height: 206, rx: 6, style: 'fill:var(--soft);stroke:var(--line)' })); pts.forEach(([x, y]) => { const X = 371 + x * 1.7, Y = 129 + y * 1.7; if (X > 271 && X < 471 && Y > 29 && Y < 229) g.append(s('circle', { cx: X.toFixed(1), cy: Y.toFixed(1), r: 2.2, class: 'fa', style: 'opacity:.6' })); }); g.append(line(371, 122, 371, 136, 'ln'), line(364, 129, 378, 129, 'ln'), txt(371, 262, t('l1'), 'm s'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('err'), t('mm', { n: err.toFixed(1) }), err <= 5 ? 'ok' : err > 20 ? 'ng' : '')), msg(t(err <= 3 ? 's2' : sp <= 20 ? 's0' : 's1'), err <= 3 ? 'ok' : '')); if (!u) return; if (err > 25) api.done(0); if (e >= 5 && err <= 3) api.done(1);
    }
    draw();
  });

  add('bouncefit', (el, t, api) => {
    const V = 40, T0 = .0672, G = 9.8, vz = -7, vz2 = 4.6; let k = 1, m = 0; const FP = [25, 50, 100, 200, 340], view = h('div'); el.append(slider(t('f'), 0, 4, 1, k, v => t('koma', { n: FP[v] }), v => { k = +v; draw(1); }).el, row(t('m'), pick([0, 1].map(i => [i, t('m' + i)]), m, v => { m = +v; draw(1); }).el), view);
    function draw(u) {
      const f = FP[k], r = rng(40 + k), zt = q => { const d = q - T0; return d < 0 ? vz * d - G * d * d / 2 : vz2 * d - G * d * d / 2; }, vx = q => q < T0 ? V : 28, xt = q => { const d = q - T0; return 3 + d * (d < 0 ? V : 28); }, P = []; for (let i = 0; i / f < .19; i++) { const q = i / f; P.push([q, xt(q) + gs(r) * .002, Math.max(0, zt(q) + gs(r) * .002)]); } vx(0);
      const lo = P.reduce((a, b) => b[2] < a[2] ? b : a), g = svg(480, 190, { 'aria-label': t('aria') }), X = v => 10 + v * 72, Y = v => 160 - v * 230; g.append(line(0, 160, 480, 160, 'ln'), line(X(3), 150, X(3), 176, 'lng')); let bx; if (!m) bx = lo[1]; else { const a = P.filter(p => p[0] < T0), b = P.filter(p => p[0] >= T0), fit = (Q, j) => { const n = Q.length, y = Q.map(p => p[j] + (j === 2 ? G * p[0] * p[0] / 2 : 0)), mt = Q.reduce((v, p) => v + p[0], 0) / n, my = y.reduce((v, p) => v + p, 0) / n; let c = 0, d = 0; Q.forEach((p, i) => { c += (p[0] - mt) * (y[i] - my); d += (p[0] - mt) ** 2; }); const w = d ? c / d : 0; return [my - w * mt, w]; }, za = fit(a, 2), xa = fit(a, 1), zb = fit(b, 2), xb = fit(b, 1), at = (z, q) => z[0] + z[1] * q - G * q * q / 2; let q0 = 0, q1 = .19; for (let i = 0; i < 40; i++) { const c = (q0 + q1) / 2; if (at(za, c) > at(zb, c)) q0 = c; else q1 = c; } bx = xa[0] + xa[1] * q0; const dr = (z, x, s0, s1) => { let d = ''; for (let i = 0; i <= 30; i++) { const q = s0 + (s1 - s0) * i / 30; d += `${d ? 'L' : 'M'}${X(x[0] + x[1] * q).toFixed(1)} ${Y(at(z, q)).toFixed(1)}`; } const p = path(d, 'ln'); p.setAttribute('style', 'fill:none;stroke:var(--blue);stroke-width:2.5'); g.append(p); }; dr(za, xa, 0, q0); dr(zb, xb, q0, .19); }
      P.forEach(p => g.append(s('circle', { cx: X(p[1]), cy: Y(p[2]), r: f > 150 ? 3 : 5.5, style: `fill:${!m && p === lo ? 'var(--acc)' : 'var(--ink)'}` }))); g.append(s('path', { d: `M${X(bx)} 163l-7 13h14z`, class: 'fa' }), txt(X(3), 146, t('l0'), 'm s')); const err = Math.abs(bx - 3) * 1000; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('gap'), t('cm', { n: (V / f * 100).toFixed(0) })), rd(t('err'), err >= 100 ? t('cm', { n: (err / 10).toFixed(0) }) : t('mm', { n: err.toFixed(0) }), err < 15 ? 'ok' : err > 60 ? 'ng' : '')), msg(t(m ? 's1' : 's0'), err < 15 ? 'ok' : '')); if (!u) return; if (!m && err > 60) api.done(0); if (m && f <= 100 && err < 15) api.done(1);
    }
    draw();
  });

  add('overline', (el, t, api) => {
    const R = 11; let d = 4, a = 0; const view = h('div'); el.append(slider(t('d'), 0, 14, .1, d, v => t('cm', { n: (+v).toFixed(1) }), v => { d = +v; draw(1); }).el, slider(t('a'), 0, 60, 5, a, v => t('do', { n: v }), v => { a = +v; draw(1); }).el, view);
    function draw(u) {
      const g = svg(480, 250, { 'aria-label': t('aria') }), sc = 8, x0 = 230, y0 = 206, X = v => x0 + v * sc, cx = X(d), cy = y0 - R * sc, q = a * Math.PI / 180, see = d + R * Math.tan(q) - R / Math.cos(q), inn = d - R <= 0, looks = see <= 0; g.append(s('rect', { x: 0, y: y0, width: 480, height: 26, style: 'fill:var(--okbg)' }), s('rect', { x: X(-12), y: y0, width: 12 * sc, height: 26, style: 'fill:#f4f4f4;stroke:var(--sub)' })); const w = txt(X(-6), y0 + 18, t('ln'), 'm s'); w.setAttribute('style', 'fill:#111'); g.append(w, txt(474, y0 + 18, t('out'), 'e s'), txt(6, y0 + 18, t('in'), 's'), s('circle', { cx, cy, r: R * sc, style: 'fill:var(--card);stroke:var(--ink);stroke-width:2.5' }), s('circle', { cx, cy: y0 - 2, r: 5, class: 'fa' })); /* 真上からの線と、斜めの視線 */
      const L = line(X(0), 14, X(0), y0, 'lng'); L.setAttribute('stroke-dasharray', '6 4'); g.append(L); const top = (y0 - 8) / Math.cos(q), l2 = line(X(see), y0, X(see) - Math.sin(q) * top, y0 - Math.cos(q) * top, 'lnb'); l2.style.strokeWidth = 3; g.append(l2, s('circle', { cx: X(see), cy: y0, r: 5, class: 'fb' })); const rest = (R - d) * 10; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('rest'), t('mm', { n: rest.toFixed(0).replace('-', '−') }), inn ? 'ok' : 'ng'), rd(t('look'), t(looks ? 'yes' : 'no'), looks === inn ? '' : 'ng')), msg(t(!inn ? 's2' : looks ? (d > 0 && rest <= 20 ? 's1' : 's0') : 's3'), looks === inn ? '' : 'ng')); if (!u) return; if (inn && rest <= 2) api.done(0); if (inn && !looks) api.done(1);
    }
    draw();
  });

  add('kickgap', (el, t, api) => {
    const FP = [25, 50, 100, 200, 500]; let k = 1, v = 12; const view = h('div'); el.append(slider(t('v'), 2, 18, 1, v, x => t('ms', { n: x }), x => { v = +x; draw(1); }).el, slider(t('f'), 0, 4, 1, k, x => t('koma', { n: FP[x] }), x => { k = +x; draw(1); }).el, view);
    function draw(u) {
      const f = FP[k], gap = v / f * 100, g = svg(480, 196, { 'aria-label': t('aria') }), sc = 3.6, body = (x, y, c, dir) => { g.append(s('circle', { cx: x, cy: y - 26, r: 9, style: `fill:${c}` }), s('path', { d: `M${x} ${y - 17}L${x + dir * 4} ${y + 6}M${x} ${y - 10}l${dir * 14} 5M${x} ${y - 10}l${-dir * 11} 8M${x + dir * 4} ${y + 6}l${dir * 13} 16M${x + dir * 4} ${y + 6}l${-dir * 10} 17`, style: `stroke:${c};stroke-width:5;stroke-linecap:round;fill:none` })); }; const x0 = 230, w = gap * sc / 2; g.append(s('rect', { x: x0 - w, y: 14, width: w * 2, height: 140, style: 'fill:var(--accsoft);stroke:var(--acc);stroke-dasharray:4 3' })); body(x0 - w / 2 - 30, 84, 'var(--blue)', 1); body(x0 + w / 2 + 44, 118, 'var(--ok)', -1); g.append(line(10, 160, 470, 160, 'ln')); for (let c = 0; c <= 120; c += 20) g.append(line(20 + c * sc, 156, 20 + c * sc, 164, 'ln'), txt(20 + c * sc, 180, c, 'm s mono')); g.append(txt(474, 194, 'cm', 'e s'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('ti'), t('msec', { n: 1000 / f })), rd(t('gap'), t('cm', { n: gap < 10 ? gap.toFixed(1) : Math.round(gap) }), gap < 5 ? 'ok' : gap > 20 ? 'ng' : '')), msg(t(gap > 20 ? 's0' : gap > 5 ? 's1' : 's2'), gap < 5 ? 'ok' : '')); if (!u) return; if (f === 50 && gap >= 30) api.done(0); if (v >= 10 && gap <= 4) api.done(1);
    }
    draw();
  });
})();
