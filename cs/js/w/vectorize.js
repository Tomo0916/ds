/* 講座「まとめて計算する：NumPyは、なぜ速いのか」 */
(() => {
  const { add, h, s, svg, txt, line, path, slider, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, m);

  add('vecstep', (el, t, api) => {
    const V = [3, 7, 2, 5], BOX = [[300, 70], [90, 112], [392, 108], [196, 74]]; let m = 'list', k = 0; const view = h('div'); el.append(h('div', { class: 'row' }, pick([['list', t('list')], ['arr', t('arr')]], m, v => { m = v; k = 0; draw(); }).el), view); const LS = ['l1', 'l2', 'l3', 'l4', 'l5', 'l6'], AS = ['a1', 'a2', 'a3'];
    function draw() {
      const L = m === 'list', per = L ? 6 : 3, all = L ? 24 : 3, i = L ? Math.floor((k - 1) / 6) : -1, st = k ? (k - 1) % per : -1, g = svg(480, 224, { 'data-fit': 1, 'aria-label': t('aria') }), done = L ? Math.floor(k / 6) : k >= 3 ? 4 : 0; g.append(txt(8, 28, t('moto'), 's'), txt(8, 196, t('kekka'), 's'));
      for (let j = 0; j < 4; j++) { const x = 90 + j * 92, on = L ? j === i && st >= 0 : k > 0; if (L) { g.append(s('rect', { x, y: 10, width: 84, height: 26, rx: 3, class: on && st === 0 ? 'bxa' : 'bx' }), txt(x + 42, 28, t('banti'), 'm s'), line(x + 42, 36, BOX[j][0] + 28, BOX[j][1], on && st === 1 ? 'lna' : 'dash', { 'stroke-width': on && st === 1 ? 3 : 1 }), s('rect', { x: BOX[j][0], y: BOX[j][1], width: 62, height: 26, rx: 5, class: on && (st === 1 || st === 2) ? 'bxa' : 'bxb' }), txt(BOX[j][0] + 31, BOX[j][1] + 18, t('hako', { n: V[j] }), 'm s')); } else g.append(s('rect', { x, y: 10, width: 92, height: 26, class: k === 1 ? 'bxa' : 'bxb' }), txt(x + 46, 28, String(V[j]), 'm b')); const fin = L ? j < done : done === 4, now = on && (L ? st >= 4 : st === 2); g.append(s('rect', { x, y: 178, width: L ? 84 : 92, height: 26, rx: L ? 3 : 0, class: fin ? 'bxg' : now ? 'bxa' : 'bxs' }), txt(x + (L ? 42 : 46), 196, fin ? String(V[j] * 2) : '', 'm b')); }
      view.replaceChildren(g, h('div', { class: 'row' }, k < all ? btn(t('tugi'), () => { k++; fin(); draw(); }, 'pri') : btn(t('hajime'), () => { k = 0; draw(); }), ...(k < all ? [btn(t('saigo'), () => { k = all; fin(); draw(); })] : [])), h('div', { class: 'read' }, rd(t('siname'), t('kai', { n: k })), rd(t('owatta'), t('ko', { n: done }))), msg(k ? t((L ? LS : AS)[st]) + (k === all ? '　' + t(L ? 'e_list' : 'e_arr') : '') : t(L ? 's_list' : 's_arr'))); view.dataset.v = [m, k, done].join(); function fin() { if (k === all) api.done(L ? 0 : 1); }
    }
    draw();
  });

  add('vecsimd', (el, t, api) => {
    let b = 8, w = 32, n = 16, u = 0; const view = h('div'); el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('kata')), pick([[8, 'float64'], [4, 'float32'], [1, 'int8']], b, v => { b = +v; u = 1; draw(); }).el), h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('haba')), pick([[16, '128'], [32, '256'], [64, '512']], w, v => { w = +v; u = 1; draw(); }).el), slider(t('kazu'), 1, 64, 1, n, x => t('ko', { n: x }), x => { n = +x; u = 1; draw(); }).el, view);
    function draw() {
      const L = w / b, q = Math.floor(n / L), r = n % L, tot = q + r, g = svg(480, 142, { 'data-fit': 1, 'aria-label': t('aria') }), C = ['bxa', 'bxb', 'bxg']; for (let i = 0; i < n; i++) { const G = Math.floor(i / L); g.append(s('rect', { x: 16 + i % 16 * 28, y: 8 + Math.floor(i / 16) * 33, width: 26, height: 28, rx: 3, class: G < q ? C[G % 3] : 'bxs' }), txt(29 + i % 16 * 28, 27 + Math.floor(i / 16) * 33, String(G < q ? G + 1 : q + i - q * L + 1), 'm s')); }
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('itido'), t('ko', { n: L })), rd(t('meirei'), t('kai', { n: tot })), rd(t('nokori'), t('ko', { n: r }))), msg(t(L > n ? 's_oosugi' : r ? 's_nokori' : 's_pittari'))); view.dataset.v = [b, w, n, tot, r].join(); if (!u) return; if (n === 64 && tot === 1) api.done(0); if (r && q) api.done(1);
    }
    draw();
  });

  add('vecbroad', (el, t, api) => {
    const SH = { hyo: [3, 4], yoko: [4], tate: [3, 1], san: [3], hito: [] }, nm = a => '(' + a.join(', ') + (a.length === 1 ? ',' : '') + ')'; let a = 'hyo', b = 'hito', u = 0; const opt = ks => ks.map(k => [k, nm(SH[k])]), view = h('div'); el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, 'A'), pick(opt(['hyo', 'tate', 'yoko']), a, v => { a = v; u = 1; draw(); }).el), h('div', { class: 'row' }, h('span', { class: 'lbl' }, 'B'), pick(opt(['hito', 'yoko', 'san', 'tate']), b, v => { b = v; u = 1; draw(); }).el), view);
    const pad = x => { const q = [...x]; while (q.length < 2) q.unshift(1); return q; };
    function draw() {
      const A = pad(SH[a]), B = pad(SH[b]), ok = [0, 1].every(i => A[i] === B[i] || A[i] === 1 || B[i] === 1), R = [0, 1].map(i => Math.max(A[i], B[i])), va = (i, j) => (i % A[0]) * A[1] + (j % A[1]) + 1, vb = (i, j) => 10 * ((i % B[0]) * B[1] + (j % B[1]) + 1), g = svg(480, 150, { 'data-fit': 1, 'aria-label': t('aria') }); const grid = (x, S, f, c, name) => { const P = ok ? R : S; g.append(txt(x + 66, 18, name, 'm b')); for (let i = 0; i < P[0]; i++) for (let j = 0; j < P[1]; j++) { const org = i < S[0] && j < S[1]; g.append(s('rect', { x: x + j * 34, y: 28 + i * 34, width: 32, height: 32, rx: 3, class: org ? c : 'bxs' }), txt(x + 16 + j * 34, 49 + i * 34, String(f(i, j)), 'm s' + (org ? ' b' : ''))); } }; grid(6, A, va, 'bxa', 'A ' + nm(SH[a])); g.append(txt(152, 82, '＋', 'm b')); grid(168, B, vb, 'bxb', 'B ' + nm(SH[b])); g.append(txt(314, 82, '＝', 'm b')); if (ok) grid(330, R, (i, j) => va(i, j) + vb(i, j), 'bxg', t('kotae') + ' ' + (SH[a].length < 2 && SH[b].length < 2 ? nm([R[1]]) : nm(R))); else g.append(txt(402, 82, t('dame'), 'm b'));
      const st = !ok ? 's_dame' : A[0] === B[0] && A[1] === B[1] ? 's_onaji' : (A[0] < R[0] || A[1] < R[1]) && (B[0] < R[0] || B[1] < R[1]) ? 's_ryoho' : !SH[b].length ? 's_hito' : 's_nobi'; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kuraberu'), nm(A) + '　' + nm(B)), rd(t('kekka'), t(ok ? 'dekiru' : 'dame'), ok ? 'ok' : 'bad')), msg(t(st))); view.dataset.v = [a, b, ok, st].join(); if (!u) return; if (!ok) api.done(0); if (a === 'hyo' && b === 'tate') api.done(1); if (st === 's_ryoho') api.done(2);
    }
    draw();
  });
})();
