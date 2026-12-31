/* 技術の紹介「カードの不正を見つける」 */
(() => {
  const { add, h, s, svg, txt, line, slider, pick, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = (m, c) => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, c ? h('b', { class: c }, m) : m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x), f = n => Math.round(n).toLocaleString('en-US');

  add('oddpay', (el, t, api) => {
    const r = rng(6), AM = [300, 500, 800, 1200, 2000, 3000, 5000, 8000, 15000, 30000, 60000, 120000, 300000], P = [...Array(40)].map(() => { const e = Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(6.283 * r()), b = r() < .4; return [b ? 12 + r() * 1.5 : 17 + r() * 4, Math.exp(Math.log(1800) + e * .75)]; }), L = P.map(q => Math.log(q[1])), mu = L.reduce((a, b) => a + b, 0) / 40, sd = Math.sqrt(L.reduce((a, b) => a + (b - mu) ** 2, 0) / 40); let a = 5, H = 18, c = 0, v = 1; const view = h('div');
    el.append(slider(t('a'), 0, AM.length - 1, 1, a, x => t('yen', { n: f(AM[x]) }), x => { a = +x; draw(1); }).el, slider(t('h'), 0, 23, 1, H, x => t('ji', { n: x }), x => { H = +x; draw(1); }).el, slider(t('v'), 1, 8, 1, v, x => t('kai', { n: x }), x => { v = +x; draw(1); }).el, row(t('c'), pick([0, 1].map(i => [i, t('c' + i)]), c, x => { c = +x; draw(1); }).el), view);
    function draw(u) {
      const z = (Math.log(AM[a]) - mu) / sd, near = P.filter(q => Math.abs(q[0] - H - .5) < 2).length, sA = z > 1 ? Math.min(55, (z - 1) * 17) : 0, sH = near ? 0 : 15, sV = Math.min(45, Math.max(0, v - 2) * 11), sc = Math.min(99, Math.round(3 + sA + sH + sV + (c ? 45 : 0))), g = svg(480, 260, { 'aria-label': t('aria') }), X = q => 62 + q / 24 * 408, Y = q => 224 - (Math.log(q) - Math.log(250)) / Math.log(400000 / 250) * 206;
      [300, 1000, 3000, 10000, 30000, 100000, 300000].forEach(q => g.append(line(62, Y(q), 470, Y(q), 'lns'), txt(56, Y(q) + 4, f(q), 'e s mono'))); [0, 6, 12, 18, 24].forEach(q => g.append(txt(X(q), 244, q, 'm s mono'))); P.forEach(q => g.append(s('circle', { cx: X(q[0]).toFixed(1), cy: Y(q[1]).toFixed(1), r: 5, class: 'fb', style: 'opacity:.75' }))); g.append(s('circle', { cx: X(H + .5), cy: Y(AM[a]), r: 10, class: sc >= 70 ? 'fr' : 'fa', style: 'stroke:var(--card);stroke-width:2.5' }));
      const k = sc >= 70 ? 2 : sc >= 35 ? 1 : 0; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('sc'), sc, k === 2 ? 'ng' : k ? '' : 'ok'), rd(t('res'), t('r' + k), k === 2 ? 'ng' : k ? '' : 'ok'), rd(t('z'), t('bai', { n: Math.max(0, z).toFixed(1) }))), msg(t('s' + k))); if (!u) return; if (k === 1 && !sV && !c) api.done(0); if (k === 2 && z < 1.5) api.done(1);
    }
    draw();
  });

  add('cutline', (el, t, api) => {
    let c = 50, q = 0;
    /* 本人の山、不正の山、めずらしい買い物をする本人の割合と山 */
    const Q = [[14, 11, 58, 17, .005, 45, 14], [12, 9.5, 70, 14, .0015, 40, 12]], view = h('div'), Phi = x => { const k = 1 / (1 + .2316419 * Math.abs(x)), p = .3989423 * Math.exp(-x * x / 2) * k * (.3193815 + k * (-.3565638 + k * (1.781478 + k * (-1.821256 + k * 1.330274)))); return x > 0 ? p : 1 - p; }; el.append(slider(t('c'), 10, 95, 1, c, v => t('ten', { n: v }), v => { c = +v; draw(1); }).el, row(t('q'), pick([0, 1].map(i => [i, t('q' + i)]), q, v => { q = +v; draw(1); }).el), view);
    function draw(u) {
      const [m0, s0, m1, s1, w, m2, s2] = Q[q], hit = Math.round(100 * Phi((c - m1) / s1)), bad = Math.round(99900 * ((1 - w) * Phi((c - m0) / s0) + w * Phi((c - m2) / s2))), pr = hit + bad ? hit / (hit + bad) * 100 : 0, g = svg(480, 230, { 'aria-label': t('aria') }), X = v => 14 + v / 100 * 452, Y = v => 186 - v * 46, D = [[m0, s0, 99.9, 'var(--blue)'], [m1, s1, 100, 'var(--ng)']], den = (x, m, d, n) => n * Math.exp(-((x - m) ** 2) / 2 / d / d) / d / 2.5066; g.append(s('rect', { x: X(c), y: 16, width: 466 - X(c), height: 170, style: 'fill:var(--ngbg);opacity:.6' }));
      D.forEach(([m, d, n, col]) => { const P = []; for (let x = 0; x <= 100; x++) P.push(`${X(x).toFixed(1)} ${Y(den(x, m, d, n)).toFixed(1)}`); g.append(s('path', { d: `M${X(0)} 186L${P.join('L')}L${X(100)} 186Z`, style: `fill:${col};fill-opacity:.4;stroke:${col};stroke-width:2` })); }); g.append(line(14, 186, 466, 186, 'ln'), line(X(c), 12, X(c), 186, 'lna')); g.lastChild.style.strokeWidth = 4; [0, 20, 40, 60, 80, 100].forEach(v => g.append(txt(X(v), 204, v, 'm s mono'))); g.append(txt(466, 224, t('xax'), 'e s'));
      const sw = (col, w) => h('span', { style: 'display:inline-flex;align-items:center;gap:.35em;font-size:.88em;margin-right:1em' }, h('i', { style: `width:.9em;height:.9em;border-radius:3px;background:${col}` }), w); view.replaceChildren(h('div', {}, sw('var(--blue)', t('l0')), sw('var(--ng)', t('l1'))), g, h('div', { class: 'read' }, rd(t('got'), t('ken', { n: hit }), hit >= 80 ? 'ok' : ''), rd(t('mis'), t('ken', { n: 100 - hit }), hit < 50 ? 'ng' : ''), rd(t('bad'), t('ken', { n: f(bad) }), bad > 500 ? 'ng' : bad < 100 ? 'ok' : ''), rd(t('hit'), t('pc', { n: Math.round(pr) }))), msg(t(hit >= 80 && pr >= 50 ? 's3' : pr < 20 ? 's0' : hit >= 35 ? 's1' : 's2'))); if (!u) return; if (hit >= 90) api.done(0); if (pr >= 50) api.done(1); if (q && hit >= 80 && bad <= 200) api.done(2);
    }
    draw();
  });
})();
