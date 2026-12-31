/* 講座：谷を、速く下る。慣性、アダム、ミニバッチ */
(() => {
  const { h, s, svg, txt, line, path, btn, slider, pick, rng } = window.CS;
  const read = (a, b) => h('div', { class: 'read' }, h('span', {}, a), h('b', {}, b));
  const gauss = r => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.2832 * r());
  const KX = 1, KY = 80, S0 = [-4, .8], L = ([x, y]) => (KX * x * x + KY * y * y) / 2;
  const walk = (m, lr, n = 400) => { let p = [...S0], v = [0, 0], q = [0, 0], o = [[...p]], hit = -1; for (let i = 1; i <= n; i++) { const g = [KX * p[0], KY * p[1]]; if (m === 'futsu') p = p.map((x, j) => x - lr * g[j]); else if (m === 'kansei') { v = v.map((x, j) => .9 * x + g[j]); p = p.map((x, j) => x - lr * v[j]); } else { v = v.map((x, j) => .9 * x + .1 * g[j]); q = q.map((x, j) => .99 * x + .01 * g[j] ** 2); p = p.map((x, j) => x - lr * 10 * (v[j] / (1 - .9 ** i)) / (Math.sqrt(q[j] / (1 - .99 ** i)) + 1e-8)); } o.push([...p]); if (Math.abs(p[0]) + Math.abs(p[1]) > 60) return { o, hit: -2 }; if (hit < 0 && L(p) < .01) hit = i; else if (hit > 0 && L(p) > .05) hit = -1; if (hit > 0 && i > hit + 40) break; } return { o, hit }; };

  /* 1. 細長い谷 */
  window.CS.add('mmvalley', (el, t, api) => {
    let m = 'futsu', lr = .004, u = false; const best = {}, view = h('div');
    function draw() {
      const { o, hit } = walk(m, lr), g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria') }), X = x => 270 + x * 52, Y = y => 100 - y * 90; for (const c of [.05, .4, 1.5, 4, 8, 14, 22, 32]) g.append(s('ellipse', { cx: X(0), cy: Y(0), rx: Math.sqrt(2 * c / KX) * 52, ry: Math.sqrt(2 * c / KY) * 90, class: 'ln', 'fill-opacity': 0, fill: 'none', opacity: .5 })); const cl = v => Math.max(-9, Math.min(9, v)), n = hit > 0 ? hit : o.length; g.append(path(o.slice(0, n + 1).map((p, i) => (i ? 'L' : 'M') + X(cl(p[0])).toFixed(1) + ',' + Y(cl(p[1])).toFixed(1)).join(' '), 'lna', { 'stroke-width': 2 })); o.slice(0, Math.min(n + 1, 60)).forEach(p => g.append(s('circle', { cx: X(cl(p[0])), cy: Y(cl(p[1])), r: 2.5, class: 'fa' }))); g.append(s('circle', { cx: X(0), cy: Y(0), r: 6, class: 'fg' }), s('circle', { cx: X(S0[0]), cy: Y(S0[1]), r: 5, class: 'fb' }), txt(X(S0[0]) + 8, Y(S0[1]) - 6, t('hajime'), 's'), txt(X(0) + 10, Y(0) + 4, t('soko'), 's'));
      if (u && hit > 0) best[m] = Math.min(best[m] ?? 9e9, hit); view.replaceChildren(g, h('div', { class: 'reads' }, read(t('kai'), hit > 0 ? t('kaisu', { n: hit }) : t(hit === -2 ? 'tobu' : 'mada')), ...['futsu', 'kansei', 'adam'].map(k => read(t('b_' + k), best[k] ? t('kaisu', { n: best[k] }) : '-'))), h('p', { class: 'msg' }, t(hit === -2 ? 's_tobu' : m === 'futsu' ? (lr >= .018 ? 's_zig' : 's_noro') : m === 'kansei' ? 's_kansei' : 's_adam')));
      if (u && m === 'futsu' && hit === -2) api.done(0); if (best.futsu && best.kansei && best.kansei * 2 <= best.futsu) api.done(1); if (best.adam) api.done(2);
    }
    el.append(pick([['futsu', t('futsu')], ['kansei', t('kansei')], ['adam', t('adam')]], m, v => { u = true; m = v; draw(); }).el, slider(t('haba'), .001, .03, .0005, lr, v => v.toFixed(4), v => { u = true; lr = v; draw(); }).el, view); draw();
  });

  /* 2. 小さなくぼみ */
  window.CS.add('mmbump', (el, t, api) => {
    const F = x => .06 * (x - 7) ** 2 + 1.1 * Math.exp(-((x - 3.1) ** 2) / .5) - .9 * Math.exp(-((x - 1.9) ** 2) / .6), G = x => (F(x + 1e-4) - F(x - 1e-4)) / 2e-4; let b = 0, u = false; const view = h('div');
    function draw() {
      let x = -.8, v = 0; const o = [x]; for (let i = 0; i < 900; i++) { v = b * v - .02 * G(x); x += v; o.push(x); } const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria') }), X = q => 40 + (q + 1) * 38, Y = q => 160 - q * 32; let d = ''; for (let q = -1; q <= 10.5; q += .05) d += (d ? 'L' : 'M') + X(q).toFixed(1) + ',' + Y(F(q)).toFixed(1); g.append(path(d, 'ln', { 'stroke-width': 2 })); for (let i = 0; i < 900; i += b < .5 ? 24 : 6) g.append(s('circle', { cx: X(o[i]), cy: Y(F(o[i])) - 7, r: 3, class: 'fa', opacity: .35 })); g.append(s('circle', { cx: X(x), cy: Y(F(x)) - 8, r: 8, class: 'fa' }), s('circle', { cx: X(-.8), cy: Y(F(-.8)) - 7, r: 5, class: 'fb' }), txt(X(1.9), 194, t('kubomi'), 'm s'), txt(X(7), 194, t('soko'), 'm s'));
      const ok = x > 5; view.replaceChildren(g, h('p', { class: 'msg' }, t(ok ? (Math.abs(v) > .01 ? 's_mawaru' : 's_koeta') : b < .5 ? 's_nashi' : 's_tarinai'))); if (u && b === 0) api.done(0); if (u && ok) api.done(1);
    }
    el.append(slider(t('kansei'), 0, .98, .02, .3, v => v.toFixed(2), v => { u = true; b = v; draw(); }).el, view); b = .3; draw();
  });

  /* 3. 少しずつ見て、進む */
  window.CS.add('mmbatch', (el, t, api) => {
    const R0 = rng(6), N = 1024, D = Array.from({ length: N }, () => { const x = R0() * 2 - 1; return [x, 2 * x + 1 + gauss(R0) * .6]; }), NS = [1, 4, 16, 64, 256, 1024], loss = (a, b) => D.reduce((q, [x, y]) => q + (a * x + b - y) ** 2, 0) / N; let mn; { let sx = 0, sy = 0, xx = 0, xy = 0; D.forEach(([x, y]) => { sx += x; sy += y; xx += x * x; xy += x * y; }); const a = (N * xy - sx * sy) / (N * xx - sx * sx); mn = [a, (sy - a * sx) / N]; }
    let k = 5, u = false; const view = h('div'), base = loss(...mn), seen = {};
    function draw() {
      const B = NS[k], R = rng(20 + k); let a = -2, b = -1.5, o = [[a, b]], used = 0, hit = -1, e = 0; for (let i = 0; i < 4000 && used < 60 * N; i++) { let ga = 0, gb = 0; for (let j = 0; j < B; j++) { const [x, y] = B === N ? D[j] : D[Math.floor(R() * N)], r = a * x + b - y; ga += r * x; gb += r; } const lr = B === 1 ? .12 : .3; a -= lr * ga / B; b -= lr * gb / B; used += B; o.push([a, b]); if (hit < 0 && i % Math.max(1, Math.round(16 / B)) === 0 && loss(a, b) < base + .05) { hit = used; e = i + 1; } if (hit > 0 && o.length > e + 60) break; }
      const g = svg(480, 236, { 'data-fit': 1, 'aria-label': t('aria') }), X = q => 150 + q * 60, Y = q => 130 - q * 46; for (const r of [.25, .6, 1.1, 1.8, 2.7, 3.8]) g.append(s('ellipse', { cx: X(mn[0]), cy: Y(mn[1]), rx: r * 60 * 1.7, ry: r * 46, class: 'ln', fill: 'none', 'fill-opacity': 0, opacity: .5 })); g.append(path(o.slice(0, 400).map((p, i) => (i ? 'L' : 'M') + X(p[0]).toFixed(1) + ',' + Y(p[1]).toFixed(1)).join(' '), 'lna', { 'stroke-width': 1.8 }), s('circle', { cx: X(mn[0]), cy: Y(mn[1]), r: 6, class: 'fg' }), s('circle', { cx: X(-2), cy: Y(-1.5), r: 5, class: 'fb' }));
      if (u) seen[k] = 1; view.replaceChildren(g, h('div', { class: 'reads' }, read(t('kai'), t('kaisu', { n: e.toLocaleString('en-US') })), read(t('mita'), t('ko', { n: hit.toLocaleString('en-US') }))), h('p', { class: 'msg' }, t(k === 5 ? 's_zenbu' : k <= 1 ? 's_yure' : 's_naka'))); if (seen[0] && seen[5]) api.done(0); if (u && hit > 0 && hit <= 1024 && k >= 2) api.done(1);
    }
    el.append(slider(t('batch'), 0, 5, 1, k, v => t('ko', { n: NS[v].toLocaleString('en-US') }), v => { u = true; k = v; draw(); }).el, view); draw();
  });
})();
