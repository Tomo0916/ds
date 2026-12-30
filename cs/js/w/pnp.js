/* 単元「解くのはむずかしい、確かめるのはかんたん」 */
(() => {
  const { add, h, s, svg, txt, line, btn, slider, rng } = window.CS;
  const f = v => v.toLocaleString('en-US');

  add('subset', (el, t, api) => {
    let A, goal, on, seed = 3, tried; const cells = h('div', { class: 'row' }), info = h('p', { class: 'read' }), msg = h('p', { class: 'msg', 'aria-live': 'polite' });
    const sum = m => A.reduce((a, v, i) => a + (m >> i & 1 ? v : 0), 0);
    function init() { const r = rng(seed); const S = new Set(); while (S.size < 14) S.add(110 + Math.floor(r() * 880)); A = [...S]; let m; do m = Math.floor(r() * 16384); while ([...m.toString(2)].filter(x => x === '1').length !== 6); goal = sum(m); on = 0; msg.className = 'msg'; msg.textContent = ''; draw(); }
    function draw() {
      const v = sum(on);
      cells.replaceChildren(...A.map((x, i) => h('button', { type: 'button', class: 'btn sm mono' + (on >> i & 1 ? ' on' : ''), 'aria-pressed': String(!!(on >> i & 1)), onclick: () => { on ^= 1 << i; msg.className = 'msg'; msg.textContent = ''; if (sum(on) === goal) { msg.className = 'msg ok'; msg.textContent = t('hit'); api.done(0); } draw(); } }, String(x))));
      info.replaceChildren(h('span', {}, t('goal'), h('b', {}, f(goal))), h('span', {}, t('sum'), h('b', {}, f(v))), h('span', {}, t('diff'), h('b', {}, v === goal ? '0' : (v > goal ? '+' : '−') + f(Math.abs(v - goal)))));
    }
    function brute() { let m = 1; while (m < 16384 && sum(m) !== goal) m++; on = m; msg.className = 'msg ok'; msg.textContent = t('found', { n: f(m) }); api.done(0); draw(); }
    /* 1秒に10億通り試せるとしたときの時間 */
    const big = h('p', { class: 'msg' }), sl = slider(t('n'), 10, 100, 5, 20, v => t('nn', { n: v }), v => { show(v); if (v >= 60) api.done(1); });
    function show(n) { const q = 2 ** n / 1e9, y = q / 31557600; const T = q < 1 ? t('u0') : q < 120 ? t('us', { v: Math.round(q) }) : q < 7200 ? t('um', { v: Math.round(q / 60) }) : q < 172800 ? t('uh', { v: Math.round(q / 3600) }) : y < 1 ? t('ud', { v: Math.round(q / 86400) }) : y < 1e4 ? t('uy', { v: f(Math.round(y)) }) : y < 1e8 ? t('uman', { v: f(Math.round(y / 1e4)) }) : y < 1e12 ? t('uoku', { v: f(Math.round(y / 1e8)) }) : t('ucho', { v: f(Math.round(y / 1e12)) }); big.textContent = t('big', { n, t: T }); }
    show(20); el.append(info, cells, h('div', { class: 'row' }, btn(t('brute'), brute, 'primary'), btn(t('again'), () => { seed++; init(); }, 'sm')), msg, h('p', { class: 'lbl' }, t('what')), sl.el, big); init();
  });

  add('tsp', (el, t, api) => {
    const N = 9; let P, tour, best, seed = 4, kind, D; const out = h('div'), info = h('p', { class: 'read' }), msg = h('p', { class: 'msg', 'aria-live': 'polite' });
    const len = q => q.reduce((a, v, i) => a + D[v][q[(i + 1) % q.length]], 0);
    /* 全部の道を調べたのと同じ答え（途中までの最短を表に残す） */
    function opt() {
      const F = 1 << (N - 1), C = Array.from({ length: F }, () => Array(N - 1).fill(Infinity)), B = Array.from({ length: F }, () => Array(N - 1).fill(-1)); for (let i = 0; i < N - 1; i++) C[1 << i][i] = D[0][i + 1];
      for (let m = 1; m < F; m++) for (let j = 0; j < N - 1; j++) if (m >> j & 1 && C[m][j] < Infinity) for (let k = 0; k < N - 1; k++) if (!(m >> k & 1)) { const v = C[m][j] + D[j + 1][k + 1], q = m | 1 << k; if (v < C[q][k]) { C[q][k] = v; B[q][k] = j; } }
      let j = 0; for (let k = 1; k < N - 1; k++) if (C[F - 1][k] + D[k + 1][0] < C[F - 1][j] + D[j + 1][0]) j = k; const r = []; let m = F - 1; while (j >= 0) { r.push(j + 1); const q = B[m][j]; m ^= 1 << j; j = q; } return [0, ...r.reverse()];
    }
    function near() { const q = [0]; while (q.length < N) { let b = -1; for (let i = 0; i < N; i++) if (!q.includes(i) && (b < 0 || D[q[q.length - 1]][i] < D[q[q.length - 1]][b])) b = i; q.push(b); } return q; }
    /* 2本の道をつなぎかえて、短くなる間くり返す */
    function untie(q) { q = q.slice(); let go = true; while (go) { go = false; for (let i = 0; i < N - 1; i++) for (let j = i + 1; j < N; j++) { const r = [...q.slice(0, i + 1), ...q.slice(i + 1, j + 1).reverse(), ...q.slice(j + 1)]; if (len(r) < len(q) - 1e-9) { q = r; go = true; } } } return q; }
    function init() {
      const r = rng(seed); P = []; while (P.length < N) { const q = [34 + r() * 412, 34 + r() * 352]; if (P.every(o => Math.hypot(o[0] - q[0], o[1] - q[1]) > 85)) P.push(q); }
      D = P.map(a => P.map(b => Math.hypot(a[0] - b[0], a[1] - b[1]))); best = opt(); tour = [0]; kind = ''; draw();
    }
    function tap(i) { if (tour.length === N) { tour = [0]; kind = ''; if (!i) return draw(); } if (tour.includes(i)) { if (i === tour[tour.length - 1] && i) tour.pop(); } else tour.push(i); if (tour.length === N) { kind = 'you'; api.done(0); if (len(tour) <= len(best) * 1.05) api.done(1); } draw(); }
    function set(q, k) { tour = q; kind = k; if (k === 'near' && len(q) > len(best) + 1) api.done(2); draw(); }
    function draw() {
      const g = svg(480, 420, { 'aria-label': t('aria', { n: tour.length }) }), full = tour.length === N;
      tour.forEach((v, i) => { const w = tour[i + 1] ?? (full ? 0 : null); if (w !== null) g.append(line(P[v][0], P[v][1], P[w][0], P[w][1], kind === 'best' ? 'lng' : 'lna')); });
      P.forEach(([x, y], i) => { const k = tour.indexOf(i), e = s('g', { 'data-hit': 1, role: 'button', tabindex: 0, 'aria-label': t('city', { n: i + 1 }), style: 'cursor:pointer', onclick: () => tap(i), onkeydown: q => { if (q.key === 'Enter' || q.key === ' ') { q.preventDefault(); tap(i); } } }, s('circle', { cx: x, cy: y, r: 19, class: i === 0 ? 'bxk' : k >= 0 ? 'bxa' : 'bx' }), txt(x, y + 6, i === 0 ? t('home') : k >= 0 ? k + 1 : '', 'm b s' + (i === 0 ? ' inv' : ''))); g.append(e); });
      out.replaceChildren(g);
      const L = tour.length > 1 ? tour.reduce((a, v, i) => a + (i ? D[tour[i - 1]][v] : 0), 0) + (full ? D[tour[N - 1]][0] : 0) : 0;
      info.replaceChildren(h('span', {}, t('len'), h('b', {}, String(Math.round(L)))), h('span', {}, t('cmp'), h('b', {}, full ? (L <= len(best) + .01 ? t('same') : '+' + ((L / len(best) - 1) * 100).toFixed(1) + '%') : '—')));
      msg.textContent = full ? t('k_' + kind) : t('tip', { n: N - tour.length });
    }
    el.append(out, info, h('div', { class: 'row' }, btn(t('near'), () => set(near(), 'near')), btn(t('untie'), () => set(untie(tour.length === N ? tour : near()), 'untie')), btn(t('all'), () => set(best, 'best'), 'primary')), h('div', { class: 'row' }, btn(t('clear'), () => { tour = [0]; kind = ''; draw(); }, 'sm'), btn(t('again'), () => { seed++; init(); }, 'sm')), msg); init();
  });
})();
