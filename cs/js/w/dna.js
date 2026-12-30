/* 技術の紹介「DNAを読む」 */
(() => {
  const { add, h, s, svg, txt, path, slider, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, m);

  add('shotcov', (el, t, api) => {
    const G = 1000, L = 50; let R = rng(21), S = []; const view = h('div'); el.append(view);
    const put = n => { for (let i = 0; i < n; i++) S.push(Math.floor(R() * G)); draw(1); };
    function draw(u) {
      const C = new Array(G).fill(0); S.forEach(a => { for (let i = 0; i < L; i++) C[(a + i) % G]++; }); const gap = C.filter(x => !x).length, dep = S.length * L / G, mx = Math.max(6, ...C), g = svg(480, 196, { 'aria-label': t('aria') }), X = i => 6 + i / G * 468; g.append(s('rect', { x: 6, y: 4, width: 468, height: 18, rx: 4, style: 'fill:var(--ok)' })); for (let i = 0; i < G;) { let j = i; while (j < G && !C[j] === !C[i]) j++; if (!C[i]) g.append(s('rect', { x: X(i), y: 4, width: X(j) - X(i), height: 18, style: 'fill:var(--ng)' })); i = j; }
      let d = `M${X(0)},186`; for (let i = 0; i < G; i += 2) d += `V${(186 - C[i] / mx * 150).toFixed(1)}H${X(i + 2).toFixed(1)}`; g.append(s('path', { d: d + 'V186Z', style: 'fill:var(--bluesoft);stroke:var(--blue);stroke-width:1.4' }));
      view.replaceChildren(g, h('div', { class: 'row' }, btn(t('a1'), () => put(5), 'sm'), btn(t('a2'), () => put(50), 'sm'), btn(t('re'), () => { S = []; draw(); }, 'sm')), h('div', { class: 'read' }, rd(t('n'), t('hon', { n: S.length })), rd(t('d'), t('kai', { n: dep.toFixed(1) })), rd(t('g'), t('ji', { n: gap }), gap ? 'ng' : 'ok')), msg(t(!S.length ? 's0' : !gap ? 'm2' : dep >= 1 ? 'm1' : 'm0'))); if (!u) return; if (dep >= 1 && gap) api.done(0); if (!gap) api.done(1);
    }
    draw();
  });

  add('dbgraph', (el, t, api) => {
    const G = 'GATGCCATGCTATGCA'; let k = 5; const view = h('div'); el.append(slider(t('k'), 3, 7, 1, k, v => v, v => { k = +v; draw(1); }).el, view);
    const all = k => { const E = {}; for (let i = 0; i + k <= G.length; i++) { const a = G.slice(i, i + k - 1), b = G.slice(i + 1, i + k); (E[a] = E[a] || {})[b] = (E[a][b] || 0) + 1; } const n = G.length - k + 1, out = new Set(), go = (st, at, c) => { if (c === n) { out.add(st); return; } Object.keys(E[at] || {}).forEach(b => { if (E[at][b]) { E[at][b]--; go(st + b[b.length - 1], b, c + 1); E[at][b]++; } }); }; go(G.slice(0, k - 1), G.slice(0, k - 1), 0); return { E, out: [...out] }; };
    function draw(u) {
      const { E, out } = all(k), N = []; for (let i = 0; i + k - 1 <= G.length; i++) { const a = G.slice(i, i + k - 1); if (!N.includes(a)) N.push(a); } const g = svg(480, 360, { 'aria-label': t('aria') }), P = {}, w = k * 5.2 + 9; N.forEach((a, i) => { const z = -Math.PI / 2 + i / N.length * Math.PI * 2; P[a] = [240 + 188 * Math.cos(z), 180 + 146 * Math.sin(z)]; });
      const id = 'dbg' + k; g.append(s('defs', {}, s('marker', { id, viewBox: '0 0 10 10', refX: 8, refY: 5, markerWidth: 6, markerHeight: 6, orient: 'auto-start-reverse' }, s('path', { d: 'M0,0L10,5L0,10z', style: 'fill:var(--acc)' }))));
      Object.keys(E).forEach(a => Object.keys(E[a]).forEach(b => { for (let m = 0; m < E[a][b]; m++) { const [x1, y1] = P[a], [x2, y2] = P[b]; if (a === b) return; const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, dx = x2 - x1, dy = y2 - y1, D = Math.hypot(dx, dy) || 1, bend = 16 + m * 20, cx = mx + dy / D * bend, cy = my - dx / D * bend, cut = (px, py, qx, qy) => { const ux = px - qx, uy = py - qy, f = Math.min((w + 5) / Math.max(1e-6, Math.abs(ux)), 19 / Math.max(1e-6, Math.abs(uy)), .9); return [qx + ux * f, qy + uy * f]; }, [sx, sy] = cut(cx, cy, x1, y1), [ex, ey] = cut(cx, cy, x2, y2); g.append(s('path', { d: `M${sx.toFixed(1)},${sy.toFixed(1)}Q${cx.toFixed(1)},${cy.toFixed(1)} ${ex.toFixed(1)},${ey.toFixed(1)}`, style: 'fill:none;stroke:var(--acc);stroke-width:2', 'marker-end': `url(#${id})` })); } }));
      N.forEach(a => { const [x, y] = P[a], fork = Object.values(E[a] || {}).reduce((p, q) => p + q, 0) > 1 && Object.keys(E[a] || {}).length > 1, st = a === G.slice(0, k - 1); g.append(s('rect', { x: x - w, y: y - 15, width: w * 2, height: 30, rx: 8, style: `fill:var(${fork ? '--ngbg' : st ? '--okbg' : '--bluesoft'});stroke:var(${fork ? '--ng' : st ? '--ok' : '--blue'});stroke-width:2` }), txt(x, y + 5, a, 'm mono b')); });
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('n'), t('to', { n: out.length }), out.length === 1 ? 'ok' : 'ng')), h('div', { class: 'mono', style: 'min-height:6.4em;line-height:1.6;overflow-wrap:anywhere' }, ...out.map(o => h('div', {}, o))), msg(t(out.length === 1 ? 'one' : 'many'))); if (!u) return; if (out.length === 4) api.done(0); if (out.length === 1) api.done(1);
    }
    draw();
  });

  add('readerr', (el, t, api) => {
    const W = 32, B = 'ACGT', REF = Array.from({ length: W }, (_, i) => 'GATTACAGGCTTACGATCCGATAGCTTGACCA'[i]), SNP = { 9: 'T', 22: 'C' }, COL = { A: '--ok', C: '--blue', G: '--acc', T: '--ng' }; let d = 4, e = 6, sd = 1; const view = h('div');
    el.append(slider(t('d'), 1, 30, 1, d, v => t('kai', { n: v }), v => { d = +v; draw(1); }).el, slider(t('e'), 0, 15, 1, e, v => t('pc', { n: v }), v => { e = +v; draw(1); }).el, view);
    function draw(u) {
      const R = rng(100 + sd), M = Array.from({ length: 30 }, () => REF.map((c, i) => { const tr = SNP[i] || c, a = R(), b = R(); return a < e / 100 ? B[(B.indexOf(tr) + 1 + Math.floor(b * 3)) % 4] : tr; })).slice(0, d), call = REF.map((c, i) => { const n = {}; M.forEach(r => { n[r[i]] = (n[r[i]] || 0) + 1; }); let k = c; Object.keys(n).forEach(x => { if (n[x] > (n[k] || 0)) k = x; }); return k; }), bad = call.filter((c, i) => c !== (SNP[i] || REF[i])).length, diff = call.filter((c, i) => c !== REF[i]).length;
      const cw = 14.6, rh = 9, g = svg(480, 84 + 30 * rh, { 'aria-label': t('aria') }), X = i => 7 + i * cw; Object.keys(SNP).forEach(i => g.append(txt(X(+i) + cw / 2, 14, '▼', 'm s'))); REF.forEach((c, i) => g.append(txt(X(i) + cw / 2, 32, c, 'm s mono')));
      M.forEach((r, y) => r.forEach((c, i) => { const df = c !== REF[i]; g.append(s('rect', { x: X(i) + .6, y: 40 + y * rh, width: cw - 1.2, height: rh - 1.2, rx: 1.5, style: df ? `fill:var(${COL[c]})` : 'fill:var(--soft)' })); }));
      const y0 = 40 + d * rh + 6; call.forEach((c, i) => { const df = c !== REF[i]; if (df) g.append(s('rect', { x: X(i), y: y0, width: cw, height: 20, rx: 3, style: `fill:var(${SNP[i] === c ? '--okbg' : '--ngbg'});stroke:var(${SNP[i] === c ? '--ok' : '--ng'});stroke-width:1.6` })); g.append(txt(X(i) + cw / 2, y0 + 15, c, 'm s mono' + (df ? ' b' : ''))); });
      view.replaceChildren(g, h('div', { class: 'row' }, btn(t('nw'), () => { sd++; draw(1); }, 'sm')), h('div', { class: 'read' }, rd(t('f'), t('ka', { n: diff })), rd(t('t'), t('tr')), rd(t('hi'), t('ka', { n: bad }), bad ? 'ng' : 'ok')), msg(t(bad ? 'm0' : d < 8 && e ? 'm2' : 'm1'))); if (!u) return; if (d === 1 && bad) api.done(0); if (e >= 5 && !bad && d >= 8) api.done(1);
    }
    draw();
  });
})();
