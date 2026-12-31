/* 講座「通りすぎるデータを、覚えずに調べる」 */
(() => {
  const { add, h, s, svg, txt, line, box, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = (m, c) => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, c ? h('b', { class: c }, m) : m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x);

  add('reserv', (el, t, api) => {
    const N = 12, r = rng(77); let m = 0, i = 0, c = 0, H = null; const view = h('div'), re = () => { i = 0; c = 0; H = null; draw(); }, pr = k => k === 1 ? 1 : m ? .5 : 1 / k; el.append(row(t('m'), pick([0, 1].map(k => [k, t('m' + k)]), m, v => { m = +v; re(); }).el), view);
    const run = () => { let q = 0; for (let k = 1; k <= N; k++) if (r() < pr(k)) q = k; return q; };
    function draw(u) {
      const g = svg(480, H ? 246 : 90, { 'aria-label': t('aria') }), X = k => 24 + k * 39.3; for (let k = 0; k < N; k++) { const on = c === k + 1, past = k < i; g.append(s('circle', { cx: X(k), cy: 40, r: 15, style: on ? 'fill:var(--acc)' : `fill:var(--${past ? 'soft' : 'card'});stroke:var(--${past ? 'line' : 'sub'});stroke-width:1.5` })); const q = txt(X(k), 45, k + 1, 'm mono'); if (on) q.setAttribute('style', 'fill:#101114;font-weight:700'); else if (past) q.setAttribute('style', 'opacity:.5'); g.append(q); } if (i < N) g.append(txt(X(i), 82, '▲', 'm ac'));
      if (H) { const mx = Math.max(...H, 1); g.append(line(6, 222, 474, 222, 'ln')); H.forEach((v, k) => g.append(s('rect', { x: X(k) - 14, y: 222 - v / mx * 120, width: 28, height: v / mx * 120, class: 'fb' }), txt(X(k), 214 - v / mx * 120, v, 'm s mono'), txt(X(k), 240, k + 1, 'm s mono'))); }
      const go = () => { i++; if (r() < pr(i)) c = i; }, a = btn(t('one'), () => { go(); draw(1); }, 'primary'), b = btn(t('all'), () => { while (i < N) go(); draw(1); }, ''); a.disabled = b.disabled = i >= N; view.replaceChildren(g, h('div', { class: 'row' }, a, b, btn(t('re'), re, 'sm')), h('div', { class: 'row' }, btn(t('many'), () => { H = Array(N).fill(0); for (let q = 0; q < 6000; q++) H[run() - 1]++; draw(1); api.done(m); }, '')), h('div', { class: 'read' }, rd(t('now'), c ? t('nin', { n: c }) : t('non')), rd(t('p'), i < N ? t('pc', { n: Math.round(pr(i + 1) * 100) }) : t('end'))), msg(t(H ? (m ? 's4' : 's3') : i >= N ? 's2' : i ? 's1' : 's0'), H ? (m ? 'ng' : 'ok') : ''));
    }
    draw();
  });

  add('heavy', (el, t, api) => {
    const D = ['ABACAADABAACAABADACABA', 'DBCDAAAABABBADBBADACCC'], cnt = q => { const o = {}; [...q].forEach(x => { o[x] = (o[x] || 0) + 1; }); return o; }; let k = 1, d = 0, i = 0, M = {}; const view = h('div'), re = () => { i = 0; M = {}; draw(); }; el.append(slider(t('k'), 1, 3, 1, k, v => t('gyo', { n: v }), v => { k = +v; re(); }).el, row(t('d'), pick([0, 1].map(q => [q, t('d' + q)]), d, v => { d = +v; re(); }).el), view);
    const step = () => { const x = D[d][i++]; if (M[x]) M[x]++; else if (Object.keys(M).length < k) M[x] = 1; else Object.keys(M).forEach(y => { if (!--M[y]) delete M[y]; }); };
    function draw(u) {
      const S = D[d], n = S.length, g = svg(480, 176, { 'aria-label': t('aria') }), W = 42; [...S].forEach((x, j) => { const X = 9 + (j % 11) * W, Y = 6 + Math.floor(j / 11) * 40, now = j === i - 1; const b = box(X, Y, 36, 32, now ? 'bxa' : 'bx'); g.append(b); const q = txt(X + 18, Y + 22, x, 'm mono'); if (j < i && !now) { q.setAttribute('style', 'opacity:.35'); b.style.opacity = .45; } g.append(q); }); const K = Object.keys(M); g.append(txt(10, 108, t('memo'), 's')); for (let j = 0; j < k; j++) { const X = 10 + j * 156, on = K[j]; g.append(box(X, 116, 146, 50, on ? 'bxb' : 'bx'), txt(X + 73, 148, on ? `${on}　${M[on]}` : t('emp'), on ? 'm l b' : 'm s')); }
      const end = i >= n, C = cnt(S), top = Object.keys(C).sort((a, b) => C[b] - C[a]), a = btn(t('one'), () => { step(); draw(1); }, 'primary'), b = btn(t('all'), () => { while (i < n) step(); draw(1); }, ''); a.disabled = b.disabled = end; const w = !i ? 's0' : !end ? 's1' : k > 1 ? 's4' : d ? 's3' : 's2'; view.replaceChildren(g, h('div', { class: 'row' }, a, b, btn(t('re'), re, 'sm')), h('div', { class: 'read' }, rd(t('real'), end ? top.map(x => t('rn', { x, n: C[x] })).join('　') : '？')), msg(t(w, { n: k + 1 }), end ? (w === 's3' ? 'ng' : 'ok') : '')); if (!u || !end) return; if (!d && k === 1 && M.A) api.done(0); if (d && k === 1 && !M[top[0]]) api.done(1); if (d && k > 1 && M[top[0]]) api.done(2);
    }
    draw();
  });

  add('cms', (el, t, api) => {
    const V = 2000, r = rng(15), P = [...Array(V)].map((_, i) => 1 / (i + 1)), sm = P.reduce((a, b) => a + b, 0), C = P.map(p => Math.max(1, Math.round(p / sm * 30000))), hs = [...Array(5)].map((_, k) => { const q = rng(900 + k * 31); return C.map(() => q()); }), W = [50, 100, 200, 400, 800]; let w = 1, d = 2; const view = h('div'); el.append(slider(t('w'), 0, 4, 1, w, v => t('n', { n: W[v] }), v => { w = +v; draw(1); }).el, slider(t('d'), 1, 5, 1, d, v => t('n', { n: v }), v => { d = +v; draw(1); }).el, view);
    function draw(u) {
      const T = [...Array(d)].map((_, k) => { const a = Array(W[w]).fill(0); C.forEach((c, i) => { a[Math.floor(hs[k][i] * W[w])] += c; }); return a; }), E = C.map((c, i) => Math.min(...T.map((a, k) => a[Math.floor(hs[k][i] * W[w])]))), er = E.map((e, i) => e - C[i]), av = er.reduce((a, b) => a + b, 0) / V, mx = Math.max(...er), bad = er.indexOf(mx), S = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 19].filter(i => i !== bad).concat(bad), top = Math.max(...S.map(i => E[i])), g = svg(480, 316, { 'aria-label': t('aria') });
      S.forEach((i, j) => { const y = 6 + j * 25.5, k = 340 / top; g.append(txt(74, y + 14, t('vid', { n: i + 1 }), 'e s'), s('rect', { x: 80, y, width: Math.max(1.5, C[i] * k), height: 18, class: 'fb' })); if (er[i]) g.append(s('rect', { x: 80 + C[i] * k, y, width: Math.max(1.5, er[i] * k), height: 18, class: 'fa' })); g.append(txt(86 + E[i] * k, y + 14, er[i] ? `${C[i]}＋${er[i]}` : C[i], 's mono')); });
      const tot = d * W[w]; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('mem'), t('kos', { n: tot }), ''), rd(t('err'), t('kai', { n: Math.round(av) })), rd(t('mx'), t('kai', { n: mx }), mx <= 500 ? 'ok' : mx > 2000 ? 'ng' : '')), msg(t(mx > 500 ? 's0' : av > 12 ? 's1' : 's2'))); if (!u) return; if (d === 1 && tot === 800) api.done(0); if (d > 1 && tot <= 800 && mx <= 500) api.done(1);
    }
    draw();
  });
})();
