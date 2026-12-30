/* 技術の紹介「ファイルを分け合う」 */
(() => {
  const { add, h, s, svg, txt, line, pick, slider, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x);

  add('dlcurve', (el, t, api) => {
    let n = 50, u = 20; const T1 = n => Math.max(80, n * 8), T2 = (n, u) => Math.max(80, n * 8000 / (1000 + n * u)), view = h('div'), f = v => v < 100 ? t('sec', { n: Math.round(v) }) : t('min', { n: (v / 60).toFixed(v < 600 ? 1 : 0) });
    el.append(slider(t('n'), 10, 1000, 10, n, v => t('ko', { n: v }), v => { n = +v; draw(1); }).el, slider(t('u'), 0, 50, 5, u, v => t('mb', { n: v }), v => { u = +v; draw(1); }).el, view);
    function draw(w) {
      const g = svg(480, 236, { 'aria-label': t('aria') }), X = v => 46 + v / 1000 * 420, Y = v => 200 - v / 60 / 140 * 172, P = fn => { const a = []; for (let i = 5; i <= 1000; i += 5) a.push(X(i).toFixed(1) + ',' + Y(fn(i)).toFixed(1)); return a.join(' '); }; for (let i = 0; i <= 120; i += 40) g.append(s('line', { x1: 46, y1: Y(i * 60), x2: 466, y2: Y(i * 60), style: 'stroke:var(--line);stroke-width:1' }), txt(40, Y(i * 60) + 4, String(i), 'e s mono')); for (let i = 0; i <= 1000; i += 250) g.append(txt(X(i), 217, String(i), 'm s mono')); g.append(txt(46, 14, t('y'), 's'), txt(466, 233, t('x') + ' →', 'e s'), s('polyline', { points: P(T1), class: 'ln lna' }), s('polyline', { points: P(i => T2(i, u)), class: 'ln lnb', style: u ? '' : 'stroke-dasharray:8 6' }), s('circle', { cx: X(n), cy: Y(T1(n)), r: 7, class: 'fa' }), s('circle', { cx: X(n), cy: Y(T2(n, u)), r: 7, class: 'fb' }));
      const a = T1(n), b = T2(n, u); view.replaceChildren(g, h('div', { class: 'read' }, rd(t('a'), f(a)), rd(t('b'), f(b), b < a * .8 ? 'ok' : '')), msg(t(!u ? 'm2' : a > b * 1.2 ? 'm1' : 'm0'))); if (!w) return; if (n === 1000 && u) api.done(0); if (!u) api.done(1);
    }
    draw();
  });

  add('piecehash', (el, t, api) => {
    let k = 0, bad = new Set(), c = 0; const r = rng(77), D = Array.from({ length: 16 }, () => Array.from({ length: 24 }, () => r() * 256 | 0)), hs = a => { let x = 0x811c9dc5; for (const v of a) { x ^= v; x = Math.imul(x, 0x01000193); } x ^= x >>> 15; return (x >>> 0); }, hx = (v, n) => v.toString(16).padStart(8, '0').slice(0, n), W = D.map(hs), WA = hs(D.flat()), view = h('div'); el.append(row(t('k'), pick([[0, t('k0')], [1, t('k1')]], 0, v => { k = +v; draw(); }).el), view);
    function draw() {
      const N = D.map((d, i) => bad.has(i) ? d.map((v, j) => j === 7 ? v ^ 1 : v) : d), G = N.map(hs), GA = hs(N.flat()), g = svg(480, 230, { 'aria-label': t('aria') });
      for (let i = 0; i < 16; i++) { const x = 8 + i % 4 * 117, y = 8 + (i / 4 | 0) * 55, no = k ? G[i] !== W[i] : GA !== WA, col = !k ? (no ? '--sub' : '--ok') : no ? '--ng' : '--ok'; g.append(s('rect', { x, y, width: 111, height: 48, rx: 7, style: `fill:var(${!k ? (no ? '--soft' : '--okbg') : no ? '--ngbg' : '--okbg'});stroke:var(${col});stroke-width:${k && no ? 2.6 : 1.4}` }), txt(x + 9, y + 20, String(i + 1), 's b')); if (k) g.append(txt(x + 103, y + 20, hx(W[i], 6), 'e s mono'), txt(x + 103, y + 39, hx(G[i], 6), 'e s mono b' + (no ? ' r' : ''))); else g.append(txt(x + 60, y + 30, no ? '？' : '✓', 'm b')); }
      const no = bad.size > 0; view.replaceChildren(g, k ? h('p', { class: 'msg', style: 'margin:2px 0' }, `↑ ${t('want')}　↓ ${t('got')}`) : h('div', { class: 'read' }, rd(t('want'), hx(WA, 8)), rd(t('got'), hx(GA, 8), no ? 'ng' : 'ok')), h('div', { class: 'row' }, btn(t('br'), () => { const A = [6, 11, 2, 13, 9]; if (c < A.length) bad.add(A[c++]); api.done(k); draw(); }, 'pri'), btn(t('re'), () => { bad = new Set(); c = 0; draw(); }, 'sm')), h('div', { class: 'read' }, rd(t('again'), t('mb', { n: !no ? 0 : k ? bad.size * 4 : 64 }), no ? 'ng' : ''), rd(t('tbl'), t('by', { n: k ? 64 : 4 }))), msg(t(!no ? 'm0' : k ? 'm2' : 'm1')));
    }
    draw();
  });

  add('swarmsim', (el, t, api) => {
    const N = 10, K = 16; let k = 0, L = 12, R, tm = 0; const view = h('div'), bx = h('div');
    const run = () => { const r = rng(1), H = Array.from({ length: N }, () => new Set()), log = [H.map(x => new Set(x))]; for (let q = 0; q < 60; q++) { if (H.every(x => x.size === K)) return { log, ok: 1 }; const cnt = Array.from({ length: K }, (_, i) => H.filter(x => x.has(i)).length), old = H.map(x => new Set(x)), busy = new Set(), ups = [...(q < L ? [-1, -1] : []), ...H.keys()].map(x => [r(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]); let any = 0; for (const u of ups) { const C = []; for (let d = 0; d < N; d++) if (d !== u && !busy.has(d)) { const w = []; for (let i = 0; i < K; i++) if (!H[d].has(i) && (u < 0 || old[u].has(i))) w.push(i); if (w.length) C.push([d, w]); } if (!C.length) continue; const [d, w] = C[r() * C.length | 0]; let p = w[0]; if (k) { const m = Math.min(...w.map(i => cnt[i])), z = w.filter(i => cnt[i] === m); p = z[r() * z.length | 0]; } H[d].add(p); cnt[p]++; busy.add(d); any = 1; } if (!any) return { log, ok: 0 }; log.push(H.map(x => new Set(x))); } return { log, ok: 0 }; };
    const st = () => { R = run(); tm = 0; mk(); draw(); }, mk = () => bx.replaceChildren(slider(t('t'), 0, R.log.length - 1, 1, tm, v => t('kai', { n: v }), v => { tm = +v; draw(); }).el, h('div', { class: 'row' }, btn(t('end'), () => { tm = R.log.length - 1; mk(); draw(); }, 'pri')));
    el.append(row(t('k'), pick([[0, t('k0')], [1, t('k1')]], 0, v => { k = +v; st(); }).el), slider(t('l'), 9, 30, 1, L, v => t('kai', { n: v }), v => { L = +v; st(); }).el, bx, view);
    function draw() {
      const H = R.log[tm], pv = R.log[Math.max(0, tm - 1)], g = svg(480, 262, { 'aria-label': t('aria') }), end = tm === R.log.length - 1; for (let i = 0; i < N; i++) for (let j = 0; j < K; j++) { const on = H[i].has(j), nw = on && !pv[i].has(j); g.append(s('rect', { x: 8 + j * 29, y: 4 + i * 21, width: 26, height: 18, rx: 4, style: `fill:var(${nw ? '--acc' : on ? '--blue' : '--soft'})` })); } let gone = 0; g.append(txt(8, 256, t('cnt'), 's')); for (let j = 0; j < K; j++) { const c = H.filter(x => x.has(j)).length, z = !c && tm >= L; if (z) gone++; g.append(txt(21 + j * 29, 232, String(c), 'm s mono b' + (z ? ' r' : ''))); }
      const full = H.filter(x => x.size === K).length; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('have'), t('nin', { n: full }), full === N ? 'ok' : ''), rd(t('gone'), t('ko', { n: gone }), gone ? 'ng' : '')), msg(end && R.ok ? t(tm > L ? 'm1' : 'm4', { n: tm }) : end ? t('m2') : t(tm >= L ? 'm3' : 'm0'))); if (!end || !tm) return; if (!k && !R.ok) api.done(0); if (k && R.ok && L <= 20) api.done(1);
    }
    st();
  });

  add('titfortat', (el, t, api) => {
    let k = 0, u = 3; const S = new Set([3]), M = {}, view = h('div');
    const sim = (me, tft, sd) => { const N = 24, r = rng(sd), cap = [me, ...Array.from({ length: N - 1 }, (_, i) => 1 + i % 8)], opt = Array(N).fill(0); let G = cap.map(() => Array(N).fill(0)), sum = 0, n = 0; for (let q = 0; q < 75; q++) { const X = cap.map(() => Array(N).fill(0)); for (let i = 0; i < N; i++) { const o = []; for (let j = 0; j < N; j++) if (j !== i) o.push([j, tft ? G[j][i] + r() * .01 : r()]); o.sort((a, b) => b[1] - a[1]); if (q % 3 === 0) do opt[i] = r() * N | 0; while (opt[i] === i); const Z = new Set([o[0][0], o[1][0], o[2][0], o[3][0], opt[i]]); Z.forEach(j => { X[i][j] = cap[i] / Z.size; }); } G = X; if (q >= 25) { for (const a of G) sum += a[0]; n++; } } return sum / n; };
    const val = (tft, me) => M[tft + '/' + me] || (M[tft + '/' + me] = (sim(me, tft, 1) + sim(me, tft, 2) + sim(me, tft, 3)) / 3);
    el.append(row(t('k'), pick([[0, t('k0')], [1, t('k1')]], 0, v => { k = +v; S.clear(); draw(1); }).el), slider(t('u'), 0, 10, 1, u, v => t('v', { n: v }), v => { u = +v; draw(1); }).el, view);
    function draw(w) {
      const g = svg(480, 220, { 'aria-label': t('aria') }), X = v => 40 + v * 42, Y = v => 186 - v * 19, P = []; for (let i = 0; i <= 8; i += 2) g.append(s('line', { x1: 40, y1: Y(i), x2: 460, y2: Y(i), style: 'stroke:var(--line);stroke-width:1' }), txt(33, Y(i) + 4, String(i), 'e s mono')); for (let i = 0; i <= 10; i++) { g.append(txt(X(i), 203, String(i), 'm s mono')); P.push(X(i) + ',' + Y(val(k, i)).toFixed(1)); } g.append(txt(40, 16, t('y'), 's'), txt(460, 218, t('x') + ' →', 'e s'), s('polyline', { points: P.join(' '), class: 'ln lnb' }), s('circle', { cx: X(u), cy: Y(val(k, u)), r: 8, class: 'fa' }));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('u'), String(u)), rd(t('d'), val(k, u).toFixed(1), k && !u ? 'ng' : k && u >= 6 ? 'ok' : '')), msg(t(!k ? 'm0' : u > 8 ? 'm3' : u ? 'm2' : 'm1'))); if (!w) return; if (!k) { S.add(u); if (S.size > 1) api.done(0); } else { if (!u) S.add('z'); if (u >= 8) S.add('h'); if (S.has('z') && S.has('h')) api.done(1); }
    }
    draw();
  });
})();
