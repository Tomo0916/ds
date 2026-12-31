/* 講座「くじ引きで作る、近道」 */
(() => {
  const { add, h, s, svg, txt, line, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = (m, c) => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, c ? h('b', { class: c }, m) : m);
  /* H[i]：i番目の高さ（1〜）。道すじ：上の段から、行きすぎないだけ右へ */
  const walk = (V, H, q) => { let L = Math.max(...H), i = -1, P = [[-1, L]], cmp = 0; while (L > 0) { let j = i + 1; while (j < V.length && H[j] < L) j++; if (j < V.length) cmp++; if (j < V.length && V[j] <= q) { i = j; P.push([i, L]); if (V[i] === q) break; } else { L--; if (L > 0) P.push([i, L]); } } return { P, cmp, hit: i >= 0 && V[i] === q }; };

  add('express', (el, t, api) => {
    const V = [3, 7, 12, 19, 24, 31, 38, 42, 47, 55, 61, 68, 73, 80, 88, 95], perf = [1, 2, 1, 3, 1, 2, 1, 4, 1, 2, 1, 3, 1, 2, 1, 2]; let lv = 1, q = 80, seen = {}; const view = h('div'); el.append(slider(t('lv'), 1, 4, 1, lv, v => t('dan', { n: v }), v => { lv = +v; draw(1); }).el, slider(t('q'), 0, 15, 1, V.indexOf(q), v => V[v], v => { q = V[v]; draw(1); }).el, view);
    function draw(u) {
      const H = perf.map(x => Math.min(x, lv)), W = walk(V, H, q), g = svg(480, 176, { 'data-fit': 1, 'aria-label': t('aria', { q, n: W.cmp }) }), X = i => 14 + (i + 1) * 27.6, Y = l => 146 - (l - 1) * 34; for (let l = 1; l <= lv; l++) { g.append(line(X(-1), Y(l), 474, Y(l), 'ln')); H.forEach((x, i) => { if (x >= l) g.append(s('circle', { cx: X(i), cy: Y(l), r: 5, class: 'bx' })); }); g.append(s('rect', { x: X(-1) - 6, y: Y(l) - 6, width: 12, height: 12, style: 'fill:var(--sub)' })); } V.forEach((v, i) => g.append(txt(X(i), 170, v, 'm s' + (v === q ? ' b' : ''))));
      g.append(s('path', { d: 'M' + W.P.map(([i, l]) => `${X(i)} ${Y(l)}`).join('L'), class: 'ln lna', style: 'fill:none;stroke-width:4;stroke-linejoin:round' })); const e = W.P.at(-1); g.append(s('circle', { cx: X(e[0]), cy: Y(e[1]), r: 8, class: 'fg' })); view.replaceChildren(g, h('div', { class: 'read' }, rd(t('cmp'), t('kai', { n: W.cmp }), W.cmp <= 7 ? 'ok' : '')), msg(t(lv === 1 ? 's0' : lv < 4 ? 's1' : 's2'), lv === 4 ? 'ok' : '')); if (!u) return; if (lv === 1 && q >= 80) seen.a = 1; if (lv === 1 && W.cmp >= 12) api.done(0); if (lv === 4 && V.indexOf(q) >= 11 && W.cmp <= 7) api.done(1);
    }
    draw();
  });

  add('cointower', (el, t, api) => {
    /* 1〜32 をくじの高さで並べる */
    let sd = 5, all = []; const V = [...Array(32)].map((_, i) => i + 1), make = r => V.map(() => { let x = 1; while (r() < .5 && x < 8) x++; return x; }), avg = H => V.reduce((a, q) => a + walk(V, H, q).cmp, 0) / 32, view = h('div'); let H = make(rng(sd)); el.append(h('div', { class: 'row' }, btn(t('go'), () => { H = make(rng(++sd)); all.push(avg(H)); draw(1); }, 'primary'), btn(t('go500'), () => { for (let i = 0; i < 500; i++) { H = make(rng(++sd)); all.push(avg(H)); } draw(1); })), view);
    function draw(u) {
      const g = svg(480, 230, { 'data-fit': 1, 'aria-label': t('aria', { n: avg(H).toFixed(1) }) }); V.forEach((v, i) => { for (let l = 0; l < H[i]; l++) g.append(s('rect', { x: 14 + i * 14.3, y: 92 - l * 11, width: 12, height: 9, rx: 2, class: l ? 'fa' : 'fb' })); }); g.append(txt(14, 116, t('one'), 's')); const B = Array(34).fill(0); all.forEach(a => { const j = Math.min(33, Math.max(0, Math.round((a - 3) * 2))); B[j]++; }); const mx = Math.max(1, ...B); B.forEach((c, j) => c && g.append(s('rect', { x: 14 + j * 13.3, y: 190 - c / mx * 60, width: 12, height: Math.max(1.5, c / mx * 60), class: 'fg' }))); g.append(line(14, 190, 466, 190, 'ln')); [4, 8, 12, 16].forEach(v => g.append(txt(20 + (v - 3) * 26.6, 206, v, 'm s'))); g.append(txt(466, 224, t('ax'), 'e s'));
      const m = all.length ? all.reduce((a, b) => a + b, 0) / all.length : 0, wo = all.length ? Math.max(...all) : 0; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('now'), t('kai', { n: avg(H).toFixed(1) })), rd(t('mean'), all.length ? t('kai', { n: m.toFixed(1) }) : '—'), rd(t('worst'), all.length ? t('kai', { n: wo.toFixed(1) }) : '—')), msg(t(all.length >= 500 ? 's2' : all.length ? 's1' : 's0'), all.length >= 500 ? 'ok' : '')); if (!u) return; if (all.length >= 3) api.done(0); if (all.length >= 500) api.done(1);
    }
    draw();
  });

  add('slipin', (el, t, api) => {
    let V = [8, 15, 23, 34, 46, 58, 67], H = [1, 2, 1, 3, 1, 1, 2], sd = 9, last = null, n = 0; const r = rng(4), view = h('div'); el.append(h('div', { class: 'row' }, btn(t('ins'), () => { if (V.length >= 15) return; let v; do v = 1 + Math.floor(r() * 98); while (V.includes(v)); let x = 1; while (r() < .5 && x < 4) x++; const i = V.findIndex(q => q > v), k = i < 0 ? V.length : i; const ch = []; for (let l = 1; l <= x; l++) { let j = k - 1; while (j >= 0 && H[j] < l) j--; ch.push(j); } V.splice(k, 0, v); H.splice(k, 0, x); last = { k, x, v, ch, t: 'i' }; n++; if (n >= 4) api.done(0); draw(); }, 'primary'), btn(t('del'), () => { if (V.length < 4) return; const k = Math.floor(r() * V.length), x = H[k], v = V[k]; V.splice(k, 1); H.splice(k, 1); last = { k: -1, x, v, t: 'd' }; api.done(1); draw(); })), view);
    function draw() {
      const g = svg(480, 170, { 'data-fit': 1, 'aria-label': t('aria', { n: V.length }) }), X = i => 20 + (i + 1) * (446 / (V.length + 1)), Y = l => 134 - (l - 1) * 34; for (let l = 1; l <= 4; l++) { const N = V.map((_, i) => i).filter(i => H[i] >= l), Q = [-1, ...N]; Q.forEach((a, i) => { const b = Q[i + 1], hot = last && last.t === 'i' && l <= last.x && (a === last.k || b === last.k); g.append(line(X(a), Y(l), b === undefined ? 474 : X(b), Y(l), 'ln ' + (hot ? 'lna' : ''))); if (hot) g.lastChild.setAttribute('style', 'stroke-width:4'); }); } V.forEach((v, i) => { const w = Math.min(26, 400 / V.length); g.append(s('rect', { x: X(i) - w / 2, y: Y(H[i]) - 11, width: w, height: (H[i] - 1) * 34 + 22, rx: 5, class: last && i === last.k ? 'bxa' : 'bxb' }), txt(X(i), Y(1) + 5, v, 'm s b')); }); g.append(s('rect', { x: 14, y: Y(4) - 8, width: 12, height: 118, rx: 3, style: 'fill:var(--sub)' }));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('chg'), last ? t('hon', { n: last.x * (last.t === 'i' ? 2 : 1) }) : '—')), msg(!last ? t('s0') : t(last.t === 'i' ? 's1' : 's2', { v: last.v, x: last.x })));
    }
    draw();
  });
})();
