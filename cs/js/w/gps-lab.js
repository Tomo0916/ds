/* 「GPS」に足した体験 */
(() => {
  const { add, h, s, svg, txt, line, path, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = (m, c) => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, c ? h('b', { class: c }, m) : m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x);

  add('gpsclock', (el, t, api) => {
    /* 平面なので衛星3つ。本当の場所 P、時計は 4μs 進んでいる */
    const S = [[70, 40], [420, 70], [250, 262]], P = [262, 138], ERR = 7, K = 6; let n = 3, c = 0; const view = h('div'), d = S.map(q => Math.hypot(q[0] - P[0], q[1] - P[1])); el.append(row(t('n'), pick([2, 3].map(v => [v, t('ko', { n: v })]), n, v => { n = +v; draw(1); }).el), slider(t('c'), -4, 12, 1, c, v => t('us', { n: v }), v => { c = +v; draw(1); }).el, view);
    function draw(u) {
      const g = svg(480, 300, { 'aria-label': t('aria') }), R = d.map(x => x + (ERR - c) * K), CO = ['acc', 'blue', 'ok']; g.setAttribute('style', 'overflow:hidden'); for (let i = 0; i < n; i++) { g.append(s('circle', { cx: S[i][0], cy: S[i][1], r: R[i], style: `fill:none;stroke:var(--${CO[i]});stroke-width:3` })); } for (let i = 0; i < n; i++) g.append(s('circle', { cx: S[i][0], cy: S[i][1], r: 11, style: `fill:var(--${CO[i]})` }), (() => { const z = txt(S[i][0], S[i][1] + 5, i + 1, 'm s b'); z.setAttribute('style', 'fill:#101114'); return z; })());
      const cross = (a, b) => { const [x1, y1] = S[a], [x2, y2] = S[b], D = Math.hypot(x2 - x1, y2 - y1), k = (R[a] ** 2 - R[b] ** 2 + D * D) / (2 * D), h2 = R[a] ** 2 - k * k; if (h2 < 0) return []; const hh = Math.sqrt(h2), mx = x1 + k * (x2 - x1) / D, my = y1 + k * (y2 - y1) / D; return [[mx + hh * (y2 - y1) / D, my - hh * (x2 - x1) / D], [mx - hh * (y2 - y1) / D, my + hh * (x2 - x1) / D]]; }, near = L => L.sort((p, q) => Math.hypot(p[0] - P[0], p[1] - P[1]) - Math.hypot(q[0] - P[0], q[1] - P[1]))[0], pts = (n === 2 ? [[0, 1]] : [[0, 1], [0, 2], [1, 2]]).map(([a, b]) => near(cross(a, b))).filter(Boolean); pts.forEach(q => g.append(s('circle', { cx: q[0], cy: q[1], r: 5, style: 'fill:var(--ink)' })));
      let sp = 0; for (const a of pts) for (const b of pts) sp = Math.max(sp, Math.hypot(a[0] - b[0], a[1] - b[1])); const ok = c === ERR; if (n === 3 && ok) g.append(s('circle', { cx: P[0], cy: P[1], r: 13, style: 'fill:none;stroke:var(--ok);stroke-width:4' })); const M = [pts.reduce((a, p) => a + p[0], 0) / pts.length, pts.reduce((a, p) => a + p[1], 0) / pts.length], e = Math.hypot(M[0] - P[0], M[1] - P[1]);
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('sp'), n === 2 ? t('none') : pts.length < 3 ? t('nox') : t('m', { n: Math.round(sp * 50) }), n === 3 && ok ? 'ok' : ''), rd(t('shift'), t('m', { n: Math.abs(ERR - c) * 300 }))), msg(t(n === 2 ? 's0' : ok ? 's2' : 's1'), n === 3 && ok ? 'ok' : '')); if (!u) return; if (n === 2) api.done(0); if (n === 3 && ok) api.done(1);
    }
    draw();
  });
})();
