/* 単元「桁で見積もる」 */
(() => {
  const { add, h, s, svg, txt, arrow, pick, slider, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x);
  const sig = x => x >= 100 ? Math.round(x).toLocaleString('en') : x >= 10 ? String(Math.round(x)) : String(+x.toPrecision(2)), by = x => { const U = ['B', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB']; let i = 0; while (x >= 1000 && i < 6) { x /= 1000; i++; } return sig(x) + ' ' + U[i]; };

  add('capest', (el, t, api) => {
    const U = [1e3, 1e4, 1e5, 1e6, 1e7, 1e8, 1e9], Pp = [.1, .2, .5, 1, 2, 5], Z = [.1, .2, .5, 1, 2, 5, 10], V = [1, 3, 10, 30, 100, 300, 1000], c = [3, 4, 4, 4], view = h('div'), jp = n => n >= 1e8 ? n / 1e8 + t('oku') : n >= 1e4 ? n / 1e4 + t('man') : String(n);
    [['u', U, v => jp(v)], ['p', Pp, String], ['z', Z, String], ['v', V, String]].forEach(([k, A, f], i) => el.append(slider(t(k), 0, A.length - 1, 1, c[i], v => t(k + 'n', { n: f(A[v]) }), v => { c[i] = +v; draw(1); }).el)); el.append(view);
    function draw(u) {
      const n = U[c[0]] * Pp[c[1]], z = Z[c[2]] * 1e6, rps = n * V[c[3]] / 1e5, out = rps * z, st = n * z * 365, N = [rps / 2000, out / 1e9, st / 2e14].map(x => Math.max(1, Math.ceil(x - 1e-9))), raw = [rps / 2000, out / 1e9, st / 2e14], top = raw.indexOf(Math.max(...raw)), mx = Math.max(...N), g = svg(480, 176, { 'aria-label': t('aria') }), Q = [t('q0', { n: sig(rps) }), t('q1', { n: by(out) }), t('q2', { n: by(st) })];
      N.forEach((m, i) => { const y = 6 + i * 57, w = Math.max(5, Math.log10(m) / 6 * 300), on = i === top && mx > 1; g.append(txt(4, y + 16, t('b' + i), 'b s'), txt(476, y + 16, Q[i], 'e s'), s('rect', { x: 4, y: y + 22, width: w, height: 23, rx: 4, style: `fill:var(${on ? '--accsoft' : '--bluesoft'});stroke:var(${on ? '--acc' : '--blue'});stroke-width:1.8` }), txt(12 + w, y + 40, t('m', { n: m.toLocaleString('en') }), 'b')); });
      view.replaceChildren(g, msg(mx === 1 ? t('one') : t(mx > 1000 ? 'many' : 'some', { x: t('b' + top) }))); if (!u) return; if (mx === 1) api.done(0); else { if (top === 1) api.done(1); if (top === 2) api.done(2); }
    }
    draw();
  });

  add('truckbw', (el, t, api) => {
    const D = [1e9, 1e10, 1e11, 1e12, 1e13, 1e14, 1e15], B = [1e8, 1e9, 1e10]; let d = 3, l = 0; const view = h('div'), tm = x => x < 60 ? t('s', { n: sig(Math.max(.1, x)) }) : x < 3600 ? t('mi', { n: sig(x / 60) }) : x < 86400 ? t('hr', { n: sig(x / 3600) }) : x < 86400 * 365 ? t('dy', { n: sig(x / 86400) }) : t('yr', { n: sig(x / 86400 / 365) });
    el.append(slider(t('d'), 0, 6, 1, 3, v => by(D[v]), v => { d = +v; draw(1); }).el, row(t('l'), pick([0, 1, 2].map(i => [i, t('l' + i)]), 0, v => { l = v; draw(1); }).el), view);
    function draw(u) {
      const a = D[d] * 8 / B[l], b = 86400, win = a <= b ? 0 : 1, g = svg(480, 128, { 'aria-label': t('aria') }), W = x => Math.max(6, (Math.log10(x) + .5) / 9.6 * 330); [[a, 'a', '--blue', 0], [b, 'b', '--acc', 1]].forEach(([x, k, c, i]) => { const y = 4 + i * 62; g.append(txt(4, y + 14, t(k), 'b s'), s('rect', { x: 4, y: y + 21, width: W(x), height: 26, rx: 5, style: `fill:var(${win === i ? '--okbg' : '--soft'});stroke:var(${win === i ? '--ok' : '--sub'});stroke-width:2` }), txt(14 + W(x), y + 40, i ? t('day') : tm(x), 'b')); });
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('bw'), t('bwn', { n: by(D[d] / 86400) }))), msg(t('w' + win))); if (!u) return; if (!win) api.done(0); if (win && l === 2) api.done(1);
    }
    draw();
  });

  add('narrow', (el, t, api) => {
    const R0 = [500, 80, 300, 1000]; let R = [...R0], n = 0, note = t('st'); const view = h('div'), mn = () => Math.min(...R), at = () => R.indexOf(mn()); el.append(view);
    const up = i => { const a = mn(), p = at(); R[i] *= 2; n++; const b = mn(), q = at(); if (b === a) { note = t('no'); api.done(0); } else if (p !== q) { note = t('mv', { x: t('s' + q) }); api.done(1); } else note = t('up'); if (b >= 600 && n <= 5) api.done(2); draw(); };
    function draw() {
      const g = svg(480, 176, { 'aria-label': t('aria') }), H = v => Math.min(120, 14 + Math.sqrt(v) * 2.6), k = at(); R.forEach((v, i) => { const x = 8 + i * 119, hh = H(v), c = i === k ? '--ng' : '--blue'; g.append(s('rect', { x, y: 76 - hh / 2, width: 88, height: hh, rx: 7, style: `fill:var(${i === k ? '--ngbg' : '--bluesoft'});stroke:var(${c});stroke-width:2.2` }), txt(x + 44, 82, String(v), 'm mono b'), txt(x + 44, 162, t('s' + i), 'm b')); if (i < 3) g.append(arrow(x + 91, 76, x + 116, 76, 'lna')); });
      view.replaceChildren(h('div', { class: 'read' }, rd(t('t'), t('tn', { n: mn() }), mn() >= 600 ? 'ok' : ''), rd(t('u'), t('un', { n }))), g, h('div', { style: 'display:grid;grid-template-columns:repeat(4,1fr);gap:6px' }, ...R.map((_, i) => { const b = btn(t('x'), () => up(i), 'sm'); b.setAttribute('aria-label', t('s' + i) + ' ' + t('x')); b.style.cssText = 'padding:8px 2px;justify-content:center;text-align:center'; return b; })), h('div', { class: 'row' }, btn(t('re'), () => { R = [...R0]; n = 0; note = t('st'); draw(); }, 'sm')), msg(note));
    }
    draw();
  });
})();
