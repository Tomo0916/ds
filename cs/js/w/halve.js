/* 講座「答えのほうから、しぼりこむ」 */
(() => {
  const { add, h, s, svg, txt, line, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = (m, c) => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, c ? h('b', { class: c }, m) : m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x);
  const press = (g, f) => { g.addEventListener('click', f); g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } }); return g; };

  add('capship', (el, t, api) => {
    const P = [7, 3, 9, 4, 6, 8, 2, 5, 9, 4, 7, 6], SUM = 70; let D = 4, cap = 40, log = [], byAuto = false; const view = h('div'), days = c => { const R = [[]]; let u = 0; for (const p of P) { if (u + p > c) { R.push([]); u = 0; } R[R.length - 1].push(p); u += p; } return R; }, ok = c => days(c).length <= D, best = () => { let c = 9; while (!ok(c)) c++; return c; };
    const sl = slider(t('cap'), 9, SUM, 1, cap, v => t('kg', { n: v }), v => { cap = +v; draw(1); }); el.append(row(t('d'), pick([3, 4, 6].map(v => [v, t('day', { n: v })]), D, v => { D = +v; log = []; draw(1); }).el), sl.el, view); const CO = ['var(--acc)', 'var(--blue)', 'var(--ok)', '#b48cf2', '#f2c14e', '#6cc7d9', 'var(--sub)'];
    function draw(u) {
      const R = days(cap), y = ok(cap), show = Math.min(R.length, 8), g = svg(480, 20 + show * 24, { 'aria-label': t('aria') }), X = v => 74 + v * 5.5; for (let i = 0; i < show; i++) { let x = 0; g.append(txt(4, 27 + i * 24, t('dn', { n: i + 1 }), i >= D ? 's ng' : 's')); R[i].forEach(p => { g.append(s('rect', { x: X(x), y: 12 + i * 24, width: p * 5.5 - 1.5, height: 20, rx: 3, style: `fill:${i >= D ? 'var(--ng)' : CO[i % 7]}` })); const z = txt(X(x) + p * 2.75, 27 + i * 24, p, 'm s b'); z.setAttribute('style', 'fill:#101114'); g.append(z); x += p; }); } g.append(s('line', { x1: X(cap), y1: 6, x2: X(cap), y2: 16 + show * 24, class: 'dash lna' }));
      const b = best(), auto = btn(t('auto'), () => { log = []; let lo = 8, hi = SUM; while (hi - lo > 1) { const m = Math.floor((lo + hi) / 2), k = ok(m); log.push([m, k]); if (k) hi = m; else lo = m; } api.done(1); byAuto = true; sl.set(hi); draw(1); byAuto = false; }, 'pri');
      const S = svg(480, 74, { 'aria-label': t('aria2') }), Z = v => 14 + (v - 9) / (SUM - 9) * 452; for (let c = 9; c <= SUM; c++) { const it = log.findIndex(q => q[0] === c); if (it < 0 && c !== cap) continue; const o = ok(c); S.append(s('circle', { cx: Z(c), cy: 34, r: 6, style: `fill:var(--${o ? 'ok' : 'ng'})` })); if (it >= 0) S.append(txt(Z(c), it % 2 ? 60 : 20, it + 1, 'm s b')); } S.prepend(line(14, 34, 466, 34, 'ln')); S.append(txt(14, 72, 9, 's'), txt(466, 72, SUM, 'e s'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('need'), t('day', { n: R.length }), y ? 'ok' : 'ng'), rd(t('ans'), t(y ? 'yes' : 'no'), y ? 'ok' : 'ng')), msg(cap === b ? t('s2', { n: b, m: b - 1 }) : t(y ? 's1' : 's0', { d: D }), cap === b ? 'ok' : ''), h('div', { class: 'row' }, auto), S, h('p', { class: 'lbl', style: 'min-height:3em' }, log.length ? t('log', { n: log.length, l: log.map(q => q[0] + (q[1] ? '○' : '×')).join(' → ') }) : t('log0'))); if (!u) return; if (cap === b && !byAuto) api.done(0);
    }
    draw();
  });

  add('monofind', (el, t, api) => {
    const N = 64, KS = ['k0', 'k1']; let k = 0, seed = 1, Y, seen, lo, hi, n, fin, u = 0; const view = h('div'), reset = () => { const R = rng(seed * 97 + k); if (k === 0) { const b = 4 + Math.floor(R() * 56); Y = [...Array(N)].map((_, i) => i >= b); } else { do { Y = [...Array(N)].map(() => R() < .5); } while (Y[0] || !Y[N - 1]); } seen = {}; lo = 0; hi = N - 1; seen[0] = 1; seen[N - 1] = 1; n = 0; fin = false; }; reset();
    el.append(row(t('k'), pick(KS.map((x, i) => [i, t(x)]), k, v => { k = +v; seed = 1; reset(); draw(); }).el), view);
    const look = i => { if (seen[i] || fin) return; seen[i] = 1; n++; if (i > lo && i < hi) { if (Y[i]) hi = i; else lo = i; } if (k === 0 ? hi - lo === 1 : hi - lo === 1) fin = true; u = 1; draw(i); };
    function draw(f) {
      const g = svg(480, 200, { 'aria-label': t('aria') }); let F; for (let i = 0; i < N; i++) { const x = 8 + i % 16 * 29, y = 8 + Math.floor(i / 16) * 47, op = seen[i] || fin, inn = i > lo && i < hi, q = s('g', op ? {} : { role: 'button', tabindex: inn ? 0 : -1, 'aria-label': t('box', { n: i + 1 }), style: 'cursor:pointer' }, s('rect', { x, y, width: 26, height: 40, rx: 5, style: `fill:var(--${op ? (Y[i] ? 'okbg' : 'ngbg') : inn ? 'accsoft' : 'soft'});stroke:var(--${seen[i] ? (Y[i] ? 'ok' : 'ng') : inn ? 'acc' : 'rule'});stroke-width:${seen[i] ? 2.5 : 1.2};opacity:${op && !seen[i] ? .55 : 1}` }), txt(x + 13, y + 26, op ? (Y[i] ? '○' : '×') : i + 1, 'm s')); if (!op) press(q, () => look(i)); g.append(q); }
      const cr = Y.reduce((a, v, i) => a + (i && v !== Y[i - 1] ? 1 : 0), 0); view.replaceChildren(g, h('div', { class: 'row' }, btn(t('mid'), () => { if (!fin) look(Math.floor((lo + hi) / 2)); }, 'pri'), btn(t('new'), () => { seed++; reset(); draw(); })), h('div', { class: 'read' }, rd(t('n'), t('kai', { n })), rd(t('rest'), fin ? t('fin', { a: lo + 1, b: hi + 1 }) : t('ko', { n: hi - lo - 1 }), fin ? 'ok' : '')), msg(t(!fin ? 's0' : k ? 's2' : n <= 6 ? 's1' : 's3', { a: lo + 1, b: hi + 1, c: cr }), fin && !k && n <= 6 ? 'ok' : '')); if (!u || !fin) return; if (!k && n <= 6) api.done(0); if (k) api.done(1);
    }
    draw();
  });

  add('eggdrop', (el, t, api) => {
    const N = 100, M = 8, T = [...Array(M + 1)].map(() => Array(N + 1).fill(0)); for (let n = 1; n <= N; n++) T[1][n] = n; for (let e = 2; e <= M; e++) for (let n = 1; n <= N; n++) { let b = 1e9; for (let x = 1; x <= n; x++) b = Math.min(b, 1 + Math.max(T[e - 1][x - 1], T[e][n - x])); T[e][n] = b; }
    let E = 2, lo, hi, left, n, log; const view = h('div'), reset = () => { lo = 0; hi = N + 1; left = E; n = 0; log = {}; }; reset(); el.append(row(t('e'), pick([[1, t('ko', { n: 1 })], [2, t('ko', { n: 2 })], [8, t('inf')]], E, v => { E = +v; reset(); draw(); }).el), view); const inp = h('input', { type: 'number', min: 1, max: 100, value: 50, 'aria-label': t('fl'), style: 'font:inherit;width:5.5em;padding:.5em .7em;border:1.5px solid var(--line);border-radius:8px;background:var(--card);color:var(--ink)' });
    /* いちばん意地悪な相手：残りの回数が多くなるほうを答える */
    const drop = x => { if (hi - lo === 1 || !left || !(x > lo && x < hi)) return; const brk = left === 1 ? x > lo + 1 : T[left - 1][x - lo - 1] >= T[left][hi - x - 1]; n++; if (brk) { left--; hi = x; } else lo = x; log[x] = brk ? 2 : 1; draw(1); };
    function draw(u) {
      const g = svg(480, 236, { 'aria-label': t('aria') }); for (let i = 0; i < N; i++) { const f = i + 1, x = 10 + i % 10 * 46, y = 208 - Math.floor(i / 10) * 23, inn = f > lo && f < hi, q = s('g', inn ? { style: 'cursor:pointer' } : {}, s('rect', { x, y, width: 43, height: 20, rx: 3, style: `fill:var(--${f >= hi ? 'ngbg' : f <= lo ? 'okbg' : 'accsoft'});stroke:var(--${log[f] === 2 ? 'ng' : log[f] === 1 ? 'ok' : 'rule'});stroke-width:${log[f] ? 2.5 : .8}` }), txt(x + 21, y + 15, f, log[f] ? 'm s b' : 'm s')); if (inn) q.addEventListener('click', () => { inp.value = f; drop(f); }); g.append(q); }
      const fin = hi - lo === 1, lost = !fin && !left, opt = T[E][N]; view.replaceChildren(g, h('div', { class: 'row' }, h('label', { class: 'lbl' }, t('fl')), inp, btn(t('go'), () => drop(Math.round(+inp.value)), 'pri'), btn(t('re'), () => { reset(); draw(); })), h('div', { class: 'read' }, rd(t('n'), t('kai', { n })), rd(t('left'), E === 8 ? t('inf') : t('ko', { n: left })), rd(t('rng'), fin ? t('done', { n: lo }) : t('kara', { a: lo, b: hi - 1 }), fin ? 'ok' : '')), msg(t(fin ? (n <= opt ? 's1' : 's2') : lost ? 's3' : left === 1 && E > 1 ? 's4' : 's0', { n: opt, a: lo }), fin ? (n <= opt ? 'ok' : '') : lost ? 'ng' : '')); if (!u) return; if (lost) api.done(0); if (fin && E === 2 && n <= 14) api.done(1);
    }
    draw();
  });
})();
