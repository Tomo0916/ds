/* 技術の紹介「航空券の値段」 */
(() => {
  const { add, h, s, svg, txt, line, slider, pick, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = (m, c) => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, c ? h('b', { class: c }, m) : m), J = v => Math.round(v).toLocaleString('ja-JP');
  const erf = x => { const q = 1 / (1 + .3275911 * Math.abs(x)), y = 1 - ((((1.061405429 * q - 1.453152027) * q + 1.421413741) * q - .284496736) * q + .254829592) * q * Math.exp(-x * x); return x < 0 ? -y : y; }, cdf = z => (1 + erf(z / Math.SQRT2)) / 2;

  add('keepseats', (el, t, api) => {
    /* 100席。安い1万円は先にいくらでも売れる。高いほうは後から来る。人数は平均40、ばらつき12 */
    let k = 10, hi = 3, seen = {}; const view = h('div'), pD = d => cdf((d + .5 - 40) / 12) - cdf((d - .5 - 40) / 12), rev = (p, H) => { let e = (100 - p) * 1; for (let d = 0; d <= 100; d++) e += Math.min(d, p) * H * pD(d); return e; }; el.append(slider(t('k'), 0, 80, 1, k, v => t('seki', { n: v }), v => { k = +v; draw(1); }).el, slider(t('hi'), 1.5, 6, .5, hi, v => t('man', { n: v }), v => { hi = +v; draw(1); }).el, view);
    function draw(u) {
      const R = [...Array(81)].map((_, i) => rev(i, hi)), mx = Math.max(...R), mn = Math.min(...R), bi = R.indexOf(mx), e = R[k], pm = 1 - cdf((k - .5 - 40) / 12), near = e >= mx * .998, g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria', { n: Math.round(e) }) }), X = i => 30 + i * 5.4, Y = v => 160 - (v - 60) / (mx * 1.04 - 60) * 140; g.append(line(30, 160, 462, 160, 'ln'), s('path', { d: 'M' + R.map((v, i) => `${X(i)} ${Y(v).toFixed(1)}`).join('L'), class: 'ln lna', style: 'fill:none;stroke-width:3' }), s('line', { x1: X(k), y1: 20, x2: X(k), y2: 160, class: 'ln dash' }), s('circle', { cx: X(k), cy: Y(e), r: 7, class: near ? 'fg' : 'fr' })); [0, 20, 40, 60, 80].forEach(v => g.append(txt(X(v), 176, v, 'm s'))); g.append(txt(246, 194, t('ax'), 'm s'), txt(34, 14, t('ay'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('ev'), t('man', { n: e.toFixed(1) }), near ? 'ok' : ''), rd(t('last'), Math.round(pm * 100) + '%')), msg(t(near ? 's2' : k < bi ? 's0' : 's1'), near ? 'ok' : '')); if (!u) return; if (near && hi === 3) seen.a = 1; if (near) api.done(0); if (near) { (seen.h = seen.h || new Set()).add(hi); if (seen.h.size >= 2) api.done(1); }
    }
    draw();
  });

  add('oversell', (el, t, api) => {
    let n = 100, p = 90, pen = 5; const view = h('div'), PR = 2; el.append(slider(t('n'), 100, 125, 1, n, v => t('mai', { n: v }), v => { n = +v; draw(1); }).el, slider(t('p'), 80, 98, 1, p, v => v + '%', v => { p = +v; draw(1); }).el, slider(t('pen'), 2, 20, 1, pen, v => t('man', { n: v }), v => { pen = +v; draw(1); }).el, view);
    const calc = m => { const q = p / 100; let w = (1 - q) ** m, a = 0, b = 0; for (let i = 0; i <= m; i++) { if (i > 100) a += (i - 100) * w; else b += (100 - i) * w; w *= (m - i) / (i + 1) * q / (1 - q); } return { bump: a, emp: b, r: m * PR - a * (PR + pen) }; };
    function draw(u) {
      const A = [...Array(26)].map((_, i) => calc(100 + i)), c = A[n - 100], best = Math.max(...A.map(x => x.r)), bn = A.findIndex(x => x.r === best) + 100, near = c.r >= best - .3, g = svg(480, 150, { 'data-fit': 1, 'aria-label': t('aria', { b: c.bump.toFixed(1), e: c.emp.toFixed(1) }) }), lo = Math.min(...A.map(x => x.r)); A.forEach((x, i) => { const H = 10 + (x.r - lo) / (best - lo + 1e-9) * 90; g.append(s('rect', { x: 22 + i * 17, y: 116 - H, width: 14, height: H, class: i === n - 100 ? 'fa' : 'fb', opacity: i === n - 100 ? 1 : .5 })); }); [100, 105, 110, 115, 120, 125].forEach(v => g.append(txt(29 + (v - 100) * 17, 132, v, 'm s'))); g.append(txt(22, 12, t('ay'), 's'), txt(240, 147, t('ax'), 'm s'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('emp'), t('seki', { n: c.emp.toFixed(1) })), rd(t('bump'), t('nin', { n: c.bump.toFixed(1) }), c.bump > 1 ? 'ng' : ''), rd(t('rev'), t('man', { n: J(c.r) }), near ? 'ok' : '')), msg(t(near ? 's2' : n < bn ? 's0' : 's1'), near ? 'ok' : n > bn ? 'ng' : '')); if (!u) return; if (near && n > 100) api.done(0); if (c.bump > 5) api.done(1);
    }
    draw();
  });

  add('seatworth', (el, t, api) => {
    /* 60日前から。1日2回まで申しこみが来る。早い時期は安い人、近づくと高い人 */
    const FARE = [1, 2, 3.5], D = 120, S = 60, V = [Array(S + 1).fill(0)], pr = q => { const d = q / 2; return [d > 12 ? .55 : .12, d > 7 ? .22 : .3, d < 14 ? .32 : .05]; }; for (let q = 1; q <= D; q++) { V.push([0]); const P = pr(q); for (let c = 1; c <= S; c++) { const o = V[q - 1][c] - V[q - 1][c - 1]; V[q][c] = V[q - 1][c] + FARE.reduce((a, f, i) => a + P[i] * Math.max(0, f - o), 0); } } let day = 30, st = 25, seen = {}; const view = h('div'), worth = (d, c) => V[d * 2][c] - V[d * 2][c - 1], open = w => FARE.findIndex(f => f >= w - 1e-9);
    el.append(slider(t('day'), 1, 60, 1, day, v => t('mae', { n: v }), v => { day = +v; draw(1); }).el, slider(t('st'), 1, 60, 1, st, v => t('seki', { n: v }), v => { st = +v; draw(1); }).el, view);
    function draw(u) {
      const w = worth(day, st), o = open(w), g = svg(480, 220, { 'data-fit': 1, 'aria-label': t('aria', { n: FARE[o] }), 'shape-rendering': 'crispEdges' }), CW = 7, CH = 4.4, CC = ['fg', 'fb', 'fr']; for (let d = 1; d <= 60; d += 1) for (let c = 2; c <= 60; c += 2) g.append(s('rect', { x: 40 + (60 - d) * CW, y: 6 + (60 - c) / 2 * CH * 1.4, width: CW - .6, height: CH * 1.4 - .6, class: CC[open(worth(d, c))], opacity: .75 })); g.append(s('circle', { cx: 40 + (60 - day) * CW + 3, cy: 6 + (60 - st) / 2 * CH * 1.4 + 3, r: 8, class: 'fk' }), txt(34, 16, '60', 'e s'), txt(34, 190, '2', 'e s'), txt(40, 206, t('x0'), 's'), txt(460, 206, t('x1'), 'e s'), txt(250, 206, t('lg'), 'm s'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('wo'), t('yen', { n: J(w * 10000) })), rd(t('low'), t('yen', { n: J(FARE[o] * 10000) }), o === 2 ? 'ng' : o === 0 ? 'ok' : '')), msg(t(o === 0 ? (day < 8 ? 's3' : 's0') : o === 1 ? 's1' : 's2'))); if (!u) return; (seen[day] = seen[day] || new Set()).add(o); if (seen[day].size >= 2) api.done(0); if (day <= 7 && o === 0) api.done(1);
    }
    draw();
  });
})();
