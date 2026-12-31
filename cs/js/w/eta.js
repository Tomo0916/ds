/* 技術の紹介「あと23分」 */
(() => {
  const { add, h, s, svg, txt, line, path, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, m), F = n => Math.round(n).toLocaleString('en-US');

  add('etqueue', (el, t, api) => {
    let q = 4400, d = 60, cap = 4000, u = 0; const view = h('div'), se = {}; el.append(slider(t('kuru'), 3000, 6000, 200, q, v => t('dai', { n: F(v) }), v => { q = +v; u = 1; draw(); }).el, slider(t('nagasa'), 30, 120, 15, d, v => t('fun', { n: v }), v => { d = +v; u = 1; draw(); }).el, view);
    function draw() {
      // 1分ごと：混む時間の前後は 2800台/時
      const N = 300, Q = [0], IN = i => (i >= 30 && i < 30 + d ? q : 2800) / 60; let end = 0; for (let i = 0; i < N; i++) { const o = Q[i] > 0 ? cap * .92 / 60 : cap / 60; Q.push(Math.max(0, Q[i] + IN(i) - o)); if (Q[i + 1] > 1) end = i + 1; } const mx = Math.max(...Q), wait = mx / (cap * .92 / 60), pk = Q.indexOf(mx), g = svg(480, 210, { 'data-fit': 1, 'aria-label': t('aria') }), X = i => 46 + i / N * 420, top = Math.max(600, mx), Y = v => 160 - v / top * 130; g.append(s('rect', { x: X(30), y: 24, width: X(30 + d) - X(30), height: 136, class: 'fb', opacity: .16 }), txt(X(30) + 4, 18, t('komu'), 's'), line(46, 160, 466, 160, 'ln')); let D = `M${X(0)} 160`; Q.forEach((v, i) => { D += `L${X(i).toFixed(1)} ${Y(v).toFixed(1)}`; }); g.append(path(D + `L${X(N)} 160Z`, 'fa', { opacity: .35 }), path(D, 'lna', { style: 'fill:none;stroke-width:2.6' })); [0, 60, 120, 180, 240, 300].forEach(i => g.append(txt(X(i), 178, t('ji', { n: i / 60 }), i ? (i === 300 ? 'e s' : 'm s') : 's'))); if (mx > 1) { g.append(txt(X(pk) + (pk > 200 ? -6 : 6), Y(mx) - 6, t('daisu', { n: F(mx) }), pk > 200 ? 'e s' : 's')); g.append(txt(X(end), 198, t('owari'), end > 270 ? 'e s' : 'm s'), line(X(end), 160, X(end), 184, 'dash')); }
      const after = Math.max(0, end - 30 - d), sc = mx < 2 ? 's_nashi' : end >= N - 1 ? 's_owaranai' : after > d ? 's_nagai' : 's_ari'; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('okure'), t('fun', { n: Math.round(wait) }), wait > 20 ? 'bad' : mx < 2 ? 'ok' : ''), rd(t('nokori'), end >= N - 1 ? t('ijou') : t('fun', { n: after }))), msg(t(sc))); view.dataset.v = [q, d, F(mx), Math.round(wait), after, sc].join(); if (!u) return; if (mx < 2) api.done(0); if (after > d) api.done(1);
    }
    draw();
  });

  // 道は20区間（1区間2km）。混む区間が、時間とともに広がる
  const spd = (k, m) => { const c = 13, z = Math.max(0, Math.min(1, (m - 20) / 35)) * Math.max(0, Math.min(1, (150 - m) / 40)), w = 4.5 * z; return k <= c && k > c - w * 1.6 ? 80 - 62 * z : k > c && k <= c + 1 ? 80 - 25 * z : 80; }, go = (dep, f) => { let m = dep; const P = [[dep, 0]]; for (let k = 0; k < 20; k++) { const v = f(k, m); m += 2 / v * 60; P.push([m, k + 1]); } return P; };
  add('etnow', (el, t, api) => {
    let dep = 0, u = 0; const view = h('div'), se = {}; el.append(slider(t('deru'), 0, 120, 5, dep, v => t('fungo', { n: v }), v => { dep = +v; u = 1; draw(); }).el, view);
    function draw() {
      const A = go(dep, spd), B = go(dep, k => spd(k, dep)), ta = A[20][0] - dep, tb = B[20][0] - dep, g = svg(480, 254, { 'data-fit': 1, 'aria-label': t('aria') }), X = m => 50 + m / 190 * 416, Y = k => 218 - k * 9.8; for (let i = 0; i < 38; i++) for (let k = 0; k < 20; k++) { const v = spd(k, i * 5 + 2.5); g.append(s('rect', { x: X(i * 5), y: Y(k + 1), width: 416 / 38 + .3, height: 10, class: v < 35 ? 'fr' : v < 60 ? 'fa' : 'fs', opacity: v < 35 ? .6 : v < 60 ? .38 : .1 })); } const pl = (P, c) => g.append(path('M' + P.map(([m, k]) => X(m).toFixed(1) + ' ' + Y(k).toFixed(1)).join('L'), c, { style: 'fill:none;stroke-width:3.2' })); pl(B, 'lnb'); pl(A, 'lnk'); g.append(path('', '')); g.lastChild.remove(); g.append(s('circle', { cx: X(dep), cy: Y(0), r: 5, class: 'fk' })); [0, 60, 120, 180].forEach(m => g.append(txt(X(m), 236, t('funs', { n: m }), m ? 'm s' : 's'))); g.append(txt(44, Y(20) + 8, '40km', 'e s'), txt(44, Y(0), '0', 'e s'), txt(466, 252, t('jiku'), 'e s'));
      const er = tb - ta; se[er > 3 ? 'o' : er < -3 ? 's' : 'z'] = 1; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('yosou'), t('fun', { n: Math.round(tb) })), rd(t('honto'), t('fun', { n: Math.round(ta) })), rd(t('hazure'), t('fun', { n: (er > 0 ? '+' : er < -.5 ? '−' : '') + Math.abs(Math.round(er)) }), Math.abs(er) < 3 ? 'ok' : 'bad')), msg(t(er < -3 ? 's_mijikai' : er > 3 ? 's_nagai' : 's_onaji'))); view.dataset.v = [dep, Math.round(tb), Math.round(ta)].join(); if (!u) return; if (er < -8) api.done(0); if (er > 5) api.done(1);
    }
    draw();
  });

  const DAY = (() => { const r = rng(12), o = []; for (let i = 0; i < 200; i++) { const z = -Math.log(1 - r()) * 5.2; o.push(18 + z + (r() < .05 ? 14 + r() * 12 : 0) + r() * 2); } return o.sort((a, b) => a - b); })(), AV = DAY.reduce((a, b) => a + b, 0) / 200;
  add('etsafe', (el, t, api) => {
    let m = 0, u = 0; const view = h('div'); el.append(slider(t('yoyuu'), 0, 30, 1, m, v => t('fun', { n: v }), v => { m = +v; u = 1; draw(); }).el, view);
    function draw() {
      const L = AV + m, late = DAY.filter(d => d > L).length, wt = DAY.filter(d => d <= L).reduce((q, d) => q + L - d, 0) / Math.max(1, 200 - late), H = Array(20).fill(0); DAY.forEach(d => { H[Math.max(0, Math.min(19, Math.floor((d - 16) / 2)))]++; }); const g = svg(480, 206, { 'data-fit': 1, 'aria-label': t('aria') }), X = v => 40 + (v - 16) / 40 * 426, mx = Math.max(...H); H.forEach((c, i) => { const v = 16 + i * 2, ok = v + 1 <= L; g.append(s('rect', { x: X(v) + 1, y: 160 - c / mx * 130, width: X(2) - X(0) - 2, height: c / mx * 130, class: ok ? 'fb' : 'fr', opacity: .85 })); }); g.append(line(40, 160, 466, 160, 'ln'), line(X(AV), 20, X(AV), 164, 'dash'), txt(X(AV) + 4, 16, t('heikin', { n: Math.round(AV) }), 's'), line(X(Math.min(56, L)), 26, X(Math.min(56, L)), 166, 'lna', { 'stroke-width': 3.4 })); [20, 30, 40, 50].forEach(v => g.append(txt(X(v), 180, t('fun', { n: v }), 'm s'))); g.append(txt(40, 200, t('jiku'), 's'));
      const p = late / 2; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('okureru'), t('hi', { n: p }), p > 30 ? 'bad' : p <= 10 ? 'ok' : ''), rd(t('matsu'), t('fun', { n: Math.round(wt) }))), msg(t(m <= 1 ? 's_heikin' : p > 10 ? 's_mada' : p > 5 ? 's_yoi' : p > 1 ? 's_katai' : 's_katasugi'))); view.dataset.v = [m, p, Math.round(wt)].join(); if (!u) return; if (p <= 10) api.done(0); if (p <= 2) api.done(1);
    }
    draw();
  });
})();
