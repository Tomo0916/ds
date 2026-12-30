/* 技術の紹介「エレベーター」 */
(() => {
  const { add, h, s, svg, txt, pick, slider, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x);
  const poly = (p, st) => s('polyline', { points: p.map(([a, b]) => a.toFixed(1) + ',' + b.toFixed(1)).join(' '), style: `fill:none;stroke-linejoin:round;${st}` });

  const grid = (x, y) => s('line', { x1: 44, x2: x, y1: y, y2: y, style: 'stroke:var(--line);stroke-width:1' });

  /* 1台：[時刻, 階] の呼び出しを、決まりに従って回る */
  function one(R, st, rule) {
    const MV = 2, ST = 8, out = [], tr = [[0, st]]; let t = 0, p = st, dir = 1, dist = 0, left = R.map(([a, f]) => ({ t: a, f }));
    const near = L => L.reduce((a, b) => Math.abs(b.f - p) < Math.abs(a.f - p) ? b : a);
    while (left.length) {
      const av = left.filter(q => q.t <= t); if (!av.length) { t = Math.min(...left.map(q => q.t)); tr.push([t, p]); continue; }
      let q; if (rule === 0) q = av[0]; else if (rule === 1) q = near(av); else { let c = av.filter(x => (x.f - p) * dir >= 0); if (!c.length) { dir = -dir; c = av.filter(x => (x.f - p) * dir >= 0); } q = near(c); }
      const d = Math.sign(q.f - p); if (d) { p += d; t += MV; dist++; tr.push([t, p]); if (p !== q.f) continue; }
      const got = left.filter(x => x.f === p && x.t <= t); got.forEach(x => out.push({ ...x, s: t })); left = left.filter(x => !got.includes(x)); t += ST; tr.push([t, p]);
    }
    return { tr, dist, out, max: Math.max(...out.map(o => o.s - o.t)), avg: out.reduce((a, o) => a + o.s - o.t, 0) / out.length };
  }
  const QS = [[5, [9, 2, 8, 1, 10, 3, 7, 4].map(f => [0, f])], [5, [...Array.from({ length: 16 }, (_, i) => [i * 9, [1, 4, 2, 4, 1, 3, 1][i % 7]]), [12, 9]].sort((a, b) => a[0] - b[0])]];
  add('elevscan', (el, t, api) => {
    let q = 0, r = 0; const view = h('div'), seen = new Set(); el.append(row(t('q'), pick([0, 1].map(i => [i, t('q' + i)]), 0, v => { q = v; draw(1); }).el), row(t('r'), pick([0, 1, 2].map(i => [i, t('r' + i)]), 0, v => { r = v; draw(1); }).el), view);
    function draw(u) {
      const [st, R] = QS[q], x = one(R, st, r), g = svg(480, 268, { 'aria-label': t('aria') }), X = v => 44 + v * 2.25, Y = f => 232 - (f - 1) * 24;
      for (let f = 1; f <= 10; f++) g.append(grid(472, Y(f)), txt(36, Y(f) + 4, t('fl', { n: f }), 's e'));
      for (let k = 0; k <= 180; k += 60) g.append(txt(X(k), 262, k + (k === 180 ? t('sec') : ''), 's m'));
      x.out.forEach(o => { const lg = o.s - o.t >= 60; g.append(s('line', { x1: X(o.t), x2: X(o.s), y1: Y(o.f), y2: Y(o.f), style: `stroke:var(${lg ? '--ng' : '--acc'});stroke-width:${lg ? 5 : 3.5};stroke-linecap:round;opacity:.75` }), s('circle', { cx: X(o.t), cy: Y(o.f), r: 4, style: `fill:var(${lg ? '--ng' : '--acc'})` })); });
      g.append(poly(x.tr.map(([a, b]) => [X(a), Y(b)]), 'stroke:var(--blue);stroke-width:2.6'));
      view.replaceChildren(h('div', { class: 'read' }, rd(t('d'), t('dn', { n: x.dist })), rd(t('w'), t('sn', { n: x.max }), x.max >= 120 ? 'ng' : x.max < 90 ? 'ok' : ''), rd(t('a'), t('sn', { n: Math.round(x.avg) }))), g, msg(t(`m${q}${r}`)));
      if (!u) return; if (q === 0) { seen.add(r); if (seen.has(1) && seen.has(2)) api.done(0); } else { if (r === 1) api.done(1); if (r === 2) api.done(2); }
    }
    draw();
  });

  /* 3台：1秒ずつ進める */
  const N = 12, MV = 2, ST = 9, CAP = 14, sum = a => a.reduce((x, y) => x + y, 0);
  function people(kind, rate, T, seed) { const r = rng(seed * 7919), P = [], any = () => 1 + Math.floor(r() * (N - 1)), up = [.85, .45, .1][kind], dn = [.9, .85, .95][kind]; let t = 0; while ((t += -Math.log(1 - r()) * 60 / rate) < T) { const u = r(); let a = any(), b = any(); if (u < up) a = 0; else if (u < dn) b = 0; else while (b === a) b = any(); P.push({ t, a, b, d: b > a ? 1 : -1 }); } return P; }
  function route(pos, dir, go, H) {
    const all = [...go, ...H.map(x => x.f)]; if (!all.length) return null; const hit = (f, d) => go.has(f) || H.some(x => x.f === f && x.d === d);
    for (const d of [dir, -dir, dir]) { if (d > 0) { for (let f = Math.ceil(pos); f < N; f++) if (hit(f, 1)) return [f, 1]; if (all.some(f => f >= pos)) return [Math.max(...all), -1]; } else { for (let f = Math.floor(pos); f >= 0; f--) if (hit(f, -1)) return [f, -1]; if (all.some(f => f <= pos)) return [Math.min(...all), 1]; } }
    return null;
  }
  const eta = (c, H, x) => { let pos = c.pos, dir = c.dir, t = c.busy, k = 0; const go = new Set(c.go); H = [...H]; while (k++ < 40) { const r = route(pos, dir, go, H); if (!r) return t; const [f, d] = r; t += Math.abs(f - pos) * MV; pos = f; dir = d; if (f === x.f && d === x.d) return t; go.delete(f); H = H.filter(y => !(y.f === f && y.d === d)); t += ST; } return t; };
  function group(kind, rate, pol, T, seed, trace) {
    const P = people(kind, rate, T, seed), C = [0, 1, 2].map(() => ({ pos: 0, dir: 1, busy: 0, go: new Set(), in: [], hall: [], tr: [], re: null })), calls = [], wait = [], w = []; let i = 0;
    const call = (f, d) => {
      if (calls.some(x => x.f === f && x.d === d)) return; const x = { f, d }; calls.push(x); if (pol === 0) return C.forEach(c => c.hall.push(x));
      let b = C[0], bv = 1e9; C.forEach(c => { let v; if (pol === 1) v = Math.abs(c.pos - f); else { const nh = [...c.hall, x]; v = sum(nh.map(y => eta(c, nh, y))) - sum(c.hall.map(y => eta(c, c.hall, y))) + (c.in.length >= CAP - 2 ? 30 : 0); } if (v < bv) { bv = v; b = c; } }); b.hall.push(x);
    };
    for (let t = 0; t < T + 600; t++) {
      if (trace && t > trace) break; while (i < P.length && P[i].t <= t) { wait.push(P[i]); call(P[i].a, P[i].d); i++; } if (i >= P.length && !wait.length) break;
      C.forEach(c => {
        if (trace) c.tr.push(c.pos); if (c.busy > 0) { c.busy--; return; } const r = route(c.pos, c.dir, c.go, c.hall); if (!r) return; const [f, d] = r; c.dir = d; if (c.pos !== f) { c.dir = Math.sign(f - c.pos); c.pos += c.dir / MV; return; }
        c.go.delete(f); c.in = c.in.filter(p => p.b !== f); const k = calls.findIndex(x => x.f === f && x.d === d); if (k >= 0) { const [x] = calls.splice(k, 1); C.forEach(y => { y.hall = y.hall.filter(z => z !== x); }); }
        for (let j = 0; j < wait.length; j++) { const p = wait[j]; if (p.a === f && p.d === d && c.in.length < CAP) { c.in.push(p); c.go.add(p.b); w.push(t - p.t); wait.splice(j--, 1); } } c.busy = ST - 1; c.re = [f, d];
      });
      C.forEach(c => { if (c.re && !c.busy) { const [f, d] = c.re; c.re = null; if (wait.some(p => p.a === f && p.d === d)) call(f, d); } });
    }
    wait.forEach(p => w.push(T + 600 - p.t)); return { w, C };
  }
  add('elevgroup', (el, t, api) => {
    let k = 1, n = 8, r = 0; const view = h('div'), memo = {}, seen = new Set(), COL = ['--blue', '--acc', '--ok'];
    el.append(row(t('k'), pick([0, 1, 2].map(i => [i, t('k' + i)]), 1, v => { k = v; draw(1); }).el), slider(t('n'), 4, 20, 2, 8, v => t('nn', { n: v }), v => { n = v; draw(1); }).el, row(t('r'), pick([0, 1, 2].map(i => [i, t('r' + i)]), 0, v => { r = v; draw(1); }).el), view);
    function draw(u) {
      const key = [k, n, r].join(), m = memo[key] || (memo[key] = (() => { let a = 0, l = 0, c = 0; for (let j = 1; j <= 30; j++) group(k, n, r, 900, j).w.forEach(x => { a += x; c++; if (x >= 60) l++; }); return { a: a / c, l: 100 * l / c, C: group(k, n, r, 900, 5, 480).C }; })());
      const g = svg(480, 262, { 'aria-label': t('aria') }), X = v => 44 + v * .88, Y = f => 226 - f * 19; for (let f = 0; f < N; f++) { g.append(grid(468, Y(f))); if (f % 2 === 0 || f === N - 1) g.append(txt(37, Y(f) + 4, t('fl', { n: f + 1 }), 's e')); }
      for (let q = 0; q <= 8; q += 2) g.append(txt(X(q * 60), 252, t('min', { n: q }), 's m'));
      m.C.forEach((c, j) => { const p = c.tr.map((y, i) => [X(i), Y(y) + (j - 1) * 2.4]).filter((_, i, a) => !i || i === a.length - 1 || a[i][1] !== a[i - 1][1] || a[i][1] !== a[i + 1][1]); g.append(poly(p, `stroke:var(${COL[j]});stroke-width:2.2;${j === 1 ? 'stroke-dasharray:7 2' : j === 2 ? 'stroke-dasharray:2.5 2' : ''}`)); });
      const lv = m.l < 5 ? 0 : m.l < 30 ? 1 : 2; view.replaceChildren(h('div', { class: 'read' }, rd(t('a'), t('sn', { n: Math.round(m.a) }), ['ok', '', 'ng'][lv]), rd(t('l'), Math.round(m.l) + '%', ['ok', '', 'ng'][lv])), g, h('p', { class: 'lbl' }, ...COL.flatMap((c, j) => [h('span', { style: `color:var(${c});font-weight:700` }, ['━ ', '╍ ', '┅ '][j] + t('c', { n: j + 1 })), '　'])), msg(t('g' + lv) + t(r === 2 && lv === 2 ? 'h3' : 'h' + r)));
      if (!u) return; seen.add(r); if (seen.has(0) && seen.has(2)) api.done(0); if (r === 0) seen.add(0); if (r === 1) api.done(1); if (r === 2 && lv === 2) api.done(2);
    }
    draw(); seen.add(0);
  });

  add('elevdest', (el, t, api) => {
    let n = 24, m = 0, sd = 1; const view = h('div'), seen = new Set(), COL = ['--bluesoft', '--accsoft', '--okbg'];
    el.append(slider(t('n'), 12, 36, 6, 24, v => t('nn', { n: v }), v => { n = v; draw(1); }).el, row(t('m'), pick([0, 1].map(i => [i, t('m' + i)]), 0, v => { m = v; draw(1); }).el), h('div', { class: 'row' }, btn(t('re'), () => { sd++; draw(1); }, 'sm')), view);
    function draw(u) {
      const r = rng(sd * 131), all = Array.from({ length: 36 }, () => 2 + Math.floor(r() * 10)).slice(0, n), P = m ? [...all].sort((a, b) => a - b) : all, z = n / 3; let S = 0, T = 0;
      const bx = [0, 1, 2].map(j => { const c = P.slice(j * z, j * z + z), st = [...new Set(c)].sort((a, b) => a - b), back = 2 * (Math.max(...st) - 1) * MV + st.length * 10; S += st.length; T = Math.max(T, back); return h('div', { style: 'flex:1 1 140px;border:1.5px solid var(--rule);border-radius:10px;padding:8px 10px;background:var(--card)' }, h('b', {}, t('c', { n: 'ABC'[j] })), h('div', { style: 'display:flex;flex-wrap:wrap;gap:4px;margin:6px 0;align-content:flex-start' }, ...c.map(f => h('span', { style: `font:700 .9rem monospace;min-width:27px;text-align:center;padding:2px 3px;border-radius:5px;background:var(${COL[(f - 2) % 3]})` }, String(f)))), h('div', { class: 'lbl' }, t('st', { n: st.length })), h('div', { class: 'lbl' }, t('bk', { n: back }))); });
      view.replaceChildren(h('div', { class: 'read' }, rd(t('s'), t('sn', { n: S }), m ? 'ok' : ''), rd(t('t'), t('tn', { n: T }))), h('div', { style: 'display:flex;flex-wrap:wrap;gap:8px' }, ...bx), msg(t('r' + m)));
      seen.add(n + '/' + m); if (!u) return; if (seen.has(n + '/0') && seen.has(n + '/1')) { api.done(0); if (n === 36) api.done(1); }
    }
    draw();
  });
})();
