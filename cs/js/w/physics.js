/* 技術の紹介「ゲームの物理」 */
(() => {
  const { add, h, s, svg, txt, line, path, pick, slider, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x);
  const nf = v => { v = v >= 1000 ? Math.round(v) : +v.toFixed(v < 10 ? 2 : 0); return v >= 1e8 ? Math.round(v / 1e8) + '億' : v >= 1e4 ? Math.round(v / 1e4) + '万' : v.toLocaleString('ja-JP'); };

  add('springint', (el, t, api) => {
    let m = 0, f = 60; const view = h('div'), seen = {};
    el.append(row(t('m'), pick([[0, t('m0')], [1, t('m1')]], 0, v => { m = v; draw(); }).el), row(t('f'), pick([30, 60, 120, 240].map(x => [x, t('fk', { n: x })]), 60, v => { f = v; draw(); }).el), view);
    function draw() {
      const dt = 1 / f; let x = 1, v = 0; const P = [[0, 1]]; for (let i = 1; i <= 5 * f; i++) { if (m) { v -= 100 * x * dt; x += v * dt; } else [x, v] = [x + v * dt, v - 100 * x * dt]; P.push([i * dt, x]); } const e = (v * v / 2 + 50 * x * x) / 50, S = svg(480, 230, { 'aria-label': t('aria') }), X = a => 10 + a * 92.4, Y = b => 105 - Math.max(-3.3, Math.min(3.3, b)) * 30;
      S.append(line(10, 105, 472, 105, 'lns')); const ex = []; for (let i = 0; i <= 500; i++) ex.push([i / 100, Math.cos(i / 10)]); const d = Q => 'M' + Q.map(([a, b]) => `${X(a).toFixed(1)},${Y(b).toFixed(1)}`).join('L'), a = path(d(ex), 'ln'), b = path(d(P), 'ln ' + (m ? 'lng' : 'lnr')); a.style.cssText = 'opacity:.3;stroke-width:5'; b.style.strokeWidth = 2; S.append(a, b, txt(472, 226, t('ax'), 'e s'));
      if (!m && e >= 100) { api.done(0); seen[f] = 1; } if (m && seen[f]) api.done(1); view.replaceChildren(h('div', { class: 'read' }, rd(t('e'), t('x', { n: nf(e) }), e > 1.5 ? 'ng' : 'ok')), S, msg(t(m ? 's1' : e < 100 ? 's2' : 's0')));
    }
    draw();
  });

  add('tunnel', (el, t, api) => {
    let sp = 20, f = 60, w = 20, how = 0, thru = 0; const view = h('div');
    el.append(slider(t('sp'), 5, 300, 5, sp, v => t('ms', { n: v }), v => { sp = v; draw(); }).el, slider(t('w'), 5, 100, 5, w, v => t('cm', { n: v }), v => { w = v; draw(); }).el, row(t('f'), pick([30, 60, 120, 240].map(x => [x, t('fk', { n: x })]), 60, v => { f = v; draw(); }).el), row(t('how'), pick([[0, t('h0')], [1, t('h1')]], 0, v => { how = v; draw(); }).el), view);
    function draw() {
      const st = sp / f, r = .1, W = 3.5, hw = w / 200, S = svg(480, 120, { 'aria-label': t('aria') }), X = a => 10 + a * 78; let x = .3, hit = -1; const P = [x]; for (let i = 0; i < 400 && x < 7; i++) { const nx = x + st; if (how && x + r <= W - hw && nx + r >= W - hw) { P.push(hit = W - hw - r); break; } x = nx; P.push(x); if (Math.abs(x - W) < hw + r) { hit = x; break; } }
      S.append(line(4, 92, 476, 92, 'ln'), s('rect', { x: X(W - hw), y: 14, width: Math.max(3, hw * 156), height: 78, style: `fill:var(${hit >= 0 ? '--ok' : '--ng'});opacity:.55` })); if (how) S.append(line(X(.3), 58, X(hit >= 0 ? hit : 6), 58, 'ln lna')); let last = -9; P.forEach((p, i) => { if (p > 6) return; if (P.length > 30 && X(p) - last < 5 && i < P.length - 2) return; last = X(p); S.append(s('circle', { cx: X(p), cy: 58, r: 7.8, style: `fill:var(${p === hit ? '--ok' : '--acc'});fill-opacity:${p === hit ? 1 : .55};stroke:var(--line)` })); });
      const sure = st < 2 * (hw + r); if (hit < 0) { api.done(0); thru = sp; } if (!how && sure && thru === sp) api.done(1); if (how && sp === 300) api.done(2);
      view.replaceChildren(h('div', { class: 'read' }, rd(t('st'), t('m', { n: st.toFixed(2) })), rd(t('r'), t(hit >= 0 ? 'r1' : 'r0'), hit >= 0 ? 'ok' : 'ng')), S, msg(t(how ? 's2' : hit < 0 ? 's0' : sure ? 's1' : 's3')));
    }
    draw();
  });

  add('sat', (el, t, api) => {
    let a = 0, bx = 306, tried = false; const view = h('div'), Q = (cx, cy, w, hh, d) => { const c = Math.cos(d * Math.PI / 180), z = Math.sin(d * Math.PI / 180); return [[-w, -hh], [w, -hh], [w, hh], [-w, hh]].map(([x, y]) => [cx + x * c - y * z, cy + x * z + y * c]); }, A = Q(178, 158, 62, 34, 20), ED = [20, 75, 110, 165];
    const pr = (P, d) => { const u = [-Math.sin(d * Math.PI / 180), Math.cos(d * Math.PI / 180)], v = P.map(p => (p[0] - 240) * u[0] + (p[1] - 146) * u[1]); return [Math.min(...v), Math.max(...v), u]; }, gap = d => { const [p, q] = pr(A, d), [r, z] = pr(B(), d); return Math.max(r - q, p - z); }, B = () => Q(bx, 128, 50, 36, -15);
    const sa = slider(t('a'), 0, 179, 1, a, v => t('deg', { n: v }), v => { a = v; tried = false; draw(1); }); el.append(sa.el, slider(t('x'), 200, 360, 1, bx, v => String(v - 200), v => { bx = v; tried = false; draw(); }).el, h('div', { class: 'row' }, btn(t('btn'), () => { a = ED.reduce((m, d) => gap(d) > gap(m) ? d : m); sa.set(a); tried = true; draw(); }, 'primary')), view);
    function draw(rot) {
      const S = svg(480, 292, { 'aria-label': t('aria') }), b = B(), g = gap(a), ld = [Math.cos(a * Math.PI / 180), Math.sin(a * Math.PI / 180)], sg = ld[1] < .01 && ld[0] < 0 ? -1 : 1, off = 126, pt = (v, u, o) => [240 + v * u[0] + ld[0] * o * sg, 146 + v * u[1] + ld[1] * o * sg]; const [, , u] = pr(A, a); S.append(line(...pt(-150, u, off), ...pt(150, u, off), 'lns'));
      [[A, '--ink', 0], [b, '--blue', 7]].forEach(([P, c, o]) => { const [lo, hi] = pr(P, a); P.forEach(p => { const v = (p[0] - 240) * u[0] + (p[1] - 146) * u[1]; if (Math.abs(v - lo) < .01 || Math.abs(v - hi) < .01) { const l = line(...p, ...pt(v, u, off + o), 'ln dash'); l.style.opacity = .5; S.append(l); } }); S.append(s('path', { d: 'M' + P.map(p => p.join(',')).join('L') + 'Z', style: `fill:var(${c});fill-opacity:.3;stroke:var(${c});stroke-width:2` })); const k = line(...pt(lo, u, off + o), ...pt(hi, u, off + o), 'ln'); k.style.cssText = `stroke:var(${c});stroke-width:6`; S.append(k); });
      const all = ED.every(d => gap(d) <= 0); if (rot && g > 0) api.done(0); if (tried && all) api.done(1); view.replaceChildren(h('div', { class: 'read' }, rd(t('gap'), g > 0 ? g.toFixed(0) : '−' + (-g).toFixed(0), g > 0 ? 'ok' : 'ng')), S, msg(t(tried ? all ? 's2' : 's3' : g > 0 ? 's0' : 's1', { n: a })));
    }
    draw();
  });

  add('broad', (el, t, api) => {
    let n = 80, m = 0, c = 1; const R = rng(11), PT = Array.from({ length: 400 }, () => [6 + R() * 468, 6 + R() * 288]), view = h('div'), seen = {}, r = 4; const cs = slider(t('c'), 1, 12, 1, c, v => t('ck', { n: v }), v => { c = v; draw(); });
    el.append(slider(t('n'), 10, 400, 10, n, v => t('k', { n: v }), v => { n = v; draw(); }).el, row(t('m'), pick([[0, t('m0')], [1, t('m1')]], 0, v => { m = v; draw(); }).el), cs.el, view);
    function draw() {
      cs.el.style.opacity = m ? 1 : .35; const P = PT.slice(0, n), Z = c * r * 2, G = P.map(([x, y]) => [(x / Z) | 0, (y / Z) | 0]), S = svg(480, 300, { 'aria-label': t('aria') }), hit = new Set(); let cnt = 0, hp = 0, d = '', dr = 0; S.append(s('rect', { x: 0, y: 0, width: 480, height: 300, rx: 6, style: 'fill:var(--soft)' })); if (m) { let q = ''; for (let x = Z; x < 480; x += Z) q += `M${x},0V300`; for (let y = Z; y < 300; y += Z) q += `M0,${y}H480`; const l = path(q, 'lns'); l.style.opacity = c < 2 ? .35 : .8; S.append(l); }
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { if (m && (Math.abs(G[i][0] - G[j][0]) > 1 || Math.abs(G[i][1] - G[j][1]) > 1)) continue; cnt++; const o = Math.hypot(P[i][0] - P[j][0], P[i][1] - P[j][1]) < 2 * r; if (o) { hp++; hit.add(i).add(j); } if (dr < 4000) { dr++; d += `M${P[i].map(v => v.toFixed(0))}L${P[j].map(v => v.toFixed(0))}`; } }
      if (d) { const l = path(d, 'ln lnb'); l.style.cssText = `stroke-width:1;opacity:${cnt > 1500 ? .12 : cnt > 300 ? .3 : .7}`; S.append(l); } P.forEach(([x, y], i) => S.append(s('circle', { cx: x, cy: y, r, style: `fill:var(${hit.has(i) ? '--ng' : '--ink'})` })));
      if (n === 400) { seen[m] = 1; if (seen[0] && seen[1]) api.done(0); } if (m && c >= 5) api.done(1); view.replaceChildren(h('div', { class: 'read' }, rd(t('cnt'), t('gr', { n: cnt.toLocaleString('ja-JP') }), m ? 'ok' : 'ng'), rd(t('hit'), t('gr', { n: hp }))), S, msg(t(!m ? 's0' : c >= 4 ? 's2' : 's1')));
    }
    draw();
  });

  add('stack', (el, t, api) => {
    let n = 8, it = 4, wm = false; const view = h('div'), cb = h('input', { type: 'checkbox', onchange: () => { wm = cb.checked; draw(); } });
    el.append(slider(t('n'), 2, 12, 1, n, v => t('k', { n: v }), v => { n = v; draw(); }).el, slider(t('it'), 1, 60, 1, it, v => t('ik', { n: v }), v => { it = v; draw(); }).el, h('label', { style: 'display:flex;gap:10px;align-items:flex-start;margin:.7em 0;cursor:pointer' }, cb, h('span', {}, t('wm'))), view);
    function sim() { const dt = 1 / 60, y = Array.from({ length: n }, (_, i) => i), v = Array(n).fill(0); let L = Array(n).fill(0); for (let k = 0; k < 120; k++) { for (let i = 0; i < n; i++) v[i] -= 9.8 * dt; if (!wm) L.fill(0); else L.forEach((l, i) => { v[i] += l; if (i) v[i - 1] -= l; }); const sep = y.map((q, i) => i ? q - y[i - 1] - 1 : q), bias = sep.map(z => z > 0 ? -z / dt : .05 / dt * Math.max(0, -z - .005)); for (let q = 0; q < it; q++) for (let i = 0; i < n; i++) { const rel = v[i] - (i ? v[i - 1] : 0), o = L[i]; L[i] = Math.max(0, o + (bias[i] - rel) * (i ? .5 : 1)); const dl = L[i] - o; v[i] += dl; if (i) v[i - 1] -= dl; } for (let i = 0; i < n; i++) y[i] += v[i] * dt; } return y; }
    function draw() {
      const y = sim(), S = svg(480, 290, { 'aria-label': t('aria') }), H = 21.5, Y = q => 272 - q * H, sk = Math.max(0, n - 1 - y[n - 1]); S.append(line(120, 272, 360, 272, 'ln')); y.forEach((q, i) => S.append(s('rect', { x: 190 + (i % 2) * 5, y: Y(q) - H, width: 95, height: H, rx: 2, style: `fill:var(${i % 2 ? '--bluesoft' : '--accsoft'});fill-opacity:.85;stroke:var(${i % 2 ? '--blue' : '--acc'});stroke-width:1.5` }))); S.append(line(130, Y(n), 350, Y(n), 'ln dash'));
      if (sk > 1) api.done(0); if (n >= 8 && !wm && sk < .3) api.done(1); if (n >= 8 && wm && it <= 3 && sk < .3) api.done(2); view.replaceChildren(h('div', { class: 'read' }, rd(t('sk'), t('pc', { n: sk.toFixed(2) }), sk < .3 ? 'ok' : 'ng')), S, msg(t(sk >= .3 ? 's0' : wm ? 's2' : 's1')));
    }
    draw();
  });
})();
