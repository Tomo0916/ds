/* 講座「いちばん近い店の、なわばり」 */
(() => {
  const { add, h, s, svg, txt, line, path, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, m);
  const W = 100, H = 62, BOX = [[0, 0], [W, 0], [W, H], [0, H]];
  // なわばり：四角から、ほかの点とのまん中の線で、切り取っていく
  const cell = (P, i) => { let C = BOX; const [x, y] = P[i]; P.forEach(([X0, Y], j) => { if (j === i || !C.length) return; const X = X0 === x && Y === y ? X0 + (j > i ? .01 : -.01) : X0; const mx = (x + X) / 2, my = (y + Y) / 2, dx = X - x, dy = Y - y, f = p => (p[0] - mx) * dx + (p[1] - my) * dy, o = []; C.forEach((p, k) => { const q = C[(k + 1) % C.length], a = f(p), b = f(q); if (a <= 0) o.push(p); if ((a < 0 && b > 0) || (a > 0 && b < 0)) { const t = a / (a - b); o.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } }); C = o; }); return C; };
  const area = C => Math.abs(C.reduce((q, p, i) => { const n = C[(i + 1) % C.length]; return q + p[0] * n[1] - n[0] * p[1]; }, 0)) / 2, cen = C => { let a = 0, x = 0, y = 0; C.forEach((p, i) => { const n = C[(i + 1) % C.length], z = p[0] * n[1] - n[0] * p[1]; a += z; x += (p[0] + n[0]) * z; y += (p[1] + n[1]) * z; }); return [x / (3 * a), y / (3 * a)]; }, dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), near = (P, q) => Math.min(...P.map(p => dist(p, q)));
  const far = P => { let b = [0, 0, 0]; P.forEach((_, i) => cell(P, i).forEach(v => { const d = dist(P[i], v); if (d > b[0] + 1e-9) b = [d, v[0], v[1]]; })); return b; };
  const S = 4.56, X = x => 12 + x * S, Y = y => 8 + y * S, poly = (C, c, a) => s('polygon', { points: C.map(p => X(p[0]).toFixed(1) + ',' + Y(p[1]).toFixed(1)).join(' '), class: c, ...a }), tap = (g, on) => { g.style.cursor = 'pointer'; g.addEventListener('click', e => { const b = g.getBoundingClientRect(); if (!b.width) return; on(Math.max(1, Math.min(99, ((e.clientX - b.left) / b.width * 480 - 12) / S)), Math.max(1, Math.min(61, ((e.clientY - b.top) / b.width * 480 - 8) / S))); }); };

  const SHOP = [[14, 12], [36, 8], [88, 14], [16, 50], [50, 54], [84, 52]];
  add('vrshop', (el, t, api) => {
    let q = [30, 30], u = 0, busy = 0; const view = h('div'), sx = slider(t('yoko'), 1, 99, 1, q[0], v => v, v => { if (busy) return; q[0] = +v; u = 1; draw(); }), sy = slider(t('tate'), 1, 61, 1, q[1], v => v, v => { if (busy) return; q[1] = +v; u = 1; draw(); }); el.append(view, sx.el, sy.el); const base = SHOP.map((_, i) => area(cell(SHOP, i)));
    function draw() {
      const P = [...SHOP, q], C = P.map((_, i) => cell(P, i)), A = C.map(area), g = svg(480, 300, { 'data-fit': 1, 'aria-label': t('aria') }); C.forEach((c, i) => g.append(poly(c, i === 6 ? 'fa' : 'fs', { opacity: i === 6 ? .38 : .1 }), poly(c, '', { style: 'fill:none;stroke:var(--ink2);stroke-width:1.6' }))); P.forEach((p, i) => { const L = i < 6 ? (base[i] - A[i]) / base[i] : 0; g.append(s('circle', { cx: X(p[0]), cy: Y(p[1]), r: i === 6 ? 8 : 6, class: i === 6 ? 'fa' : 'fb', style: 'stroke:var(--bg);stroke-width:2' })); if (L > .005) g.append(txt(X(p[0]), Y(p[1]) + 20, '−' + Math.round(L * 100) + '%', 'm s')); }); tap(g, (x, y) => { q = [x, y]; u = 1; busy = 1; sx.set(Math.round(x)); sy.set(Math.round(y)); busy = 0; draw(); });
      const a = A[6] / (W * H) * 100, nb = A.slice(0, 6).filter((v, i) => v < base[i] - .5).length; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('hirosa'), t('pct', { n: a.toFixed(1) }), a >= 16.5 ? 'ok' : ''), rd(t('tonari'), t('ken', { n: nb }))), msg(t(a < 6 ? 's_semai' : a < 11 ? 's_futsu' : a < 16.5 ? 's_hiroi' : 's_saikou'))); view.dataset.v = [q.map(Math.round).join('/'), a.toFixed(1), nb].join(); if (!u) return; if (a < 6) api.done(0); if (a >= 16.5) api.done(1);
    }
    draw();
  });

  const HOS = [[14, 14], [40, 8], [68, 16], [93, 12], [90, 48], [10, 46], [66, 56]];
  add('vrhole', (el, t, api) => {
    let q = null, hint = 0, u = 0, busy = 0; const f0 = far(HOS), view = h('div'), sx = slider(t('yoko'), 1, 99, 1, 50, v => v, v => { if (busy) return; q = [+v, q ? q[1] : 31]; u = 1; draw(); }), sy = slider(t('tate'), 1, 61, 1, 31, v => v, v => { if (busy) return; q = [q ? q[0] : 50, +v]; u = 1; draw(); }); el.append(view, sx.el, sy.el); let best = 99; for (let x = 1; x < 100; x++) for (let y = 1; y < 62; y++) best = Math.min(best, far([...HOS, [x, y]])[0]);
    function draw() {
      const P = q ? [...HOS, q] : HOS, f = far(P), g = svg(480, 300, { 'data-fit': 1, 'aria-label': t('aria') }); P.forEach((_, i) => g.append(poly(cell(P, i), '', { style: 'fill:none;stroke:var(--ink2);stroke-width:1.4', opacity: hint ? 1 : .35 }))); g.append(s('rect', { x: X(0), y: Y(0), width: W * S, height: H * S, class: 'ln', style: 'fill:none' })); if (hint) { const V = {}; P.forEach((p, i) => cell(P, i).forEach(v => { V[v.map(z => z.toFixed(1)).join()] = [v, dist(p, v)]; })); Object.values(V).forEach(([v, d]) => g.append(s('circle', { cx: X(v[0]), cy: Y(v[1]), r: 3 + d / 6, class: 'fg', opacity: .8 }))); } const cp = 'c' + Math.floor(f[1] * 7); g.append(s('circle', { cx: X(f[1]), cy: Y(f[2]), r: f[0] * S, style: 'fill:none;stroke:var(--ng);stroke-width:2;stroke-dasharray:5 5' }), path(`M${X(f[1]) - 7} ${Y(f[2]) - 7}l14 14m0 -14l-14 14`, 'lnr', { style: 'stroke-width:3.4;fill:none' })); void cp; P.forEach((p, i) => g.append(s('circle', { cx: X(p[0]), cy: Y(p[1]), r: i === HOS.length ? 9 : 7, class: i === HOS.length ? 'fa' : 'fb', style: 'stroke:var(--bg);stroke-width:2' }))); tap(g, (x, y) => { q = [x, y]; u = 1; busy = 1; sx.set(Math.round(x)); sy.set(Math.round(y)); busy = 0; draw(); });
      const km = d => (d / 10).toFixed(1), ok = q && f[0] <= best + 1.2; view.replaceChildren(g, h('div', { class: 'row' }, btn(t(hint ? 'kakusu' : 'miseru'), () => { hint ^= 1; u = 1; draw(); }), btn(t('kesu'), () => { q = null; draw(); })), h('div', { class: 'read' }, rd(t('tooi'), t('km', { n: km(f[0]) }), ok ? 'ok' : q ? '' : 'bad'), rd(t('mae'), t('km', { n: km(f0[0]) }))), msg(t(!q ? 's_0' : ok ? 's_yoi' : f[0] > f0[0] - .3 ? 's_kawaranai' : 's_sukoshi'))); view.dataset.v = [q ? q.map(Math.round).join('/') : '', f[0].toFixed(1), best.toFixed(1), hint].join(); if (!u) return; if (hint) api.done(0); if (ok) api.done(1);
    }
    draw();
  });

  add('vrlloyd', (el, t, api) => {
    let P, n = 0, sd = 4, u = 0; const N = 36, view = h('div'), reset = () => { const r = rng(sd * 37); P = Array.from({ length: N }, () => [r() * 96 + 2, r() * 58 + 2]); n = 0; }; reset(); el.append(view); const step = () => { P = P.map((_, i) => cen(cell(P, i))); n++; };
    function draw() {
      const C = P.map((_, i) => cell(P, i)), A = C.map(area), m = W * H / N, sp = Math.sqrt(A.reduce((q, a) => q + (a - m) ** 2, 0) / N) / m * 100, mn = Math.min(...P.map((p, i) => near(P.filter((_, j) => j !== i), p))), g = svg(480, 300, { 'data-fit': 1, 'aria-label': t('aria') }); C.forEach((c, i) => { const z = Math.max(-1, Math.min(1, (A[i] - m) / m)); g.append(poly(c, z > 0 ? 'fa' : 'fb', { opacity: (.06 + Math.abs(z) * .5).toFixed(2) }), poly(c, '', { style: 'fill:none;stroke:var(--ink2);stroke-width:1.2' })); }); P.forEach(p => g.append(s('circle', { cx: X(p[0]), cy: Y(p[1]), r: 3.6, class: 'fk' })));
      view.replaceChildren(g, h('div', { class: 'row' }, btn(t('ikkai'), () => { u = 1; step(); draw(); }, 'pri'), btn(t('nijukkai'), () => { u = 1; for (let i = 0; i < 20; i++) step(); draw(); }), btn(t('hajime'), () => { sd++; reset(); draw(); })), h('div', { class: 'read' }, rd(t('kaisu'), t('kai', { n })), rd(t('bara'), t('pct', { n: Math.round(sp) }), sp < 15 ? 'ok' : ''), rd(t('chikai'), mn.toFixed(1))), msg(t(!n ? 's_0' : sp < 15 ? 's_yoi' : 's_tochu'))); view.dataset.v = [n, sp.toFixed(0), mn.toFixed(1)].join(); if (!u) return; if (n === 1) api.done(0); if (sp < 15) api.done(1);
    }
    draw();
  });
})();
