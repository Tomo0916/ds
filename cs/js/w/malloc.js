/* 講座「空き地の管理人：malloc」 */
(() => {
  const { add, h, s, svg, txt, line, arrow, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = (m, c) => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, c ? h('b', { class: c }, m) : m);

  add('landlord', (el, t) => {
    const g = svg(480, 150, { 'data-fit': 1, 'aria-label': t('aria') }); [['a', 6, 'bxb'], ['b', 180, 'bxa'], ['c', 354, 'bx']].forEach(([k, x, c]) => g.append(s('rect', { x, y: 40, width: 120, height: 60, rx: 8, class: c }), txt(x + 60, 66, t(k), 'm b'), txt(x + 60, 87, t(k + '2'), 'm s'))); g.append(arrow(130, 60, 176, 60, 'ln lna'), arrow(176, 80, 130, 80, 'ln lna'), arrow(304, 70, 350, 70, 'ln lnb'), txt(153, 26, t('m1'), 'm s'), txt(327, 26, t('m2'), 'm s'), txt(6, 132, t('in'), 's')); el.append(g);
  });
  add('chunkhead', (el, t, api) => {
    /* 1マス16バイト。見出し1マス＋中身。全部で30マス */
    let mg = false, C, m = 's0', cls = ''; const view = h('div'); const reset = () => { C = [2, 2, 3, 2, 4, 2].map((n, i) => ({ n, u: 'ABCDEF'[i] })); C.push({ n: 30 - C.reduce((a, c) => a + c.n + 1, 0) - 1, u: 'G' }); m = 's0'; cls = ''; };
    el.append(h('div', { class: 'row' }, pick([['0', t('m0')], ['1', t('m1')]], '0', v => { mg = v === '1'; reset(); draw(); }).el), view); let did = [0, 0];
    function free(i) { C[i].u = ''; m = 'fr'; cls = ''; if (mg) { let j = i; if (C[j + 1] && !C[j + 1].u) { C[j].n += C[j + 1].n + 1; C.splice(j + 1, 1); m = 'mr'; cls = 'ok'; } if (j && !C[j - 1].u) { C[j - 1].n += C[j].n + 1; C.splice(j, 1); m = 'mr'; cls = 'ok'; } } draw(); }
    function get(n) { const i = C.findIndex(c => !c.u && c.n >= n); if (i < 0) { m = C.reduce((a, c) => a + (c.u ? 0 : c.n), 0) >= n ? 'no' : 'no0'; cls = 'ng'; if (m === 'no' && !mg) api.done(0); } else { const r = C[i].n - n; C[i].n = n; C[i].u = 'N'; if (r >= 2) C.splice(i + 1, 0, { n: r - 1, u: '' }); else C[i].n += r; m = r >= 2 ? 'cut' : 'fit'; cls = 'ok'; if (mg && n >= 5) api.done(1); } draw(); }
    function draw() {
      const g = svg(480, 116, { 'data-fit': 1, 'aria-label': t('aria', { n: C.length }) }); let x = 6; const w = 15.6; C.forEach((c, i) => { g.append(s('rect', { x: x + .5, y: 26, width: w - 1, height: 46, rx: 2, style: 'fill:var(--sub)' }), s('rect', { x: x + w, y: 26, width: c.n * w - 1, height: 46, class: c.u ? c.u === 'N' ? 'bxa' : 'bxb' : 'bx', ...(c.u ? {} : { 'stroke-dasharray': '4 3' }) })); if (c.n > 1) g.append(txt(x + w + c.n * w / 2, 54, c.u || t('fre'), 'm s' + (c.u ? ' b' : ''))); g.append(txt(x + w + c.n * w / 2, 90, c.n * 16, 'm s')); x += (c.n + 1) * w; }); g.append(txt(6, 16, t('hd'), 's'), txt(474, 110, t('by'), 'e s'));
      const row = h('div', { class: 'row' }, ...C.map((c, i) => c.u ? btn(t('ret', { b: c.u }), () => free(i)) : null).filter(Boolean)); view.replaceChildren(g, row, h('div', { class: 'row' }, btn(t('g', { n: 32 }), () => get(2), 'primary'), btn(t('g', { n: 80 }), () => get(5), 'primary'), btn(t('re'), () => { reset(); draw(); })), msg(t(m), cls));
    }
    reset(); draw();
  });

  /* 空きの選び方くらべ。伸びる区画。pol: first best worst */
  const run = (pol, seed, N) => { const r = rng(seed); let L = [], hi = 0, peak = 0, live = 0; const at = p => L.findIndex(b => b.a > p); for (let k = 0; k < N; k++) { L = L.filter(b => { if (b.d <= k) { live -= b.n; return 0; } return 1; }); const n = r() < .8 ? 1 + Math.floor(r() * 6) : 8 + Math.floor(r() * 24), d = k + 1 + Math.floor(-Math.log(1 - r()) * (r() < .15 ? 160 : 22)); let best = null, p = 0; for (const b of L) { const gap = b.a - p; if (gap >= n && (best === null || (pol === 'best' ? gap < best[1] : pol === 'worst' ? gap > best[1] : 0))) best = [p, gap]; p = b.a + b.n; } if (pol === 'worst' && best === null || best === null) best = [p, 1e9]; L.push({ a: best[0], n, d }); L.sort((x, y) => x.a - y.a); live += n; peak = Math.max(peak, live); hi = Math.max(hi, best[0] + n); } return { L, hi, peak, live }; };
  add('fitcmp', (el, t, api) => {
    let sd = 3, sum = null; const P = ['first', 'best', 'worst'], view = h('div'), seen = { n: 0 }; el.append(h('div', { class: 'row' }, btn(t('go'), () => { sd++; sum = null; seen.n++; draw(1); }, 'primary'), btn(t('many'), () => { sum = P.map(p => { let a = 0; for (let i = 0; i < 30; i++) { const q = run(p, 100 + i, 500); a += q.hi / q.peak - 1; } return a / 30; }); draw(1); })), view);
    function draw(u) { const R = P.map(p => run(p, sd, 500)), W = Math.max(...R.map(q => q.hi)), k = 466 / W, g = svg(480, 206, { 'data-fit': 1, 'shape-rendering': 'crispEdges', 'aria-label': t('aria') }); R.forEach((q, i) => { const y = 24 + i * 62; g.append(txt(7, y - 6, t(P[i]), 's b'), s('rect', { x: 7, y, width: q.hi * k, height: 30, class: 'bx' })); q.L.forEach(b => g.append(s('rect', { x: 7 + b.a * k, y: y + 1, width: Math.max(1, b.n * k - .6), height: 28, class: ['fb', 'fb', 'fr'][i] }))); g.append(txt(473, y - 6, t('need', { n: q.hi, p: q.peak }), 'e s')); }); view.replaceChildren(g, h('div', { class: 'read' }, ...P.map((p, i) => rd(t('w' + i), sum ? '+' + Math.round(sum[i] * 100) + '%' : '—', sum && i === 2 ? 'ng' : ''))), msg(t(sum ? 's1' : 's0'))); if (!u) return; if (seen.n >= 3) api.done(0); if (sum) api.done(1); }
    draw();
  });

  add('buddy', (el, t, api) => {
    /* 64マス。2のべきの区画だけ。相棒の番地＝番地 XOR 大きさ */
    let F, U, m = ['s0', {}], c = '', nm = 0, merges = 0; const view = h('div'); el.append(view); const reset = () => { F = { 64: [0], 32: [], 16: [], 8: [], 4: [] }; U = []; nm = 0; m = ['s0', {}]; c = ''; };
    const up = n => { let z = 4; while (z < n) z *= 2; return z; }; const get = n => { const z = up(n); let y = z; while (y <= 64 && !F[y].length) y *= 2; if (y > 64) { m = ['no', { n }]; c = 'ng'; return draw(); } let a = F[y].sort((p, q) => p - q).shift(); while (y > z) { y /= 2; F[y].push(a + y); } U.push({ a, z, n, u: String.fromCharCode(65 + nm++ % 26) }); m = ['got', { n, z, w: z - n }]; c = 'ok'; if (z - n >= 7) api.done(0); draw(); };
    const free = i => { let { a, z } = U[i], k = 0, f = a; U.splice(i, 1); const path = [`${a} XOR ${z} = ${a ^ z}`]; while (z < 64 && F[z].includes(a ^ z)) { F[z].splice(F[z].indexOf(a ^ z), 1); a = Math.min(a, a ^ z); z *= 2; k++; path.push(z < 64 ? `${a} XOR ${z} = ${a ^ z}` : ''); } F[z].push(a); m = [k ? 'mg' : 'nm', { k, x: path[0], z }]; c = k ? 'ok' : ''; if (k >= 2) api.done(1); draw(); };
    function draw() { const g = svg(480, 124, { 'data-fit': 1, 'aria-label': t('aria', { n: U.length }) }), w = 468 / 64; U.forEach(b => { g.append(s('rect', { x: 6 + b.a * w, y: 24, width: b.z * w - 1.5, height: 44, class: 'bxr' }), s('rect', { x: 6 + b.a * w, y: 24, width: b.n * w - 1.5, height: 44, class: 'bxb' }), txt(6 + (b.a + b.z / 2) * w, 51, b.u, 'm b s')); }); Object.entries(F).forEach(([z, L]) => L.forEach(a => g.append(s('rect', { x: 6 + a * w, y: 24, width: z * w - 1.5, height: 44, class: 'bx', 'stroke-dasharray': '4 3' }), +z >= 8 ? txt(6 + (a + z / 2) * w, 51, z, 'm s') : txt(6 + (a + 2) * w, 51, '4', 'm s')))); for (let q = 0; q <= 64; q += 8) g.append(txt(Math.min(472, 6 + q * w), 86, q, (q === 0 ? '' : q === 64 ? 'e' : 'm') + ' s')); g.append(txt(6, 16, t('hd'), 's'), txt(6, 114, t('ng'), 's'));
      view.replaceChildren(g, h('div', { class: 'row' }, ...[3, 9, 16, 25].map(n => btn(t('g', { n }), () => get(n), 'primary'))), h('div', { class: 'row', style: 'min-height:44px' }, ...U.map((b, i) => btn(t('ret', { b: b.u }), () => free(i)))), msg(t(m[0], m[1]), c), h('div', { class: 'row' }, btn(t('re'), () => { reset(); draw(); }))); }
    reset(); draw();
  });

  add('sizeclass', (el, t, api) => {
    /* 1つの倍の間を k 個に分けた大きさの組 */
    let k = 0; const K = [1, 2, 4, 8, 16], view = h('div'); el.append(slider(t('k'), 0, 4, 1, k, v => t('ko', { n: K[v] }), v => { k = +v; draw(1); }).el, view);
    function draw(u) { const q = K[k], S = []; for (let b = 16; b < 1024; b *= 2) for (let i = 1; i <= q; i++) S.push(Math.ceil(b * (1 + i / q))); const up = n => S.find(z => z >= n); let w = 0, tot = 0, g = svg(480, 186, { 'data-fit': 1, 'aria-label': t('aria') }), a = [], n; for (n = 17; n <= 256; n++) { const z = up(n); w += z - n; tot += z; } const X = v => 40 + (v - 16) / 240 * 430, Y = v => 160 - v / 256 * 140; for (n = 17; n <= 256; n++) a.push((n > 17 ? 'L' : 'M') + X(n).toFixed(1) + ' ' + Y(up(n)).toFixed(1)); g.append(s('path', { d: a.join('') + `L${X(256)} ${Y(256)}L${X(17)} ${Y(17)}Z`, class: 'fr', style: 'opacity:.35' }), s('path', { d: a.join(''), class: 'ln lna', style: 'fill:none' }), line(X(16), Y(16), X(256), Y(256), 'ln lnb')); [0, 128, 256].forEach(v => g.append(txt(34, Y(v) + 4, v, 'e s'))); [64, 128, 192, 256].forEach(v => g.append(txt(X(v), 178, v, (v === 256 ? 'e' : 'm') + ' s'))); g.append(line(40, 160, 470, 160, 'ln')); view.replaceChildren(g, h('div', { class: 'read' }, rd(t('cl'), t('ko', { n: S.length })), rd(t('ws'), (w / tot * 100).toFixed(1) + '%', w / tot > .15 ? 'ng' : 'ok')), msg(t(k === 0 ? 's0' : k < 3 ? 's1' : 's2'))); if (!u) return; if (w / tot < .1) api.done(0); if (k === 4) api.done(1); }
    draw();
  });
})();
