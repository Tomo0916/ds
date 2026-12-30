/* 単元「貪欲法」：会議室の予約、最小全域木、代表をたどる仲間分け */
(() => {
  const { add, h, s, svg, txt, line, arrow, btn, pick, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v));

  const EX = [[[9, 17.5], [9.5, 11], [11, 12.5], [12, 13.5], [13, 14.5], [14, 15.5], [15, 16], [16.5, 18]], [[9, 11.5], [11, 12], [11.5, 14], [13.5, 14.5], [14, 16], [15.75, 16.5], [16, 18]], [[9, 10.5], [9.5, 13], [10, 11], [11, 13.5], [10.5, 12], [12.5, 15], [13, 14], [14, 17], [15, 16], [16.25, 18], [9, 12.5]]];
  const hit = (a, b) => a[0] < b[1] && b[0] < a[1], ORD = [null, (a, b) => a[0] - b[0], (a, b) => a[1] - a[0] - (b[1] - b[0]) || a[0] - b[0], (a, b) => a[1] - b[1]];
  const greedy = (E, f) => { const g = []; E.map((x, i) => i).sort((i, j) => f(E[i], E[j])).forEach(i => { if (g.every(k => !hit(E[i], E[k]))) g.push(i); }); return g; };
  window.CS.greedyTest = { EX, ORD, greedy };
  add('rooms', (el, t, api) => {
    let e = 0, r = 0, got = []; const view = h('div'), bar = h('div', { class: 'row' }), good = new Set(), reset = () => { got = []; draw(); };
    el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('set')), pick([0, 1, 2].map(i => [i, t('e' + i)]), 0, v => { e = v; reset(); }).el), h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('way')), pick([0, 1, 2, 3].map(i => [i, t('r' + i)]), 0, v => { r = v; reset(); }).el), bar, view);
    const left = () => EX[e].map((_, i) => i).filter(i => !got.includes(i) && got.every(k => !hit(EX[e][i], EX[e][k]))), one = () => { const L = left(); if (!L.length) return false; got.push(L.sort((i, j) => ORD[r](EX[e][i], EX[e][j]))[0]); return true; };
    function draw() {
      const E = EX[e], L = left(), fin = !L.length, best = greedy(E, ORD[3]).length, S = svg(480, 40 + E.length * 26, { 'aria-label': t('aria') }), X = v => 20 + (v - 9) * 48.5;
      for (let v = 9; v <= 18; v++) S.append(line(X(v), 8, X(v), 14 + E.length * 26, 'lns'), txt(X(v), 32 + E.length * 26, v + ':00', 'm s mono'));
      E.forEach((q, i) => { const on = got.includes(i), dead = !on && !L.includes(i), y = 12 + i * 26; S.append(s('rect', { x: X(q[0]) + 1, y, width: (q[1] - q[0]) * 48.5 - 2, height: 20, rx: 5, 'data-i': i, style: `cursor:${r || (!on && dead) ? 'default' : 'pointer'};fill:var(${on ? '--ok' : dead ? '--soft' : '--blue'});stroke:var(${dead ? '--rule' : '--card'});stroke-width:1.5;${dead ? 'stroke-dasharray:4 4' : ''}`, onclick: () => { if (r) return; if (on) got = got.filter(k => k !== i); else if (!dead) got.push(i); draw(); } })); });
      bar.replaceChildren(...[r > 0 && btn(t('step'), () => { one(); draw(); }, 'primary'), r > 0 && btn(t('all'), () => { while (one()); draw(); }), btn(t('clear'), reset, 'sm')].filter(Boolean));
      const win = got.length === best; if (fin && r === 1 && !win) api.done(0); if (fin && r === 2 && !win) api.done(1); if (fin && r === 3) { good.add(e); if (good.size === 3) api.done(2); }
      view.replaceChildren(h('div', { class: 'read' }, rd(t('got'), t('nk', { n: got.length }), fin ? win ? 'ok' : 'ng' : ''), rd(t('most'), fin ? t('nk', { n: best }) : t('hid'))), S, h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, t(got.length ? 's1' : 's0'), ' ', fin ? h('b', { class: win ? 'ok' : 'ng' }, t(win ? 'ok' : 'ng')) : ''));
    }
    draw();
  });

  add('cable', (el, t, api) => {
    const N = 9; let P, E, at, use, seed = 3, c, last; const view = h('div'), root = i => c[i];
    const init = () => { const r = rng(seed); P = []; while (P.length < N) { const p = [50 + r() * 620, 36 + r() * 268]; if (P.every(q => Math.hypot(q[0] - p[0], q[1] - p[1]) > 88)) P.push(p); } const S = new Set(); P.forEach((p, i) => P.map((q, j) => [Math.hypot(p[0] - q[0], p[1] - q[1]), j]).sort((a, b) => a[0] - b[0]).slice(1, 5).forEach(([, j]) => S.add(Math.min(i, j) * 100 + Math.max(i, j)))); E = [...S].map(k => { const a = k / 100 | 0, b = k % 100; return [Math.round(Math.hypot(P[a][0] - P[b][0], P[a][1] - P[b][1]) / 5), a, b]; }).filter(([, a, b]) => P.every((p, i) => { if (i === a || i === b) return true; const u = P[a], v = P[b], L = Math.hypot(v[0] - u[0], v[1] - u[1]), k = ((p[0] - u[0]) * (v[0] - u[0]) + (p[1] - u[1]) * (v[1] - u[1])) / L / L; return k <= 0 || k >= 1 || Math.abs((v[0] - u[0]) * (p[1] - u[1]) - (v[1] - u[1]) * (p[0] - u[0])) / L > 24; })).sort((a, b) => a[0] - b[0]); { const K = []; const o = (a, b, c) => Math.sign((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])); E.forEach(e => { if (K.every(f => { const q = [e[1], e[2], f[1], f[2]]; if (new Set(q).size < 4) return true; const [A, B, C, D] = q.map(i => P[i]); return o(A, B, C) === o(A, B, D) || o(C, D, A) === o(C, D, B); })) K.push(e); }); E = K; } at = 0; use = []; c = P.map((_, i) => i); last = null; };
    const fin = () => new Set(c).size === 1, one = () => { if (fin() || at >= E.length) return false; const [d, a, b] = E[at], ok = root(a) !== root(b); if (ok) { use.push(at); const x = root(b), y = root(a); c = c.map(q => q === x ? y : q); } else api.done(0); last = [ok, d, at]; at++; if (fin()) api.done(1); return true; };
    init(); while (new Set(E.reduce((q, [, a, b]) => q.map(v => v === q[b] ? q[a] : v), P.map((_, i) => i))).size > 1) { seed++; init(); }
    el.append(h('div', { class: 'row' }, btn(t('step'), () => { one(); draw(); }, 'primary'), btn(t('all'), () => { while (one()); draw(); }), btn(t('clear'), () => { init(); draw(); }, 'sm'), btn(t('new'), () => { do { seed++; init(); } while (new Set(E.reduce((q, [, a, b]) => q.map(v => v === q[b] ? q[a] : v), P.map((_, i) => i))).size > 1); draw(); }, 'sm')), view);
    function draw() {
      const Q = P.map(([x, y]) => [x * .665, y]), S = svg(480, 340, { 'aria-label': t('aria') }), hue = i => `hsl(${(root(i) * 137) % 360} 62% 62%)`;
      E.forEach(([d, a, b], i) => { const on = use.includes(i), no = i < at && !on, [x, y] = Q[a], [z, w] = Q[b]; S.append(line(x, y, z, w, 'ln ' + (on ? 'lng' : i === at && !fin() ? 'lnb dash' : no ? 'lnr dash' : 'lns'))); S.lastChild.style.strokeWidth = on ? 7 : no ? 1.5 : i === at ? 3 : 1.6; if (no) S.lastChild.style.opacity = .5; });
      E.forEach(([d, a, b], i) => { const x = (Q[a][0] + Q[b][0]) / 2, y = (Q[a][1] + Q[b][1]) / 2; S.append(s('rect', { x: x - 13, y: y - 9, width: 26, height: 18, rx: 5, style: 'fill:var(--card)' }), txt(x, y + 5, d, 'm s mono' + (use.includes(i) ? ' b g' : ''))); });
      Q.forEach((p, i) => S.append(s('circle', { cx: p[0], cy: p[1], r: 17, style: `fill:${hue(i)};stroke:var(--line);stroke-width:2.5` }), s('text', { x: p[0], y: p[1] + 5, class: 'm b s', style: 'fill:#16181d' }, 'ABCDEFGHI'[i])));
      view.replaceChildren(h('div', { class: 'read' }, rd(t('used'), t('nl', { n: use.length })), rd(t('total'), t('nm', { n: use.reduce((a, i) => a + E[i][0], 0) }))), S, h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, !last ? t('s0') : t(last[0] ? 'add' : 'skip', { d: last[1] }), ' ', fin() ? h('b', { class: 'ok' }, t('end', { n: N, m: N - 1 })) : ''));
    }
    draw();
  });

  add('unite', (el, t, api) => {
    const N = 8, L = 'ABCDEFGH'; let w = 0, B, sz, sel = -1, m; const view = h('div'), reset = () => { B = [...Array(N).keys()]; sz = Array(N).fill(1); sel = -1; m = ['s0']; }, path = a => { const p = [a]; while (B[a] !== a) p.push(a = B[a]); return p; }, comp = p => { if (w === 2) p.forEach(q => { B[q] = p[p.length - 1]; }); };
    const join = (a, b) => { const p = path(a), q = path(b), x = p[p.length - 1], y = q[q.length - 1]; comp(p); comp(q); if (x === y) return false; if (w === 1 && sz[x] > sz[y]) { B[y] = x; sz[x] += sz[y]; } else { B[x] = y; sz[y] += sz[x]; } return true; };
    reset(); el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('how')), pick([0, 1, 2].map(i => [i, t('w' + i)]), 0, v => { w = v; reset(); draw(); }).el), h('div', { class: 'row' }, btn(t('chain'), () => { reset(); for (let i = 0; i + 1 < N; i++) { const p = path(i), x = p[p.length - 1]; if (w === 1 && sz[x] > sz[i + 1]) { B[i + 1] = x; sz[x] += sz[i + 1]; } else { B[x] = i + 1; sz[i + 1] += sz[x]; } } draw(); }, 'primary'), btn(t('ask'), () => { let k = 0; B.forEach((_, i) => { if (path(i).length > path(k).length) k = i; }); const p = path(k); comp(p); m = [w === 2 ? 'flat' : 'walk', { n: p.length - 1 }]; if (w === 2 && p.length > 2) api.done(2); draw(); }), btn(t('clear'), () => { reset(); draw(); }, 'sm')), view);
    function draw() {
      const deep = Math.max(...B.map((_, i) => path(i).length - 1)), one = B.filter((b, i) => b === i).length === 1; if (!w && deep >= 6) api.done(0); if (w && one && deep <= 2) api.done(1);
      const X = [], Y = []; let nx = 0; const put = (i, d) => { const ch = B.map((b, j) => j).filter(j => B[j] === i && j !== i); Y[i] = 30 + d * 44; if (!ch.length) { X[i] = 30 + nx++ * 60; return; } ch.forEach(j => put(j, d + 1)); X[i] = (X[ch[0]] + X[ch[ch.length - 1]]) / 2; }; B.forEach((b, i) => { if (b === i) put(i, 0); });
      const S = svg(480, Math.max(170, 62 + deep * 44), { 'aria-label': t('aria') }); B.forEach((b, i) => { if (b !== i) { const a = Math.atan2(Y[b] - Y[i], X[b] - X[i]); S.append(arrow(X[i] + 17 * Math.cos(a), Y[i] + 17 * Math.sin(a), X[b] - 18 * Math.cos(a), Y[b] - 18 * Math.sin(a))); } });
      B.forEach((b, i) => { const go = () => { if (sel < 0) { sel = i; m = ['s1', { a: L[i] }]; } else if (sel === i) { sel = -1; m = ['s0']; } else { const ok = join(sel, i); m = [ok ? 'join' : 'same', { a: L[sel], b: L[i] }]; sel = -1; } draw(); }; S.append(s('circle', { cx: X[i], cy: Y[i], r: 16, 'data-n': i, onclick: go, style: `cursor:pointer;fill:var(${i === sel ? '--acc' : b === i ? '--bluesoft' : '--card'});stroke:var(${b === i ? '--blue' : '--line'});stroke-width:${b === i ? 3.5 : 2}` }), s('text', { x: X[i], y: Y[i] + 5, class: 'm b', style: `pointer-events:none;${i === sel ? 'fill:#16181d' : ''}` }, L[i])); });
      view.replaceChildren(h('div', { class: 'read' }, rd(t('deep'), t('nk', { n: deep }))), S, h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, t(...m)));
    }
    draw();
  });
})();
