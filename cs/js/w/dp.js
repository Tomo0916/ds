/* 単元「動的計画法」 */
(() => {
  const { add, h, s, svg, txt, box, line, path, slider, pick } = window.CS;
  add('fibtree', (el, t, api) => {
    let n = 5, memo = false; const view = h('div'), ck = h('input', { type: 'checkbox', onchange: () => { memo = ck.checked; draw(true); } }), HUE = [210, 160, 20, 45, 280, 330, 100, 0];
    el.append(slider(t('n'), 2, 7, 1, n, v => String(v), v => { n = v; draw(true); }).el, h('label', { class: 'sl', style: 'grid-template-columns:auto 1fr' }, ck, t('memo')), view);
    function draw(u) {
      const cnt = {}, done = new Set(), N = []; let x = 0, calls = 0;
      const go = (k, d) => { calls++; const o = { k, d, hit: memo && done.has(k), ch: [] }; N.push(o); cnt[k] = (cnt[k] || 0) + 1; if (k >= 2 && !o.hit) o.ch = [go(k - 1, d + 1), go(k - 2, d + 1)]; done.add(k); o.x = o.ch.length ? (o.ch[0].x + o.ch[1].x) / 2 : x++; return o; };
      const R = go(n, 0), W = 700 / Math.max(1, x), dy = 48, g = svg(720, 40 + (n - 1) * dy, { 'aria-label': `fib(${n}) ${calls}` }), X = o => 10 + W * (o.x + .5), Y = o => 20 + o.d * dy, r = Math.max(9, Math.min(18, W * .48));
      N.forEach(o => o.ch.forEach(c => g.append(line(X(o), Y(o), X(c), Y(c), 'lns')))); N.forEach(o => g.append(s('circle', { cx: X(o), cy: Y(o), r, style: o.hit ? 'fill:var(--rule);stroke:var(--sub)' : `fill:hsl(${HUE[o.k]} 70% 62%);stroke:var(--ink)`, 'stroke-width': 1.2 }), txt(X(o), Y(o) + 5, o.k, 'm b mono', { style: `font-size:${r < 12 ? 11 : 14}px;fill:${o.hit ? 'var(--ink)' : '#111214'}` })));
      const top = Object.entries(cnt).filter(([k]) => k >= 1).sort((a, b) => b[1] - a[1])[0]; view.replaceChildren(g, h('p', { class: 'msg', html: '<b>' + (memo ? t.html('resm', { c: calls }) : t.html('res', { c: calls, k: top[0], m: top[1] })) + '</b>' })); if (!u) return; if (n === 7 && !memo) api.done(0); if (memo) api.done(1);
    }
    draw();
  });
  add('coin', (el, t, api) => {
    const S = { c1: [1, 7, 10], c2: [1, 5, 10, 50], c3: [1, 3, 4] }; let k = 'c1', N = 13; const view = h('div'), ok = new Set();
    el.append(pick([['c1', t('c1')], ['c2', t('c2')], ['c3', t('c3')]], k, v => { k = v; draw(true); }).el, slider(t('sum'), 1, 60, 1, N, v => String(v), v => { N = v; draw(true); }).el, view);
    function draw(u) {
      const C = S[k], b = [0], f = [0]; for (let v = 1; v <= N; v++) { b[v] = 1e9; C.forEach(c => { if (c <= v && b[v - c] + 1 < b[v]) { b[v] = b[v - c] + 1; f[v] = c; } }); }
      const D = []; for (let v = N; v > 0; v -= f[v]) D.push(f[v]); D.sort((a, c) => c - a); const G = []; let x = N; [...C].reverse().forEach(c => { while (x >= c) { G.push(c); x -= c; } });
      const col = 15, W = 47.5, rows = Math.floor(N / col) + 1, g = svg(720, rows * 48, { 'aria-label': t('dp', { n: b[N], l: D.join('+') }).replace(/<[^>]+>/g, '') }), src = C.filter(c => c <= N).map(c => N - c);
      b.forEach((v, i) => { const X = 3 + (i % col) * W, Y = (i / col | 0) * 48; g.append(box(X, Y + 2, W - 3, 42, i === N ? 'bxk' : src.includes(i) ? 'bxa' : 'bx', 5), txt(X + 5, Y + 14, i, 's' + (i === N ? ' inv' : ''), { style: 'font-size:10px' + (i === N ? ';opacity:.8' : '') }), txt(X + W / 2, Y + 36, v, 'm b mono' + (i === N ? ' inv' : ''), { style: 'font-size:17px' })); });
      const d = G.length - D.length; view.replaceChildren(g, h('p', { class: 'lbl', html: t.html('from', { s: C.filter(c => c <= N).map(c => `${N} − ${c} = ${N - c} → ${b[N - c]} + 1`).join('、') }) }), h('p', { class: 'msg', html: '<b>' + t.html('dp', { n: D.length, l: D.join(' + ') }) + '</b><br>' + t.html('gr', { n: G.length, l: G.join(' + ') }) }), h('p', { class: 'msg', html: d ? `<b class="ng">${t.html('diff', { d })}</b>` : t.html('same') }));
      if (!u) return; if (k === 'c1' && d) api.done(0); if (k === 'c2') { ok.add(N); if (ok.size >= 3) api.done(1); }
    }
    draw();
  });
  add('edit', (el, t, api) => {
    const mk = (l, v) => { const i = h('input', { type: 'text', value: v, maxlength: 10, 'aria-label': l, oninput: () => draw(true) }); return [h('label', { style: 'display:block' }, h('span', { class: 'lbl', style: 'display:block' }, l), i), i]; }, [A, ia] = mk(t('a'), 'さくら'), [B, ib] = mk(t('b'), 'さらば'), view = h('div');
    el.append(h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px' }, A, B), view);
    function draw(u) {
      const a = [...ia.value].slice(0, 10), b = [...ib.value].slice(0, 10), D = a.concat('').map(() => []); for (let i = 0; i <= a.length; i++) for (let j = 0; j <= b.length; j++) D[i][j] = !i || !j ? i + j : Math.min(D[i - 1][j] + 1, D[i][j - 1] + 1, D[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      const P = new Set(), O = []; let i = a.length, j = b.length; P.add(i + ',' + j); while (i || j) { if (i && j && D[i][j] === D[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)) { O.unshift(a[i - 1] === b[j - 1] ? [t('keep'), a[i - 1]] : [t('sub'), a[i - 1] + '→' + b[j - 1]]); i--; j--; } else if (i && D[i][j] === D[i - 1][j] + 1) { O.unshift([t('del'), a[i - 1]]); i--; } else { O.unshift([t('ins'), b[j - 1]]); j--; } P.add(i + ',' + j); }
      const W = 44, w = (b.length + 2) * W, g = svg(Math.max(480, w), (a.length + 2) * W, { 'aria-label': t('res', { n: D[a.length][b.length] }).replace(/<[^>]+>/g, '') }), x0 = Math.max(0, (480 - w) / 2);
      b.forEach((c, q) => g.append(txt(x0 + (q + 2) * W + W / 2, 30, c, 'm b l'))); a.forEach((c, q) => g.append(txt(x0 + W / 2, (q + 2) * W + 28, c, 'm b l'))); D.forEach((r, q) => r.forEach((v, z) => { const on = P.has(q + ',' + z), l = q === a.length && z === b.length; g.append(box(x0 + (z + 1) * W + 1, (q + 1) * W + 1, W - 3, W - 3, l ? 'bxk' : on ? 'bxa' : 'bxs', 5), txt(x0 + (z + 1) * W + W / 2, (q + 1) * W + 28, v, 'm mono b' + (l ? ' inv' : ''))); }));
      const n = D[a.length][b.length]; view.replaceChildren(h('div', { style: 'max-width:560px;margin:10px auto' }, g), h('p', { class: 'msg', html: '<b>' + t.html('res', { n }) + '</b>' }), h('p', { class: 'lbl' }, t('way', { s: O.map(([k, c]) => `${k}「${c}」`).join('、') })));
      if (!u) return; if (n === 1 && a.length && b.length) api.done(0); if (a.length !== b.length && a.length && b.length) api.done(1);
    }
    draw();
  });
})();
