(() => {
  const { add, h, s, svg, txt, line, say, pick, btn } = window.CS;
  add('budget', (el, t, api) => {
    const T = 43200, E = [5, 20, 180]; let a = 99.9, L = []; const o = h('div', { style: 'margin:12px 0' }), top = say(), m = say(), f = x => x >= 60 ? t('hour', { n: Math.floor(x / 60 + 1e-9), m: Math.round(x % 60) }) : x >= 1 ? t('min', { n: +x.toFixed(1) }) : t('sec', { n: Math.round(x * 60) });
    const pk = pick([[99, '99%'], [99.9, '99.9%'], [99.99, '99.99%']], a, v => { a = v; L = []; draw(); }); el.append(h('p', { class: 'cap', style: 'margin:0' }, t('slo')), pk.el, top.el, o, h('div', { class: 'row' }, ...E.map((x, i) => btn(t('e' + i), () => { L.push(x); draw(); }, 'sm')), btn(t('reset'), () => { L = []; draw(); }, 'sm')), m.el); draw();
    function draw() {
      const B = T * (100 - a) / 100, u = L.reduce((p, q) => p + q, 0), r = Math.max(0, B - u), p = r / B * 100; top.set(t('tot', { v: f(+B.toFixed(2)) }));
      o.replaceChildren(h('div', { style: 'height:26px;border:1px solid var(--rule);border-radius:6px;overflow:hidden;background:var(--ngbg)' }, h('div', { style: `height:100%;width:${p}%;background:var(--ok);transition:width .3s` })), h('p', { class: 'cap', style: 'margin:4px 0 0' }, `${t('left')}：${f(r)}`));
      if (!L.length) { m.set(''); return; } m.set(t(r > 0 ? 'ok' : 'ng'), r > 0 ? 'ok' : 'ng'); if (a === 99.9 && L.length >= 2) api.done(0); if (L.length === 1 && r <= 0) api.done(1);
    }
  });
  add('impact', (el, t, api) => {
    const P = [[120, 40], [218, 130], [420, 130], [60, 225], [260, 225], [440, 225]], D = [[0, 1], [1, 3], [1, 4], [2, 4], [0, 3]]; let x = -1; const o = h('div'), m = say(), c = h('div', { class: 'row' }); const bs = P.map((_, i) => btn(t('n' + i), () => { x = i; draw(); }, 'sm')); c.append(...bs); el.append(o, c, m.el); draw();
    function hits(i) { const S = new Set([i]); let g = 1; while (g) { g = 0; for (const [u, d] of D) if (S.has(d) && !S.has(u)) { S.add(u); g = 1; } } return S; }
    function draw() {
      const S = x < 0 ? new Set() : hits(x), G = svg(520, 262, { 'aria-label': P.map((_, i) => t('n' + i)).join('、') }); for (const [u, d] of D) G.append(line(P[u][0], P[u][1] + 18, P[d][0], P[d][1] - 18, S.has(u) && S.has(d) ? 'lnr' : 'ln'));
      P.forEach(([a, b], i) => G.append(s('rect', { x: a - 68 < 2 ? 2 : a + 68 > 518 ? 382 : a - 68, y: b - 18, width: 136, height: 36, rx: 7, class: S.has(i) ? 'bxr' : 'bxs' }), txt(a - 68 < 2 ? 70 : a + 68 > 518 ? 450 : a, b + 5, t('n' + i), 'm s2'))); o.replaceChildren(G); bs.forEach((b, i) => b.classList.toggle('on', i === x)); if (x < 0) return;
      const n = S.size - 1; m.set(t(n ? 'hit' : 'none', { x: t('n' + x), n }), n ? 'ng' : 'ok'); if (x === 4) api.done(0); if (!n) api.done(1);
    }
  });
})();
