/* 単元「図形を計算する」 */
(() => {
  const { add, h, s, svg, txt, arrow, pick, slider, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x);
  const turn = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]), U = 20, W = 24, H = 14, X = v => v * U, Y = v => (H - v) * U, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const field = (label, on) => { const g = svg(480, 280, { 'aria-label': label }); g.style.cursor = 'crosshair'; g.style.touchAction = 'manipulation'; g.addEventListener('click', e => { const r = g.getBoundingClientRect(); if (r.width) on((e.clientX - r.left) / r.width * W, H - (e.clientY - r.top) / r.height * H); }); return g; };
  const dots = g => { for (let x = 1; x < W; x++) for (let y = 1; y < H; y++) g.append(s('circle', { cx: X(x), cy: Y(y), r: 1, style: 'fill:var(--line)' })); g.append(s('rect', { x: 1, y: 1, width: 478, height: 278, rx: 8, style: 'fill:none;stroke:var(--line)' })); };
  const dot = (p, r, c, e) => s('circle', { cx: X(p[0]), cy: Y(p[1]), r, style: `fill:var(${c});stroke:var(--ink);stroke-width:1.5;${e || ''}` });

  add('crossp', (el, t, api) => {
    const A = [4, 3], B = [16, 7]; let c = [9, 11]; const seen = new Set(), view = h('div'), put = (x, y) => { x = clamp(Math.round(x), 1, 23); y = clamp(Math.round(y), 1, 13); SX.set(x); SY.set(y); c = [x, y]; draw(1); };
    const SX = slider(t('x'), 1, 23, 1, 9, String, v => { c = [v, c[1]]; draw(1); }), SY = slider(t('y'), 1, 13, 1, 11, String, v => { c = [c[0], v]; draw(1); }); el.append(SX.el, SY.el, view);
    function draw(u) {
      const v = turn(A, B, c), k = v > 0 ? '--ok' : v < 0 ? '--ng' : '--acc', g = field(t('aria'), put); dots(g);
      g.append(s('polygon', { points: [A, B, c].map(p => X(p[0]) + ',' + Y(p[1])).join(' '), style: `fill:var(${v > 0 ? '--okbg' : v < 0 ? '--ngbg' : '--accsoft'});stroke:var(${k});stroke-width:1.5;stroke-dasharray:5 4;opacity:.9` }), arrow(X(A[0]), Y(A[1]), X(B[0]), Y(B[1]), 'lna'), dot(A, 6, '--blue'), dot(B, 6, '--blue'), txt(X(A[0]) - 16, Y(A[1]) + 18, 'A', 'b l'), txt(X(B[0]) + 10, Y(B[1]) + 18, 'B', 'b l'));
      const x = X(c[0]), y = Y(c[1]); g.append(s('path', { d: `M${x} ${y} V${y - 30} L${x + 22} ${y - 22} L${x} ${y - 14}`, style: `fill:var(${k});stroke:var(--ink);stroke-width:1.6` }), dot(c, 4, k), txt(x + (x > 440 ? -14 : 8), y + 18, 'C', 'b l'));
      view.replaceChildren(h('div', { class: 'read' }, rd(t('v'), (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v) + '（' + t(v > 0 ? 'l' : v < 0 ? 'r' : 'z') + '）', v > 0 ? 'ok' : v < 0 ? 'ng' : ''), rd(t('a'), String(Math.abs(v) / 2))), g, msg(t(v > 0 ? 'm1' : v < 0 ? 'm2' : 'm3'))); if (!u) return; seen.add(Math.sign(v)); if (seen.has(1) && seen.has(-1)) api.done(0); if (!v) api.done(1);
    }
    draw();
  });

  const star = Array.from({ length: 14 }, (_, i) => { const a = Math.PI / 2 + i * Math.PI / 7, r = i % 2 ? 2.7 : 6.4; return [12 + r * 1.5 * Math.cos(a), 7 + r * Math.sin(a)]; });
  const SH = [[[[3, 1], [20, 1], [20, 13], [15, 13], [15, 5], [8, 5], [8, 13], [3, 13]]], [star], [[[2, 1], [21, 1], [21, 13], [2, 13], [2, 4], [17, 4], [17, 10], [6, 10], [6, 7], [13, 7], [13, 8], [8, 8], [8, 9], [15, 9], [15, 6], [4, 6], [4, 11], [19, 11], [19, 3], [2, 3]]], [[[3, 2], [20, 1], [22, 11], [12, 13], [2, 11]], [[8, 5], [15, 5], [15, 9], [8, 9]]]];
  add('inpoly', (el, t, api) => {
    let k = 0, p = [5.25, 9.25]; const view = h('div'), q = v => Math.floor(v * 2) / 2 + .25, put = (x, y) => { p = [clamp(q(x), .25, 23.25), clamp(q(y), .25, 13.25)]; SX.set(p[0] * 2 - .5); SY.set(p[1] * 2 - .5); draw(1); };
    const f = v => String(v / 2), SX = slider(t('x'), 0, 46, 1, 10, f, v => { p = [v / 2 + .25, p[1]]; draw(1); }), SY = slider(t('y'), 0, 26, 1, 18, f, v => { p = [p[0], v / 2 + .25]; draw(1); }); el.append(row(t('s'), pick([0, 1, 2, 3].map(i => [i, t('s' + i)]), 0, v => { k = v; draw(); }).el), SX.el, SY.el, view);
    function draw(u) {
      const g = field(t('aria'), put), hit = []; dots(g); SH[k].forEach(P => P.forEach((b, i) => { const a = P[(i || P.length) - 1]; if ((a[1] > p[1]) !== (b[1] > p[1])) { const x = a[0] + (p[1] - a[1]) / (b[1] - a[1]) * (b[0] - a[0]); if (x > p[0]) hit.push(x); } })); hit.sort((a, b) => a - b); const n = hit.length, inn = n % 2 === 1;
      g.append(s('path', { d: SH[k].map(P => 'M' + P.map(a => X(a[0]).toFixed(1) + ' ' + Y(a[1]).toFixed(1)).join('L') + 'Z').join(''), 'fill-rule': 'evenodd', style: 'fill:var(--bluesoft);stroke:var(--blue);stroke-width:2.5;stroke-linejoin:round' }), s('line', { x1: X(p[0]), x2: 478, y1: Y(p[1]), y2: Y(p[1]), style: 'stroke:var(--acc);stroke-width:2.5;stroke-dasharray:7 4' }));
      hit.forEach((x, i) => g.append(s('circle', { cx: X(x), cy: Y(p[1]), r: 10, style: 'fill:var(--card);stroke:var(--acc);stroke-width:2.2' }), txt(X(x), Y(p[1]) + 5, String(i + 1), 'm b s'))); g.append(dot(p, 8, inn ? '--ok' : '--ng'));
      view.replaceChildren(h('div', { class: 'read' }, rd(t('n'), t('nn', { n })), rd('', t(inn ? 'in' : 'out'), inn ? 'ok' : 'ng')), g, msg(t(inn ? 'm1' : 'm0', { n }))); if (!u) return; if (n >= 3 && inn) api.done(0); if (n >= 2 && !inn) api.done(1); if (k === 3 && !inn && p[0] > 8 && p[0] < 15 && p[1] > 5 && p[1] < 9) api.done(2);
    }
    draw();
  });

  add('hull', (el, t, api) => {
    let n = 14, sd = 3, P, S, back, i, path, low, cnt, out, note, fin; const view = h('div');
    const reset = () => { const r = rng(sd * 97 + n); P = []; while (P.length < n) { const a = r() * 6.283, q = Math.sqrt(r()), p = [12 + q * 10.4 * Math.cos(a), 7 + q * 5.7 * Math.sin(a)]; if (P.every(o => Math.hypot(o[0] - p[0], o[1] - p[1]) > (n > 30 ? .7 : 1.2)) || r() < .01) P.push(p); } S = [...P].sort((a, b) => a[0] - b[0] || a[1] - b[1]); back = false; i = 0; path = []; low = []; cnt = 0; out = new Set(); note = 's'; fin = false; };
    const step = () => { if (fin) return; const seq = back ? [...S].reverse() : S; if (!path.length) { path = [seq[0], seq[1]]; i = 2; note = 'm4'; return; } if (i >= seq.length) { if (!back) { low = path; path = []; back = true; note = 'm3'; } else { low = [...low.slice(0, -1), ...path.slice(0, -1)]; path = []; fin = true; note = 'fin'; api.done(1); if (n >= 40) api.done(2); } return; } const p = seq[i], two = path.length >= 2; if (two) { cnt++; if (turn(path[path.length - 2], path[path.length - 1], p) <= 0) { out.add(path.pop()); note = 'm2'; api.done(0); return; } } path.push(p); i++; note = two ? 'm1' : 'm4'; };
    el.append(slider(t('n'), 6, 60, 2, 14, v => t('nn', { n: v }), v => { n = v; reset(); draw(); }).el, h('div', { class: 'row' }, btn(t('nx'), () => { step(); draw(); }, 'primary'), btn(t('en'), () => { while (!fin) step(); draw(); }), btn(t('re'), () => { sd++; reset(); draw(); }, 'sm')), view); reset();
    function draw() {
      const g = svg(480, 280, { 'aria-label': t('aria') }), L = (Q, c, w, z) => Q.length > 1 && g.append(s(z ? 'polygon' : 'polyline', { points: Q.map(p => X(p[0]).toFixed(1) + ',' + Y(p[1]).toFixed(1)).join(' '), style: `fill:${z ? 'var(--okbg)' : 'none'};stroke:var(${c});stroke-width:${w};stroke-linejoin:round` })); g.append(s('rect', { x: 1, y: 1, width: 478, height: 278, rx: 8, style: 'fill:none;stroke:var(--line)' }));
      L(low, '--ok', 3.5, fin); L(path, '--acc', 3.5); const seq = back ? [...S].reverse() : S, on = new Set([...path, ...low]); if (!fin && path.length && i < seq.length) g.append(s('line', { x1: X(path[path.length - 1][0]), y1: Y(path[path.length - 1][1]), x2: X(seq[i][0]), y2: Y(seq[i][1]), style: 'stroke:var(--acc);stroke-width:1.8;stroke-dasharray:5 4' }));
      P.forEach(p => g.append(dot(p, n > 30 ? 4.5 : 6, on.has(p) ? (fin || low.includes(p) ? '--ok' : '--acc') : out.has(p) ? '--ng' : '--blue')));
      view.replaceChildren(h('div', { class: 'read' }, rd(t('c'), t('cn', { n: cnt })), ...(fin ? [rd(t('k'), t('kn', { n: low.length }), 'ok')] : [])), g, msg(t(note)));
    }
    draw();
  });
})();
