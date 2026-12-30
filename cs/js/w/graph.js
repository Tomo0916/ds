/* 単元「グラフと探索」 */
(() => {
  const { add, h, s, svg, txt, line, btn, pick, anim } = window.CS;
  const C = 24, R = 11, S = 5 * C + 2, G = 5 * C + 21, id = (r, c) => r * C + c;
  const MAPS = {
    map1: ['........................', '.######.#####.######.##.', '.#....#.#...#.#....#..#.', '.#.##.#.#.#.#.#.##.##.#.', '.#.#..#...#...#..#....#.', '.#.#.########.##.######.', '...#........#..#........', '.#.#######..##.#.######.', '.#.......#...#.#.#......', '.#######.###.#.#.#.####.', '.........................'],
    map2: Array(R).fill('.'.repeat(C)),
    map3: ['........................', '.........mmm............', '........mmmmmm..........', '.......mmmmmmmm.........', '.......mmmmmmmmm........', '......mmmmmmmmmm........', '.......mmmmmmmmm........', '........mmmmmmm.........', '.........mmmmm..........', '...........m............', '........................']
  };
  function search(g, m) {
    const D = Array(R * C).fill(Infinity), P = Array(R * C).fill(-1), seen = new Set(), ord = [], cost = i => g[i] === 'm' ? 5 : 1, est = i => Math.abs((i / C | 0) - (G / C | 0)) + Math.abs(i % C - G % C);
    let Q = [[0, S, -1, 0]], k = 0; D[S] = 0;
    while (Q.length) {
      let j = 0; if (m === 'dfs') j = Q.length - 1; else if (m !== 'bfs') for (let x = 1; x < Q.length; x++) if (Q[x][0] < Q[j][0] || (Q[x][0] === Q[j][0] && Q[x][3] > Q[j][3] && m === 'ast')) j = x;
      const [, v, p] = Q.splice(j, 1)[0]; if (seen.has(v)) continue; seen.add(v); if (m === 'dfs') P[v] = p; ord.push(v); if (v === G) break;
      const r = v / C | 0, c = v % C; for (const [a, b] of m === 'dfs' ? [[r, c + 1], [r, c - 1], [r + 1, c], [r - 1, c]] : [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]]) { if (a < 0 || b < 0 || a >= R || b >= C) continue; const w = id(a, b); if (g[w] === '#' || seen.has(w)) continue; if (m === 'dfs') { Q.push([0, w, v, ++k]); continue; } if (m === 'bfs') { if (D[w] === Infinity) { D[w] = D[v] + 1; P[w] = v; Q.push([0, w, v, ++k]); } continue; } const d = D[v] + cost(w); if (d < D[w]) { D[w] = d; P[w] = v; Q.push([d + (m === 'ast' ? est(w) : 0), w, v, ++k]); } }
    }
    if (!seen.has(G)) return { ord, path: null }; const path = []; for (let x = G; x !== -1; x = P[x]) path.unshift(x); return { ord, path, cost: path.slice(1).reduce((a, i) => a + cost(i), 0) };
  }
  add('maze', (el, t, api) => {
    let mk = 'map1', g, m = 'bfs', pen = '#', tm = null; const seen = {}, cells = [], msg = h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:1.8em' }), W = 30, v = svg(C * W, R * W, { 'data-fit': 1, 'aria-label': t('map1') }), over = s('g');
    for (let i = 0; i < R * C; i++) { const e = s('rect', { x: (i % C) * W + .7, y: (i / C | 0) * W + .7, width: W - 1.4, height: W - 1.4, rx: 3 }); e.addEventListener('pointerdown', () => paint(i)); cells.push(e); v.append(e); } v.append(over); v.style.cursor = 'crosshair';
    const load = k => { mk = k; g = MAPS[k].join('').slice(0, R * C).split('').slice(0, R * C); g = MAPS[k].flatMap(r => r.slice(0, C).split('')); g[S] = g[G] = '.'; reset(); };
    const stop = () => { clearInterval(tm); tm = null; }, reset = () => { stop(); msg.textContent = t('hint'); draw([], null); };
    function paint(i) { if (i === S || i === G) return; g[i] = g[i] === pen ? '.' : pen; mk = 'own'; reset(); }
    el.append(pick([['map1', t('map1')], ['map2', t('map2')], ['map3', t('map3')]], mk, load).el, pick([['bfs', t('bfs')], ['dfs', t('dfs')], ['dij', t('dij')], ['ast', t('ast')]], m, x => { m = x; reset(); }).el, h('div', { class: 'row' }, btn(t('go'), go, 'primary'), btn(t('clear'), () => load('map2'), 'sm')), v, pick([['#', t('wall')], ['m', t('mud')]], pen, x => { pen = x; }).el, msg);
    function draw(ord, path) {
      const n = Math.max(1, ord.length), at = new Map(ord.map((x, i) => [x, i])); cells.forEach((c, i) => { const k = at.get(i); c.setAttribute('style', g[i] === '#' ? 'fill:var(--ink)' : k === undefined ? (g[i] === 'm' ? 'fill:#b98b5e' : 'fill:var(--soft)') : `fill:${g[i] === 'm' ? 'color-mix(in srgb,#b98b5e 45%,var(--blue))' : 'var(--blue)'};fill-opacity:${(.85 - .6 * k / n).toFixed(2)}`); });
      const P = i => [(i % C) * W + W / 2, (i / C | 0) * W + W / 2]; over.replaceChildren(); if (path) over.append(s('polyline', { points: path.map(i => P(i).join(',')).join(' '), style: 'fill:none;stroke:var(--acc);stroke-width:7;stroke-linecap:round;stroke-linejoin:round' })); const [a, b] = P(S), [x, y] = P(G); over.append(s('circle', { cx: a, cy: b, r: 10, style: 'fill:var(--acc);stroke:var(--card);stroke-width:2' }), txt(x, y + 10, '★', 'm', { style: 'font-size:27px;fill:#e0a800;stroke:var(--ink);stroke-width:1' }));
    }
    function go() {
      stop(); const r = search(g, m), end = () => { draw(r.ord, r.path); msg.innerHTML = r.path ? '<b>' + t.html('res', { v: r.ord.length, c: r.cost }) + '</b>' : t.html('none'); if (!r.path) return; seen[mk + m] = r; const q = x => seen[x]; if (q('map2bfs') && q('map2dfs')) api.done(0); if (q('map3bfs') && q('map3dij')) api.done(1); if (q('map2bfs') && q('map2ast')) api.done(2); };
      if (!anim()) return end(); let i = 0; const st = Math.max(1, Math.round(r.ord.length / 45)); tm = setInterval(() => { if (!el.isConnected) return stop(); i += st; if (i >= r.ord.length) { stop(); end(); } else draw(r.ord.slice(0, i), null); }, 35);
    }
    load('map1');
  });
  add('dij', (el, t, api) => {
    const V = { A: [50, 120], B: [220, 40], C: [220, 200], D: [420, 120], E: [560, 40], F: [670, 170] }, ED = [[['A', 'B', 7], ['A', 'C', 2], ['C', 'B', 3], ['B', 'D', 2], ['C', 'D', 8], ['B', 'E', 6], ['D', 'E', 1], ['D', 'F', 6], ['E', 'F', 3]], [['A', 'B', 2], ['A', 'C', 9], ['C', 'B', 4], ['B', 'D', 7], ['C', 'D', 1], ['B', 'E', 12], ['D', 'E', 2], ['D', 'F', 9], ['E', 'F', 4]]];
    let k = 0, D, fx, pv, log, end; const view = h('div'), m = h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:6.8em' }), b1 = btn(t('step'), () => { step(); draw(); }, 'primary'), b2 = btn(t('all'), () => { while (!end) step(); draw(); });
    el.append(h('div', { class: 'row' }, b1, b2, btn(t('reset'), init, 'sm'), btn(t('other'), () => { k = 1 - k; init(); }, 'sm')), view, m);
    function init() { D = { A: 0 }; fx = []; pv = {}; log = [t.html('first')]; end = false; draw(); }
    function step() { if (end) return; const c = Object.keys(D).filter(v => !fx.includes(v)).sort((a, b) => D[a] - D[b])[0]; if (!c) return; fx.push(c); log = ['<b>' + t.html('fix', { v: c, d: D[c] }) + '</b>']; ED[k].forEach(([a, b, w]) => { const o = a === c ? b : b === c ? a : null; if (!o || fx.includes(o)) return; const d = D[c] + w, x = D[o]; log.push(t.html('up', { w: o, v: c, d, o: x === undefined ? t('upn') : d < x ? t('upb', { x }) : t('upx', { x }) })); if (x === undefined || d < x) { if (x !== undefined) api.done(1); D[o] = d; pv[o] = c; } }); if (fx.length === 6) { end = true; log.push(`<b class="ok">${t.html('done')}</b>`); api.done(0); } }
    function draw() {
      const g = svg(720, 244, { 'aria-label': Object.keys(V).map(v => `${v} ${D[v] === undefined ? t('inf') : D[v]}`).join(' / ') }); ED[k].forEach(([a, b, w]) => { const [x, y] = V[a], [p, q] = V[b], on = pv[a] === b || pv[b] === a; g.append(line(x, y, p, q, on ? 'lna' : 'lns'), s('circle', { cx: (x + p) / 2, cy: (y + q) / 2, r: 13, style: 'fill:var(--card)' }), txt((x + p) / 2, (y + q) / 2 + 5, w, 'm b mono')); });
      Object.entries(V).forEach(([v, [x, y]]) => { const f = fx.includes(v), l = f && fx[fx.length - 1] === v; g.append(s('circle', { cx: x, cy: y, r: 27, class: l ? 'bxa' : f ? 'bxg' : D[v] === undefined ? 'bxs' : 'bxb' }), txt(x, y - 2, v, 'm b'), txt(x, y + 17, D[v] === undefined ? t('inf') : D[v], 'm mono ' + (D[v] === undefined ? 's' : 'b'))); });
      view.replaceChildren(g); m.innerHTML = log.join('<br>'); b1.disabled = b2.disabled = end;
    }
    init();
  });
})();
