/* 講座「いちばん太い道で、分ける：サポートベクターマシン」 */
(() => {
  const { add, h, s, svg, txt, line, path, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, m);
  const D = [[2, 3, -1], [3, 4.5, -1], [1.5, 5, -1], [3.5, 2.5, -1], [2, 7, -1], [6, 6, 1], [7, 7.5, 1], [8, 4.5, 1], [6.5, 8, 1], [9, 7, 1]];
  const rad = a => a * Math.PI / 180, proj = (p, a) => p[0] * Math.cos(rad(a)) + p[1] * Math.sin(rad(a));
  const gap = (P, a) => { const lo = Math.max(...P.filter(p => p[2] < 0).map(p => proj(p, a))), hi = Math.min(...P.filter(p => p[2] > 0).map(p => proj(p, a))); return [hi - lo, lo, hi]; };
  const best = P => { let b = [-9]; for (let a = -90; a < 90; a += .25) { const g = gap(P, a); if (g[0] > b[0]) b = [g[0], a, g[1], g[2]]; } return b; };
  const X = x => 30 + x * 42, Y = y => 236 - y * 24.5, SC = [42, 24.5];
  /* 法線の角度a、位置cの直線 x cos a + y sin a = c を、枠の中だけ描く */
  const seg = (a, c) => { const q = [], C = Math.cos(rad(a)), S = Math.sin(rad(a)); for (const x of [0, 10.4]) if (Math.abs(S) > 1e-9) { const y = (c - x * C) / S; if (y >= -1e-6 && y <= 9.2 + 1e-6) q.push([x, y]); } for (const y of [0, 9.2]) if (Math.abs(C) > 1e-9) { const x = (c - y * S) / C; if (x >= -1e-6 && x <= 10.4 + 1e-6) q.push([x, y]); } return q.length >= 2 ? [q[0], q.reduce((m, p) => (p[0] - q[0][0]) ** 2 + (p[1] - q[0][1]) ** 2 > (m[0] - q[0][0]) ** 2 + (m[1] - q[0][1]) ** 2 ? p : m)] : null; };
  const ln = (g, a, c, k, w) => { const q = seg(a, c); if (q) g.append(line(X(q[0][0]), Y(q[0][1]), X(q[1][0]), Y(q[1][1]), k, { 'stroke-width': w })); };
  const road = (g, a, lo, hi) => { const cx = 5.2, cy = 4.6, C = Math.cos(rad(a)), S = Math.sin(rad(a)), pt = (c, k) => { const d = c - (cx * C + cy * S); return [cx + d * C - k * S * 14, cy + d * S + k * C * 14]; }, q = [pt(lo, -1), pt(lo, 1), pt(hi, 1), pt(hi, -1)]; const id = 'mg' + Math.random().toString(36).slice(2, 8), cp = s('clipPath', { id }); cp.append(s('rect', { x: X(0), y: Y(9.2), width: 10.4 * 42, height: 9.2 * 24.5 })); g.append(cp, path('M' + q.map(p => X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1)).join('L') + 'Z', 'fg', { style: 'opacity:.2', 'clip-path': `url(#${id})` })); };
  const dots = (g, P, on) => P.forEach(p => { const e = on && on(p); if (e) g.append(s('circle', { cx: X(p[0]), cy: Y(p[1]), r: 13, class: 'bxs', style: 'fill:none', 'stroke-width': 2 })); g.append(p[2] < 0 ? s('circle', { cx: X(p[0]), cy: Y(p[1]), r: 7, class: 'fb' }) : s('rect', { x: X(p[0]) - 6.5, y: Y(p[1]) - 6.5, width: 13, height: 13, class: 'fa' })); });
  const frame = t => { const g = svg(480, 244, { 'data-fit': 1, 'aria-label': t('aria') }); g.append(s('rect', { x: X(0), y: Y(9.2), width: 10.4 * 42, height: 9.2 * 24.5, class: 'bx' })); return g; };

  add('mgroad', (el, t, api) => {
    let a = -30, c = 52, ans = 0; const B = best(D), view = h('div'); const sa = slider(t('muki'), -85, 85, 1, a, x => x + '°', x => { a = +x; ans = 0; draw(1); }), sc = slider(t('iti'), 0, 100, 1, c, x => String(x), x => { c = +x; ans = 0; draw(1); }); el.append(sa.el, sc.el, h('div', { class: 'row' }, btn(t('kotae'), () => { ans = 1; draw(1); })), view);
    function draw(u) {
      const A = ans ? B[1] : a, L = [proj([0, 0], A), proj([10.4, 0], A), proj([0, 9.2], A), proj([10.4, 9.2], A)], pos = ans ? (B[2] + B[3]) / 2 : Math.min(...L) + (Math.max(...L) - Math.min(...L)) * c / 100, m1 = Math.min(...D.filter(p => p[2] > 0).map(p => proj(p, A) - pos)), m2 = Math.min(...D.filter(p => p[2] < 0).map(p => pos - proj(p, A))), bad = D.filter(p => (proj(p, A) - pos) * p[2] <= 0).length, w = bad ? 0 : 2 * Math.min(m1, m2), g = frame(t);
      if (w > 0) { road(g, A, pos - w / 2, pos + w / 2); } ln(g, A, pos, 'ln', 3); dots(g, D, p => w > 0 && Math.abs(Math.abs(proj(p, A) - pos) - w / 2) < .06); const r = w / B[0]; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('haba'), w ? w.toFixed(2) : t('nasi'), r > .9 ? 'ok' : ''), rd(t('matigai'), t('ko', { n: bad }), bad ? 'bad' : 'ok')), msg(t(ans ? 's_kotae' : bad ? 's_bad' : r > .9 ? 's_futoi' : 's_hosoi'))); view.dataset.v = [A, c, w.toFixed(2), r.toFixed(2), bad].join(); if (!u || ans) return; if (!bad) api.done(0); if (r >= .9) api.done(1);
    }
    draw();
  });

  add('mgsupport', (el, t, api) => {
    let P = D.slice(), last = 's_mada'; const view = h('div'), W0 = best(D)[0]; const edge = (p, B) => p[2] < 0 ? Math.abs(proj(p, B[1]) - B[2]) < .03 : Math.abs(proj(p, B[1]) - B[3]) < .03; el.append(h('div', { class: 'row' }, btn(t('tooi'), () => del(0)), btn(t('futi'), () => del(1)), btn(t('modosu'), () => { P = D.slice(); last = 's_mada'; draw(); })), view);
    function del(e) { const B = best(P), n = k => P.filter(p => p[2] === k).length, C = P.filter(p => edge(p, B) === !!e && n(p[2]) > 1); if (!C.length) { last = 's_nai'; draw(); return; } const q = C[0]; P = P.filter(p => p !== q); const w = best(P)[0]; if (e) { last = w > B[0] + .02 ? 's_hen' : 's_onaji2'; api.done(1); } else { last = 's_onaji'; if (P.length <= 7) api.done(0); } draw(); }
    function draw() { const B = best(P), g = frame(t); road(g, B[1], B[2], B[3]); ln(g, B[1], (B[2] + B[3]) / 2, 'ln', 3); dots(g, P, p => edge(p, B)); const k = P.filter(p => edge(p, B)).length; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('nokori'), t('ko', { n: P.length })), rd(t('futiten'), t('ko', { n: k })), rd(t('haba'), B[0].toFixed(2), Math.abs(B[0] - W0) < .02 ? '' : 'ok')), msg(t(last))); view.dataset.v = [P.length, k, B[0].toFixed(2), last].join(); }
    draw();
  });

  /* 双対問題を、いちばん違反の大きい2点ずつ直して解く */
  function solve(Z, Yy, K, C) { const n = Z.length, G = Z.map(a => Z.map(b => K(a, b))), al = Array(n).fill(0), F = Yy.slice(); let b = 0; for (let k = 0; k < 6000; k++) { let i = -1, j = -1, mu = -1e9, ml = 1e9; for (let q = 0; q < n; q++) { const U = Yy[q] > 0 ? al[q] < C - 1e-9 : al[q] > 1e-9, L = Yy[q] > 0 ? al[q] > 1e-9 : al[q] < C - 1e-9; if (U && F[q] > mu) { mu = F[q]; i = q; } if (L && F[q] < ml) { ml = F[q]; j = q; } } b = (mu + ml) / 2; if (mu - ml < 2e-3) break; let d = (mu - ml) / Math.max(1e-9, G[i][i] + G[j][j] - 2 * G[i][j]); d = Math.min(d, Yy[i] > 0 ? C - al[i] : al[i], Yy[j] > 0 ? al[j] : C - al[j]); al[i] += Yy[i] * d; al[j] -= Yy[j] * d; for (let q = 0; q < n; q++) F[q] -= d * (G[q][i] - G[q][j]); } return { al, b }; }

  add('mgsoft', (el, t, api) => {
    const P = [...D, [4.9, 5.2, -1]]; let e = 5; const view = h('div'); el.append(slider(t('kibi'), 0, 8, 1, e, x => String(+x + 1), x => { e = +x; draw(1); }).el, view); const lin = (a, b) => a[0] * b[0] + a[1] * b[1];
    function draw(u) {
      const C = 10 ** (-2 + e * .5), { al, b } = solve(P, P.map(p => p[2]), lin, C), w = [0, 0]; al.forEach((v, i) => { w[0] += v * P[i][2] * P[i][0]; w[1] += v * P[i][2] * P[i][1]; }); const nn = Math.hypot(...w), a = Math.atan2(w[1], w[0]) * 180 / Math.PI, g = frame(t), lo = (-1 - b) / nn, hi = (1 - b) / nn; road(g, a, lo, hi); ln(g, a, -b / nn, 'ln', 3); const inn = P.filter(p => p[2] * (w[0] * p[0] + w[1] * p[1] + b) < .97), er = P.filter(p => p[2] * (w[0] * p[0] + w[1] * p[1] + b) < 0); dots(g, P, p => inn.includes(p)); view.replaceChildren(g, h('div', { class: 'read' }, rd(t('haba'), (2 / nn).toFixed(2)), rd(t('naka'), t('ko', { n: inn.length })), rd(t('matigai'), t('ko', { n: er.length }), er.length ? 'bad' : 'ok')), msg(t(!inn.length ? 's_kata' : inn.length >= 6 ? 's_zuru' : 2 / nn > 3 ? 's_yuru' : 's_naka'))); view.dataset.v = [e, (2 / nn).toFixed(2), inn.length, er.length].join(); if (!u) return; if (!inn.length) api.done(0); if (2 / nn > 3) api.done(1);
    }
    draw();
  });

  add('mglift', (el, t, api) => {
    const V = [-4.4, -3.6, -3, -1.6, -.9, .2, 1.1, 1.8, 2.9, 3.7, 4.5]; let k = 0, c = 50; const view = h('div'); el.append(slider(t('ageru'), 0, 100, 5, k, x => x + '%', x => { k = +x; draw(1); }).el, slider(t('takasa'), 0, 100, 2, c, x => String(x), x => { c = +x; draw(1); }).el, view);
    function draw(u) {
      const g = svg(480, 214, { 'data-fit': 1, 'aria-label': t('aria') }), Xx = v => 240 + v * 46, Yy = v => 184 - v * 7.6, f = v => v * v * k / 100, cut = c / 100 * 20; g.append(line(20, 184, 460, 184, 'ln')); let d = ''; for (let v = -4.7; v <= 4.71; v += .1) d += (d ? 'L' : 'M') + Xx(v).toFixed(1) + ' ' + Yy(f(v)).toFixed(1); g.append(path(d, 'ln dash'), line(20, Yy(cut), 460, Yy(cut), 'lng', { 'stroke-width': 3 })); let bad = 0; V.forEach(v => { const inn = Math.abs(v) < 2.4; if ((f(v) < cut) !== inn) bad++; g.append(inn ? s('circle', { cx: Xx(v), cy: Yy(f(v)), r: 7, class: 'fb' }) : s('rect', { x: Xx(v) - 6.5, y: Yy(f(v)) - 6.5, width: 13, height: 13, class: 'fa' })); }); g.append(txt(460, 206, t('yoko'), 'e s')); view.replaceChildren(g, h('div', { class: 'read' }, rd(t('matigai'), t('ko', { n: bad }), bad ? 'bad' : 'ok')), msg(t(k === 0 ? 's_1' : bad ? 's_totyu' : 's_waketa'))); view.dataset.v = [k, c, bad].join(); if (!u) return; if (!bad) api.done(0);
    }
    draw();
  });

  add('mgrbf', (el, t, api) => {
    const r = rng(21), mk = n => [...Array(n)].map((_, i) => { const q = r() * 6.283, inn = i % 2, m = inn ? Math.sqrt(r()) * 2.1 : 1.7 + r() * 2.3; return [5.2 + m * Math.cos(q) * 1.15, 4.6 + m * Math.sin(q), inn ? -1 : 1]; }); const P = mk(70), Q = mk(400); let gi = 2; const GM = [.01, .05, .25, 1, 4, 16, 60]; const view = h('div'); el.append(slider(t('hosoi'), 0, 6, 1, gi, x => String(+x + 1), x => { gi = +x; draw(1); }).el, view);
    function draw(u) {
      const gm = GM[gi], K = (a, b) => Math.exp(-gm * ((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2)), { al, b } = solve(P, P.map(p => p[2]), K, 10), S = P.map((p, i) => [p, al[i] * p[2]]).filter(x => Math.abs(x[1]) > 1e-6), f = z => S.reduce((q, [p, v]) => q + v * K(p, z), b), g = frame(t); for (let i = 0; i < 40; i++) for (let j = 0; j < 22; j++) { const z = [(i + .5) * .26, (j + .5) * 9.2 / 22]; if (f(z) < 0) g.append(s('rect', { x: X(i * .26), y: Y((j + 1) * 9.2 / 22), width: .26 * 42 + .4, height: 9.2 / 22 * 24.5 + .4, class: 'fb', style: 'opacity:.3' })); } P.forEach(p => g.append(p[2] < 0 ? s('circle', { cx: X(p[0]), cy: Y(p[1]), r: 4.5, class: 'fb' }) : s('rect', { x: X(p[0]) - 4, y: Y(p[1]) - 4, width: 8, height: 8, class: 'fa' }))); const ac = L => Math.round(L.filter(p => f(p) * p[2] > 0).length / L.length * 100), a1 = ac(P), a2 = ac(Q); view.replaceChildren(g, h('div', { class: 'read' }, rd(t('ren'), a1 + '%'), rd(t('hon'), a2 + '%', a2 >= 85 ? 'ok' : 'bad'), rd(t('sasae'), t('ko', { n: S.length }))), msg(t(gi <= 0 ? 's_zatu' : a2 < 85 ? 's_oboe' : 's_yoi'))); view.dataset.v = [gm, a1, a2, S.length].join(); if (!u) return; if (gi >= 5 && a1 === 100) api.done(0); if (a2 >= 85) api.done(1);
    }
    draw();
  });
})();
