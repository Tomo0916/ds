/* 技術の紹介「熱い雲を、磁石でつかむ」：核融合炉のプラズマ制御 */
(() => {
  const { add, h, s, svg, txt, line, path, slider, pick, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);
  const DT = 1e-5, TMAX = .06, LAM = 900; /* 1ミリ秒ほどで、ずれが2.5倍になる */

  add('plhold', (el, t, api) => {
    let k = 2000, hz = 1, u = 0; const HZ = [1, 2, 5, 10, 20], view = h('div'), D = new Set();
    el.append(slider(t('hayasa'), 0, 4, 1, 1, v => t('khz', { n: HZ[v] }), v => { hz = +v; u = 1; draw(); }).el, slider(t('tsuyosa'), 500, 6000, 250, 2000, v => v, v => { k = +v; u = 1; draw(); }).el, view);
    function draw() {
      const per = Math.round(1 / (HZ[hz] * 1000) / DT), X = [], N = Math.round(TMAX / DT); let x = .01, cmd = 0, mx = 0, last = 0;
      for (let i = 0; i < N; i++) { if (i % per === 0) { cmd = -k * last; last = x; } x += (LAM * x + cmd) * DT; if (Math.abs(x) > .2) { x = Math.sign(x) * .2; } X.push(x); mx = Math.max(mx, Math.abs(x)); }
      const ok = Math.abs(X[N - 1]) < .002 && mx < .05, g = svg(480, 170, { 'data-fit': 1, 'aria-label': t('aria') }), PX = i => 30 + i / N * 440, PY = v => 85 - Math.max(-.11, Math.min(.11, v)) * 640;
      let d = ''; for (let i = 0; i < N; i += 8) d += (d ? 'L' : 'M') + PX(i).toFixed(1) + ' ' + PY(X[i]).toFixed(1);
      g.append(s('rect', { x: 30, y: PY(.01), width: 440, height: PY(-.01) - PY(.01), class: 'fg', opacity: .14 }), line(30, 85, 470, 85, 'ln'), path(d, ok ? 'lnb' : 'lnr', { style: 'fill:none;stroke-width:2' }), txt(30, 162, '0', 's'), txt(470, 162, t('ms', { n: 60 }), 'e s'), txt(30, 20, t('zure'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kekka'), t(ok ? 'tomatta' : mx >= .2 ? 'kabe' : 'yureru'), ok ? 'ok' : 'bad'), rd(t('mazure'), (mx * 100).toFixed(1) + ' cm')), msg(t(ok ? 's_ok' : k < LAM * 1.1 ? 's_yowai' : k * per * DT > 1.6 ? 's_tsuyo' : 's_yure'))); view.dataset.v = [HZ[hz], k, ok, (mx * 100).toFixed(1)].join(); if (!u) return; if (ok) D.add(1); if (HZ[hz] <= 2 && !ok) D.add(2); if (D.size === 2) api.done(0);
    }
    draw();
  });

  /* 2. 1つずつ直すか、まとめて直すか */
  add('plmix', (el, t, api) => {
    let m = 'betsu', c = .8, u = 0; const view = h('div'), D = new Set();
    el.append(h('div', { class: 'row' }, pick([['betsu', t('betsu')], ['matome', t('matome')]], m, v => { m = v; u = 1; draw(); }).el), slider(t('karami'), 0, .95, .05, .8, v => (+v).toFixed(2), v => { c = +v; u = 1; draw(); }).el, view);
    function draw() {
      const M = [[1, c], [c * .9, 1]], det = M[0][0] * M[1][1] - M[0][1] * M[1][0], IN = [[M[1][1] / det, -M[0][1] / det], [-M[1][0] / det, M[0][0] / det]], K = 1.2, N = 60, A = [[1, 0]];
      for (let i = 1; i < N; i++) { const [a, b] = A[i - 1], e = [-a, -b]; let v; if (m === 'betsu') v = [K * e[0], K * e[1]]; else v = [K * (IN[0][0] * e[0] + IN[0][1] * e[1]), K * (IN[1][0] * e[0] + IN[1][1] * e[1])]; A.push([a + M[0][0] * v[0] + M[0][1] * v[1], b + M[1][0] * v[0] + M[1][1] * v[1]]); }
      const last = Math.hypot(A[N - 1][0], A[N - 1][1]), ok = last < .02, g = svg(480, 170, { 'data-fit': 1, 'aria-label': t('aria') }), PX = i => 30 + i / N * 440, PY = v => 86 - Math.max(-1.6, Math.min(1.6, v)) * 48;
      [0, 1].forEach(j => { let d = ''; for (let i = 0; i < N; i++) d += (d ? 'L' : 'M') + PX(i).toFixed(1) + ' ' + PY(A[i][j]).toFixed(1); g.append(path(d, j ? 'lng' : 'lnb', { style: 'fill:none;stroke-width:2' })); });
      g.append(line(30, 86, 470, 86, 'ln'), txt(30, 20, t('ichi'), 's bl'), txt(96, 20, t('denryu'), 's g'), txt(30, 162, t('kaisu'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('nokori'), last < 10 ? last.toFixed(3) : t('hassan'), ok ? 'ok' : 'bad')), msg(t(m === 'matome' ? 's_matome' : c < .4 ? 's_yowai' : ok ? 's_betsu_ok' : 's_betsu'))); view.dataset.v = [m, c, ok, last < 10 ? last.toFixed(3) : 'x'].join(); if (!u) return; if (m === 'betsu' && !ok) D.add(1); if (m === 'matome' && c >= .8 && ok) D.add(2); if (D.size === 2) api.done(0);
    }
    draw();
  });

  /* 3. 練習の中と、本物 */
  add('plsim', (el, t, api) => {
    let w = 0, g0 = 1, u = 0; const view = h('div'), D = new Set();
    el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('manabi')), pick([['0', t('ittei')], ['1', t('barabara')]], '0', v => { w = +v; u = 1; draw(); }).el), slider(t('chigai'), 0.5, 1.6, .05, 1, v => t('bai', { n: (+v).toFixed(2) }), v => { g0 = +v; u = 1; draw(); }).el, view);
    const run = gr => { /* 学んだ強さで、本物を動かす。強すぎればゆれ、弱すぎれば間に合わない */
      const K = w ? 2000 : 3600, N = 1200; let x = .01, mx = 0, cmd = 0; for (let i = 0; i < N; i++) { if (i % 20 === 0) cmd = -K * x; x += (LAM * x + cmd * gr) * DT * 2; mx = Math.max(mx, Math.abs(x)); if (Math.abs(x) > .2) return [0, 20]; } return [Math.abs(x) < .003 ? 1 : 0, mx * 100]; };
    function draw() {
      const R = []; for (let z = .5; z <= 1.61; z += .05) R.push([z, run(z)[0]]); const [ok, mx] = run(g0), g = svg(480, 150, { 'data-fit': 1, 'aria-label': t('aria') }), X = v => 34 + (v - .5) / 1.1 * 428;
      R.forEach(([z, o]) => g.append(s('rect', { x: X(z) - 8, y: 44, width: 16, height: 30, class: o ? 'fg' : 'fr', opacity: .5 }))); g.append(line(34, 92, 462, 92, 'ln'), txt(X(.5), 112, '0.5', 'm s'), txt(X(1), 112, t('onaji'), 'm s'), txt(X(1.6), 112, '1.6', 'm s'), line(X(1), 36, X(1), 92, 'lna'), s('circle', { cx: X(g0), cy: 59, r: 10, style: 'fill:none;stroke:var(--on);stroke-width:2.5' }), txt(34, 28, t('honmono'), 's'), txt(240, 140, t('yoko'), 'm s'));
      const n = R.filter(q => q[1]).length;
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kekka'), t(ok ? 'seikou' : 'shippai'), ok ? 'ok' : 'bad'), rd(t('ugoku'), t('ko', { n }) + ' / ' + R.length, n > 15 ? 'ok' : 'bad')), msg(t(w ? 's_baraok' : ok ? 's_itteiok' : 's_ittei'))); view.dataset.v = [w, g0.toFixed(2), ok, n].join(); if (!u) return; if (!w && !ok) D.add(1); if (w && n >= 18) D.add(2); if (D.size === 2) api.done(0);
    }
    draw();
  });
})();
