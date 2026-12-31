/* 講座「いっしょに動く度合いを、1つの数にする：相関係数」 */
(() => {
  const { add, h, s, svg, txt, line, path, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, m);
  const av = L => L.reduce((a, b) => a + b, 0) / L.length, sd = L => { const m = av(L); return Math.sqrt(av(L.map(x => (x - m) ** 2))); };
  const cor = P => { const X = P.map(p => p[0]), Y = P.map(p => p[1]), a = av(X), b = av(Y), u = sd(X), v = sd(Y); return u && v ? av(P.map(p => (p[0] - a) * (p[1] - b))) / u / v : 0; };
  const rank = L => { const I = L.map((v, i) => [v, i]).sort((a, b) => a[0] - b[0]), R = []; for (let i = 0; i < I.length;) { let j = i; while (j < I.length && Math.abs(I[j][0] - I[i][0]) < 1e-9) j++; for (let k = i; k < j; k++) R[I[k][1]] = (i + j - 1) / 2; i = j; } return R; };
  const spear = P => { const a = rank(P.map(p => p[0])), b = rank(P.map(p => p[1])); return cor(a.map((x, i) => [x, b[i]])); };
  const gauss = r => () => { let q = 0; for (let i = 0; i < 12; i++) q += r(); return q - 6; }, F = x => (x < -.004 ? '−' : '') + Math.abs(x).toFixed(2);
  /* 平均0、ばらつき1、相関ちょうどkの点を作る */
  const make = (k, n, sdv) => { const g = gauss(rng(sdv)); let A = [...Array(n)].map(g), B = [...Array(n)].map(g); const z = L => { const m = av(L), d = sd(L); return L.map(x => (x - m) / d); }; A = z(A); const c = av(A.map((x, i) => x * B[i])) / av(A.map(x => x * x)); B = z(z(B).map((x, i) => x)); const c2 = av(A.map((x, i) => x * B[i])); B = z(B.map((x, i) => x - c2 * A[i])); return A.map((x, i) => [x, k * x + Math.sqrt(1 - k * k) * B[i]]); };

  add('crarea', (el, t, api) => {
    let k = 7, w = 0; const view = h('div'); el.append(slider(t('tuyo'), -10, 10, 1, k, x => F(x / 10), x => { k = +x; draw(1); }).el, h('div', { class: 'row' }, btn(t('tugi'), () => { w = (w + 1) % 14; draw(1); })), view);
    function draw(u) {
      const P = make(k / 10, 14, 5), g = svg(480, 300, { 'data-fit': 1, 'aria-label': t('aria') }), X = v => 240 + v * 78, Y = v => 150 - v * 54; g.append(s('rect', { x: 30, y: 8, width: 420, height: 284, class: 'bx' }), line(240, 8, 240, 292, 'ln dash'), line(30, 150, 450, 150, 'ln dash'), txt(446, 166, t('xj'), 'e s'), txt(246, 22, t('yj'), 's')); const p = P[w], pr = p[0] * p[1]; g.append(s('rect', { x: Math.min(X(0), X(p[0])), y: Math.min(Y(0), Y(p[1])), width: Math.abs(X(p[0]) - X(0)), height: Math.abs(Y(p[1]) - Y(0)), class: pr >= 0 ? 'fg' : 'fr', style: 'opacity:.35' })); P.forEach((q, i) => g.append(s('circle', { cx: X(q[0]), cy: Y(q[1]), r: i === w ? 8 : 5.5, class: q[0] * q[1] >= 0 ? 'fg' : 'fr' })));
      const ps = P.filter(q => q[0] * q[1] >= 0).length, r = cor(P); view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kono'), F(p[0]) + ' × ' + F(p[1]) + ' = ' + F(pr), pr >= 0 ? 'ok' : 'bad'), rd(t('hei'), F(r)), rd(t('kosu'), ps + ' / ' + (14 - ps))), msg(t(r > .95 ? 's_1' : r < -.95 ? 's_m1' : Math.abs(r) < .15 ? 's_0' : r > 0 ? 's_p' : 's_m'))); view.dataset.v = [k, w, r.toFixed(3), ps].join(); if (!u) return; if (k <= -5) api.done(0); if (k === 0) api.done(1);
    }
    draw();
  });

  add('crguess', (el, t, api) => {
    const Q = [.9, .3, -.6, 0, .6, -.9, .5, .1]; let i = 0, ans = null, ok = 0, n = 0; const view = h('div'); el.append(view); const opt = v => { const L = v >= 0 ? [v, v - .3, v + .3, -v - .3] : [v, v + .3, v - .3, -v]; return [...new Set(L.map(x => Math.round(Math.max(-1, Math.min(1, x)) * 10) / 10))].slice(0, 4).sort((a, b) => a - b); };
    function draw() {
      const v = Q[i % Q.length], P = make(v, 90, 40 + i), g = svg(480, 232, { 'data-fit': 1, 'aria-label': t('aria') }); g.append(s('rect', { x: 100, y: 6, width: 280, height: 220, class: 'bx' })); P.forEach(p => g.append(s('circle', { cx: 240 + Math.max(-3, Math.min(3, p[0])) * 44, cy: 116 - Math.max(-3, Math.min(3, p[1])) * 34, r: 3.6, class: 'fb' }))); view.replaceChildren(g, h('div', { class: 'row' }, ...opt(v).map(x => btn(F(x), () => { if (ans !== null) return; ans = x; n++; if (x === v) ok++; if (n >= 5) api.done(0); if (ok >= 3) api.done(1); draw(); }))), ...(ans === null ? [] : [h('div', { class: 'row' }, btn(t('tugi'), () => { i++; ans = null; draw(); }, 'pri'))]), h('div', { class: 'read' }, rd(t('atari'), ok + ' / ' + n)), msg(ans === null ? t('s_toi') : t(ans === v ? 's_ok' : Math.abs(ans) > Math.abs(v) ? 's_oo' : 's_ko', { n: F(v), p: Math.round(v * v * 100) }))); view.dataset.v = [i, v, ans, cor(P).toFixed(3)].join();
    }
    draw();
  });

  add('crshape', (el, t, api) => {
    const g0 = gauss(rng(8)), L = { sen: [...Array(24)].map((_, i) => { const x = i / 23 * 4 - 2; return [x, x + g0() * .35]; }), uji: [...Array(24)].map((_, i) => { const x = i / 23 * 4 - 2; return [x, x * x - 2]; }), en: [...Array(24)].map((_, i) => [1.9 * Math.cos(i / 24 * 6.2832), 1.9 * Math.sin(i / 24 * 6.2832)]), kyu: [...Array(24)].map((_, i) => { const x = i / 23 * 4 - 2; return [x, Math.exp((x + 2) * 1.6) / 602 * 4 - 2]; }), hazu: [...make(0, 23, 31).map(p => [p[0] * .35 - 1.1, p[1] * .35 - 1.1]), [1.9, 1.9]] }; let k = 'sen'; const view = h('div'), seen = {}; el.append(h('div', { class: 'row' }, pick(Object.keys(L).map(x => [x, t(x)]), k, x => { k = x; draw(1); }).el), view);
    function draw(u) { const P = L[k], g = svg(480, 236, { 'data-fit': 1, 'aria-label': t('aria') }); g.append(s('rect', { x: 100, y: 6, width: 280, height: 224, class: 'bx' })); P.forEach(p => g.append(s('circle', { cx: 240 + p[0] * 60, cy: 118 - p[1] * 48, r: 5, class: 'fb' }))); const a = cor(P), b = spear(P); view.replaceChildren(g, h('div', { class: 'read' }, rd(t('r'), F(a)), rd(t('jun'), F(b))), msg(t('s_' + k))); view.dataset.v = [k, a.toFixed(3), b.toFixed(3)].join(); if (!u) return; seen[k] = 1; if (seen.uji && seen.en) api.done(0); if (seen.kyu && seen.hazu) api.done(1); }
    draw();
  });

  add('crcut', (el, t, api) => {
    const P = make(.6, 300, 77); let c = 0; const view = h('div'); el.append(slider(t('goukaku'), 0, 90, 10, c, x => t('ue', { n: 100 - x }), x => { c = +x; draw(1); }).el, view); const S = P.map(p => p[0]).sort((a, b) => a - b);
    function draw(u) { const th = c ? S[Math.round(300 * c / 100)] : -9, In = P.filter(p => p[0] >= th), r = cor(In), g = svg(480, 260, { 'data-fit': 1, 'aria-label': t('aria') }), X = v => 250 + Math.max(-3.1, Math.min(3.1, v)) * 68, Y = v => 122 - Math.max(-3.1, Math.min(3.1, v)) * 36; g.append(s('rect', { x: 36, y: 6, width: 430, height: 232, class: 'bx' })); P.forEach(p => { const on = p[0] >= th; g.append(s('circle', { cx: X(p[0]), cy: Y(p[1]), r: 3.6, class: on ? 'fa' : 'fs', style: on ? '' : 'opacity:.35' })); }); if (c) g.append(line(X(th), 6, X(th), 238, 'lna dash')); g.append(txt(466, 255, t('xj'), 'e s'), txt(40, 20, t('yj'), 's')); view.replaceChildren(g, h('div', { class: 'read' }, rd(t('zenin'), F(cor(P))), rd(t('dake'), F(r), r < .35 ? 'bad' : 'ok'), rd(t('nin'), t('hito', { n: In.length }))), msg(t(!c ? 's_zen' : r < .35 ? 's_kie' : 's_heru'))); view.dataset.v = [c, r.toFixed(3), In.length].join(); if (!u) return; if (c && r < .35) api.done(0); }
    draw();
  });
})();
