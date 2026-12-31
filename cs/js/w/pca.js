/* 講座「たくさんの数を、2つにまとめる」主成分分析 */
(() => {
  const { add, h, s, svg, txt, line, slider, pick, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = (m, c) => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, c ? h('b', { class: c }, m) : m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x);
  const cov = P => { const n = P.length, a = P.reduce((q, p) => q + p[0], 0) / n, b = P.reduce((q, p) => q + p[1], 0) / n; let xx = 0, xy = 0, yy = 0; for (const [x, y] of P) { xx += (x - a) ** 2; xy += (x - a) * (y - b); yy += (y - b) ** 2; } return { a, b, xx: xx / n, xy: xy / n, yy: yy / n, th: Math.atan2(2 * xy, xx - yy) / 2 }; };

  add('shadowline', (el, t, api) => {
    const r = rng(12), g0 = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.283 * r()), P = Array.from({ length: 26 }, () => { const u = g0() * 74, v = g0() * 14, c = Math.cos(.56), q = Math.sin(.56); return [u * c - v * q, u * q + v * c].map(z => Math.max(-150, Math.min(150, z))); }), K = cov(P), tot = K.xx + K.yy; let a = 100; const view = h('div'); el.append(slider(t('a'), 0, 175, 5, a, v => t('do', { n: v }), v => { a = +v; draw(1); }).el, view);
    function draw(u) {
      const th = a * Math.PI / 180, c = Math.cos(th), q = Math.sin(th), g = svg(480, 330, { 'aria-label': t('aria') }), X = x => 240 + x, Y = y => 160 - y; let v = 0; g.append(line(X(-210 * c), Y(-210 * q), X(210 * c), Y(210 * q), 'lna')); for (const [x0, y0] of P) { const x = x0 - K.a, y = y0 - K.b, p = x * c + y * q; v += p * p; g.append(line(X(x), Y(y), X(p * c), Y(p * q), 'dash'), s('circle', { cx: X(x), cy: Y(y), r: 4.5, class: 'fb' }), s('circle', { cx: X(p * c), cy: Y(p * q), r: 4.5, class: 'fa' })); }
      const f = v / P.length / tot * 100, best = Math.max(...Array.from({ length: 36 }, (_, i) => { const w = i * 5 * Math.PI / 180; return K.xx * Math.cos(w) ** 2 + 2 * K.xy * Math.cos(w) * Math.sin(w) + K.yy * Math.sin(w) ** 2; })) / tot * 100, ok = f > best - .3; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('keep'), f.toFixed(0) + '%', ok ? 'ok' : f < 30 ? 'ng' : ''), rd(t('lose'), (100 - f).toFixed(0) + '%')), msg(t(ok ? 's2' : f < 30 ? 's0' : 's1'), ok ? 'ok' : f < 30 ? 'ng' : '')); if (!u) return; if (ok) api.done(0); if (f < 12) api.done(1);
    }
    draw();
  });

  const D = () => { if (D.z) return D.z; const o = window.CS.pcaData, u8 = b => Uint8Array.from(atob(b), c => c.charCodeAt(0)), c = new Int8Array(u8(o.c).buffer), d = u8(o.d); return D.z = { m: o.m, v: o.v, p: o.p, C: o.s.map((q, i) => Array.from({ length: 64 }, (_, j) => c[i * 64 + j] * q)), d: Array.from({ length: 10 }, (_, i) => Array.from(d.slice(i * 64, i * 64 + 64))) }; };
  const pic = (g, x0, y0, z, f) => { for (let i = 0; i < 64; i++) g.append(s('rect', { x: x0 + i % 8 * z, y: y0 + (i / 8 | 0) * z, width: z, height: z, style: `fill:${f(i)}` })); g.append(s('rect', { x: x0, y: y0, width: z * 8, height: z * 8, style: 'fill:none;stroke:var(--line)' })); }, gray = v => { const q = Math.round(Math.max(0, Math.min(16, v)) / 16 * 255); return `rgb(${q},${q},${q})`; }, div = v => { const q = Math.max(-1, Math.min(1, v * 3.2)); return q > 0 ? `rgb(${Math.round(40 + 215 * q)},${Math.round(40 + 90 * q)},40)` : `rgb(40,${Math.round(40 - 90 * q)},${Math.round(40 - 215 * q)})`; };

  add('digitpca', (el, t, api) => {
    const Z = D(); let n = 3, k = 2; const view = h('div'), seen = new Set(); el.append(row(t('n'), pick(Array.from({ length: 10 }, (_, i) => [i, i]), n, v => { n = +v; draw(1); }).el), slider(t('k'), 0, 40, 1, k, v => t('ko', { n: v }), v => { k = +v; draw(1); }).el, view);
    function draw(u) {
      const x = Z.d[n], w = Z.C.map(c => c.reduce((a, q, i) => a + q * (x[i] - Z.m[i]), 0)), y = Z.m.map((m, i) => m + w.slice(0, k).reduce((a, q, j) => a + q * Z.C[j][i], 0)), g = svg(480, 300, { 'data-fit': 1, 'shape-rendering': 'crispEdges', 'aria-label': t('aria') }); pic(g, 40, 26, 21, i => gray(x[i])); pic(g, 272, 26, 21, i => gray(y[i])); g.append(txt(124, 16, t('moto'), 'm s'), txt(356, 16, t('saku', { n: k }), 'm s'), txt(4, 216, t('jiku'), 's')); for (let j = 0; j < 6; j++) { const X = 4 + j * 80; pic(g, X, 226, 6.5, i => div(Z.C[j][i])); g.append(txt(X + 58, 246, j + 1, 's' + (j < k ? ' b' : '')), txt(X + 26, 292, (w[j] > 0 ? '+' : '−') + Math.abs(w[j]).toFixed(0), 'm s' + (j < k ? ' a b' : ''))); }
      const kp = k ? Z.v[k - 1] * 100 : 0; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('nums'), t('of', { n: k })), rd(t('kept'), kp.toFixed(0) + '%')), msg(t(k === 0 ? 's0' : k < 6 ? 's1' : k < 16 ? 's2' : 's3'))); if (!u) return; if (k >= 8 && k <= 15) seen.add(n); if (seen.size >= 3) api.done(0); if (k === 0) api.done(1);
    }
    draw();
  });

  add('digitmap', (el, t, api) => {
    const Z = D(); let m = 0, hi = -1; const view = h('div'), seen = new Set(); el.append(row(t('m'), pick([0, 1].map(i => [i, t('m' + i)]), 0, v => { m = +v; draw(1); }).el), row(t('hi'), pick([[-1, t('all')], ...Array.from({ length: 10 }, (_, i) => [i, i])], -1, v => { hi = +v; draw(1); }).el), view);
    function draw(u) {
      const g = svg(480, 372, { 'aria-label': t('aria') }), i0 = m ? 3 : 1, R = 33, col = ['a', 'b', 'g', 'r', '']; g.append(s('rect', { x: 2, y: 2, width: 476, height: 344, rx: 10, class: 'bx' }), txt(474, 364, t(m ? 'x1' : 'x0'), 'e s')); const L = [...Z.p].sort((a, b) => (a[0] === hi) - (b[0] === hi)); for (const p of L) { const on = hi < 0 || p[0] === hi, x = 240 + p[i0] / R * 222, y = 174 - p[i0 + 1] / R * 158; g.append(s('text', { x, y: y + 5, 'text-anchor': 'middle', class: hi >= 0 && on ? 'b a' : hi < 0 ? col[p[0] % 5] : '', style: `font-size:${on ? 15 : 12}px;${on ? '' : 'opacity:.25'}` }, p[0])); }
      view.replaceChildren(g, msg(t(m ? 's1' : hi < 0 ? 's0' : [0, 4, 6].includes(hi) ? 's2' : 's3', { n: hi }))); if (!u) return; if (!m && hi >= 0) { seen.add(hi); if (seen.size >= 4) api.done(0); } if (m) api.done(1);
    }
    draw();
  });

  add('scaletrap', (el, t, api) => {
    const r = rng(5), P = Array.from({ length: 24 }, (_, i) => { const u = i % 2 ? 1 : -1, z = () => (r() + r() + r() - 1.5) * 1.1; return [300 + z() * 52, 12.5 + u * 2.6 + z() * .9, i % 2]; }); let q = 0, st = 0; const view = h('div'), seen = new Set(); el.append(row(t('q'), pick([0, 1].map(i => [i, t('q' + i)]), 0, v => { q = +v; draw(1); }).el), row(t('st'), pick([0, 1].map(i => [i, t('st' + i)]), 0, v => { st = +v; draw(1); }).el), view);
    function draw(u) {
      let A = P.map(p => [q ? p[0] / 1000 : p[0], p[1]]); if (st) { const c = cov(A); A = A.map(p => [(p[0] - c.a) / Math.sqrt(c.xx), (p[1] - c.b) / Math.sqrt(c.yy)]); } const c = cov(A), w1 = Math.abs(Math.cos(c.th)), w2 = Math.abs(Math.sin(c.th)), g = svg(480, 250, { 'data-fit': 1, 'aria-label': t('aria') }), sx = 62, sy = 62, C0 = cov(P), Sx = Math.sqrt(C0.xx), Sy = Math.sqrt(C0.yy), X = p => 134 + (p[0] - C0.a) / Sx * 44, Y = p => 112 - (p[1] - C0.b) / Sy * 44; g.append(line(14, 220, 262, 220, 'ln'), line(14, 220, 14, 6, 'ln'), txt(262, 240, t(q ? 'xk' : 'xg'), 'e s'), txt(20, 16, t('ya'), 's')); P.forEach(p => g.append(s('circle', { cx: X(p), cy: Y(p), r: 6, class: p[2] ? 'fa' : 'fb' })));
      const pr = A.map(p => (p[0] - c.a) * Math.cos(c.th) + (p[1] - c.b) * Math.sin(c.th)), mx = Math.max(...pr.map(Math.abs)); g.append(txt(296, 40, t('first'), 's b')); [['xw', w1], ['yw', w2]].forEach(([k, v], i) => { const y = 54 + i * 34; g.append(txt(296, y + 17, t(k), 's'), s('rect', { x: 346, y, width: 100, height: 22, rx: 5, class: 'bx' }), s('rect', { x: 346, y, width: Math.max(.1, 100 * v), height: 22, rx: 5, class: 'fg' })); }); g.append(txt(296, 158, t('line'), 's b'), line(300, 196, 470, 196, 'ln')); pr.forEach((v, i) => g.append(s('circle', { cx: 385 + v / mx * 80, cy: 196, r: 6, class: P[i][2] ? 'fa' : 'fb', style: 'opacity:.75' })));
      const sg = Math.sign(pr.filter((_, i) => P[i][2]).reduce((a, b) => a + b, 0)); const ok = pr.filter((v, i) => (v * sg > 0) === !!P[i][2]).length / pr.length; view.replaceChildren(g, msg(t(st ? 's2' : q ? 's1' : 's0'), !st && !q ? 'ng' : '')); if (!u) return; seen.add(q + '-' + st); if (seen.has('0-0') && seen.has('1-0')) api.done(0); if (seen.has('0-1') && seen.has('1-1')) api.done(1);
    }
    draw();
  });
})();
