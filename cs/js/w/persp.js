/* 講座：3Dを、平らな画面にかく */
(() => {
  const { h, s, svg, txt, line, path, btn, slider, pick } = window.CS;
  const read = (a, b) => h('div', { class: 'read' }, h('span', {}, a), h('b', {}, b));

  /* 1. 遠いほど、小さい */
  window.CS.add('psdiv', (el, t, api) => {
    let z = 4, u = false; const got = new Set(), view = h('div'), F = 1, H = 1.6;
    function draw() { const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria') }), X = d => 40 + d * 34, Y = v => 150 - v * 60, y = H * F / z; g.append(line(20, Y(0), 470, Y(0), 'ln'), line(X(F), 20, X(F), 178, 'lna', { 'stroke-width': 2 }), txt(X(F), 194, t('gamen'), 'm s'), s('circle', { cx: X(0), cy: Y(0), r: 6, class: 'fg' }), txt(X(0) - 6, Y(0) + 20, t('me'), 'm s')); for (const d of [2, 4, 8]) { g.append(line(X(d), Y(0), X(d), Y(H), 'ln dash')); } g.append(line(X(z), Y(0), X(z), Y(H), 'lnb', { 'stroke-width': 5 }), s('circle', { cx: X(z), cy: Y(H) - 9, r: 9, class: 'fb' }), line(X(0), Y(0), X(z), Y(H), 'lng dash'), line(X(F), Y(0), X(F), Y(y), 'lnr', { 'stroke-width': 6 })); if (u) got.add(z); view.replaceChildren(g, h('div', { class: 'reads' }, read(t('kyori'), t('m', { n: z })), read(t('takasa'), t('cm', { n: (y * 100).toFixed(0) }))), h('p', { class: 'msg' }, t(z <= 2 ? 's_chikai' : z >= 8 ? 's_tooi' : 's_naka'))); if (got.has(3) && got.has(6) || got.has(4) && got.has(8) || got.has(2) && got.has(4) || got.has(5) && got.has(10) || got.has(6) && got.has(12)) api.done(0); if (u && z === 12) api.done(1); }
    el.append(slider(t('hanare'), 2, 12, 1, z, v => t('m', { n: v }), v => { u = true; z = v; draw(); }).el, view); draw();
  });

  /* 2. 箱を、まわす */
  window.CS.add('pscube', (el, t, api) => {
    let a = 30, b = 20, d = 4, z = 'en', ura = 1, u = false; const view = h('div'), V = []; for (const x of [-1, 1]) for (const y of [-1, 1]) for (const q of [-1, 1]) V.push([x, y, q]); const FC = [[0, 1, 3, 2, 'bxb'], [4, 6, 7, 5, 'bxb'], [0, 4, 5, 1, 'bxg'], [2, 3, 7, 6, 'bxg'], [0, 2, 6, 4, 'bxa'], [1, 5, 7, 3, 'bxa']]; FC.forEach(f => { const [p, q, r] = f.slice(0, 3).map(i => V[i]), e = q.map((v, i) => v - p[i]), w = r.map((v, i) => v - p[i]), n = [e[1] * w[2] - e[2] * w[1], e[2] * w[0] - e[0] * w[2], e[0] * w[1] - e[1] * w[0]]; if (n[0] * p[0] + n[1] * p[1] + n[2] * p[2] < 0) [f[1], f[3]] = [f[3], f[1]]; });
    function draw() {
      const A = a * Math.PI / 180, B = b * Math.PI / 180, R = V.map(([x, y, q]) => { const x1 = x * Math.cos(A) + q * Math.sin(A), z1 = -x * Math.sin(A) + q * Math.cos(A); return [x1, y * Math.cos(B) - z1 * Math.sin(B), y * Math.sin(B) + z1 * Math.cos(B)]; }), P = R.map(([x, y, q]) => { const k = z === 'en' ? 62 * d / (d + q) : 62; return [240 + x * k, 110 - y * k]; }), g = svg(480, 224, { 'data-fit': 1, 'aria-label': t('aria') }); let n = 0;
      const L = FC.map(f => { const p = f.slice(0, 4).map(i => P[i]), ar = p.reduce((q, [x, y], i) => { const [x2, y2] = p[(i + 1) % 4]; return q + x * y2 - x2 * y; }, 0); return [p, f[4], ar, f.slice(0, 4).reduce((q, i) => q + R[i][2], 0)]; }).sort((p, q) => q[3] - p[3]); L.forEach(([p, c, ar]) => { const back = ar <= 0; if (back && ura) return; n++; g.append(s('polygon', { points: p.map(q => q.map(v => v.toFixed(1)).join(',')).join(' '), class: ura ? c : 'ln', fill: ura ? null : 'none', 'fill-opacity': ura ? 1 : 0, 'stroke-width': 2, 'stroke-dasharray': back ? '4 4' : null })); });
      view.replaceChildren(g, h('div', { class: 'reads' }, read(t('men'), t('mai', { n }))), h('p', { class: 'msg' }, t(z === 'hei' ? 's_hei' : d <= 2.6 ? 's_chika' : d >= 9 ? 's_to' : 's_en'))); if (u && ura && n === 1) api.done(0); if (u && z === 'en' && d <= 2.6) api.done(1); if (u && z === 'hei') api.done(2);
    }
    el.append(slider(t('yoko'), -90, 90, 5, a, v => t('do', { n: v }), v => { u = true; a = v; draw(); }).el, slider(t('tate'), -90, 90, 5, b, v => t('do', { n: v }), v => { u = true; b = v; draw(); }).el, slider(t('chikasa'), 2, 12, .2, d, v => v.toFixed(1), v => { u = true; d = v; draw(); }).el, pick([['en', t('en')], ['hei', t('hei')]], z, v => { u = true; z = v; draw(); }).el, pick([[1, t('kakusu')], [0, t('miseru')]], ura, v => { u = true; ura = +v; draw(); }).el, view); draw();
  });

  /* 3. どちらが、手前か */
  window.CS.add('pszbuf', (el, t, api) => {
    const W = 30, H = 20, T = [{ k: 'a', p: [[3, 3], [27, 8], [27, 11], [3, 6.5]], z: x => 4.7 - x * .09 }, { k: 'b', p: [[21, 1], [25, 1], [17, 19], [12.5, 19]], z: (x, y) => 6.1 - y * .14 }, { k: 'c', p: [[3, 1], [7, 1], [22, 18], [18, 18]], z: (x, y) => 1 + y * .33 }], CL = { a: 'fa', b: 'fb', c: 'fg' };
    const ins = (p, x, y) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
    let o = ['a', 'b', 'c'], m = 'jun', u = false; const seen = { jun: new Set(), fuka: new Set() }, view = h('div'), ob = h('div');
    const paint = (ord, mode) => { const C = Array(W * H).fill(null), Z = Array(W * H).fill(99); for (const k of ord) { const q = T.find(v => v.k === k); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (ins(q.p, x + .5, y + .5)) { const d = q.z(x + .5, y + .5), i = y * W + x; if (mode === 'jun' || d < Z[i]) { C[i] = k; Z[i] = d; } } } return [C, Z]; };
    const TR = paint(['a', 'b', 'c'], 'fuka')[0];
    function draw() {
      const [C] = paint(o, m), g = svg(480, 320, { 'data-fit': 1, 'aria-label': t('aria'), 'shape-rendering': 'crispEdges' }); let bad = 0; C.forEach((k, i) => { const x = i % W * 16, y = Math.floor(i / W) * 16; g.append(s('rect', { x, y, width: 15, height: 15, class: k ? CL[k] : 'bxs' })); if (k !== TR[i]) { bad++; g.append(line(x + 3, y + 3, x + 12, y + 12, 'lnr', { 'stroke-width': 3 }), line(x + 12, y + 3, x + 3, y + 12, 'lnr', { 'stroke-width': 3 })); } });
      if (u) seen[m].add(o.join('')); ob.replaceChildren(h('p', {}, t('junban') + ' ' + o.map(k => t('i_' + k)).join(' → ')), h('div', { class: 'row' }, ...o.slice(0, 2).map((k, i) => btn(t('ireka', { a: i + 1, b: i + 2 }), () => { u = true; [o[i], o[i + 1]] = [o[i + 1], o[i]]; draw(); }))));
      view.replaceChildren(g, h('div', { class: 'reads' }, read(t('machigai'), t('ten', { n: bad }))), h('p', { class: 'msg' }, t(m === 'fuka' ? 's_fuka' : bad ? 's_jun' : 's_guuzen'))); if (seen.jun.size >= 4) api.done(0); if (seen.fuka.size >= 2) api.done(1);
    }
    el.append(pick([['jun', t('jun')], ['fuka', t('fuka')]], m, v => { u = true; m = v; draw(); }).el, ob, view); draw();
  });
})();
