/* 「レイトレーシング」に足した体験 */
(() => {
  const { add, h, s, svg, txt, line, path, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = (m, c) => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, c ? h('b', { class: c }, m) : m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x);

  add('bvh', (el, t, api) => {
    const N = 48, R = rng(12), C = [...Array(N)].map(() => { const k = Math.floor(R() * 6), cx = [80, 190, 330, 420, 130, 300][k], cy = [60, 200, 70, 190, 130, 235][k]; return [cx + (R() - .5) * 90, cy + (R() - .5) * 70, 4 + R() * 4]; }); let ang = 20, m = 1, step = 0; const view = h('div');
    const box = L => [Math.min(...L.map(c => c[0] - c[2])), Math.min(...L.map(c => c[1] - c[2])), Math.max(...L.map(c => c[0] + c[2])), Math.max(...L.map(c => c[1] + c[2]))], build = L => { const b = box(L), q = { b, L }; if (L.length <= 3) return q; const ax = b[2] - b[0] > b[3] - b[1] ? 0 : 1, S = [...L].sort((p, r) => p[ax] - r[ax]), k = S.length >> 1; q.k = [build(S.slice(0, k)), build(S.slice(k))]; return q; }, root = build(C);
    el.append(slider(t('ang'), -10, 62, 1, ang, v => t('deg', { n: v }), v => { ang = +v; draw(1); }).el, row(t('m'), pick([0, 1].map(i => [i, t('m' + i)]), m, v => { m = +v; draw(1); }).el), view);
    function draw(u) {
      const O = [2, 20], th = ang * Math.PI / 180, D = [Math.cos(th), Math.sin(th)], hitB = b => { let a = 0, z = 1e9; for (let i = 0; i < 2; i++) { const t1 = (b[i] - O[i]) / D[i], t2 = (b[i + 2] - O[i]) / D[i]; a = Math.max(a, Math.min(t1, t2)); z = Math.min(z, Math.max(t1, t2)); } return a <= z ? a : -1; }, hitC = c => { const x = O[0] - c[0], y = O[1] - c[1], b = x * D[0] + y * D[1], q = b * b - (x * x + y * y - c[2] ** 2); if (q < 0) return Infinity; const r = -b - Math.sqrt(q); return r > 0 ? r : Infinity; }; let best = Infinity, who = null, nb = 0, nc = 0; const op = [], cl = [], tst = new Set(), tc = c => { nc++; tst.add(c); const r = hitC(c); if (r < best) { best = r; who = c; } };
      if (m) { const go = q => { nb++; const a = hitB(q.b); if (a < 0 || a > best) { cl.push(q.b); return; } op.push(q.b); if (!q.k) return q.L.forEach(tc); const [x, y] = q.k, ax = hitB(x.b), ay = hitB(y.b); (ax >= 0 && (ay < 0 || ax <= ay) ? [x, y] : [y, x]).forEach(go); }; go(root); } else C.forEach(tc);
      const g = svg(480, 290, { 'aria-label': t('aria') }); [[cl, 'rule', '5 4'], [op, 'blue', '']].forEach(([L, c, ds]) => L.forEach(b => g.append(s('rect', { x: b[0] - 2, y: b[1] - 2, width: b[2] - b[0] + 4, height: b[3] - b[1] + 4, rx: 3, style: `fill:none;stroke:var(--${c === 'rule' ? 'sub' : c});stroke-width:1.5;${ds ? 'stroke-dasharray:' + ds : ''}` })))); C.forEach(c => g.append(s('circle', { cx: c[0], cy: c[1], r: c[2], style: `fill:var(--${c === who ? 'ok' : tst.has(c) ? 'acc' : 'sub'});opacity:${tst.has(c) ? 1 : .4}` }))); const len = best < Infinity ? best : 600, r = line(O[0], O[1], Math.min(478, O[0] + D[0] * len), O[1] + D[1] * Math.min(len, 476 / D[0]), 'ln'); r.setAttribute('style', 'stroke:var(--ink);stroke-width:3'); g.append(r);
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('nb'), t('ko', { n: nb })), rd(t('nc'), t('ko', { n: nc }), m ? 'ok' : 'ng'), rd(t('res'), t(who ? 'yes' : 'no'))), msg(t(!m ? 's0' : who ? 's1' : 's2', { n: N - nc }), m ? 'ok' : '')); if (!u) return; if (!m) api.done(0); if (m && who && nc <= 6) api.done(1);
    }
    draw();
  });
})();
