/* 技術の紹介「空から来るインターネット」 */
(() => {
  const { add, h, s, svg, txt, line, path, slider, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = (m, c) => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, c ? h('b', { class: c }, m) : m);
  const R = 6371, rad = Math.PI / 180;

  add('orbitalt', (el, t, api) => {
    const H = [300, 550, 800, 1200, 2000, 4000, 8000, 14000, 20200, 27000, 35786]; let k = 3; const view = h('div'), f = n => n.toLocaleString('en-US'); el.append(slider(t('h'), 0, 10, 1, k, v => t('km', { n: f(H[v]) }), v => { k = +v; draw(1); }).el, view);
    function draw(u) {
      const e = 25 * rad, z = H[k], r = R + z, per = 2 * Math.PI * Math.sqrt(r ** 3 / 398600.4) / 60, a = Math.acos(R / r * Math.cos(e)) - e, ms = 4 * z / 300, N = Math.ceil(2 / (1 - Math.cos(a))), geo = k === 10, g = svg(480, 300, { 'aria-label': t('aria') });
      /* 高い軌道まで入るように、縮尺を変える */
      const K = Math.min(.0165, 250 / (z + R)), cy = 24 + r * K, Rk = R * K, X = q => [240 + Rk * Math.sin(q), cy - Rk * Math.cos(q)], [x1, y1] = X(-a), [x2, y2] = X(a);
      g.append(s('path', { d: `M240 24L${x1} ${y1}A${Rk} ${Rk} 0 0 1 ${x2} ${y2}Z`, style: 'fill:var(--acc);opacity:.28' }), s('circle', { cx: 240, cy, r: Rk, style: 'fill:var(--soft);stroke:var(--sub);stroke-width:1.5' }), s('circle', { cx: 240, cy, r: r * K, class: 'dash ln', style: 'fill:none' })); const p = path(`M${x1} ${y1}A${Rk} ${Rk} 0 0 1 ${x2} ${y2}`, 'lna'); p.style.strokeWidth = 5; p.style.fill = 'none'; g.append(p, s('rect', { x: 230, y: 17, width: 20, height: 14, rx: 2, class: 'fb' }), s('rect', { x: 212, y: 20, width: 15, height: 8, class: 'fb' }), s('rect', { x: 253, y: 20, width: 15, height: 8, class: 'fb' }));
      const rel = 1 / per - (geo ? 1 / per : 0), see = 2 * a / (2 * Math.PI) / rel;
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('rt'), t('ms', { n: Math.round(ms) }), ms <= 20 ? 'ok' : ms > 200 ? 'ng' : ''), rd(t('per'), per < 200 ? t('min', { n: Math.round(per) }) : t('hr', { n: Math.round(per / 60) })), rd(t('rad'), t('km', { n: f(Math.round(a * R / 10) * 10) })), rd(t('num'), t('ki', { n: N })), rd(t('see'), geo ? t('stay') : t('max', { n: Math.round(see) }))), msg(t(geo ? 's2' : z <= 2000 ? 's0' : 's1'))); if (!u) return; if (ms <= 20) api.done(0); if (geo) api.done(1);
    }
    draw();
  });

  add('beamsteer', (el, t, api) => {
    const A = [-20, 8, 34, -42, 0]; let n = 4, p = 0, q = 0, mv = 0; const view = h('div'), S1 = slider(t('n'), 2, 32, 1, n, v => t('ko', { n: v }), v => { n = +v; draw(1); }), S2 = slider(t('p'), -170, 170, 2, p, v => t('deg', { n: v }), v => { p = +v; draw(1); }); el.append(S1.el, S2.el, view);
    const G = th => { const x = Math.PI * Math.sin(th * rad) - p * rad, d = Math.sin(x / 2); return Math.abs(d) < 1e-6 ? 1 : (Math.sin(n * x / 2) / n / d) ** 2; };
    function draw(u) {
      const g = svg(480, 280, { 'aria-label': t('aria') }), O = [240, 246], P = (th, r) => [O[0] + r * Math.sin(th * rad), O[1] - r * Math.cos(th * rad)], a = A[q], b = a + (a > 0 ? -16 : 16); [60, 120, 180].forEach(r => { const c = path(`M${240 - r} 246A${r} ${r} 0 0 1 ${240 + r} 246`, 'lns'); c.style.fill = 'none'; g.append(c); }); const L = []; for (let th = -90; th <= 90; th += .5) L.push(P(th, 180 * G(th)).map(z => z.toFixed(1)).join(' ')); g.append(s('path', { d: 'M240 246L' + L.join('L') + 'Z', style: 'fill:var(--acc);fill-opacity:.35;stroke:var(--acc);stroke-width:2' }));
      [[b, 'fs'], [a, 'fb']].forEach(([th, c]) => { const [x, y] = P(th, 212), l = line(...O, ...P(th, 198), 'dash ' + (c === 'fb' ? 'lnb' : 'ln')); g.append(l, s('rect', { x: x - 7, y: y - 6, width: 14, height: 12, rx: 2, class: c }), s('rect', { x: x - 21, y: y - 3, width: 11, height: 7, class: c }), s('rect', { x: x + 10, y: y - 3, width: 11, height: 7, class: c })); }); const w = Math.min(12, 300 / n); for (let i = 0; i < n; i++) g.append(s('rect', { x: 240 + (i - (n - 1) / 2) * w - w * .35, y: 250, width: w * .7, height: 12, class: 'fa' }));
      const v = G(a) * 100, k = G(b) * 100, dir = Math.asin(p / 180) / rad; let wd = 0; for (let th = -90; th <= 90; th += .5) if (G(th) >= .5) wd += .5; const hit = v >= 95; view.replaceChildren(g, h('div', { class: 'row' }, btn(t('mv'), () => { q = (q + 1) % A.length; mv = 1; draw(1); }, '')), h('div', { class: 'read' }, rd(t('g'), t('pc', { n: Math.round(v) }), hit ? 'ok' : ''), rd(t('leak'), t('pc', { n: Math.round(k) }), k > 5 ? 'ng' : 'ok'), rd(t('dir'), t('deg', { n: Math.round(dir) })), rd(t('w'), t('deg', { n: Math.round(wd) }))), msg(t(!hit ? 's0' : k > 5 ? 's1' : 's2'), hit && k <= 5 ? 'ok' : '')); if (!u || !hit) return; api.done(0); if (mv) api.done(1); if (k <= 5) api.done(2);
    }
    draw();
  });

  add('spacepath', (el, t, api) => {
    let d = 500, f = 1.5; const view = h('div'), N = n => n.toLocaleString('en-US'); el.append(slider(t('d'), 500, 15000, 250, d, v => t('km', { n: N(+v) }), v => { d = +v; draw(1); }).el, slider(t('f'), 1, 2, .1, f, v => t('bai', { n: (+v).toFixed(1) }), v => { f = +v; draw(1); }).el, view);
    function draw(u) {
      const c = 299.792, fb = 2 * d * f / (c / 1.47), up = 800, mid = Math.max(0, d - 2 * Math.sqrt(up * up - 550 * 550)) * (R + 550) / R * 1.08, sp = 2 * (2 * up + mid) / c, g = svg(480, 220, { 'aria-label': t('aria') }), a = Math.min(1.05, .22 + d / 15000 * .8), Rk = 200 / Math.sin(1.05), cy = 176 + Rk * Math.cos(a), X = (q, r) => [240 + r * Math.sin(q), cy - r * Math.cos(q)];
      const big = X(0, Rk)[1] < 70 ? 70 - X(0, Rk)[1] : 0, Y = ([x, y]) => [x, y + big]; const e = path(`M0 ${cy - Math.sqrt(Math.max(0, Rk * Rk - 240 * 240)) + big}A${Rk} ${Rk} 0 0 1 480 ${cy - Math.sqrt(Math.max(0, Rk * Rk - 240 * 240)) + big}`, 'ln'); e.style.fill = 'var(--soft)'; g.append(e); const [p, q] = [Y(X(-a, Rk)), Y(X(a, Rk))], F = path(`M${p}A${Rk * 1.1} ${Rk * 1.1} 0 0 1 ${q}`.replaceAll(',', ' '), 'lnb'); F.style.fill = 'none'; F.style.strokeWidth = 4; g.append(F); const n = Math.max(1, Math.round(d / 1500) + 1), S = [...Array(n)].map((_, i) => Y(X(n === 1 ? 0 : -a * .86 + i / (n - 1) * a * 1.72, Rk + 46))), pl = [p, ...S, q]; pl.slice(1).forEach((z, i) => { const l = line(...pl[i], ...z, 'lna'); l.style.strokeWidth = 3; g.append(l); }); S.forEach(([x, y]) => g.append(s('rect', { x: x - 7, y: y - 5, width: 14, height: 10, rx: 2, class: 'fa' }))); [p, q].forEach(([x, y]) => g.append(s('circle', { cx: x, cy: y, r: 8, class: 'fg' })));
      const w = sp < fb - 1 ? 1 : fb < sp - 1 ? 0 : 2; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('fb'), t('ms', { n: Math.round(fb) }), w === 0 ? 'ok' : ''), rd(t('sp'), t('ms', { n: Math.round(sp) }), w === 1 ? 'ok' : '')), msg(t(w === 1 ? 's1' : w ? 's2' : 's0'))); if (!u || w !== 1) return; api.done(0); if (f === 1) api.done(1);
    }
    draw();
  });
})();
