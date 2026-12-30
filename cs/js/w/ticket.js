/* 技術の紹介「人気チケットの予約」 */
(() => {
  const { add, h, s, svg, txt, line, pick, slider, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x), yen = n => Math.round(n).toLocaleString('en-US'), sw = (c, l) => h('span', { style: 'white-space:nowrap' }, h('i', { style: `display:inline-block;width:.9em;height:.9em;border-radius:3px;margin-right:.35em;vertical-align:-.1em;background:var(${c})` }), l);

  add('rushload', (el, t, api) => {
    let n = 8000, k = 0; const C = 1000, T = 90, view = h('div'), M = {};
    const sim = (N, re, room) => { const q = [], done = new Uint8Array(N), last = new Int32Array(N).fill(-1), at = Array.from({ length: T }, () => []), ln = [], O = []; let lp = 0, qh = 0, tot = 0, bad = 0; for (let i = 0; i < N; i++) at[Math.floor((i / N) ** 1.5 * 10)].push(i); for (let u = 0; u < T; u++) { const put = i => { q.push(i, u); last[i] = u; }; for (const i of at[u]) if (room) ln.push(i); else put(i); if (room) for (let j = 0; j < C * .9 && lp < ln.length; j++) put(ln[lp++]); let g = 0, w = 0; for (let j = 0; j < C && qh < q.length; j++) { const i = q[qh], b = q[qh + 1]; qh += 2; if (re && (done[i] || b !== last[i] || u - b >= 5)) w++; else if (!done[i]) { done[i] = 1; g++; } } if (re) for (let i = 0; i < N; i++) if (last[i] >= 0 && !done[i] && u - last[i] >= 5) put(i); tot += g; bad += w; O.push([g, w]); } return { O, tot, bad }; };
    el.append(slider(t('n'), 2000, 40000, 2000, n, v => t('ko', { n: yen(v) }), v => { n = +v; draw(1); }).el, row(t('k'), pick([0, 1, 2].map(i => [i, t('k' + i)]), 0, v => { k = +v; draw(1); }).el), view);
    function draw(u) {
      const R = M[n + '/' + k] || (M[n + '/' + k] = sim(n, k > 0, k === 2)), g = svg(480, 190, { 'aria-label': t('aria') }), X = i => 46 + i * 4.75, Y = v => 156 - v * .135; for (let i = 0; i <= 1000; i += 500) g.append(line(46, Y(i), 474, Y(i), 'lns'), txt(40, Y(i) + 4, yen(i), 'e s mono')); R.O.forEach(([a, b], i) => { if (a) g.append(s('rect', { x: X(i), y: Y(a), width: 3.8, height: 156 - Y(a), class: 'fg' })); if (b) g.append(s('rect', { x: X(i), y: Y(a + b), width: 3.8, height: Y(a) - Y(a + b), class: 'fr' })); }); for (let i = 0; i <= 90; i += 15) g.append(txt(X(i), 173, String(i), 'm s mono')); g.append(txt(474, 188, t('x') + ' →', 'e s'));
      const all = R.tot >= n; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('g'), t('ko', { n: yen(R.tot) }), all ? 'ok' : 'ng'), rd(t('w'), t('ki', { n: yen(R.bad) }), R.bad ? 'ng' : '')), msg(t(k === 2 ? 'm3' : R.bad > 1000 ? 'm2' : n > 14000 ? 'm1' : 'm0'))); if (!u) return; if (k === 1 && n === 20000 && R.bad > 1000) api.done(0); if (k === 2 && n >= 20000 && all) api.done(1);
    }
    draw();
  });

  add('seathold', (el, t, api) => {
    let H = 15; const view = h('div'), run = (H, sd) => { const r = rng(sd), ev = Array.from({ length: 400 }, () => []), L = []; let fr = 200, so = 0, cut = 0, idle = 0, all = -1; for (let m = 0; m < 180; m++) { for (const p of ev[m]) if (p) { so++; if (so === 200) all = m; } else fr++; for (let i = 0; i < 20 && fr; i++) { const gone = r() < .3, p = 1 + Math.floor(-Math.log(1 - r()) * 3.2); fr--; if (gone || p > H) { if (!gone) cut++; idle += H; ev[m + H].push(0); } else ev[m + p].push(1); } L.push([so, 200 - so - fr]); } return { L, cut, idle, all }; };
    el.append(slider(t('h'), 1, 60, 1, H, v => t('hf', { n: v }), v => { H = +v; draw(1); }).el, view);
    function draw(u) {
      const A = [1, 2, 3, 4, 5, 6].map(i => run(H, i)), av = f => A.reduce((p, x) => p + f(x), 0) / 6, cut = Math.round(av(x => x.cut)), idle = Math.round(av(x => x.idle)), L = A[0].L, all = A.every(x => x.all > 0) ? Math.round(av(x => x.all)) : 0, g = svg(480, 190, { 'aria-label': t('aria') }), W = 440 / 180; g.append(s('rect', { x: 34, y: 10, width: 440, height: 146, style: 'fill:var(--soft)' })); L.forEach(([a, b], i) => { g.append(s('rect', { x: 34 + i * W, y: 156 - a * .73, width: W + .3, height: a * .73, class: 'fg' }), s('rect', { x: 34 + i * W, y: 156 - (a + b) * .73, width: W + .3, height: b * .73, class: 'fa' })); }); for (let i = 0; i <= 180; i += 30) g.append(txt(34 + i * W, 173, String(i), (i === 180 ? 'e' : 'm') + ' s mono')); g.append(txt(28, 18, '200', 'e s mono'), txt(28, 158, '0', 'e s mono'), txt(474, 188, t('x') + ' →', 'e s'));
      view.replaceChildren(g, h('p', { class: 'msg', style: 'display:flex;gap:1.2em;flex-wrap:wrap;margin:4px 0' }, sw('--ok', t('s')), sw('--acc', t('o')), sw('--soft', t('f'))), h('div', { class: 'read' }, rd(t('c'), t('ko', { n: cut }), cut > 60 ? 'ng' : 'ok'), rd(t('i'), t('se', { n: yen(idle) }), idle > 1000 ? 'ng' : 'ok'), rd(t('a'), all ? t('mi', { n: all }) : t('no'))), msg(t(cut > 60 ? 'm0' : idle > 1000 ? 'm2' : 'm1'))); if (!u) return; if (H === 1) api.done(0); if (cut <= 60 && idle <= 1000) api.done(1);
    }
    draw();
  });

  add('seatgap', (el, t, api) => {
    let k = 0, n = 20; const R = 14, W = 11, S = new Set(), view = h('div');
    const run = (rule, N) => { const r = rng(2), G = Array.from({ length: R }, () => Array(W).fill(0)); let no = 0, sold = 0; for (let c = 1; c <= N; c++) { const u = r(), z = r(), g = u < .12 ? 1 : u < .72 ? 2 : u < .85 ? 3 : 4, C = []; for (let i = 0; i < R; i++) for (let j = 0; j + g <= W; j++) { if (G[i].slice(j, j + g).some(x => x)) continue; const a = j >= 1 && !G[i][j - 1] && (j === 1 || G[i][j - 2]), b = j + g < W && !G[i][j + g] && (j + g === W - 1 || G[i][j + g + 1]); C.push([i, j, (a ? 1 : 0) + (b ? 1 : 0)]); } if (!C.length) { no++; continue; } const m = Math.min(...C.map(x => x[2])), D = rule ? C.filter(x => x[2] === m) : C, [i, j] = D[z * D.length | 0]; for (let q = 0; q < g; q++) G[i][j + q] = c; sold += g; } return { G, no, sold }; };
    el.append(row(t('k'), pick([[0, t('k0')], [1, t('k1')]], 0, v => { k = +v; draw(1); }).el), slider(t('n'), 0, 100, 5, n, v => t('ku', { n: v }), v => { n = +v; draw(1); }).el, view);
    function draw(u) {
      const { G, no, sold } = run(k, n), g = svg(480, 312, { 'aria-label': t('aria') }); let lone = 0; for (let i = 0; i < R; i++) for (let j = 0; j < W; j++) { const c = G[i][j], x = 18 + j * 41, y = 4 + i * 22, al = !c && (j === 0 || G[i][j - 1]) && (j === W - 1 || G[i][j + 1]); if (al) lone++; g.append(s('rect', { x, y, width: c && j < W - 1 && G[i][j + 1] === c ? 41 : 35, height: 17, rx: 4, style: `fill:var(${c ? '--blue' : al ? '--ng' : '--soft'})` })); if (al) g.append(txt(x + 17, y + 13, '1', 'm s b', { style: 'fill:var(--card)' })); }
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('s'), String(sold), sold > 145 ? 'ok' : ''), rd(t('g'), String(lone), lone > 3 ? 'ng' : 'ok'), rd(t('r'), String(no))), msg(t(k ? (n < 40 ? 'm0' : 'm2') : lone > 3 ? 'm1' : 'm0'))); if (!u) return; if (n === 100) { S.add(k); if (!k) api.done(0); if (S.size === 2) api.done(1); }
    }
    draw();
  });

  add('lotline', (el, t, api) => {
    let b = 20, k = 0; const view = h('div'), F = 190, P = 760; el.append(slider(t('b'), 0, 500, 10, b, v => t('ko', { n: v }), v => { b = +v; draw(1); }).el, row(t('k'), pick([[0, t('k0')], [1, t('k1')]], 0, v => { k = +v; draw(1); }).el), view);
    function draw(u) {
      let q; if (!k) { const B = Math.min(100, b), f = Math.min(100 - B, Math.round((100 - B) * .84)); q = [f, 100 - B - f, B]; } else { const N = F + P + b, B = Math.round(100 * b / N), f = Math.round(100 * F / N); q = [f, 100 - B - f, B]; } const g = svg(480, 214, { 'aria-label': t('aria') }), cl = i => i < q[2] ? '--ng' : i < q[2] + q[0] ? '--blue' : '--ok'; for (let i = 0; i < 100; i++) g.append(s('rect', { x: 10 + i % 20 * 23.2, y: 6 + (i / 20 | 0) * 40, width: 19, height: 33, rx: 4, style: `fill:var(${cl(i)})` }));
      view.replaceChildren(g, h('p', { class: 'msg', style: 'display:flex;gap:1.2em;flex-wrap:wrap;margin:4px 0' }, sw('--ng', `${t('r')} ${t('ma', { n: q[2] })}`), sw('--blue', `${t('f')} ${t('ma', { n: q[0] })}`), sw('--ok', `${t('s')} ${t('ma', { n: q[1] })}`)), h('div', { class: 'read' }, rd(t('p'), t('pc', { n: (q[1] / P * 100).toFixed(1) }))), msg(t(!k ? 'm0' : b >= 200 ? 'm2' : 'm1'))); if (!u) return; if (!k && q[2] === 100) api.done(0); if (k && b >= 200) api.done(1);
    }
    draw();
  });
})();
