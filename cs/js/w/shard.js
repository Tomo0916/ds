/* 講座「1台に入らない表を、分けて置く：シャーディング」 */
(() => {
  const { add, h, s, svg, txt, line, box, slider, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = (m, c) => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, c ? h('b', { class: c }, m) : m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x);

  add('shardkey', (el, t, api) => {
    /* L[目印][やること] = 機械ごとの仕事の割合 */
    const L = [[[0, 0, 0, 100], [22, 24, 26, 28], [25, 25, 25, 25]], [[25, 26, 24, 25], [25, 24, 26, 25], [25, 25, 25, 25]], [[28, 22, 26, 24], [0, 0, 100, 0], [25, 25, 25, 25]]]; let k = 0, q = 1; const seen = new Set(), view = h('div'); el.append(row(t('k'), pick([0, 1, 2].map(i => [i, t('k' + i)]), k, v => { k = +v; draw(1); }).el), row(t('q'), pick([0, 1, 2].map(i => [i, t('q' + i)]), q, v => { q = +v; draw(1); }).el), view);
    /* 部屋を色の番号で表し、どの機械にどの行があるかを描く */
    const cell = (m, i) => k === 0 ? (m * 5 + i * 3) % 4 : k === 1 ? (m * 3 + i * 7 + (i >> 1)) % 4 : m;
    function draw(u) {
      const A = L[k][q], g = svg(480, 250, { 'aria-label': t('aria') }); A.forEach((v, m) => { const x = 8 + m * 118, on = v > 0; g.append(box(x, 28, 108, 170, on ? 'bxa' : 'bx'), txt(x + 54, 18, t('m', { n: m + 1 }), 'm s')); for (let i = 0; i < 12; i++) { const r = cell(m, i), cx = x + 14 + (i % 3) * 28, cy = 40 + (i >> 2) * 0 + Math.floor(i / 3) * 37, hot = q === 1 && r === 2; g.append(s('rect', { x: cx, y: cy, width: 24, height: 28, rx: 4, style: hot ? 'fill:var(--acc)' : 'fill:var(--soft);stroke:var(--line)' }), txt(cx + 12, cy + 19, 'ABCD'[r], 'm mono')); if (hot) { const e = g.lastChild; e.style.fill = '#101114'; e.style.fontWeight = 700; } } g.append(txt(x + 54, 222, v + '%', on ? 'm b ac' : 'm')); });
      const hit = A.filter(v => v > 0).length, mx = Math.max(...A); view.replaceChildren(g, h('div', { class: 'read' }, rd(t('hit'), t('dai', { n: hit }), q === 1 ? (hit === 1 ? 'ok' : 'ng') : q === 0 ? (hit > 1 ? 'ok' : 'ng') : ''), rd(t('load'), t('pc', { n: mx }))), msg(t(q === 2 ? 's2' : `s${k}${q}`))); if (!u) return; if (!k && !q) api.done(0); if (k === 2) { seen.add(q); if (seen.has(0) && seen.has(1)) api.done(1); }
    }
    draw();
  });

  add('hotroom', (el, t, api) => {
    let n = 8, H = 30, c = 1; const view = h('div'); el.append(slider(t('n'), 4, 32, 4, n, v => t('dai', { n: v }), v => { n = +v; draw(1); }).el, slider(t('h'), 10, 50, 5, H, v => t('pc', { n: v }), v => { H = +v; draw(1); }).el, slider(t('s'), 1, 16, 1, c, v => t('ko', { n: v }), v => { c = +v; draw(1); }).el, view);
    function draw(u) {
      const base = (100 - H) / n, hot = Array(n).fill(0); for (let i = 0; i < c; i++) hot[(3 + i) % n] += H / c; const A = hot.map(x => x + base), mx = Math.max(...A), g = svg(480, 220, { 'aria-label': t('aria') }), W = 430 / n, Y = v => 200 - v / 65 * 180; [0, 20, 40, 60].forEach(v => g.append(line(40, Y(v), 474, Y(v), 'lns'), txt(34, Y(v) + 4, v + '%', 'e s mono'))); A.forEach((v, i) => { g.append(s('rect', { x: 42 + i * W + 1, y: Y(base), width: W - 2, height: 200 - Y(base), class: 'fb' })); if (hot[i]) g.append(s('rect', { x: 42 + i * W + 1, y: Y(v), width: W - 2, height: Y(base) - Y(v), class: 'fa' })); });
      const far = Math.min(c, n); view.replaceChildren(g, h('div', { class: 'read' }, rd(t('mx'), t('pc', { n: Math.round(mx * 10) / 10 }), mx > 20 ? 'ng' : mx <= 10 ? 'ok' : ''), rd(t('rd'), t('dai', { n: far }))), msg(t(c === 1 || (mx > 20 && n > c) ? 's0' : 's1', { n: far }))); if (!u) return; if (n === 32 && c === 1 && mx >= 30) api.done(0); if (mx <= 10) api.done(1);
    }
    draw();
  });

  add('twopc', (el, t, api) => {
    let m = 0, c = 1, n = 0, fixed = false; const X = [240, 70, 410], view = h('div'), ch = f => v => { f(+v); n = 0; fixed = false; draw(); }; let waited = false;
    el.append(row(t('m'), pick([0, 1].map(i => [i, t('m' + i)]), m, ch(v => { m = v; })).el), row(t('c'), pick([0, 1, 2].map(i => [i, t('c' + i)]), c, ch(v => { c = v; })).el), view);
    /* [送り手, 受け手, 文, Aの残高, Bの残高, 予約A, 予約B, 止まった機械, 相手に届かないか] */
    const plan = () => { if (!m) { const L = [[0, 1, 'b0', 1000, 500], [1, 0, 'b1', 700, 500]]; if (c === 2) return [...L, ['x', 0, 700, 500], ...(fixed ? [] : [])]; if (c === 1) return [...L, [0, 2, 'b2', 700, 500, 0, 0, 2, 1]]; return [...L, [0, 2, 'b2', 700, 500], [2, 0, 'b3', 700, 800]]; } const L = [[0, 1, 'p0', 1000, 500], [1, 0, 'p2', 1000, 500, 1]]; if (c === 1) return [...L, [0, 2, 'p1', 1000, 500, 1, 0, 2, 1], [0, 0, 'p5', 1000, 500, 1, 0, 2], [0, 1, 'p6', 1000, 500, 0, 0, 2]]; const K = [...L, [0, 2, 'p1', 1000, 500, 1], [2, 0, 'p3', 1000, 500, 1, 1]], Z = [[0, 1, 'p7', 700, 500, 0, 1], [0, 2, 'p8', 700, 800]]; if (c === 2) return fixed ? [...K, ['x', 0, 1000, 500, 1, 1], ...Z] : [...K, ['x', 0, 1000, 500, 1, 1]]; return [...K, ...Z]; };
    function draw(u) {
      const P = plan(), L = P.slice(0, n), last = L[L.length - 1], cur = !last ? { a: 1000, b: 500 } : last[0] === 'x' ? { a: last[2], b: last[3], la: last[4], lb: last[5], dead: 0 } : { a: last[3], b: last[4], la: last[5], lb: last[6], dead: last[7] }, end = n >= P.length, g = svg(480, 402, { 'aria-label': t('aria') });
      ['co', 'ma', 'mb'].forEach((w, i) => { const D = end && cur.dead === i && !(i === 0 && cur.dead === undefined); g.append(box(X[i] - 62, 6, 124, 28, D ? 'bxr' : i ? 'bxb' : 'bxa'), txt(X[i], 25, t(w), 'm s'), line(X[i], 34, X[i], 344, 'lns')); });
      L.forEach((r, i) => { const y = 66 + i * 39, now = i === n - 1; if (r[0] === 'x') { g.append(line(X[0] - 9, y - 9, X[0] + 9, y + 9, 'lnr'), line(X[0] - 9, y + 9, X[0] + 9, y - 9, 'lnr')); return; } const [a, b, w] = r, p = X[a], q = X[b], z = Math.sign(q - p); if (a === b) { g.append(box(p - 100, y - 14, 200, 24, 'bx'), txt(p, y + 3, t(w), 'm s')); return; } const lost = r[8], e = lost ? p + (q - p) * .8 : q; g.append(line(p, y, e - z * 8, y, lost ? 'lnr' : now ? 'lna' : 'ln')); if (lost) g.append(line(e - 7, y - 7, e + 7, y + 7, 'lnr'), line(e - 7, y + 7, e + 7, y - 7, 'lnr')); else g.append(s('path', { d: `M${q} ${y}l${-z * 10} -5v10z`, class: now ? 'fa' : 'fs' })); g.append(txt((p + q) / 2, y - 7, t(w), 'm s')); });
      [[1, cur.a, cur.la], [2, cur.b, cur.lb]].forEach(([i, v, lk]) => { g.append(box(X[i] - 62, 350, 124, 46, lk ? 'bxa' : 'bx'), txt(X[i], 370, t('yen', { n: v }), 'm b')); if (lk) g.append(txt(X[i], 389, t('lk'), 'm s ac')); });
      const sum = cur.a + cur.b, w = !n ? 's0' : !end ? 's1' : !m ? (c ? 's3' : 's2') : c === 1 ? 's4' : c === 2 && !fixed ? 's5' : 's2', st = !n ? 'st0' : !end ? 'st1' : w; const go = btn(t('go'), () => { n++; draw(1); }, 'primary'); go.disabled = end; const B = [go, btn(t('re'), () => { n = 0; fixed = false; draw(); }, 'sm')]; if (end && m && c === 2 && !fixed) B.splice(1, 0, btn(t('fix'), () => { waited = true; fixed = true; draw(1); }, ''));
      const state = !n || !end ? 'st0' : w === 's2' ? 'st1' : w === 's4' ? 'st2' : w === 's5' ? 'st3' : 'st4'; view.replaceChildren(g, h('div', { class: 'row' }, ...B), h('div', { class: 'read' }, rd(t('sum'), t('yen', { n: sum }), end ? (sum === 1500 ? 'ok' : 'ng') : ''), rd(t('st'), t(state))), msg(t(w), w === 's3' || w === 's5' ? 'ng' : w === 's2' || w === 's4' ? 'ok' : '')); if (!u || !end) return; if (w === 's3') api.done(0); if (w === 's4') api.done(1); if (w === 's2' && m && c === 2 && waited) api.done(2);
    }
    draw();
  });
})();
