/* 講座「データの外では、何も言えない」：外挿 */
(() => {
  const { add, h, s, svg, txt, line, path, slider, pick, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  const SHUTTLE = [[53, 1], [57, 1], [58, 1], [63, 1], [66, 0], [67, 0], [67, 0], [67, 0], [68, 0], [69, 0], [70, 1], [70, 1], [70, 0], [70, 0], [72, 0], [73, 0], [75, 0], [75, 1], [76, 0], [76, 0], [78, 0], [79, 0], [81, 0]];
  const fit = d => { let a = 0, b = 0; for (let i = 0; i < 4000; i++) { let ga = 0, gb = 0; d.forEach(([x, y]) => { const p = 1 / (1 + Math.exp(-(a + b * (x - 70)))); ga += y - p; gb += (y - p) * (x - 70); }); a += .05 * ga / d.length; b += .05 * gb / d.length; } return [a, b]; };
  add('oring', (el, t, api) => {
    let mode = 'songai', temp = 60, u = 0; const view = h('div');
    const songai = SHUTTLE.filter(q => q[1] === 1), ab = fit(SHUTTLE), abs = fit(songai);
    el.append(h('div', { class: 'row' }, pick([['songai', t('songai')], ['zenbu', t('zenbu')]], mode, v => { mode = v; u = 1; draw(); }).el),
      slider(t('kion'), 28, 81, 1, 60, v => v + '°F', v => { temp = +v; u = 1; draw(); }).el, view);
    function draw() {
      const data = mode === 'songai' ? songai : SHUTTLE, cur = mode === 'songai' ? abs : ab;
      const p = 1 / (1 + Math.exp(-(cur[0] + cur[1] * (temp - 70)))), soto = temp < 53;
      const g = svg(480, 160, { 'data-fit': 1, 'aria-label': t('aria') }), X = x => 40 + (x - 28) / 55 * 400, Y = q => 124 - q * 84;
      g.append(s('rect', { x: X(28), y: 24, width: X(53) - X(28), height: 104, class: 'fs', style: 'opacity:.25' }), txt(X(40), 20, t('sotogawa'), 'm s'));
      let d = ''; for (let x = 28; x <= 82; x += .5) { const q = 1 / (1 + Math.exp(-(cur[0] + cur[1] * (x - 70)))); d += (d ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(q).toFixed(1); }
      g.append(path(d, 'lnb', { style: 'fill:none;stroke-width:2.2' }));
      data.forEach(([x, y]) => g.append(s('circle', { cx: X(x), cy: Y(y), r: 4, class: y ? 'fr' : 'fg' })));
      g.append(line(40, 124, 450, 124, 'ln'), line(X(temp), 24, X(temp), 128, 'lna', { style: 'stroke-dasharray:3 3' }), txt(X(temp), 142, temp + '°F', 'm s ac'),
        txt(40, 158, '28°F', 's'), txt(450, 158, '82°F', 'e s'), txt(40, 18, t('tate'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kakuritsu'), (p * 100).toFixed(1) + '%', soto ? 'bad' : ''), rd(t('hani'), Math.min(...data.map(q => q[0])) + '〜' + Math.max(...data.map(q => q[0])) + '°F')),
        msg(t(mode === 'songai' ? 's_songai' : soto ? 's_soto' : 's_naka')));
      view.dataset.v = [mode, temp, (p * 100).toFixed(1)].join(); if (!u) return;
      if (mode === 'zenbu' && temp >= 70) api.done(0); if (mode === 'zenbu' && temp <= 35) api.done(1);
    }
    draw();
  });

  add('fitout', (el, t, api) => {
    let ji = 1, u = 0; const view = h('div');
    const r = rng(11), P = []; for (let i = 0; i < 8; i++) { const x = i * 1.2 + .4; P.push([x, 2 + .6 * x + (r() - .5) * 1.2]); }
    const kaiki = d => { const n = d + 1, A = [], b = []; for (let i = 0; i < n; i++) { A.push(new Array(n).fill(0)); b.push(0); for (let j = 0; j < n; j++) P.forEach(([x]) => A[i][j] += Math.pow(x, i + j)); P.forEach(([x, y]) => b[i] += Math.pow(x, i) * y); }
      for (let i = 0; i < n; i++) { let m = i; for (let k = i + 1; k < n; k++) if (Math.abs(A[k][i]) > Math.abs(A[m][i])) m = k; [A[i], A[m]] = [A[m], A[i]]; [b[i], b[m]] = [b[m], b[i]];
        for (let k = i + 1; k < n; k++) { const f = A[k][i] / A[i][i]; for (let j = i; j < n; j++) A[k][j] -= f * A[i][j]; b[k] -= f * b[i]; } }
      const c = new Array(n).fill(0); for (let i = n - 1; i >= 0; i--) { let sum = b[i]; for (let j = i + 1; j < n; j++) sum -= A[i][j] * c[j]; c[i] = sum / A[i][i]; } return c; };
    el.append(slider(t('jisuu'), 1, 7, 1, 1, v => t('ji', { n: v }), v => { ji = +v; u = 1; draw(); }).el, view);
    function draw() {
      const c = kaiki(ji), f = x => c.reduce((a, q, i) => a + q * Math.pow(x, i), 0);
      const naka = Math.sqrt(P.reduce((a, [x, y]) => a + Math.pow(y - f(x), 2), 0) / P.length), soto = f(13);
      const g = svg(480, 160, { 'data-fit': 1, 'aria-label': t('aria') }), X = x => 30 + x / 14 * 420, Y = y => 130 - (y - 1) / 12 * 110, CL = y => Math.max(8, Math.min(152, Y(y)));
      g.append(s('rect', { x: X(9.6), y: 10, width: X(14) - X(9.6), height: 130, class: 'fs', style: 'opacity:.25' }), txt(X(11.8), 24, t('sotogawa'), 'm s'));
      let d = ''; for (let x = 0; x <= 14; x += .1) d += (d ? 'L' : 'M') + X(x).toFixed(1) + ' ' + CL(f(x)).toFixed(1);
      g.append(path(d, 'lnb', { style: 'fill:none;stroke-width:2.2' }));
      P.forEach(([x, y]) => g.append(s('circle', { cx: X(x), cy: Y(y), r: 4, class: 'fa' })));
      g.append(line(30, 140, 450, 140, 'ln'), txt(30, 156, '0', 's'), txt(450, 156, '14', 'e s'), txt(30, 18, t('tate'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('zure'), naka.toFixed(2), naka < .5 ? 'ok' : ''), rd(t('yosoku'), Math.abs(soto) > 999 ? '—' : soto.toFixed(1), Math.abs(soto - 9.8) > 4 ? 'bad' : 'ok')),
        msg(t(ji === 1 ? 's_chokusen' : Math.abs(soto - 9.8) > 4 ? 's_bakuhatsu' : 's_mada')));
      view.dataset.v = [ji, naka.toFixed(2), soto.toFixed(1)].join(); if (!u) return;
      if (ji >= 2 && naka < .4) api.done(0); if (Math.abs(soto - 9.8) > 6) api.done(1);
    }
    draw();
  });

  add('band', (el, t, api) => {
    let x0 = 5, u = 0; const view = h('div');
    const r = rng(5), P = []; for (let i = 0; i < 10; i++) { const x = 2 + i * .8; P.push([x, 3 + .8 * x + (r() - .5) * 1.4]); }
    const n = P.length, mx = P.reduce((a, [x]) => a + x, 0) / n, my = P.reduce((a, [, y]) => a + y, 0) / n;
    let sxx = 0, sxy = 0; P.forEach(([x, y]) => { sxx += (x - mx) * (x - mx); sxy += (x - mx) * (y - my); });
    const b = sxy / sxx, a = my - b * mx, s2 = P.reduce((q, [x, y]) => q + Math.pow(y - (a + b * x), 2), 0) / (n - 2);
    const se = x => Math.sqrt(s2 * (1 + 1 / n + Math.pow(x - mx, 2) / sxx));
    el.append(slider(t('doko'), 0, 16, 1, 5, v => v, v => { x0 = +v; u = 1; draw(); }).el, view);
    function draw() {
      const g = svg(480, 160, { 'data-fit': 1, 'aria-label': t('aria') }), X = x => 30 + x / 16 * 420, Y = y => 134 - (y - 2) / 16 * 118, CL = y => Math.max(8, Math.min(150, Y(y)));
      g.append(s('rect', { x: X(9.2), y: 10, width: X(16) - X(9.2), height: 134, class: 'fs', style: 'opacity:.2' }), txt(X(12.6), 22, t('sotogawa'), 'm s'));
      let up = '', lo = ''; for (let x = 0; x <= 16; x += .25) { up += (up ? 'L' : 'M') + X(x).toFixed(1) + ' ' + CL(a + b * x + 2 * se(x)).toFixed(1); lo = (lo ? lo + 'L' : 'M') + X(x).toFixed(1) + ' ' + CL(a + b * x - 2 * se(x)).toFixed(1); }
      let ln = ''; for (let x = 0; x <= 16; x += .5) ln += (ln ? 'L' : 'M') + X(x).toFixed(1) + ' ' + CL(a + b * x).toFixed(1);
      g.append(path(up, 'lng', { style: 'fill:none;stroke-width:1.4;stroke-dasharray:3 3' }), path(lo, 'lng', { style: 'fill:none;stroke-width:1.4;stroke-dasharray:3 3' }), path(ln, 'lnb', { style: 'fill:none;stroke-width:2.2' }));
      P.forEach(([x, y]) => g.append(s('circle', { cx: X(x), cy: Y(y), r: 4, class: 'fa' })));
      g.append(line(X(x0), 10, X(x0), 144, 'lna', { style: 'stroke-dasharray:3 3' }), line(30, 144, 450, 144, 'ln'), txt(30, 158, '0', 's'), txt(450, 158, '16', 'e s'), txt(30, 18, t('tate'), 's'));
      const haba = 4 * se(x0);
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('yosoku'), (a + b * x0).toFixed(1)), rd(t('haba'), '±' + (2 * se(x0)).toFixed(1), haba > 8 ? 'bad' : 'ok')),
        msg(t(x0 > 9.2 ? 's_soto' : x0 < 2 ? 's_hidari' : 's_naka')));
      view.dataset.v = [x0, (a + b * x0).toFixed(1), (2 * se(x0)).toFixed(2)].join(); if (!u) return;
      if (x0 >= 14) api.done(0); if (x0 >= 4 && x0 <= 7) api.done(1);
    }
    draw();
  });
})();
