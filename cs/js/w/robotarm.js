/* 技術の紹介「工場のロボットの腕」 */
(() => {
  const { add, h, s, svg, txt, line, path, slider, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, m), DG = 180 / Math.PI;
  const L1 = 100, L2 = 80, U = 1.05, fk = (a, b) => [[L1 * Math.cos(a), L1 * Math.sin(a)], [L1 * Math.cos(a) + L2 * Math.cos(a + b), L1 * Math.sin(a) + L2 * Math.sin(a + b)]];
  const ik = (x, y, e) => { const c = (x * x + y * y - L1 * L1 - L2 * L2) / (2 * L1 * L2); if (Math.abs(c) > 1 + 1e-9) return null; const b = e * Math.acos(Math.max(-1, Math.min(1, c))); return [Math.atan2(y, x) - Math.atan2(L2 * Math.sin(b), L1 + L2 * Math.cos(b)), b]; };
  const OX = 240, OY = 214, P = ([x, y]) => [OX + x * U, OY - y * U];
  const arm = (g, a, b, c, w, op) => { const [q, r] = fk(a, b), [x1, y1] = P(q), [x2, y2] = P(r); g.append(line(OX, OY, x1, y1, c, { 'stroke-width': w, 'stroke-linecap': 'round', opacity: op }), line(x1, y1, x2, y2, c, { 'stroke-width': w * .8, 'stroke-linecap': 'round', opacity: op })); if (op === 1) g.append(s('circle', { cx: x1, cy: y1, r: 7, class: 'bx' }), s('circle', { cx: OX, cy: OY, r: 9, class: 'bx' }), s('circle', { cx: x2, cy: y2, r: 5, class: 'fk' })); };
  const ring = (g, no) => { g.append(s('path', { d: `M${OX - 180 * U} ${OY}A${180 * U} ${180 * U} 0 0 1 ${OX + 180 * U} ${OY}L${OX + 20 * U} ${OY}A${20 * U} ${20 * U} 0 0 0 ${OX - 20 * U} ${OY}Z`, class: 'fs', opacity: .16 }), ...(no ? [] : [line(20, OY, 460, OY, 'ln')])); };

  add('armik', (el, t, api) => {
    let x = 90, y = 90, e = 1, u = 0; const view = h('div'), seen = {}; el.append(slider(t('yoko'), -190, 190, 5, x, v => v + 'cm', v => { x = +v; u = 1; draw(); }).el, slider(t('tate'), 0, 190, 5, y, v => v + 'cm', v => { y = +v; u = 1; draw(); }).el, h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('hiji')), pick([[1, t('sita')], [-1, t('ue')]], 1, v => { e = +v; u = 1; draw(); }).el), view);
    function draw() {
      const A = ik(x, y, e), B = ik(x, y, -e), g = svg(480, 232, { 'data-fit': 1, 'aria-label': t('aria') }); ring(g); const [px, py] = P([x, y]); if (B) arm(g, ...B, 'lns', 7, .8); if (A) arm(g, ...A, 'lnb', 11, 1); g.append(s('circle', { cx: px, cy: py, r: 10, class: A ? 'lna' : 'lnr', style: 'fill:none;stroke-width:3' })); const r = Math.hypot(x, y); view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kata'), A ? (A[0] * DG > 180 ? A[0] * DG - 360 : A[0] * DG).toFixed(0) + '°' : '—'), rd(t('hiji2'), A ? (A[1] * DG).toFixed(0) + '°' : '—')), msg(t(!A ? r > 180 ? 's_tooi' : 's_tikai' : Math.abs(A[1]) < .12 || Math.abs(Math.abs(A[1]) - Math.PI) < .12 ? 's_nobi' : 's_futatu'))); view.dataset.v = [x, y, e, A ? A.map(v => (v * DG).toFixed(1)).join('/') : '-'].join(); if (!u) return; if (A) { const k = x + ',' + y; seen[k] = (seen[k] || 0) | (e > 0 ? 1 : 2); if (seen[k] === 3) api.done(0); } else api.done(1);
    }
    draw();
  });

  add('armpath', (el, t, api) => {
    let m = 'kan', hh = 60, f = 1, u = 0, tm; const LIM = 180, view = h('div'); el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('ugoki')), pick([['kan', t('kan')], ['te', t('te')]], m, v => { m = v; u = 1; f = 1; draw(); }).el), slider(t('takasa'), 25, 130, 5, hh, v => v + 'cm', v => { hh = +v; u = 1; f = 1; draw(); }).el, view);
    function calc() { const N = 120, A = ik(-100, hh, -1), B = ik(100, hh, -1), L = []; let pr = null; for (let i = 0; i <= N; i++) { const k = i / N; let q; if (m === 'kan') { q = [A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k]; } else { q = ik(-100 + 200 * k, hh, -1); if (pr) while (q[0] - pr[0] > Math.PI) q[0] -= 2 * Math.PI; if (pr) while (q[0] - pr[0] < -Math.PI) q[0] += 2 * Math.PI; } L.push(q); pr = q; } let mx = 0; for (let i = 1; i <= N; i++) mx = Math.max(mx, Math.abs(L[i][0] - L[i - 1][0]) * N, Math.abs(L[i][1] - L[i - 1][1]) * N); return [L, mx * DG]; }
    function draw() {
      const [L, mx] = calc(), g = svg(480, 252, { 'data-fit': 1, 'aria-label': t('aria') }), i = Math.round(f * 120), tip = L.map(q => P(fk(...q)[1])); ring(g, 1); const [ax, ay] = P([-100, hh]), [bx, by] = P([100, hh]); g.append(line(ax, ay, bx, by, 'dash'), path('M' + tip.slice(0, i + 1).map(q => q.map(v => v.toFixed(1)).join(' ')).join('L'), 'lna', { style: 'fill:none;stroke-width:4' })); [0, 40, 80].forEach(j => { if (j < i) arm(g, ...L[j], 'lns', 6, .6); }); arm(g, ...L[i], 'lnb', 11, 1); g.append(s('circle', { cx: ax, cy: ay, r: 8, class: 'lng', style: 'fill:none;stroke-width:3' }), s('circle', { cx: bx, cy: by, r: 8, class: 'lng', style: 'fill:none;stroke-width:3' })); const off = Math.max(...L.map(q => Math.abs(fk(...q)[1][1] - hh)));
      view.replaceChildren(g, h('div', { class: 'row' }, btn(t('ugokasu'), () => { clearInterval(tm); f = 0; tm = setInterval(() => { f = Math.min(1, f + .04); draw(); if (f >= 1 || !el.isConnected) clearInterval(tm); }, 60); }, 'pri')), h('div', { class: 'read' }, rd(t('zure'), off.toFixed(0) + 'cm', off < 1 ? 'ok' : ''), rd(t('hayasa'), t('do', { n: mx.toFixed(0) }), mx > 360 ? 'bad' : 'ok')), msg(t(m === 'kan' ? 's_kan' : mx > 360 ? 's_toku' : 's_te'))); view.dataset.v = [m, hh, off.toFixed(1), mx.toFixed(0)].join(); if (!u) return; if (m === 'kan') api.done(0); if (m === 'te' && mx > 360) api.done(1);
    }
    draw();
  });

  add('armbit', (el, t, api) => {
    let b = 10, L = 710, u = 0; const view = h('div'); el.append(slider(t('keta'), 8, 22, 1, b, v => t('bit', { n: v }), v => { b = +v; u = 1; draw(); }).el, slider(t('nagasa'), 200, 3000, 10, L, v => v + 'mm', v => { L = +v; u = 1; draw(); }).el, view);
    function draw() {
      const n = 2 ** b, d = 2 * Math.PI * L / n, g = svg(480, 150, { 'data-fit': 1, 'aria-label': t('aria') }), X = v => 40 + (Math.log10(v) + 3) / 5 * 420; g.append(line(40, 90, 460, 90, 'ln')); [[.001, '0.001mm'], [.01, '0.01'], [.1, '0.1'], [1, '1mm'], [10, '10'], [100, '100mm']].forEach(([v, q], i) => g.append(line(X(v), 84, X(v), 96, 'ln'), txt(X(v), 114, q, i === 5 ? 'e s' : 'm s'))); [[.07, 'kami'], [.04, 'mokuhyo']].forEach(([v, k], i) => g.append(line(X(v), 40 + i * 0, X(v), 90, k === 'mokuhyo' ? 'lng' : 'dash', { 'stroke-width': 2 }), txt(X(v) + (i ? -4 : 4), 34, t(k), i ? 'e s' : 's'))); const x = Math.max(40, Math.min(460, X(d))); g.append(s('circle', { cx: x, cy: 90, r: 9, class: d <= .04 ? 'fg' : 'fa' }), txt(x, 142, d >= 1 ? d.toFixed(1) + 'mm' : d.toPrecision(2) + 'mm', 'm b'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('memori'), t('ko', { n: n.toLocaleString() })), rd(t('kizami'), d >= 1 ? d.toFixed(1) + 'mm' : d.toPrecision(2) + 'mm', d <= .04 ? 'ok' : '')), msg(t(d > 1 ? 's_arai' : d > .04 ? 's_mada' : 's_ok'))); view.dataset.v = [b, L, d.toPrecision(3)].join(); if (!u) return; if (d <= .04 && L >= 700) api.done(0); if (L >= 2500 && d <= .04) api.done(1);
    }
    draw();
  });
})();
