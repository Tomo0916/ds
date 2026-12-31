/* 津波の予測：進む波を計算する、前もって計算しておいた表、大きさの見積もり、沖の観測から逆算 */
(() => {
  const { h, s, svg, txt, box, line, path, btn, slider, pick, rng } = window.CS;
  const read = (l, v) => h('span', { class: 'read' }, l, h('b', { class: 'mono' }, v));
  /* 横1次元の海。左が沖、右が岸。浅い水の式を、本当に解く */
  const N = 300, DX = 1000;                         /* 1ます 1km、300km */
  const dep = i => { const x = i / N; return x < .5 ? 5000 : x < .8 ? 5000 - (x - .5) / .3 * 4800 : Math.max(10, 200 - (x - .8) / .2 * 190); };
  const H = [...Array(N)].map((_, i) => dep(i));
  function solve(src, secs, rec) {                  /* src(i) はじめの海面の高さ(m) */
    const e = H.map((_, i) => src(i)), q = new Float64Array(N + 1), dt = 3, g = 9.8, n = Math.round(secs / dt), out = []; const mx = e.map(Math.abs);
    for (let k = 1; k <= n; k++) {
      for (let i = 1; i < N; i++) q[i] -= g * (H[i] + H[i - 1]) / 2 * dt / DX * (e[i] - e[i - 1]);
      q[0] = -Math.sqrt(g * H[0]) * e[0]; q[N] = 0;
      for (let i = 0; i < N; i++) { e[i] -= dt / DX * (q[i + 1] - q[i]); if (e[i] > mx[i]) mx[i] = e[i]; }
      if (rec && k % rec === 0) out.push(e.slice());
    }
    return { out, mx, e };
  }
  const bump = (c, w, a) => i => a * Math.exp(-((i - c) ** 2) / (2 * w * w));

  /* 1. 波は、浅い所でおそくなり、高くなる */
  let W1 = null;
  window.CS.add('shoalwave', (el, t, api) => {
    W1 = W1 || solve(bump(75, 14, 2), 3600, 20); let m = 0; const view = h('div');
    function draw(u) {
      const e = m ? W1.out[m * 1 - 1] : H.map((_, i) => bump(75, 14, 2)(i)), v = svg(480, 236, { 'aria-label': t('aria'), 'data-fit': 1 }), X = i => 14 + i * 1.51, S = 70, Y = q => S - q * 13;
      let best = 0, bi = 0; e.forEach((q, i) => { if (q > best && i > 20) { best = q; bi = i; } });
      let d = `M${X(0)} ${Y(e[0])}`; e.forEach((q, i) => { d += `L${X(i).toFixed(1)} ${Y(q).toFixed(1)}`; }); let b = ''; H.forEach((q, i) => { b += `L${X(i).toFixed(1)} ${(S + 14 + q / 5000 * 124).toFixed(1)}`; });
      v.append(s('path', { d: d + `L${X(N - 1)} ${S + 14 + H[N - 1] / 5000 * 124}` + b.split('L').filter(Boolean).reverse().map(p => 'L' + p).join('') + 'Z', class: 'fb', opacity: .55 }), path(d, 'lnb'), s('path', { d: `M${X(0)} 222` + b + `L${X(N - 1)} 222Z`, class: 'fs' }), line(X(0), S, X(N - 1), S, 'lns'));
      v.append(txt(X(4), 18, t('oki'), 's'), txt(X(N - 4), 18, t('kishi'), 'e s'), s('circle', { cx: X(bi), cy: Y(best) - 7, r: 4, class: 'fa' }));
      const c = Math.sqrt(9.8 * H[bi]) * 3.6;
      view.replaceChildren(v, h('div', { class: 'reads' }, read(t('taka'), t('m', { n: best.toFixed(1) })), read(t('fuka'), t('m', { n: Math.round(H[bi]).toLocaleString('en-US') })), read(t('haya'), t('kmh', { n: Math.round(c) }))), h('p', { class: 'msg' }, m === 0 ? t('s0') : bi > 292 ? t('s_kishi') : bi > 180 ? t('s_asa') : t('s_oki')));
      if (u) { if (H[bi] < 1000) api.done(0); if (bi > 285) api.done(1); }
    }
    el.append(slider(t('jikan'), 0, 60, 1, m, v => t('fun', { n: v }), v => { m = v; draw(1); }).el, view); draw();
  });

  /* 2. いま計算するか、前もって計算しておくか */
  window.CS.add('wavebank', (el, t, api) => {
    let calc = 20, arr = 25, db = false; const seen = new Set(), view = h('div');
    function draw(u) {
      const quake = 2, w = quake + (db ? 1 : calc), rest = arr - w, v = svg(480, 120, { 'aria-label': t('aria'), 'data-fit': 1 }), X = m => 20 + m * 10.8;
      v.append(s('rect', { x: X(0), y: 40, width: X(quake) - X(0), height: 30, class: 'fs' }), s('rect', { x: X(quake), y: 40, width: X(w) - X(quake), height: 30, class: db ? 'fb' : 'fa' }));
      if (rest > 0) v.append(s('rect', { x: X(w), y: 40, width: X(arr) - X(w), height: 30, class: 'fg' }), rest < 7 ? '' : txt((X(w) + X(arr)) / 2, 60, t('nige'), 'm s'));
      v.append(line(X(arr), 24, X(arr), 84, 'lnr'), txt(X(arr), 18, t('tou'), 'm s'), line(X(0), 84, X(41), 84, 'ln')); for (const q of [0, 10, 20, 30, 40]) v.append(txt(X(q), 102, t('fun', { n: q }), 'm s'));
      view.replaceChildren(v, h('div', { class: 'reads' }, read(t('kei'), t('fun', { n: w })), read(t('noko'), rest > 0 ? t('fun', { n: rest }) : t('mani'))), h('p', { class: 'msg' }, rest <= 0 ? t('s_ng') : db ? t('s_db') : t('s_calc')));
      if (u) { if (!db && rest <= 0) api.done(0); if (db && arr <= 10 && rest > 0) api.done(1); }
    }
    el.append(slider(t('tsuku'), 5, 40, 1, arr, v => t('fun', { n: v }), v => { arr = v; draw(1); }).el, pick([[false, t('b0')], [true, t('b1')]], db, v => { db = v; draw(1); }).el, view); draw();
  });

  /* 3. 近い計算を2つ選んで、あいだを取る */
  window.CS.add('quakebank', (el, t, api) => {
    let mg = 7.9; const view = h('div');
    const ht = m => 1.2 * Math.pow(10, .5 * (m - 7.0) * 1.05), cls = x => x > 10 ? 4 : x > 5 ? 3 : x > 3 ? 2 : x > 1 ? 1 : 0;
    function draw(u) {
      const v = svg(480, 210, { 'aria-label': t('aria'), 'data-fit': 1 }), X = m => 50 + (m - 6.5) / 2.7 * 410, Y = x => 176 - Math.min(x, 12) * 13;
      [[1, 'k1'], [3, 'k3'], [5, 'k5'], [10, 'k10']].forEach(([x, k]) => v.append(line(50, Y(x), 462, Y(x), 'lns dash'), txt(46, Y(x) + 4, t(k), 'e s')));
      let d = ''; for (let m = 6.5; m <= 9.2; m += .02) d += `${d ? 'L' : 'M'}${X(m).toFixed(1)} ${Y(ht(m)).toFixed(1)}`; v.append(path(d, 'lnb'));
      for (const m of [7, 8, 9]) v.append(txt(X(m), 196, 'M' + m, 'm s')); v.append(line(50, 176, 462, 176, 'ln'), s('circle', { cx: X(mg), cy: Y(ht(mg)), r: 7, class: 'fa' }), line(X(9), Y(ht(9)), X(9), 176, 'lnr dash'), txt(X(9) - 5, 14, t('hon'), 'e s r'));
      const c = cls(ht(mg));
      view.replaceChildren(v, h('div', { class: 'reads' }, read(t('yoso'), t('m', { n: ht(mg).toFixed(1) })), read(t('kei'), t('c' + c))), h('p', { class: 'msg' }, mg < 8.2 ? t('s_low') : mg < 8.8 ? t('s_mid') : t('s_ok')));
      if (u) { if (mg <= 7.9) api.done(0); if (mg >= 8.9 && mg <= 9.1) api.done(1); }
    }
    el.append(slider(t('mag'), 6.5, 9.2, .1, mg, v => 'M' + v.toFixed(1), v => { mg = v; draw(1); }).el, view); draw();
  });

  /* 4. 沖の観測から、もとの盛り上がりを逆算する */
  let B4 = null;
  window.CS.add('inverse1d', (el, t, api) => {
    const SRC = [40, 65, 90, 115], TRUE = [.6, 2.4, 1.2, .2], REC = 150, T = 1500;
    const run = () => { const o = c => solve(bump(c, 11, 1), T, 10); B4 = B4 || SRC.map(o).map(r => ({ rec: r.out.map(e => e[REC]), })); return B4; };
    let a = [1, 1, 1, 1], auto = false; const view = h('div'), G = run(), n = G[0].rec.length;
    const R = rng(4), obs = [...Array(n)].map((_, k) => TRUE.reduce((q, w, j) => q + w * G[j].rec[k], 0) + (R() - .5) * .03);
    const err = () => { let q = 0, z = 0; for (let k = 0; k < n; k++) { const p = a.reduce((x, w, j) => x + w * G[j].rec[k], 0); q += (p - obs[k]) ** 2; z += obs[k] ** 2; } return Math.sqrt(q / z); };
    function fit() { const A = SRC.map((_, i) => SRC.map((_, j) => G[i].rec.reduce((q, x, k) => q + x * G[j].rec[k], 0))), b = SRC.map((_, i) => G[i].rec.reduce((q, x, k) => q + x * obs[k], 0)); for (let i = 0; i < 4; i++) { const p = A[i][i]; for (let j = i; j < 4; j++) A[i][j] /= p; b[i] /= p; for (let r = 0; r < 4; r++) if (r !== i) { const f = A[r][i]; for (let j = i; j < 4; j++) A[r][j] -= f * A[i][j]; b[r] -= f * b[i]; } } return b.map(x => Math.round(x * 10) / 10); }
    function draw(u) {
      const v = svg(480, 214, { 'aria-label': t('aria'), 'data-fit': 1 }), X = k => 40 + k / (n - 1) * 424, Y = q => 110 - q * 62; const cur = (f, c) => { let d = ''; for (let k = 0; k < n; k++) d += `${d ? 'L' : 'M'}${X(k).toFixed(1)} ${Y(f(k)).toFixed(1)}`; v.append(path(d, c)); };
      v.append(line(40, 110, 464, 110, 'lns')); cur(k => obs[k], 'lnb'); cur(k => a.reduce((x, w, j) => x + w * G[j].rec[k], 0), 'lna dash'); for (const m of [0, 10, 20]) v.append(txt(X(m * 2), 206, t('fun', { n: m }), 'm s')); v.append(txt(44, 16, t('hako'), 's'));
      const e = err();
      view.replaceChildren(v, h('div', { class: 'reads' }, read(t('zure'), Math.round(e * 100) + '%')), h('p', { class: 'msg' }, e < .08 ? t('s_ok') : e < .3 ? t('s_near') : t('s0')));
      if (u) { if (e < .3) api.done(0); if (e < .08) api.done(1); }
    }
    const sl = SRC.map((c, j) => slider(t('b' + j), 0, 3, .1, a[j], v => t('m', { n: v.toFixed(1) }), v => { a[j] = v; draw(1); }));
    el.append(...sl.map(x => x.el), h('div', { class: 'row' }, btn(t('auto'), () => { const f = fit(); f.forEach((x, j) => sl[j].set(Math.max(0, Math.min(3, x)))); })), view); draw();
  });
})();
