/* 講座「みんなが賢いと、みんなが損をする：ゲーム理論」 */
(() => {
  const { add, h, s, svg, txt, line, path, box, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = (m, c) => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, c ? h('b', { class: c }, m) : m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x);

  const blue = e => { e.style.fill = 'var(--blue)'; return e; };

  add('payoff', (el, t, api) => {
    /* G[場面][青の手][オレンジの手] = [青, オレンジ] */
    const G = [[[[3, 3], [0, 5]], [[5, 0], [1, 1]]], [[[3, 3], [0, 0]], [[0, 0], [2, 2]]], [[[0, 1], [1, 0]], [[1, 0], [0, 1]]]]; let g = 0, f = 0, a = 0, b = 0, w = 's0', st = 0, last = 1, from = true; const seen = new Set(), view = h('div'), fb = h('div'); el.append(row(t('g'), pick([0, 1, 2].map(i => [i, t('g' + i)]), g, v => { g = +v; a = b = st = 0; w = 's0'; from = true; f = 0; fine(); draw(); }).el), fb, view);
    const fine = () => fb.replaceChildren(...(g ? [] : [slider(t('fine'), 0, 4, 1, f, v => t('yen', { n: v }), v => { f = +v; w = 's0'; st = 0; draw(1); }).el]));
    const M = (x, y) => { const [p, q] = G[g][x][y]; return g ? [p, q] : [p - (x ? f : 0), q - (y ? f : 0)]; }, wa = (x, y) => M(1 - x, y)[0] > M(x, y)[0], wb = (x, y) => M(x, 1 - y)[1] > M(x, y)[1], eq = (x, y) => !wa(x, y) && !wb(x, y);
    const step = () => { const A = wa(a, b), B = wb(a, b); if (!A && !B) w = 's3'; else if (A && (!B || last)) { a = 1 - a; last = 0; w = 's1'; st++; } else { b = 1 - b; last = 1; w = 's2'; st++; } if (w !== 's3' && st >= 6) w = 's4'; if (w !== 's3' && eq(a, b)) { draw(1); return; } if (w === 's3' && g === 0 && f === 0 && a && b && from) api.done(0); if (w === 's3' && g === 0 && !a && !b && f) api.done(1); if (w === 's3' && g === 1) seen.add(1); if (w === 's4') seen.add(2); if (seen.size === 2) api.done(2); draw(1); };
    function draw() {
      const X = [130, 300], Y = [62, 172], W = 160, H = 100, q = svg(480, 290, { 'aria-label': t('aria') }); q.append(txt(295, 20, t('b'), 'm ac'), blue(txt(40, 172, t('a'), 'm b'))); [0, 1].forEach(i => q.append(txt(X[i] + W / 2, 48, t(`r${g}${i}`), 'm'), txt(122, Y[i] + H / 2 + 5, t(`r${g}${i}`), 'e')));
      [0, 1].forEach(x => [0, 1].forEach(y => { const [p, r] = M(x, y), on = x === a && y === b, c = s('g', { role: 'button', tabindex: 0, 'aria-label': `${t('r' + g + x)}・${t('r' + g + y)}`, style: 'cursor:pointer' }), B = box(X[y] + 4, Y[x] + 4, W - 8, H - 8, eq(x, y) && w !== 's0' && on ? 'bxg' : 'bxs'); c.append(B); if (on) { const o = box(X[y], Y[x], W, H, 'bx'); o.style.fill = 'none'; o.style.strokeWidth = 3; c.append(o); } c.append(blue(txt(X[y] + W * .32, Y[x] + 62, p, 'm xl b')), txt(X[y] + W * .68, Y[x] + 62, r, 'm xl ac')); const go = () => { a = x; b = y; st = 0; w = 's0'; from = !x && !y; draw(); }; c.addEventListener('click', go); c.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } }); q.append(c); }));
      const n = [0, 1].flatMap(x => [0, 1].filter(y => eq(x, y))).length, m = M(a, b); view.replaceChildren(q, h('div', { class: 'row' }, btn(t('go'), step, 'primary')), h('div', { class: 'read' }, rd(t('now'), t('pt', { a: m[0], b: m[1] })), rd(t('eq'), w === 's3' || w === 's4' ? t('ko', { n }) : '？')), msg(t(w), w === 's3' ? 'ok' : w === 's4' ? 'ng' : ''));
    }
    fine(); draw();
  });

  add('evocoop', (el, t, api) => {
    let R = 1, E = 0; const seen = new Set(), view = h('div'), CL = ['--blue', '--ng', '--acc', '--ok'], F = [() => 1, () => 0, H => H.length ? H[H.length - 1] : 1, H => H.length > 1 && !H[H.length - 1] && !H[H.length - 2] ? 0 : 1];
    el.append(slider(t('r'), 1, 50, 1, R, v => t('rr', { n: v }), v => { R = +v; draw(1); }).el, slider(t('e'), 0, 20, 1, E, v => t('pc', { n: v }), v => { E = +v; draw(1); }).el, view);
    function draw(u) {
      const r = rng(8), reps = E ? 60 : 1, S = F.map((f, i) => F.map((k, j) => { let z = 0; for (let q = 0; q < reps; q++) { const A = [], B = []; for (let n = 0; n < R; n++) { let x = f(B), y = k(A); if (E) { if (r() * 100 < E) x = 1 - x; if (r() * 100 < E) y = 1 - y; } A.push(x); B.push(y); z += x ? (y ? 3 : 0) : y ? 5 : 1; } } return z / reps / R; }));
      let p = [.25, .25, .25, .25]; const P = [p]; for (let k = 0; k < 60; k++) { const s1 = S.map(q => q.reduce((a, v, j) => a + v * p[j], 0)), m = s1.reduce((a, v, i) => a + v * p[i], 0); p = p.map((v, i) => v * s1[i] / m); P.push(p); }
      const g = svg(480, 236, { 'aria-label': t('aria') }), X = k => 10 + k / 60 * 460; F.forEach((_, i) => { const lo = P.map(q => q.slice(0, i).reduce((a, b) => a + b, 0)), hi = P.map((q, k) => lo[k] + q[i]), pt = (k, v) => `${X(k).toFixed(1)} ${(8 + v * 190).toFixed(1)}`; g.append(s('path', { d: 'M' + lo.map((v, k) => pt(k, v)).join('L') + 'L' + hi.map((v, k) => pt(k, v)).reverse().join('L') + 'Z', style: `fill:var(${CL[i]});stroke:var(--card);stroke-width:1.5` })); }); [0, 20, 40, 60].forEach(k => g.append(txt(Math.max(14, Math.min(464, X(k))), 214, k, 'm s mono'))); g.append(txt(470, 232, t('xax'), 'e s'));
      const best = p.indexOf(Math.max(...p)); view.replaceChildren(h('div', { class: 'row' }, ...F.map((_, i) => h('span', { style: 'display:inline-flex;align-items:center;gap:.35em;font-size:.9em' }, h('i', { style: `width:.9em;height:.9em;border-radius:3px;background:var(${CL[i]})` }), t('c' + i)))), g, h('div', { class: 'read' }, rd(t('win'), t('c' + best), best === 1 ? 'ng' : 'ok')), msg(t(p[1] > .5 ? 's0' : best === 3 ? 's2' : E ? 's3' : 's1'))); if (!u) return; if (p[1] > .5) seen.add(0); else seen.add(1); if (seen.size === 2) api.done(0); if (E >= 5 && best === 3) api.done(1);
    }
    draw();
  });

  add('braess', (el, t, api) => {
    let N = 4000, op = 0, day = 0, c = [.5, .5, 0]; const view = h('div'); el.append(slider(t('n'), 1000, 6000, 500, N, v => t('nn', { n: v }), v => { N = +v; day = 0; draw(1); }).el, row(t('s'), pick([0, 1].map(i => [i, t('s' + i)]), op, v => { op = +v; day = 0; if (!op) { c = [c[0] + c[2] / 2, c[1] + c[2] / 2, 0]; } draw(1); }).el), view);
    const T = () => { const a = (c[0] + c[2]) * N / 100, b = (c[1] + c[2]) * N / 100; return [a + 45, 45 + b, a + b]; }, calm = () => { const q = T(), m = Math.min(...(op ? q : q.slice(0, 2))); return q.every((v, i) => c[i] < .004 || v - m < .6); };
    const step = () => { const q = T(), n = op ? 3 : 2; let b = 0; for (let i = 1; i < n; i++) if (q[i] < q[b]) b = i; let mv = 0; for (let i = 0; i < 3; i++) if (i !== b && q[i] - q[b] > .3) { const d = Math.min(c[i], .1 * Math.min(1, (q[i] - q[b]) / 6) + .004); c[i] -= d; mv += d; } c[b] += mv; day++; };
    function draw(u) {
      const q = T(), A = [60, 130], U = [240, 40], D = [240, 220], B = [420, 130], g = svg(480, 268, { 'aria-label': t('aria') }), road = (p, r, cl, w) => { const l = line(...p, ...r, cl); l.style.strokeWidth = w; g.append(l); }, wd = f => 3 + f * 14; road(A, U, 'lna', wd(c[0] + c[2])); road(U, B, 'ln', wd(c[0])); road(A, D, 'ln', wd(c[1])); road(D, B, 'lna', wd(c[1] + c[2])); if (op) { const l = line(...U, ...D, 'lng'); l.style.strokeWidth = wd(c[2]); g.append(l, txt(252, 134, t('min', { n: 0 }), '')); }
      [[150, 68, t('min', { n: Math.round((c[0] + c[2]) * N / 100) }), 'e ac'], [334, 68, t('min', { n: 45 }), ''], [150, 206, t('min', { n: 45 }), 'e'], [334, 206, t('min', { n: Math.round((c[1] + c[2]) * N / 100) }), 'ac']].forEach(([x, y, w, k]) => g.append(txt(x - (k[0] === 'e' ? 14 : -14), y, w, k))); [[A, 'a'], [B, 'b']].forEach(([p, k]) => g.append(s('circle', { cx: p[0], cy: p[1], r: 13, class: 'fb' }), txt(p[0], p[1] + 34, t(k), 'm s'))); [U, D].forEach(p => g.append(s('circle', { cx: p[0], cy: p[1], r: 7, class: 'fs' })));
      const avg = q.reduce((a, v, i) => a + v * c[i], 0), base = N / 200 + 45, ok = calm(), rt = [0, 1, 2].slice(0, op ? 3 : 2).map(i => h('div', { style: 'display:flex;justify-content:space-between;gap:1em;padding:.15em 0' }, h('span', {}, t('c' + i)), h('span', {}, `${t('cars', { n: Math.round(c[i] * N) })}・${t('min', { n: Math.round(q[i]) })}`)));
      const go = k => () => { while (k-- > 0 && !calm()) step(); draw(1); }, b1 = btn(t('d1'), go(1), ''), b9 = btn(t('d9'), go(400), 'primary'); b1.disabled = b9.disabled = ok;
      view.replaceChildren(g, h('div', { style: 'font-size:.95em' }, ...rt), h('div', { class: 'row' }, b1, b9), h('div', { class: 'read' }, rd(t('day'), t('dd', { n: day + 1 })), rd(t('avg'), t('min', { n: Math.round(avg) }), ok && op ? (avg > base + 1 ? 'ng' : 'ok') : ''), rd(t('base'), t('min', { n: Math.round(base * 10) / 10 }))), msg(t(!ok ? 'm0' : !op ? 'm1' : avg > base + 1 ? 'm2' : avg < base - 1 ? 'm3' : 'm1'))); if (!u || !ok || !op) return; if (N === 4000) api.done(0); if (avg < base - 1) api.done(1);
    }
    draw();
  });
})();
