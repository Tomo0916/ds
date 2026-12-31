/* 技術の紹介「乗換案内」 */
(() => {
  const { add, h, s, svg, txt, line, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = (m, c) => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, c ? h('b', { class: c }, m) : m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x), hm = v => Math.floor(v / 60) + ':' + String(v % 60).padStart(2, '0');

  add('connscan', (el, t, api) => {
    /* 1行＝電車が1駅進む分。[出る駅, 着く駅, 出る時刻, 着く時刻]（出る時刻の順） */
    const S = ['A', 'B', 'C', 'D', 'E'], M = (hh, mm) => hh * 60 + mm, C = [[0, 1, M(8, 0), M(8, 10)], [0, 2, M(8, 5), M(8, 30)], [2, 4, M(8, 8), M(8, 26)], [1, 2, M(8, 12), M(8, 20)], [1, 3, M(8, 15), M(8, 40)], [0, 1, M(8, 20), M(8, 30)], [2, 4, M(8, 28), M(8, 46)], [1, 2, M(8, 32), M(8, 40)], [3, 4, M(8, 42), M(8, 50)], [2, 4, M(8, 48), M(9, 6)], [0, 4, M(8, 50), M(9, 20)], [1, 3, M(8, 55), M(9, 20)]]; let st = M(8, 0), k = 0; const view = h('div'), ctl = h('div', { class: 'row' }), seen = new Map(); el.append(slider(t('st'), 0, 25, 5, 0, v => hm(M(8, 0) + v), v => { st = M(8, 0) + +v; k = 0; draw(1); }).el, view, ctl);
    function draw(u) {
      const T = [st, 1e9, 1e9, 1e9, 1e9], P = Array(5).fill(-1), used = []; let i = 0; for (; i < k; i++) { const [a, b, d, e] = C[i], ok = T[a] <= d && e < T[b]; used.push(T[a] > d ? 0 : ok ? 2 : 1); if (ok) { T[b] = e; P[b] = i; } } const end = k >= C.length, way = new Set(); if (end) for (let q = 4; P[q] >= 0; q = C[P[q]][0]) way.add(P[q]);
      const g = svg(480, 330, { 'data-fit': 1, 'aria-label': t('aria') }); S.forEach((n, j) => { const x = 4 + j * 95; g.append(s('rect', { x, y: 4, width: 90, height: 46, rx: 8, class: j === 4 ? 'bxa' : T[j] < 1e9 ? 'bxb' : 'bx' }), txt(x + 45, 21, t('eki', { n }), 'm s b'), txt(x + 45, 41, T[j] < 1e9 ? hm(T[j]) : '—', 'm mono b')); }); C.forEach(([a, b, d, e], j) => { const y = 60 + j * 22, cur = j === k - 1; g.append(s('rect', { x: 4, y, width: 470, height: 20, rx: 4, class: way.has(j) ? 'bxg' : cur ? 'bxa' : 'bx', style: j < k || cur ? '' : 'opacity:.35' }), txt(14, y + 15, `${S[a]} ${hm(d)} → ${S[b]} ${hm(e)}`, 'mono s' + (way.has(j) ? ' b' : ''))); if (j < k) g.append(txt(466, y + 15, t(way.has(j) ? 'use' : 'u' + used[j]), 'e s')); });
      const c = k ? C[k - 1] : null, q = c ? { a: S[c[0]], b: S[c[1]], d: hm(c[2]), e: hm(c[3]) } : {}; view.replaceChildren(g, msg(end ? t('fin', { e: hm(T[4]) }) : !k ? t('s0') : t('m' + used[k - 1], q), end ? 'ok' : '')); const B = [btn(t('go'), () => { k++; draw(1); ctl.children[0].focus(); }), btn(t('all'), () => { k = C.length; draw(1); }), btn(t('re'), () => { k = 0; draw(1); })]; B[0].disabled = B[1].disabled = end; ctl.replaceChildren(...B); if (!u) return; if (end) { seen.set(st, T[4]); api.done(0); if (seen.has(M(8, 0)) && [...seen.values()].some(v => v - seen.get(M(8, 0)) >= 15)) api.done(1); }
    }
    draw();
  });

  add('paretoroute', (el, t, api) => {
    /* [時間(分), 料金(円), 乗りかえ] */
    const R = [[62, 3280, 1], [78, 2310, 2], [95, 1340, 1], [102, 1340, 2], [118, 990, 2], [130, 990, 0], [88, 2650, 1], [70, 3280, 2], [150, 860, 3], [140, 1200, 1]]; let y = 20, tr = 0; const view = h('div'), seen = new Set(), dom = i => R.some((q, j) => j !== i && q.every((v, k) => v <= R[i][k]) && q.some((v, k) => v < R[i][k])); let hide = false; el.append(slider(t('y'), 0, 80, 5, y, v => t('yen', { n: v }), v => { y = +v; draw(1); }).el, slider(t('tr'), 0, 30, 5, 0, v => t('fun', { n: v }), v => { tr = +v; draw(1); }).el, row('', btn(t('hide'), () => { hide = !hide; draw(1); })), view);
    function draw(u) {
      const cost = R.map(([m, f, n]) => f + y * (m + n * tr)), best = cost.indexOf(Math.min(...cost.map((c, i) => dom(i) ? 1e9 : c))), g = svg(480, 250, { 'aria-label': t('aria') }), X = m => 56 + (m - 55) * 4.2, Y = f => 208 - (f - 700) * .062; g.append(line(48, 214, 474, 214, 'ln'), line(48, 214, 48, 8, 'ln'), txt(474, 244, t('xl'), 'e s'), txt(54, 16, t('yl'), 's')); for (const m of [60, 90, 120, 150]) g.append(txt(X(m), 230, m, 'm s')); for (const f of [1000, 2000, 3000]) g.append(txt(44, Y(f) + 4, f, 'e s'), line(48, Y(f), 474, Y(f), 'dash')); R.forEach((q, i) => { const d = dom(i); if (d && hide) return; g.append(s('circle', { cx: X(q[0]), cy: Y(q[1]), r: i === best ? 17 : 13, class: i === best ? 'bxa' : d ? 'bx' : 'bxb', style: `fill:var(--${i === best ? 'accsoft' : d ? 'card' : 'bluesoft'})${d ? ';stroke-dasharray:3 3' : ''}` }), txt(X(q[0]), Y(q[1]) + 5, q[2], 'm s b')); });
      const b = R[best]; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('osu'), t('kekka', { m: b[0], f: b[1].toLocaleString('ja-JP'), n: b[2] }))), msg(t(hide ? 's1' : 's0', { n: R.filter((_, i) => dom(i)).length }))); if (!u) return; seen.add(best); if (hide) api.done(0); if (seen.size >= 4) api.done(1);
    }
    draw();
  });

  add('misstrain', (el, t, api) => {
    let m = 3, iv = 60, late = 4; const view = h('div'), seen = new Set(); el.append(slider(t('m'), 1, 15, 1, m, v => t('fun', { n: v }), v => { m = +v; draw(1); }).el, slider(t('iv'), 5, 60, 5, iv, v => t('goto', { n: v }), v => { iv = +v; draw(1); }).el, slider(t('late'), 1, 10, 1, late, v => t('fun', { n: v }), v => { late = +v; draw(1); }).el, view);
    function draw(u) {
      /* おくれは平均 late 分の指数分布。歩くのに2分。同じ間かくで次が来る */
      const need = m - 2, miss = need < 0 ? 1 : Math.exp(-need / late), g = svg(480, 150, { 'data-fit': 1, 'aria-label': t('aria') }), r = rng(9); for (let i = 0; i < 100; i++) { const d = -Math.log(1 - (i + .5) / 100) * late, ok = d <= need; g.append(s('circle', { cx: 14 + i % 25 * 18.8, cy: 16 + (i / 25 | 0) * 20, r: 7, class: ok ? 'fg' : 'fr' })); } let w = 0; for (let i = 0; i < 4000; i++) { const d = -Math.log(1 - r()) * late, a = Math.max(0, d - need); w += a <= 0 ? 0 : Math.ceil(a / iv) * iv; } w /= 4000; g.append(txt(4, 112, t('avg'), 's'), s('rect', { x: 4, y: 118, width: 470, height: 24, rx: 6, class: 'bx' }), s('rect', { x: 4, y: 118, width: Math.min(470, Math.max(.1, (m + w) * 11)), height: 24, rx: 6, class: 'fb' }), s('rect', { x: 4, y: 118, width: Math.min(470, m * 11), height: 24, rx: 6, class: 'fa' })); view.replaceChildren(g, h('div', { class: 'read' }, rd(t('miss'), Math.round(miss * 100) + '%', miss < .1 ? 'ok' : miss > .3 ? 'ng' : ''), rd(t('tot'), t('fun', { n: (m + w).toFixed(1) }))), msg(t(need < 0 ? 's3' : iv >= 40 && miss > .2 ? 's0' : iv <= 10 ? 's1' : miss < .1 ? 's2' : 's4', { n: m }), iv >= 40 && miss > .2 ? 'ng' : '')); if (!u) return; if (iv === 60) { seen.add(m); if (seen.size >= 5 && miss < .15) api.done(0); } if (iv <= 10) api.done(1);
    }
    draw();
  });
})();
