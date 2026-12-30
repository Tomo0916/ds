/* 単元「結合と実行計画」：3つの結合、行数の見積もり、つなぐ順番 */
(() => {
  const { add, h, s, svg, txt, line, btn, pick, slider } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, m), num = v => Math.round(v).toLocaleString('ja-JP');

  const O = [3, 1, 7, 3, 5, 1, 3, 8, 2, 7, 1, 5], M = [4, 1, 7, 3, 8, 2, 6, 5], NM = ['', '青木', '石井', '上田', '江口', '小川', '加藤', '木村', '工藤'], so = O.map((v, i) => [v, i]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(x => x[1]), sm = [1, 5, 3, 0, 7, 6, 2, 4];
  add('joinways', (el, t, api) => {
    let k = 0, p = 0, ev = [], done = {}; const view = h('div');
    const make = () => { ev = []; if (k === 0) O.forEach((o, i) => M.forEach((m, j) => ev.push({ i, j, hit: o === m, m: 'n' }))); if (k === 1) { M.forEach((m, j) => ev.push({ j, put: true, m: 'hp' })); O.forEach((o, i) => ev.push({ i, j: M.indexOf(o), hit: true, m: 'hq' })); } if (k === 2) { let a = 0, b = 0; while (a < O.length && b < M.length) { const hit = O[so[a]] === M[sm[b]]; ev.push({ i: a, j: b, hit, m: hit ? 'ms' : 'mn' }); hit ? a++ : b++; } } p = 0; draw(); };
    const go = n => { p = Math.min(ev.length, p + n); if (p === ev.length) { done[k] = 1; api.done(k); } draw(); };
    el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('way')), pick([0, 1, 2].map(i => [i, t('w' + i)]), 0, v => { k = v; make(); }).el), h('div', { class: 'row' }, btn(t('one'), () => go(1), 'primary'), btn(t('ten'), () => go(8)), btn(t('all'), () => go(999)), btn(t('zero'), make, 'sm')), view);
    function draw() {
      const S = svg(480, 372, { 'aria-label': t('aria') }), e = p ? ev[p - 1] : null, ho = k === 2 ? so : O.map((_, i) => i), hm = k === 2 ? sm : M.map((_, i) => i), oy = i => 26 + i * 28.5, my = j => 26 + j * 28.5, hits = new Set(ev.slice(0, p).filter(x => x.hit).map(x => x.i)), X2 = 326;
      S.append(txt(75, 15, t('ord'), 'm s b'), txt(X2 + 72, 15, t('mem'), 'm s b'));
      const cell = (x, y, w, a, b, st) => { S.append(s('rect', { x, y, width: w, height: 25, rx: 4, style: `fill:var(${st === 2 ? '--accsoft' : st === 1 ? '--okbg' : '--card'});stroke:var(${st === 2 ? '--acc' : '--line'});stroke-width:${st === 2 ? 2.5 : 1}` }), txt(x + 9, y + 17, a, 's'), txt(x + w - 9, y + 17, b, 'e b mono')); };
      if (k === 1) for (let b = 1; b <= 8; b++) { const y = my(b - 1), put = ev.slice(0, p).some(x => x.put && M[x.j] === b); S.append(s('rect', { x: 184, y, width: 108, height: 25, rx: 4, style: `fill:var(${put ? '--bluesoft' : '--soft'});stroke:var(--line)` }), txt(192, y + 17, t('box', { n: b }), 's'), txt(284, y + 17, put ? NM[b] : '', 'e s b')); }
      if (e) { if (k === 1) { const b = M[e.j]; S.append(e.put ? line(X2, my(e.j) + 12, 292, my(b - 1) + 12, 'ln lnb') : line(142, oy(e.i) + 12, 184, my(b - 1) + 12, 'ln lng')); } else S.append(line(142, oy(e.i) + 12, X2, my(e.j) + 12, 'ln ' + (e.hit ? 'lng' : 'lnr'))); S.lastChild.style.strokeWidth = 3; }
      ho.forEach((r, i) => cell(8, oy(i), 134, t('no', { n: r + 1 }), O[r], e && e.i === i && !e.put ? 2 : hits.has(i) ? 1 : 0)); hm.forEach((r, j) => cell(X2, my(j), 146, NM[M[r]], M[r], e && e.j === j && !(k === 1 && !e.put) ? 2 : 0));
      view.replaceChildren(h('div', { class: 'read' }, rd(t('cnt'), t('times', { n: p }), p === ev.length ? 'ok' : ''), rd(t('got'), t('rows', { n: hits.size }))), S, msg(p === ev.length ? t('f' + k) : e ? t(e.m) : t('s' + k)));
    }
    make();
  });

  const cost = (n, m, x) => [n * m, x ? n * Math.log2(m + 1) * 4 : 1 / 0, (n + m) * 1.5, n * Math.log2(n + 1) + (x ? m : m * Math.log2(m + 1))];
  add('joincost', (el, t, api) => {
    let n = 2, m = 6, x = 1, e = 2, moved = false; const view = h('div'), f = v => t('rows', { n: num(10 ** v) });
    el.append(slider(t('n'), 0, 6, 1, n, f, v => { n = v; moved = true; draw(); }).el, slider(t('e'), 0, 6, 1, e, f, v => { e = v; moved = true; draw(); }).el, slider(t('m'), 1, 7, 1, m, f, v => { m = v; moved = true; draw(); }).el, h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('ix')), pick([[1, t('x1')], [0, t('x0')]], 1, v => { x = v; moved = true; draw(); }).el), view);
    function draw() {
      const C = cost(10 ** n, 10 ** m, x), E = cost(10 ** e, 10 ** m, x), mn = a => a.indexOf(Math.min(...a)), b = mn(C), c = mn(E), r = C[c] / C[b], S = svg(480, 210, { 'aria-label': t('aria') }), W = v => Math.max(3, Math.log10(v + 1) / 13 * 250);
      C.forEach((v, i) => { const y = 8 + i * 50; S.append(txt(4, y + 25, t('k' + i), 's' + (i === c ? ' b' : ''))); if (!isFinite(v)) return S.append(txt(138, y + 25, t('noix'), 's')); S.append(s('rect', { x: 138, y: y + 5, width: W(v), height: 30, rx: 4, style: `fill:var(${i === b ? '--ok' : i === c ? '--ng' : '--blue'});opacity:${i === b || i === c ? 1 : .45}` }), txt(144 + W(v), y + 25, num(v), 's mono')); if (i === c) S.append(s('rect', { x: 1, y, width: 478, height: 40, rx: 6, style: 'fill:none;stroke:var(--acc);stroke-width:2.5' })); });
      if (moved) { if (b === 1 && c === 1) api.done(0); if (b === 2 && c === 2) api.done(1); if (r >= 10) api.done(2); }
      view.replaceChildren(h('div', { class: 'read' }, rd(t('sel'), t('k' + c), r > 1.01 ? 'ng' : 'ok'), rd(t('slow'), t('x', { n: r < 9.95 ? r.toFixed(1) : num(r) }), r > 1.01 ? 'ng' : '')), S, h('p', { class: 'lbl' }, t('note')), msg(t(r > 1.01 ? 's2' : c === 1 ? 's1' : c === 2 ? 's3' : c === 3 ? 's4' : 's0')));
    }
    draw();
  });

  const SZ = [1e4, 1e5, 1, 100], ED = [[0, 1, 1e-4], [1, 2, 1 / 200], [2, 3, .01]], rowsOf = a => ED.reduce((v, [p, q, f]) => a.includes(p) && a.includes(q) ? v * f : v, a.reduce((v, i) => v * SZ[i], 1)), tot = a => { let z = 0; for (let k = 2; k <= a.length; k++) z += rowsOf(a.slice(0, k)); return z; };
  add('joinorder', (el, t, api) => {
    let a = []; const best = (() => { let b = 1 / 0; const f = c => { if (c.length === 4) { b = Math.min(b, tot(c)); return; } [0, 1, 2, 3].filter(i => !c.includes(i)).forEach(i => f([...c, i])); }; f([]); return b; })(), view = h('div'), bs = [0, 1, 2, 3].map(i => btn(t('t' + i), () => { if (!a.includes(i)) a = [...a, i]; draw(); }));
    el.append(h('p', { class: 'mono', style: 'font-size:13.5px;line-height:1.7;overflow-x:auto;white-space:pre' }, t('sql').replace(/\\n/g, '\n')), h('div', { class: 'row' }, ...bs, btn(t('zero'), () => { a = []; draw(); }, 'sm')), view);
    function draw() {
      bs.forEach((b, i) => b.disabled = a.includes(i)); const S = svg(480, 170, { 'aria-label': t('aria') }), full = a.length === 4, T = tot(a), W = v => Math.max(3, Math.log10(v + 1) / 10 * 270); let cross = false;
      a.forEach((_, k) => { const c = a.slice(0, k + 1), v = rowsOf(c), y = 6 + k * 41, no = k && !ED.some(([p, q]) => (p === a[k] && c.slice(0, -1).includes(q)) || (q === a[k] && c.slice(0, -1).includes(p))); if (no) cross = true; S.append(txt(4, y + 21, (k ? '＋ ' : '') + t('t' + a[k]).replace(/（.*/, ''), 's b'), s('rect', { x: 92, y: y + 3, width: W(v), height: 27, rx: 4, style: `fill:var(${no ? '--ng' : k ? '--blue' : '--sub'})` }), txt(100 + W(v), y + 21, t('rows', { n: num(v) }) + (no ? ' ' + t('cross') : ''), 's mono')); });
      if (full) { if (a[0] === 1 || a[1] === 1 && a[0] === 0) api.done(0); if (T === best) api.done(1); } if (cross && a.length > 1 && T >= 1e6) api.done(2);
      view.replaceChildren(h('div', { class: 'read' }, rd(t('sum'), t('rows', { n: num(T) }), full ? T === best ? 'ok' : T > 1e4 ? 'ng' : '' : '')), S, msg(t(!a.length ? 's0' : !full ? cross ? 's3' : 's1' : T === best ? 's2' : 's4', { n: T / best < 10 ? (T / best).toFixed(1) : num(T / best) })));
    }
    draw();
  });
})();
