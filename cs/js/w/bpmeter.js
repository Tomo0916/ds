/* 技術の紹介「血圧計：腕をしめて、何を聞いているのか」 */
(() => {
  const { add, h, s, svg, txt, line, path, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, m);
  /* 血管のふくらみ：中と外の圧力の差pで決まる（Chandrasekharほか2019の形） */
  const vol = (p, a, b) => p < 0 ? a * Math.exp(p / a) : a + b * (1 - Math.exp(-p / b));
  const pulse = u => { const x = u - Math.floor(u); return x < .18 ? Math.sin(x / .18 * Math.PI / 2) : Math.max(0, .62 * Math.exp(-(x - .18) * 3.2) + .38 * Math.exp(-((x - .42) ** 2) / .012) * .55 + .38 * (1 - (x - .18) / .82) ** 1.4) * 1; };
  const wave = (() => { let mx = 0, mn = 9; for (let i = 0; i < 400; i++) { const v = pulse(i / 400); mx = Math.max(mx, v); mn = Math.min(mn, v); } return u => (pulse(u) - mn) / (mx - mn); })();
  const amp = (c, S, D, a, b) => vol(S - c, a, b) - vol(D - c, a, b);

  add('bpcuff', (el, t, api) => {
    const S = 124, D = 78; let c = 160; const view = h('div'), seen = {}; el.append(slider(t('siboru'), 40, 180, 2, c, x => x + ' mmHg', x => { c = +x; draw(1); }).el, view);
    function draw(u) {
      const g = svg(480, 236, { 'data-fit': 1, 'aria-label': t('aria') }), X = v => 44 + v / 3 * 426, Y = p => 150 - (p - 40) / 140 * 136; let d = '', open = 0; for (let i = 0; i <= 300; i++) { const p = D + (S - D) * wave(i / 100); if (p > c) open++; d += (i ? 'L' : 'M') + X(i / 100).toFixed(1) + ' ' + Y(p).toFixed(1); } open /= 301; g.append(path(d, 'lnb', { 'stroke-width': 2.5 }), line(44, Y(c), 470, Y(c), 'lna', { 'stroke-width': 3 }), txt(470, Y(c) + (c > 165 ? 16 : -7), t('cuff'), 'e s'), txt(4, 12, 'mmHg', 's')); [60, 100, 140].forEach(p => g.append(txt(38, Y(p) + 4, String(p), 'e s')));
      for (let i = 0; i < 42; i++) { const p = D + (S - D) * wave(i / 14) - c, v = vol(p, 9, 18) / 27, x = 48 + i * 10.1; g.append(line(x, 200 - v * 22, x, 200 + v * 22, p > 0 ? 'lnr' : 'ln', { 'stroke-width': 7 })); } g.append(txt(4, 170, t('kekkan'), 's'));
      const st = c >= S ? 'tojiru' : c > D ? 'kaihei' : 'hiraku'; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('jotai'), t(st)), rd(t('aku'), Math.round(open * 100) + '%')), msg(t('s_' + st))); view.dataset.v = [c, st, open.toFixed(2)].join(); if (!u) return; seen[st] = 1; if (Math.abs(c - S) <= 2) api.done(0); if (Math.abs(c - D) <= 2) api.done(1);
    }
    draw();
  });

  add('bpfilter', (el, t, api) => {
    /* カフの圧力の記録。180から40へ下げながら、脈の小さなゆれ */
    let sub = 0, mv = 0, fix = 0; const view = h('div'); const row = (a, b, f) => h('div', { class: 'row' }, pick([[0, t(a)], [1, t(b)]], 0, f).el); el.append(row('sonomama', 'hiku', x => { sub = +x; draw(1); }), row('sizuka', 'ugoku', x => { mv = +x; draw(1); }), row('nokosu', 'naosu', x => { fix = +x; draw(1); }), view); const S = 124, D = 78, r = rng(3), nz = [...Array(1600)].map(() => (r() - .5) * .12);
    function draw(u) {
      const N = 1500, T = i => i / 50, base = i => 180 - 4.6 * T(i), rip = i => { const c = base(i), p = D + (S - D) * wave(T(i) * 1.15) - c; return (vol(p, 9, 18) - vol(D - c, 9, 18)) / 22 * 2.6 + nz[i] + (mv && T(i) > 7.6 && T(i) < 9 ? 4.2 * Math.sin((T(i) - 7.6) / 1.4 * Math.PI) ** 2 : 0); };
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria') }), X = i => 40 + i / N * 432; let d = ''; for (let i = 0; i < N; i += 2) { const y = sub ? 160 - rip(i) * 19 : 160 - (base(i) + rip(i) - 40) / 145 * 140; d += (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + y.toFixed(1); } g.append(path(d, 'lnb', { 'stroke-width': 1.6 }), line(40, 162, 472, 162, 'ln')); [0, 10, 20, 30].forEach(q => g.append(txt(X(q * 50), 178, q + t('byo'), q === 30 ? 'e s' : 'm s'))); g.append(txt(4, 12, t(sub ? 'yure' : 'atu'), 's'));
      const B = []; for (let k = 0; k < 34; k++) { const i0 = Math.round(k / 1.15 * 50), i1 = Math.min(N, Math.round((k + 1) / 1.15 * 50)); if (i1 - i0 < 20) break; let mx = -9, mn = 9; for (let i = i0; i < i1; i++) { const v = rip(i); mx = Math.max(mx, v); mn = Math.min(mn, v); } B.push([(i0 + i1) / 2, mx - mn]); } const Q = fix ? B.map((b, i) => [b[0], [i - 2, i - 1, i, i + 1, i + 2].map(j => B[Math.max(0, Math.min(B.length - 1, j))][1]).sort((x, y) => x - y)[2]]) : B; const pk = Q.reduce((a, b) => b[1] > a[1] ? b : a); if (sub) { Q.forEach(b => g.append(s('circle', { cx: X(b[0]), cy: 160 - b[1] * 19, r: 3.4, class: b === pk ? 'fr' : 'fa' }))); g.append(txt(X(pk[0]), 160 - pk[1] * 19 - 10, t('itiban'), 'm s')); }
      const c = Math.round(base(pk[0])), good = Math.abs(c - 93) <= 8; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('okii'), sub ? c + ' mmHg' : '—', sub ? good ? 'ok' : 'bad' : '')), msg(t(!sub ? 's_mienai' : !mv ? 's_mieta' : fix ? 's_naotta' : 's_damasu'))); view.dataset.v = [sub, mv, fix, c].join(); if (!u) return; if (sub && !mv) api.done(0); if (sub && mv && !good) api.done(1); if (sub && mv && fix && good) api.done(2);
    }
    draw();
  });

  const P = { a: [124, 78, 9, 18], b: [150, 84, 15, 22], c: [112, 72, 7, 26] };
  add('bpenv', (el, t, api) => {
    let k = 'a', hi = 70, lo = 60, all; const view = h('div'); el.append(h('div', { class: 'row' }, pick(['a', 'b', 'c'].map(x => [x, t(x)]), k, x => { k = x; draw(1); }).el), slider(t('ue'), 20, 95, 1, hi, x => x + '%', x => { hi = +x; draw(1); }).el, slider(t('sita'), 20, 95, 1, lo, x => x + '%', x => { lo = +x; draw(1); }).el, view);
    const est = ([S, D, a, b]) => { let pk = [0, 0]; for (let c = 40; c <= 190; c += .5) { const v = amp(c, S, D, a, b); if (v > pk[1]) pk = [c, v]; } let e1 = 190, e2 = 40; for (let c = pk[0]; c <= 190; c += .5) if (amp(c, S, D, a, b) < pk[1] * hi / 100) { e1 = c; break; } for (let c = pk[0]; c >= 40; c -= .5) if (amp(c, S, D, a, b) < pk[1] * lo / 100) { e2 = c; break; } return [e1, e2, pk]; };
    function draw(u) {
      const q = P[k], [e1, e2, pk] = est(q), g = svg(480, 206, { 'data-fit': 1, 'aria-label': t('aria') }), X = c => 470 - (c - 40) / 150 * 430, Y = v => 160 - v / pk[1] * 128; for (let c = 45; c <= 185; c += 5) g.append(s('rect', { x: X(c) - 4, y: Y(amp(c, ...q)), width: 8, height: 160 - Y(amp(c, ...q)), rx: 2, class: 'fb' })); [40, 80, 120, 160].forEach(c => g.append(txt(X(c), 176, String(c), c === 40 ? 'e s' : 'm s'))); g.append(line(40, 160, 470, 160, 'ln'), txt(40, 200, t('yoko'), 's'), line(X(e1), 20, X(e1), 160, 'lna', { 'stroke-width': 3 }), line(X(e2), 20, X(e2), 160, 'lng', { 'stroke-width': 3 }), txt(X(e1), 13, t('saiko'), 'm s'), txt(X(e2), 13, t('saitei'), 'm s'));
      const f = x => (Math.round(x) > 0 ? '+' : Math.round(x) < 0 ? '−' : '') + Math.abs(Math.round(x)), d1 = e1 - q[0], d2 = e2 - q[1], ok = Math.abs(d1) <= 3 && Math.abs(d2) <= 3; all = Object.values(P).every(x => { const [a, b] = est(x); return Math.abs(a - x[0]) <= 8 && Math.abs(b - x[1]) <= 8; }); view.replaceChildren(g, h('div', { class: 'read' }, rd(t('keisan'), Math.round(e1) + ' / ' + Math.round(e2)), rd(t('honto'), q[0] + ' / ' + q[1]), rd(t('zure'), f(d1) + ' / ' + f(d2), ok ? 'ok' : 'bad')), msg(t(all ? 's_minna' : ok ? 's_ok' : 's_zure'))); view.dataset.v = [k, hi, lo, Math.round(e1), Math.round(e2), all].join(); if (!u) return; if (k === 'a' && ok) api.done(0); if (all) api.done(1);
    }
    draw();
  });
})();
