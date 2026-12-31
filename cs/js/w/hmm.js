/* 講座「見えないものを、見えるものから当てる」 */
(() => {
  const { add, h, s, svg, txt, line, path, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, m), pc = x => Math.round(x * 100) + '%';
  const E = [[.2, .4, .4], [.5, .4, .1]], A = [[.8, .2], [.2, .8]], P0 = [.5, .5];
  function post(e, a, p0) { const n = e.length, F = [], B = []; for (let i = 0; i < n; i++) { const q = [0, 1].map(j => (i ? F[i - 1][0] * a[0][j] + F[i - 1][1] * a[1][j] : p0[j]) * e[i][j]), z = q[0] + q[1]; F[i] = q.map(x => x / z); } B[n - 1] = [1, 1]; for (let i = n - 2; i >= 0; i--) { const q = [0, 1].map(j => a[j][0] * e[i + 1][0] * B[i + 1][0] + a[j][1] * e[i + 1][1] * B[i + 1][1]), z = q[0] + q[1]; B[i] = q.map(x => x / z); } return F.map((f, i) => { const u = f[0] * B[i][0], v = f[1] * B[i][1]; return u / (u + v); }); }

  add('hmmice', (el, t, api) => {
    const O = [3, 3, 1, 3, 2, 1, 1], view = h('div'); let u = 0; const bar = h('div', { class: 'row', style: 'gap:6px' }), bs = O.map((_, i) => { const b = btn('', () => { O[i] = O[i] % 3 + 1; u = 1; draw(); }); b.style.cssText = 'min-width:50px;padding:8px 4px'; bar.append(b); return b; }); el.append(h('span', { class: 'lbl' }, t('osu')), bar, view);
    function draw() {
      O.forEach((o, i) => { bs[i].textContent = t('ko', { n: o }); }); const e = O.map(o => [E[0][o - 1], E[1][o - 1]]), solo = e.map(q => q[0] / (q[0] + q[1])), all = post(e, A, P0), g = svg(480, 214, { 'data-fit': 1, 'aria-label': t('aria') }), X = i => 62 + i * 59, Y = v => 168 - v * 130; g.append(line(50, 168, 474, 168, 'ln'), line(50, Y(.5), 474, Y(.5), 'dash'), txt(46, Y(1) + 4, '100%', 'e s'), txt(46, Y(.5) + 4, '50%', 'e s'), txt(46, 172, '0%', 'e s')); let fl = 0; O.forEach((_, i) => { const f = Math.abs(solo[i] - .5) > .001 && (solo[i] > .5) !== (all[i] > .5); if (f) fl++; g.append(s('rect', { x: X(i), y: Y(solo[i]), width: 20, height: 168 - Y(solo[i]), class: 'fs' }), s('rect', { x: X(i) + 22, y: Y(all[i]), width: 20, height: 168 - Y(all[i]), class: all[i] > .5 ? 'fa' : 'fb' }), txt(X(i) + 21, 186, t('niti', { n: i + 1 }), 'm s'), txt(X(i) + 21, 204, t(all[i] > .5 ? 'atui' : 'samui'), 'm b')); });
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kawatta'), t('nitikan', { n: fl }))), msg(t(fl ? 's_kawatta' : 's_onaji'))); view.dataset.v = [O.join(''), all.map(pc), fl].join(); if (!u) return; if (!fl) api.done(0); if (fl >= 2) api.done(1);
    }
    draw();
  });

  add('hmmvit', (el, t, api) => {
    const SEQ = [3, 3, 1, 3, 1, 1, 2, 1]; let T = 5, k = 1; const view = h('div'); el.append(slider(t('hi'), 3, 8, 1, T, x => t('nitikan', { n: x }), x => { T = +x; k = 1; draw(); }).el, view);
    function draw() {
      const V = [], K = []; for (let i = 0; i < T; i++) { V[i] = []; K[i] = []; for (const j of [0, 1]) { const e = E[j][SEQ[i] - 1]; if (!i) { V[i][j] = P0[j] * e; continue; } const c = [0, 1].map(q => V[i - 1][q] * A[q][j]), b = c[1] > c[0] ? 1 : 0; K[i][j] = b; V[i][j] = c[b] * e; } } const end = k >= T + 1, W = 416 / T, X = i => 44 + W * (i + .5), Y = [64, 150], R = []; if (end) { let j = V[T - 1][1] > V[T - 1][0] ? 1 : 0; for (let i = T - 1; i >= 0; i--) { R[i] = j; j = K[i][j]; } } const g = svg(480, 206, { 'data-fit': 1, 'aria-label': t('aria') }); g.append(txt(4, Y[0] + 5, t('atui'), 's'), txt(4, Y[1] + 5, t('samui'), 's')); const n = Math.min(k, T); for (let i = 1; i < n; i++) for (const j of [0, 1]) for (const q of [0, 1]) { const best = K[i][j] === q, on = end && R[i] === j && R[i - 1] === q; g.append(line(X(i - 1) + 20, Y[q], X(i) - 20, Y[j], on ? 'lna' : best ? 'lnb' : 'dash', { 'stroke-width': on ? 5 : best ? 2.5 : 1 })); }
      for (let i = 0; i < T; i++) { g.append(txt(X(i), 22, t('ko', { n: SEQ[i] }), 'm b'), txt(X(i), 198, t('niti', { n: i + 1 }), 'm s')); if (i >= n) continue; const z = Math.max(V[i][0], V[i][1]); for (const j of [0, 1]) { const on = end ? R[i] === j : V[i][j] === z; g.append(s('circle', { cx: X(i), cy: Y[j], r: 20, class: end && on ? 'bxa' : 'bx' }), txt(X(i), Y[j] + 5, String(Math.round(V[i][j] / z * 100)), 'm s' + (on ? ' b' : ''))); } }
      view.replaceChildren(g, h('div', { class: 'row' }, end ? btn(t('hajime'), () => { k = 1; draw(); }) : btn(t(k < T ? 'tugi' : 'modoru'), () => { k++; if (k === T + 1) { api.done(0); if (T === 8) api.done(1); } draw(); }, 'pri')), h('div', { class: 'read' }, rd(t('miti'), t('tori', { n: 2 ** T })), rd(t('keisan'), t('kai', { n: 4 * (n - 1) }))), msg(t(end ? 's_end' : k === 1 ? 's_1' : k < T ? 's_naka' : 's_saigo') + (end ? '　' + R.map(j => t(j ? 'samui' : 'atui')).join('→') : ''))); view.dataset.v = [T, k, R.join('')].join();
    }
    draw();
  });

  add('hmmdice', (el, t, api) => {
    let six = .5, sw = .05, seed = 20, show = 0; const N = 140, view = h('div'); let u = 0; el.append(slider(t('deru'), .17, .9, .01, six, x => pc(+x), x => { six = +x; u = 1; draw(); }).el, slider(t('kae'), .01, .3, .01, sw, x => pc(+x), x => { sw = +x; u = 1; draw(); }).el, h('div', { class: 'row' }, btn(t('furu'), () => { seed++; u = 1; draw(); }), btn(t('seikai'), () => { show = 1; u = 1; draw(); }, 'pri')), view);
    function draw() {
      const r = rng(seed * 7919), S = [], O = []; let z = 1; for (let i = 0; i < N; i++) { const a = r(), b = r(); if (i && a < sw) z = 1 - z; S.push(z); O.push(b < (z ? 1 / 6 : six) ? 1 : 0); } const e = O.map(o => o ? [six, 1 / 6] : [1 - six, 5 / 6]), p = post(e, [[1 - sw, sw], [sw, 1 - sw]], [.5, .5]), ok = p.filter((q, i) => (q > .5) === (S[i] === 0)).length / N, g = svg(480, 196, { 'data-fit': 1, 'aria-label': t('aria') }), X = i => 36 + i * 3.1, Y = v => 140 - v * 96; O.forEach((o, i) => { if (o) g.append(s('rect', { x: X(i), y: 14, width: 2.6, height: 14, class: 'fa' })); }); g.append(txt(2, 26, t('roku'), 's'), line(36, 140, 470, 140, 'ln'), line(36, Y(.5), 470, Y(.5), 'dash'), txt(2, Y(1) + 6, t('ikasama'), 's'), txt(2, 140, t('futu'), 's')); g.append(path('M' + p.map((q, i) => X(i).toFixed(1) + ' ' + Y(q).toFixed(1)).join('L'), 'lnb', { style: 'fill:none;stroke-width:2.5' })); if (show) { S.forEach((q, i) => { if (!q) g.append(s('rect', { x: X(i), y: 154, width: 3.2, height: 14, class: 'fr' })); }); } g.append(txt(36, 186, t(show ? 'aka' : 'kakusi'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('rokusu'), t('kai', { n: O.reduce((a, b) => a + b, 0) }) + ' / ' + N), rd(t('atari'), show ? pc(ok) : '？', show ? ok >= .85 ? 'ok' : ok < .65 ? 'bad' : '' : '')), msg(t(!show ? 's_kakusi' : ok >= .85 ? 's_yoi' : ok < .65 ? 's_dame' : 's_maa'))); view.dataset.v = [six, sw, seed, show, ok.toFixed(3)].join(); if (!u || !show) return; if (ok >= .85) api.done(0); if (ok < .65) api.done(1);
    }
    draw();
  });
})();
