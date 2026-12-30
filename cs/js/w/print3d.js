/* 技術の紹介「3Dプリンタ」 */
(() => {
  const { add, h, s, svg, txt, pick, slider } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x);

  /* 高さごとの輪をつないで、三角形の集まりを作る */
  const ringed = (K, m, f) => { const P = [], T = []; for (let k = 0; k <= K; k++) for (let i = 0; i < m; i++) P.push(f(k / K, i / m * 2 * Math.PI)); const id = (k, i) => k * m + i % m; for (let k = 0; k < K; k++) for (let i = 0; i < m; i++) T.push([id(k, i), id(k, i + 1), id(k + 1, i + 1)], [id(k, i), id(k + 1, i + 1), id(k + 1, i)]); [0, K].forEach(k => { const z = P[id(k, 0)][2], c = P.push([0, 0, z]) - 1; for (let i = 0; i < m; i++) T.push(k ? [c, id(k, i), id(k, i + 1)] : [c, id(k, i + 1), id(k, i)]); }); return T.map(t => t.map(q => P[q])); };
  const turn = (K, m, R) => ringed(K, m, (u, a) => { const r = R(u); return [r * Math.cos(a), r * Math.sin(a), u * 30]; });
  const MODEL = [() => turn(14, 20, u => 7 + 3.6 * Math.sin(u * 5.4 - .4) + u * 1.5), () => ringed(14, 8, (u, a) => { const q = a + u * Math.PI / 2, k = Math.round(a / (Math.PI / 4)), r = k % 2 ? 11.5 : 11.5 * Math.SQRT1_2; return [r * Math.cos(q), r * Math.sin(q), u * 30]; }), () => turn(15, 20, u => u < .585 ? 3.2 : 3.2 + Math.sqrt(Math.max(0, 1 - ((u - .66) / .345) ** 2)) * 9.2)];
  add('slice3', (el, t, api) => {
    let m = 0, z = 12.3, th = .2, T, tri, lo = 99, hi = 0; const seen = new Set(), g = svg(480, 268, { 'aria-label': t('aria') }), G = s('g'), O = s('g'), read = h('div', { class: 'read' }), out = h('div'); g.append(G, O);
    const pr = ([x, y, h0]) => { const c = Math.cos(.5), q = Math.sin(.5), X = x * c - y * q, Y = x * q + y * c; return [122 + X * 7.2, 232 - h0 * 6.6 + Y * 2.3, Y]; };
    el.append(row(t('m'), pick([0, 1, 2].map(i => [i, t('m' + i)]), 0, v => { m = v; lo = 99; hi = 0; build(); draw(1); }).el), slider(t('z'), 0, 98, 1, 40, v => t('zn', { n: (v * .3 + .3).toFixed(1) }), v => { z = v * .3 + .31; draw(1); }).el, row(t('t'), pick([.1, .2, .3].map(v => [v, t('tn', { n: v })]), .2, v => { th = v; if (v === .1) api.done(2); draw(); }).el), read, g, out);
    function build() {
      T = MODEL[m](); const Q = T.map((q, i) => { const p = q.map(pr); return { i, p, d: p[0][2] + p[1][2] + p[2][2], n: (p[1][0] - p[0][0]) * (p[2][1] - p[0][1]) - (p[1][1] - p[0][1]) * (p[2][0] - p[0][0]) }; }).sort((a, b) => a.d - b.d); G.replaceChildren(); tri = [];
      Q.forEach(q => { const e = s('polygon', { points: q.p.map(a => a[0].toFixed(1) + ',' + a[1].toFixed(1)).join(' '), style: 'fill:var(--bluesoft);stroke:var(--blue);stroke-width:.7' }); tri[q.i] = e; G.append(e); });
    }
    function draw(u) {
      let n = 0; const S = []; T.forEach((q, i) => { const c = []; for (let j = 0; j < 3; j++) { const a = q[j], b = q[(j + 1) % 3]; if ((a[2] - z) * (b[2] - z) < 0) { const r = (z - a[2]) / (b[2] - a[2]); c.push([a[0] + r * (b[0] - a[0]), a[1] + r * (b[1] - a[1])]); } } const on = c.length === 2; if (on) { n++; S.push(c); } tri[i].setAttribute('style', `fill:var(${on ? '--acc' : '--bluesoft'});stroke:var(${on ? '--ink' : '--blue'});stroke-width:.7`); });
      const X = v => 360 + v * 7.8, Y = v => 136 - v * 7.8; O.replaceChildren(s('rect', { x: 248, y: 24, width: 224, height: 224, rx: 8, style: 'fill:none;stroke:var(--line);stroke-width:1.2' }), txt(360, 16, t('sec'), 'm s'), ...S.flatMap(([a, b]) => [s('line', { x1: X(a[0]), y1: Y(a[1]), x2: X(b[0]), y2: Y(b[1]), style: 'stroke:var(--acc);stroke-width:3;stroke-linecap:round' }), s('circle', { cx: X(a[0]), cy: Y(a[1]), r: 3, style: 'fill:var(--ink)' })]));
      read.replaceChildren(rd(t('hit'), t('hn', { n, m: T.length })), rd(t('ly'), t('ln', { n: Math.round(30 / th) }))); out.replaceChildren(msg(t('s' + m))); if (!u) return; lo = Math.min(lo, z); hi = Math.max(hi, z); seen.add(Math.round(z / 3)); if (seen.size >= 4) api.done(0); if (m === 1 && lo < 4 && hi > 26) api.done(1);
    }
    build(); draw();
  });

  add('gpath', (el, t, api) => {
    let d = 20, k = 14; const W = .45, view = h('div'), slot = h('div'), tried = new Set();
    function path() { const L = [], go = (x, y, e) => L.push({ x: +x.toFixed(2), y: +y.toFixed(2), e }); for (const a of [W / 2, W * 1.5]) { go(a, a, 0); go(20 - a, a, 1); go(20 - a, 20 - a, 1); go(a, 20 - a, 1); go(a, a, 1); } const lo = W * 2 + .15, hi = 20 - lo, st = W / (d / 100); let up = true; for (let x = lo + (st > 1 ? st / 2 : 0); x <= hi + .01; x += st) { go(x, up ? lo : hi, 0); go(x, up ? hi : lo, 1); up = !up; } return L; }
    const mk = () => { const n = path().length; k = Math.min(k, n); slot.replaceChildren(slider(t('k'), 1, n, 1, k, v => t('kn', { n: v, m: n }), v => { k = v; draw(1); }).el); };
    el.append(slider(t('d'), 0, 3, 1, 1, v => t('dn', { n: [10, 20, 50, 100][v] }), v => { d = [10, 20, 50, 100][v]; k = 999; mk(); tried.add(d); if (d === 100) api.done(1); draw(); }).el, slot, view); mk();
    function draw(u) {
      const L = path(), g = svg(480, 268, { 'aria-label': t('aria') }), X = v => 116 + v * 12.4, Y = v => 258 - v * 12.4; let px = 0, py = 0, len = 0, tr = 0, E = 0, code = []; g.append(s('rect', { x: X(0), y: Y(20), width: 248, height: 248, style: 'fill:none;stroke:var(--line);stroke-width:1' }));
      L.forEach((q, i) => { const l = Math.hypot(q.x - px, q.y - py); if (q.e) { len += l; E = l * W * .2 / (Math.PI * .875 ** 2); } else tr += l; code.push(q.e ? `G1 X${q.x.toFixed(2)} Y${q.y.toFixed(2)} E${E.toFixed(3)}` : `G0 X${q.x.toFixed(2)} Y${q.y.toFixed(2)}`); if (i < k) g.append(s('line', { x1: X(px), y1: Y(py), x2: X(q.x), y2: Y(q.y), style: q.e ? `stroke:var(${i < 10 ? '--blue' : '--ok'});stroke-width:4.6;stroke-linecap:round;opacity:.85` : 'stroke:var(--sub);stroke-width:1.2;stroke-dasharray:4 3' })); px = q.x; py = q.y; });
      const q = L[k - 1]; g.append(s('circle', { cx: X(q.x), cy: Y(q.y), r: 6.5, style: 'fill:var(--acc);stroke:var(--ink);stroke-width:1.5' })); const sec = len / 40 + tr / 150;
      view.replaceChildren(h('div', { class: 'read' }, rd(t('len'), t('lm', { n: (len * W * .2 / (Math.PI * .875 ** 2)).toFixed(1) })), rd(t('tm'), t('ts', { n: Math.round(sec) })), rd(t('all'), t('tmn', { n: Math.round(sec * 150 / 60) }))), g, h('div', { class: 'lbl' }, t('now')), h('div', { style: 'font-family:monospace;line-height:1.7;background:var(--soft);border-radius:8px;padding:6px 4px;overflow-x:auto;white-space:pre' }, ...[-1, 0, 1].map(j => h('div', { style: `padding:0 8px;min-height:1.7em;border-left:4px solid ${j ? 'transparent' : 'var(--acc)'};${j ? 'color:var(--sub)' : 'background:var(--accsoft);font-weight:700'}` }, code[k - 1 + j] || ' '))), msg(t(d === 100 ? 'g1' : 'g0')));
      if (u && k > 10) api.done(0);
    }
    draw();
  });

  add('overh', (el, t, api) => {
    let a = 20, hh = .2, base = null; const view = h('div'), W = .45; el.append(slider(t('a'), 0, 80, 5, 20, v => t('an', { n: v }), v => { a = v; draw(1); }).el, row(t('h'), pick([.3, .2, .1].map(v => [v, t('hn', { n: v })]), .2, v => { const o = lay(); hh = v; draw(1); if (a >= 40 && lay() > o) api.done(2); }).el), view);
    const lay = () => Math.max(0, 1 - hh * Math.tan(a * Math.PI / 180) / W);
    function draw(u) {
      const of = hh * Math.tan(a * Math.PI / 180), p = lay(), lv = p >= .5 ? 0 : p >= .3 ? 1 : p > 0 ? 2 : 3, Z = 74, H = hh * Z, g = svg(480, 246, { 'aria-label': t('aria') }), n = Math.min(14, Math.floor(212 / H)); let x = 40; g.append(s('line', { x1: 10, y1: 226, x2: 470, y2: 226, style: 'stroke:var(--sub);stroke-width:3' }));
      for (let i = 0; i < n; i++) { const y = 224 - (i + 1) * H; if (x + W * Z > 474) break; const c = i && lv > 1 ? '--ng' : i && lv ? '--acc' : '--blue'; for (let q = 0; x - q * W * Z > 6 && q < 14; q++) g.append(s('rect', { x: x - q * W * Z + .6, y: y + .6, width: W * Z - 1.2, height: H - 1.2, rx: H / 2.6, style: `fill:var(${q ? '--soft' : c === '--blue' ? '--bluesoft' : c === '--ng' ? '--ngbg' : '--accsoft'});stroke:var(${q ? '--line' : c});stroke-width:${q ? 1 : 2}` })); x += of * Z; }
      view.replaceChildren(h('div', { class: 'read' }, rd(t('of'), t('on', { n: of.toFixed(2) })), rd(t('ov'), t('pn', { n: Math.round(p * 100) }), ['ok', '', 'ng', 'ng'][lv])), g, msg(t('r' + lv))); if (!u) return; if (a === 45) api.done(0); if (lv >= 2) api.done(1);
    }
    draw();
  });
})();
