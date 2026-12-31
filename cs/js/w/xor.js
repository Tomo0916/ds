/* 講座「XOR：2回やると、元にもどる」 */
(() => {
  const { add, h, s, svg, txt, line, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = (m, c) => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, c ? h('b', { class: c }, m) : m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x), B = (v, n = 8) => v.toString(2).padStart(n, '0');
  const press = (g, f) => { g.addEventListener('click', f); g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } }); return g; };

  add('xorlone', (el, t, api) => {
    let C, used, acc, seed = 1, u = 0, fk = -1; const view = h('div'), reset = () => { const R = rng(seed * 13), P = []; while (P.length < 5) { const v = 1 + Math.floor(R() * 15); if (!P.includes(v)) P.push(v); } C = [...P.slice(0, 4), ...P]; for (let i = 8; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [C[i], C[j]] = [C[j], C[i]]; } used = []; acc = 0; }; reset(); el.append(view);
    function draw() {
      const g = svg(480, 176, { 'aria-label': t('aria') }); let F; C.forEach((v, i) => { const x = 6 + i * 52, on = used.includes(i), q = s('g', on ? {} : { role: 'button', tabindex: 0, 'aria-label': t('card', { n: v }), style: 'cursor:pointer' }, s('rect', { x, y: 6, width: 48, height: 58, rx: 7, class: on ? 'bxs' : 'bxb', style: on ? 'opacity:.45' : '' }), txt(x + 24, 32, v, 'm b'), txt(x + 24, 54, B(v, 4), 'm s mono')); if (!on) press(q, () => { used.push(i); acc ^= v; u = 1; fk = i; draw(); }); if (!on && !F && i > fk) F = q; g.append(q); });
      const bits = B(acc, 4); g.append(txt(6, 100, t('memo'), 's')); [...bits].forEach((b, k) => { g.append(s('rect', { x: 150 + k * 46, y: 78, width: 42, height: 42, rx: 6, class: b === '1' ? 'bxa' : 'bxs' }), txt(171 + k * 46, 106, b, 'm b mono'), txt(171 + k * 46, 140, 8 >> k, 'm s')); }); g.append(txt(350, 106, `= ${acc}`, 'b')); g.append(txt(6, 168, t('hist') + used.map(i => C[i]).join(' ⊕ '), 's mono'));
      const fin = used.length === 9; view.replaceChildren(g, h('div', { class: 'row' }, btn(t('all'), () => { C.forEach((v, i) => { if (!used.includes(i)) { used.push(i); acc ^= v; } }); u = 1; draw(); }, 'pri'), btn(t('new'), () => { seed++; reset(); draw(); })), h('div', { class: 'read' }, rd(t('left'), t('mai', { n: 9 - used.length })), rd(t('acc'), acc, fin ? 'ok' : '')), msg(t(fin ? 's1' : !used.length ? 's0' : 's2', { n: acc }), fin ? 'ok' : '')); if (F && fk >= 0 && u && !fin && document.activeElement === document.body) F.focus(); if (!u) return; if (fin) { api.done(0); if (seed > 1) api.done(1); }
    }
    draw();
  });

  add('xorraid', (el, t, api) => {
    let D = [0b10110010, 0b01101100, 0b11100001], dead = new Set(), rec = false, seen = new Set(); const view = h('div'), par = () => D[0] ^ D[1] ^ D[2]; el.append(view);
    function draw(u) {
      const V = [...D, par()], g = svg(480, 214, { 'aria-label': t('aria') }), miss = [...dead]; V.forEach((v, r) => { const y = 24 + r * 42, d = dead.has(r), show = !d || rec; g.append(txt(4, y + 24, r === 3 ? t('par') : t('disk', { n: r + 1 }), 's b')); [...B(v)].forEach((b, k) => { const x = 110 + k * 40, q = s('g', r < 3 && !dead.size ? { role: 'button', tabindex: 0, 'aria-label': t('bit', { a: r + 1, b: k + 1 }), style: 'cursor:pointer' } : {}, s('rect', { x, y, width: 36, height: 34, rx: 5, class: d ? (rec ? 'bxg' : 'bxr') : r === 3 ? 'bxa' : b === '1' ? 'bxb' : 'bxs' }), txt(x + 18, y + 23, show ? b : '？', 'm b mono')); if (r < 3 && !dead.size) press(q, () => { D[r] ^= 128 >> k; api.done(0); draw(1); }); g.append(q); }); }); for (let k = 0; k < 8; k++) g.append(txt(128 + k * 40, 14, k + 1, 'm s')); 
      const two = dead.size > 1, bs = [0, 1, 2, 3].map(r => { const b = btn(r === 3 ? t('par') : t('disk', { n: r + 1 }), () => { if (dead.has(r)) dead.delete(r); else dead.add(r); rec = false; draw(1); }, dead.has(r) ? 'on' : ''); return b; }), rb = btn(t('fix'), () => { if (dead.size === 1) { rec = true; seen.add(miss[0]); if (seen.size >= 2) api.done(1); } else if (two) api.done(2); draw(1); }, 'pri');
      view.replaceChildren(g, h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('brk')), ...bs), h('div', { class: 'row' }, rb, btn(t('re'), () => { dead.clear(); rec = false; draw(); })), msg(t(!dead.size ? 's0' : two ? 's3' : rec ? 's2' : 's1'), two ? 'ng' : rec ? 'ok' : ''));
    }
    draw();
  });

  add('xorpad', (el, t, api) => {
    const N = 16, A = ['................', '.....######.....', '...##......##...', '..#..........#..', '..#..##..##..#..', '.#...##..##...#.', '.#............#.', '.#............#.', '.#..#......#..#.', '.#..##....##..#.', '..#..######..#..', '..#..........#..', '...##......##...', '.....######.....', '................', '................'], Z = ['................', '.......##.......', '......####......', '.....######.....', '....########....', '...##########...', '..############..', '....########....', '....##....##....', '....##.##.##....', '....##.##.##....', '....##.##.##....', '....########....', '................', '................', '................'], P = [A, Z].map(p => p.join('').split('').map(c => +(c === '#'))), R = rng(77), K = [0, 1].map(() => [...Array(N * N)].map(() => +(R() < .5))); let same = 0; const view = h('div'), seen = new Set(); el.append(row(t('k'), pick([0, 1].map(i => [i, t('k' + i)]), same, v => { same = +v; draw(1); }).el), view);
    const x = (a, b) => a.map((v, i) => v ^ b[i]), pic = (g, b, X, Y, c, l) => { let d = ''; b.forEach((v, i) => { if (v) d += `M${X + i % N * 9} ${Y + Math.floor(i / N) * 9}h9v9h-9z`; }); g.append(s('rect', { x: X - 1, y: Y - 1, width: 146, height: 146, style: 'fill:var(--soft);stroke:var(--line)' }), s('path', { d, style: `fill:var(--${c})`, 'shape-rendering': 'crispEdges' }), txt(X + 72, Y + 163, l, 'm s')); };
    function draw(u) {
      const k2 = same ? K[0] : K[1], C = [x(P[0], K[0]), x(P[1], k2)], g = svg(480, 520, { 'aria-label': t('aria') }); [P[0], K[0], C[0], P[1], k2, C[1]].forEach((b, i) => pic(g, b, 6 + i % 3 * 161, 4 + Math.floor(i / 3) * 172, ['ink', 'blue', 'acc'][i % 3], t(['p1', 'ky', 'c1', 'p2', 'ky', 'c2'][i]))); [0, 1].forEach(r => g.append(txt(158.5, 80 + r * 172, '⊕', 'm b'), txt(319.5, 80 + r * 172, '=', 'm b'))); pic(g, x(C[0], C[1]), 167, 348, same ? 'ng' : 'sub', t('cc')); view.replaceChildren(g, msg(t(same ? 's1' : 's0'), same ? 'ng' : '')); if (!u) return; seen.add(same); if (same) api.done(0); if (seen.size === 2) api.done(1);
    }
    draw();
  });
})();
