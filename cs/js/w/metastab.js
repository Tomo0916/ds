/* 技術の紹介「直ったのに、直らない」 */
(() => {
  const { add, h, s, svg, txt, line, path, slider, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, m), DT = .1, WAIT = 2;
  /* L:新しく来る人/秒 R:やり直す回数 d:止まる秒数 fix:25秒から打つ手 */
  const sim = ({ L, R, d, fix = '', T = 60 }) => {
    const N = Math.round(T / DT), inn = Array(N).fill(0), good = Array(N).fill(0), again = Array.from({ length: N + 40 }, () => []); let q = [], hd = 0; const F = 250;
    for (let k = 0; k < N; k++) {
      const on = k >= F, shut = (fix === 'shed' || fix === 'both') && on && k < F + 100 ? .3 : 1; let cap = (k >= 50 && k < 50 + d * 10 ? 0 : 100) * DT * (on && fix === 'x15' ? 1.5 : on && fix === 'x4' ? 4 : 1); if (k === F && (fix === 'empty' || fix === 'both')) { q = []; hd = 0; }
      const put = (n, r) => { inn[k] += n; const c = { k, n: n * shut, left: n * shut, r }; q.push(c); (again[k + 20] ||= []).push(c); };
      for (const c of again[k]) { const bad = c.n - (c.ok || 0); if (bad > 1e-9 && c.r < R && !(on && fix === 'stop')) put(bad, c.r + 1); } put(L * DT, 0);
      while (cap > 1e-9 && hd < q.length) { const c = q[hd], old = k - c.k >= 20; if (old && on && fix === 'old') { hd++; continue; } const g = Math.min(cap, c.left); c.left -= g; cap -= g; if (!old) { c.ok = (c.ok || 0) + g; good[k] += g; } if (c.left <= 1e-9) hd++; }
    }
    const av = (A, k) => { let t = 0, n = 0; for (let j = Math.max(0, k - 9); j <= k; j++) { t += A[j]; n++; } return t / n / DT; }; return { inn: inn.map((_, k) => av(inn, k)), good: good.map((_, k) => av(good, k)) };
  };
  window.CSms = sim;
  const chart = (t, S, L, d, F) => { const n = S.inn.length, g = svg(480, 220, { 'data-fit': 1, 'aria-label': t('aria') }), mx = 420, X = k => 44 + k / n * 424, Y = v => 184 - Math.min(mx, v) / mx * 168, P = A => A.map((v, k) => (k ? 'L' : 'M') + X(k).toFixed(1) + ' ' + Y(v).toFixed(1)).join(''); g.append(s('rect', { x: X(50), y: 16, width: X(50 + d * 10) - X(50), height: 168, class: 'fr', opacity: .3 })); [0, 100, 200, 300, 400].forEach(v => g.append(line(44, Y(v), 468, Y(v), v === 100 ? 'dash' : 'ln', v === 100 ? {} : { opacity: .22 }), txt(39, Y(v) + 4, v, 'e s'))); if (F) g.append(line(X(250), 16, X(250), 184, 'lnk', { 'stroke-width': 1.5 }), txt(X(250) + 5, 28, t('koko'), 's')); g.append(s('path', { d: P(S.good) + `L${X(n - 1)} ${Y(0)}L44 ${Y(0)}Z`, class: 'fg', opacity: .55 }), path(P(S.inn), 'lnr', { style: 'fill:none;stroke-width:2.5' }), txt(44, 204, t('b0'), 's'), txt(468, 204, t('b60'), 'e s')); return g; };

  add('mslip', (el, t, api) => {
    let L = 70, R = 2, d = 2, u = 0; const view = h('div'); el.append(slider(t('kuru'), 40, 95, 5, L, v => t('nin', { n: v }), v => { L = +v; u = 1; draw(); }).el, slider(t('naoshi'), 0, 3, 1, R, v => t('kai', { n: v }), v => { R = +v; u = 1; draw(); }).el, slider(t('tomaru'), 1, 8, 1, d, v => t('byou', { n: v }), v => { d = +v; u = 1; draw(); }).el, view);
    function draw() {
      const S = sim({ L, R, d }), e = S.good[S.good.length - 1], bad = e < L * .5; view.replaceChildren(chart(t, S, L, d), h('div', { class: 'read' }, rd(t('tanomi'), t('ken', { n: Math.round(S.inn[S.inn.length - 1]) })), rd(t('yakudatsu'), t('ken', { n: Math.round(e) }), bad ? 'bad' : 'ok')), msg(t(bad ? 's_moteru' : L * d / 100 > WAIT ? 's_nantoka' : 's_heiki', { n: d }))); view.dataset.v = [L, R, d, Math.round(e), Math.round(S.inn[S.inn.length - 1])].join(); if (!u) return; if (bad) { el._b = [L, R, d]; api.done(0); } else if (d >= 5 && L >= 60) api.done(1);
    }
    draw();
  });

  add('msfix', (el, t, api) => {
    const O = ['nai', 'x15', 'x4', 'stop', 'empty', 'shed', 'both', 'old'], seen = new Set(); let f = 'nai', u = 0; const view = h('div'); el.append(pick(O.map(o => [o, t('o_' + o)]), f, v => { f = v; u = 1; draw(); }).el, view);
    function draw() {
      const S = sim({ L: 70, R: 3, d: 5, fix: f }), e = S.good[S.good.length - 1], ok = e > 60; view.replaceChildren(chart(t, S, 70, 5, f !== 'nai'), h('div', { class: 'read' }, rd(t('yakudatsu'), t('ken', { n: Math.round(e) }), ok ? 'ok' : 'bad')), msg(t('s_' + f))); view.dataset.v = [f, Math.round(e)].join(); if (!u) return; if (ok) { seen.add(f); if (seen.size >= 3) api.done(1); } else if (f !== 'nai') api.done(0);
    }
    draw();
  });

  add('msbreak', (el, t, api) => {
    let N = 8, W = 2, u = 0; const view = h('div'); el.append(slider(t('nankai'), 1, 8, 1, N, v => t('kai', { n: v }), v => { N = +v; u = 1; draw(); }).el, slider(t('matsu'), 1, 20, 1, W, v => t('byou', { n: v }), v => { W = +v; u = 1; draw(); }).el, view);
    function draw() {
      const D0 = 14, D1 = 36, bump = { 4: 1, 50: 1 }; let st = 'c', n = 0, op = 0, w = 0, no = 0, back = null; const g = svg(480, 150, { 'data-fit': 1, 'aria-label': t('aria') }), X = k => 12 + k * 7.6; g.append(txt(12, 16, t('aite'), 's'), s('rect', { x: 12, y: 22, width: 60 * 7.6, height: 16, class: 'fg', opacity: .5 }), s('rect', { x: X(D0), y: 22, width: (D1 - D0) * 7.6, height: 16, class: 'fr' }), txt(X((D0 + D1) / 2), 35, t('koshou'), 'm s inv'), txt(12, 62, t('kochira'), 's'));
      for (let k = 0; k < 60; k++) { const dn = k >= D0 && k < D1, f = dn || bump[k]; let c; if (st === 'o' && k - op >= W) st = 'h'; if (st === 'o') { c = 'fk'; if (!dn) no++; } else { if (dn) w++; if (f) { n++; c = 'fr'; if (st === 'h' || n >= N) { st = 'o'; op = k; } } else { n = 0; st = 'c'; c = 'fg'; if (k >= D1 && back === null) back = k - D1; } } g.append(s('rect', { x: X(k), y: 68, width: 6.6, height: 26, rx: 1.5, class: c, opacity: c === 'fk' ? .35 : 1 })); }
      g.append(txt(12, 116, t('setsu1'), 's'), txt(12, 136, t('setsu2'), 's')); const good = w <= 8 && no <= 5; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('muda'), t('kai', { n: w }), w <= 8 ? 'ok' : 'bad'), rd(t('sonshita'), t('byou', { n: no }), no <= 5 ? 'ok' : 'bad')), msg(t(good ? 's_yoi' : N === 1 ? 's_binkan' : w > 8 && no > 5 ? 's_ryouhou' : w > 8 ? 's_shitsukoi' : 's_osoi'))); view.dataset.v = [N, W, w, no].join(); if (!u) return; if (good) api.done(0); if (N === 1) api.done(1);
    }
    draw();
  });
})();
