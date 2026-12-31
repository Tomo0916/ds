/* 講座「予想と、測った値を、混ぜる」 */
(() => {
  const { add, h, s, svg, txt, line, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = (m, c) => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, c ? h('b', { class: c }, m) : m), gs = r => { let x = 0; for (let i = 0; i < 12; i++) x += r(); return x - 6; };

  add('mixtwo', (el, t, api) => {
    /* 予想は60m地点、測定は72m地点 */
    let sp = 6, sm = 6; const view = h('div'), P = 60, Z = 72; el.append(slider(t('sp'), 1, 15, 1, sp, v => '±' + v + ' m', v => { sp = +v; draw(1); }).el, slider(t('sm'), 1, 15, 1, sm, v => '±' + v + ' m', v => { sm = +v; draw(1); }).el, view);
    function draw(u) {
      const K = sp * sp / (sp * sp + sm * sm), x = P + K * (Z - P), sx = Math.sqrt((1 - K)) * sp, g = svg(480, 176, { 'data-fit': 1, 'aria-label': t('aria', { x: x.toFixed(1) }) }), X = v => 20 + (v - 20) * 440 / 92, hill = (m, sd, c, w) => s('path', { d: 'M' + [...Array(121)].map((_, i) => { const v = 20 + i * 92 / 120; return `${X(v).toFixed(1)} ${(140 - Math.min(122, 330 / sd * Math.exp(-((v - m) ** 2) / 2 / sd / sd) * .55)).toFixed(1)}`; }).join('L'), class: 'ln ' + c, style: `fill:none;stroke-width:${w}` });
      g.append(line(20, 140, 460, 140, 'ln'), hill(P, sp, 'lnb', 2.5), hill(Z, sm, 'lng', 2.5), hill(x, sx, 'lna', 3.5)); [30, 50, 70, 90, 110].forEach(v => g.append(txt(X(v), 156, v + ' m', 'm s'))); g.append(txt(20, 172, t('lg'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('k'), Math.round(K * 100) + '%'), rd(t('x'), x.toFixed(1) + ' m'), rd(t('sx'), '±' + sx.toFixed(1) + ' m', 'ok')), msg(t(K > .8 ? 's1' : K < .2 ? 's2' : 's0'))); if (!u) return; if (K > .8) api.done(0); if (K < .2) api.done(1);
    }
    draw();
  });

  const run = (seed, q, R, o = {}) => { const r = rng(seed), N = 60; let x = 0, v = 2, e = 0, ev = 1.5, P = [25, 0, 9], A = { T: [], Z: [], E: [], S: [] }; for (let i = 0; i < N; i++) { const turn = o.turn && i === 30; if (turn) v = -2; v += gs(r) * .05; x += v; const hid = o.hide && i >= 24 && i < 40, z = hid ? null : x + gs(r) * 6; e += ev; let [a, b, c] = P; P = [a + 2 * b + c + q * .25, b + c + q * .5, c + q]; [a, b, c] = P; if (z !== null) { const k0 = a / (a + R), k1 = b / (a + R), y = z - e; e += k0 * y; ev += k1 * y; P = [(1 - k0) * a, (1 - k0) * b, c - k1 * b]; } A.T.push(x); A.Z.push(z); A.E.push(e); A.S.push(Math.sqrt(P[0])); } return A; };

  add('trackline', (el, t, api) => {
    let lv = 2, turn = false, sd = 3, seen = {}; const Q = [.00005, .001, .02, .5, 20], view = h('div'); el.append(slider(t('q'), 0, 4, 1, lv, v => t('q' + v), v => { lv = +v; draw(1); }).el, h('div', { class: 'row' }, pick([['0', t('m0')], ['1', t('m1')]], '0', v => { turn = v === '1'; draw(1); }).el, btn(t('re'), () => { sd++; draw(1); }, 'sm')), view);
    function draw(u) {
      const rs = q => { let a = 0, b = 0, n = 0; for (let k = 0; k < 12; k++) { const A = run(sd * 40 + k, q, 36, { turn }); A.T.forEach((x, i) => { if (i < 8) return; a += (A.E[i] - x) ** 2; b += (A.Z[i] - x) ** 2; n++; }); } return [Math.sqrt(a / n), Math.sqrt(b / n)]; }, [e, z] = rs(Q[lv]), best = Math.min(...Q.map(q => rs(q)[0])), A = run(sd * 40, Q[lv], 36, { turn }), lo = Math.min(...A.T) - 18, hi = Math.max(...A.T) + 18, g = svg(480, 210, { 'data-fit': 1, 'aria-label': t('aria', { e: e.toFixed(1) }) }), X = i => 14 + i * 7.7, Y = v => 188 - (v - lo) / (hi - lo) * 172, pth = (B, c, w) => s('path', { d: 'M' + B.map((v, i) => `${X(i).toFixed(1)} ${Y(v).toFixed(1)}`).join('L'), class: 'ln ' + c, style: `fill:none;stroke-width:${w}` });
      A.Z.forEach((v, i) => g.append(s('circle', { cx: X(i), cy: Y(v), r: 2.8, style: 'fill:var(--sub)' }))); g.append(pth(A.T, 'lng', 2), pth(A.E, 'lna', 3), txt(14, 206, t('lg'), 's')); view.replaceChildren(g, h('div', { class: 'read' }, rd(t('ez'), '±' + z.toFixed(1) + ' m'), rd(t('ee'), '±' + e.toFixed(1) + ' m', e < z * .7 ? 'ok' : 'ng')), msg(t(e <= best * 1.05 ? (turn ? 's3' : 's2') : lv < 2 ? (turn ? 's0t' : 's4') : lv > 2 ? 's1' : 's4'), e <= best * 1.05 ? 'ok' : '')); if (!u) return; if (e < z * .5 && !turn) api.done(0); if (turn && lv === 0) seen.a = 1; if (seen.a && turn && e <= best * 1.05) api.done(1);
    }
    draw();
  });

  add('gpsgap', (el, t, api) => {
    let i = 10, use = true, seen = {}; const A = run(202, .02, 36, { hide: true }), view = h('div'); el.append(slider(t('tm'), 0, 59, 1, i, v => t('sec', { n: v }), v => { i = +v; draw(1); }).el, view);
    function draw(u) {
      const hid = A.Z[i] === null, g = svg(480, 150, { 'data-fit': 1, 'aria-label': t('aria') }), lo = -8, hi = Math.max(...A.T) + 12, X = v => 14 + (v - lo) / (hi - lo) * 452, S = A.S[i]; g.append(s('rect', { x: X(A.T[24]) - 6, y: 34, width: X(A.T[39]) - X(A.T[24]) + 14, height: 62, rx: 12, class: 'bxs' }), txt((X(A.T[24]) + X(A.T[39])) / 2, 26, t('tn'), 'm s'), line(10, 78, 470, 78, 'ln')); const w = Math.max(3, 2 * S / (hi - lo) * 452 * 2); g.append(s('rect', { x: X(A.E[i]) - w / 2, y: 104, width: w, height: 14, rx: 7, class: 'fa', opacity: .45 }), s('circle', { cx: X(A.E[i]), cy: 111, r: 5, class: 'fa' })); if (!hid) g.append(s('circle', { cx: X(A.Z[i]), cy: 60, r: 5, style: 'fill:var(--sub)' })); g.append(s('rect', { x: X(A.T[i]) - 9, y: 66, width: 18, height: 10, rx: 4, class: 'fg' }), txt(14, 142, t('lg'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('gps'), t(hid ? 'no' : 'yes'), hid ? 'ng' : 'ok'), rd(t('wd'), '±' + (2 * S).toFixed(1) + ' m')), msg(t(hid ? 's1' : i >= 40 ? 's2' : 's0'), hid ? 'ng' : '')); if (!u) return; if (hid) (seen.h = seen.h || new Set()).add(i); if (hid && seen.h.size >= 3 && i >= 36) api.done(0); if (i >= 40 && seen.h) api.done(1);
    }
    draw();
  });
})();
