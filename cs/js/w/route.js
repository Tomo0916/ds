/* 技術の紹介「地図アプリの道案内」。小さな道路網で、4つの探し方をくらべる */
(() => {
  const { add, h, s, svg, txt, line, btn, pick, rng } = window.CS;
  const C = 30, R = 16, N = C * R;
  /* 格子を少しゆがめた町。3本に1本は大きい道（速い） */
  function town(seed) {
    const r = rng(seed), P = [], G = Array.from({ length: N }, () => new Map());
    for (let y = 0; y < R; y++) for (let x = 0; x < C; x++) P.push([22 + x * 23.3 + (r() - .5) * 11, 20 + y * 23 + (r() - .5) * 11]);
    const E = [], ad = (a, b, big) => { const d = Math.hypot(P[a][0] - P[b][0], P[a][1] - P[b][1]), w = d / (big ? 3 : 1); G[a].set(b, w); G[b].set(a, w); E.push([a, b, big]); };
    for (let y = 0; y < R; y++) for (let x = 0; x < C; x++) { const i = y * C + x, bh = y % 6 === 3, bv = x % 7 === 3; if (x + 1 < C && (bh || r() > .1)) ad(i, i + 1, bh); if (y + 1 < R && (bv || r() > .1)) ad(i, i + C, bv); }
    return { P, G, E };
  }
  function heap() { const a = []; return { get n() { return a.length; }, top: () => a[0][0], push(k, v) { a.push([k, v]); let i = a.length - 1; while (i) { const p = i - 1 >> 1; if (a[p][0] <= a[i][0]) break; [a[p], a[i]] = [a[i], a[p]]; i = p; } }, pop() { const t = a[0], l = a.pop(); if (a.length) { a[0] = l; let i = 0; for (;;) { let c = 2 * i + 1; if (c >= a.length) break; if (c + 1 < a.length && a[c + 1][0] < a[c][0]) c++; if (a[i][0] <= a[c][0]) break; [a[c], a[i]] = [a[i], a[c]]; i = c; } } return t; } }; }
  const back = (pv, x) => { const o = [x]; while (pv[x] >= 0) o.push(x = pv[x]); return o; };
  function uni(T, a, b, pot) { const d = Array(N).fill(Infinity), pv = Array(N).fill(-1), dn = new Set(), q = heap(); d[a] = 0; q.push(pot(a), a); while (q.n) { const [, x] = q.pop(); if (dn.has(x)) continue; dn.add(x); if (x === b) break; T.G[x].forEach((w, y) => { if (d[x] + w < d[y] - 1e-12) { d[y] = d[x] + w; pv[y] = x; q.push(d[y] + pot(y), y); } }); } return { len: d[b], seen: dn, path: back(pv, b) }; }
  function two(T, a, b, g) {
    const d = [Array(N).fill(Infinity), Array(N).fill(Infinity)], pv = [Array(N).fill(-1), Array(N).fill(-1)], q = [heap(), heap()], dn = [new Set(), new Set()]; d[0][a] = 0; d[1][b] = 0; q[0].push(0, a); q[1].push(0, b); let mu = Infinity, mid = -1;
    for (;;) {
      const t0 = q[0].n ? q[0].top() : Infinity, t1 = q[1].n ? q[1].top() : Infinity; if (g ? Math.min(t0, t1) >= mu : t0 + t1 >= mu) break; if (t0 === Infinity && t1 === Infinity) break; const k = t0 <= t1 ? 0 : 1, [, x] = q[k].pop(); if (dn[k].has(x)) continue; dn[k].add(x);
      if (d[0][x] + d[1][x] < mu) { mu = d[0][x] + d[1][x]; mid = x; } (g || T.G)[x].forEach((w, y) => { w = w.w ?? w; if (d[k][x] + w < d[k][y] - 1e-12) { d[k][y] = d[k][x] + w; pv[k][y] = x; q[k].push(d[k][y], y); if (d[0][y] + d[1][y] < mu) { mu = d[0][y] + d[1][y]; mid = y; } } });
    }
    return { len: mu, seen: new Set([...dn[0], ...dn[1]]), path: [...back(pv[0], mid).reverse(), ...back(pv[1], mid).slice(1)] };
  }
  /* 近道を前もって作る（Contraction Hierarchies）。大切でない交差点から順にはずし、必要なら近道の辺を足す */
  function prep(T) {
    const G = T.G.map(m => new Map([...m].map(([k, w]) => [k, { w, via: -1 }]))), up = Array.from({ length: N }, () => new Map()), gone = new Set(), lv = Array(N).fill(0); let add0 = 0;
    const sim = (x, doit) => { const nb = [...G[x]].filter(([k]) => !gone.has(k)); let c = 0; for (let i = 0; i < nb.length; i++) for (let j = i + 1; j < nb.length; j++) { const [a, e] = nb[i], [b, f] = nb[j], w = e.w + f.w; if (!wit(a, b, x, w)) { c++; if (doit) { const o = G[a].get(b); if (!o || o.w > w) { G[a].set(b, { w, via: x }); G[b].set(a, { w, via: x }); add0++; } } } } return c - nb.length; };
    const wit = (a, b, x, lim) => { const d = new Map([[a, 0]]), q = heap(), dn = new Set(); q.push(0, a); let n = 0; while (q.n && n++ < 60) { const [k, y] = q.pop(); if (dn.has(y)) continue; dn.add(y); if (y === b) return true; if (k > lim) return false; G[y].forEach((e, z) => { if (z === x || gone.has(z)) return; const v = k + e.w; if (v <= lim + 1e-9 && v < (d.get(z) ?? Infinity)) { d.set(z, v); q.push(v, z); } }); } return false; };
    const q = heap(); for (let i = 0; i < N; i++) q.push(sim(i) * 2, i); while (q.n) { const x = q.pop()[1]; if (gone.has(x)) continue; const p = sim(x) * 2 + lv[x]; if (q.n && p > q.top()) { q.push(p, x); continue; } sim(x, true); G[x].forEach((e, y) => { if (!gone.has(y)) { up[x].set(y, e); lv[y] = Math.max(lv[y], lv[x] + 1); } }); gone.add(x); }
    const un = (a, b) => { const e = up[a].get(b) || up[b].get(a); return e.via < 0 ? [b] : [...un(a, e.via), ...un(e.via, b)]; }; return { up, add0, unpack: p => p.reduce((o, x, i) => i ? [...o, ...un(p[i - 1], x)] : [x], []) };
  }
  window.CS.route = { town, uni, two, prep, N };
  add('route', (el, t, api) => {
    let sd = 1, T, H, a, b, m = 0, set = 0; const out = h('div'), msg = h('p', { class: 'msg', 'aria-live': 'polite' }), res = {}, tb = h('div', { class: 'scroll' });
    function init() { T = town(sd); H = null; a = 7 * C + 4; b = 9 * C + 25; clear(); }
    function clear() { for (const k in res) delete res[k]; draw(); }
    const run = k => { if (res[k]) return res[k]; const pt = x => Math.hypot(T.P[x][0] - T.P[b][0], T.P[x][1] - T.P[b][1]) / 3; if (k === 3) { H = H || prep(T); const r = two(T, a, b, H.up); r.path = H.unpack(r.path); return res[k] = r; } return res[k] = k === 0 ? uni(T, a, b, () => 0) : k === 1 ? two(T, a, b) : uni(T, a, b, pt); };
    function draw() {
      const r = run(m), g = svg(720, 390, { 'aria-label': t('res', { n: r.seen.size, a: N }) }); T.E.forEach(([x, y, big]) => g.append(s('line', { x1: T.P[x][0], y1: T.P[x][1], x2: T.P[y][0], y2: T.P[y][1], style: `stroke:var(${big ? '--sub' : '--rule'});stroke-width:${big ? 3 : 1.3}` })));
      r.seen.forEach(x => g.append(s('circle', { cx: T.P[x][0], cy: T.P[x][1], r: 5, class: 'fb', style: 'opacity:.55' }))); g.append(s('polyline', { points: r.path.map(x => T.P[x].map(v => v.toFixed(1)).join()).join(' '), class: 'lna', style: 'stroke-width:5;fill:none;stroke-linejoin:round' }));
      T.P.forEach(([x, y], i) => g.append(s('circle', { cx: x, cy: y, r: 11, 'data-hit': 1, style: 'fill:transparent;cursor:pointer', 'aria-label': t('pt', { n: i }), onclick: () => { if (i === a || i === b) return; if (set) b = i; else a = i; set = 1 - set; clear(); } }))); [[a, 's0'], [b, 's1']].forEach(([x, k]) => g.append(s('circle', { cx: T.P[x][0], cy: T.P[x][1], r: 13, class: k === 's0' ? 'bxk' : 'bxa', style: 'pointer-events:none' }), txt(T.P[x][0], T.P[x][1] + 5, t(k), 'm b s' + (k === 's0' ? ' inv' : ''), { style: 'pointer-events:none' })));
      out.replaceChildren(g); msg.textContent = t('res', { n: r.seen.size, a: N }) + (m === 3 ? t('pre', { n: H.add0 }) : '') + t('next' + set);
      tb.replaceChildren(h('table', { class: 't' }, h('tr', {}, h('th', {}, t('how')), h('th', {}, t('cnt')), h('th', {}, t('time'))), ...[0, 1, 2, 3].filter(k => res[k]).map(k => h('tr', { class: k === m ? 'on' : '' }, h('td', {}, t('m' + k)), h('td', { class: 'mono' }, String(res[k].seen.size)), h('td', { class: 'mono' }, res[k].len.toFixed(1))))));
      if (res[0] && res[2]) api.done(0); if (res[0] && res[1] && res[2] && res[3]) api.done(1);
    }
    el.append(pick([0, 1, 2, 3].map(k => [k, t('m' + k)]), m, v => { m = v; draw(); }).el, out, msg, tb, h('div', { class: 'row' }, btn(t('again'), () => { sd++; init(); }, 'sm'))); init();
  });
})();
