/* 単元「後戻り探索」：クイーン、数独の順番、色分けと先読み */
(() => {
  const { add, h, s, svg, txt, line, btn, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, m), num = v => v.toLocaleString('ja-JP');

  add('queens', (el, t, api) => {
    let n = 4, pr = 1, S, tm = null; const view = h('div'), did = {}, go = btn(t('play'), () => { if (tm) return stop(); tm = setInterval(() => { if (!document.contains(el) || S.fin) return stop(); step(); draw(); }, 260); go.textContent = t('stop'); }, 'primary');
    const stop = () => { clearInterval(tm); tm = null; go.textContent = t('play'); }, bad = (p, r, x) => { for (let j = 0; j < r; j++) if (p[j] === x || Math.abs(p[j] - x) === r - j) return j; return -1; }, reset = () => { stop(); S = { p: [], r: 0, x: 0, c: 0, fin: false, st: 's0', hit: null }; draw(); };
    function step() {
      if (S.fin) return; if (S.r === n) { S.r--; S.x = S.p.pop() + 1; }
      while (S.x === n) { S.r--; S.x = S.p.pop() + 1; S.st = 'back'; S.hit = null; S.bk = true; return; }
      S.c++; const j = pr ? bad(S.p, S.r, S.x) : -1; if (j >= 0) { S.st = 'no'; S.hit = [S.r, S.x, j]; S.x++; return; }
      S.p.push(S.x); S.r++; S.x = 0; S.hit = null; S.st = 'put'; if (S.r === n) { let k = -1, r = 1; if (!pr) for (; r < n && k < 0; r++) k = bad(S.p, r, S.p[r]); if (k < 0) { S.fin = true; S.st = 'fin'; (did[n] = did[n] || {})[pr] = S.c; if (n === 4 && pr) api.done(0); if (did[6] && did[6][0] && did[6][1]) api.done(1); if (n === 8 && pr) api.done(2); } else { S.st = 'late'; S.hit = [r - 1, S.p[r - 1], k]; } }
    }
    el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('n')), pick([4, 5, 6, 7, 8].map(v => [v, String(v)]), n, v => { n = v; reset(); }).el), h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('how')), pick([[1, t('h1')], [0, t('h0')]], pr, v => { pr = v; reset(); }).el), h('div', { class: 'row' }, go, btn(t('one'), () => { stop(); step(); draw(); }), btn(t('all'), () => { stop(); while (!S.fin) step(); draw(); }), btn(t('zero'), reset, 'sm')), view);
    function draw() {
      const W = 340, q = W / n, G = svg(W + 4, W + 4, { 'aria-label': t('aria'), style: 'max-width:340px' }), X = v => 2 + (v + .5) * q; for (let r = 0; r < n; r++) for (let x = 0; x < n; x++) G.append(s('rect', { x: 2 + x * q, y: 2 + r * q, width: q, height: q, style: `fill:var(${(r + x) % 2 ? '--soft' : '--card'});stroke:var(--line)` }));
      if (S.hit) { const [r, x, j] = S.hit; G.append(s('rect', { x: 2 + x * q, y: 2 + r * q, width: q, height: q, style: 'fill:var(--ngbg)' })); }
      S.p.forEach((x, r) => { G.append(s('circle', { cx: X(x), cy: X(r), r: q * .34, style: `fill:var(${S.fin ? '--ok' : '--blue'})` }), txt(X(x), X(r) + 5, r + 1, 'm b', { style: 'fill:var(--card)' })); });
      if (S.hit) { const [r, x, j] = S.hit; if (pr) G.append(s('circle', { cx: X(x), cy: X(r), r: q * .34, style: 'fill:none;stroke:var(--ng);stroke-width:3' })); G.append(line(X(x), X(r), X(S.p[j]), X(j), 'ln lnr')); G.lastChild.style.strokeWidth = 4; }
      view.replaceChildren(h('div', { class: 'read' }, rd(t('cnt'), t('times', { n: num(S.c) }), S.fin ? 'ok' : ''), rd(t('tot'), t('ways', { n: num(n ** n) }))), G, msg(t(S.st, { r: Math.min(n, S.r + 1) })));
    }
    reset();
  });

  const PZ = ['000730905000004160020000300301607080002480000000009510040008000806500000700000000', '000010000008000059000002030020301907000000000340000000400006700800004103051020094'];
  const PEER = Array.from({ length: 81 }, (_, i) => { const r = i / 9 | 0, c = i % 9, o = []; for (let j = 0; j < 81; j++) { const a = j / 9 | 0, b = j % 9; if (j !== i && (a === r || b === c || ((a / 3 | 0) === (r / 3 | 0) && (b / 3 | 0) === (c / 3 | 0)))) o.push(j); } return o; });
  add('sudoku', (el, t, api) => {
    let k = 0, m = 0, S; const view = h('div'), res = {}, cand = i => { let b = 0; for (const j of PEER[i]) b |= 1 << S.g[j]; const o = []; for (let v = 1; v < 10; v++) if (!(b >> v & 1)) o.push(v); return o; };
    const next = () => { let b = -1, bc = null; if (!m) { b = S.g.indexOf(0); if (b >= 0) bc = cand(b); } else for (let i = 0; i < 81; i++) if (!S.g[i]) { const c = cand(i); if (!bc || c.length < bc.length) { b = i; bc = c; if (c.length < 2) break; } } if (b < 0) S.fin = true; else S.f.push({ i: b, c: bc, k: 0 }); };
    const reset = () => { S = { q: [...PZ[k]].map(Number), g: [...PZ[k]].map(Number), f: [], c: 0, b: 0, fin: false }; next(); draw(); };
    const step = () => { if (S.fin) return; const f = S.f[S.f.length - 1]; if (f.k < f.c.length) { S.g[f.i] = f.c[f.k++]; S.c++; next(); } else { S.f.pop(); S.g[S.f[S.f.length - 1].i] = 0; S.b++; } if (S.fin) { (res[k] = res[k] || {})[m] = S.c; if (!m) api.done(k ? 1 : 0); if (k && m && res[1][0]) api.done(2); } }, many = n => { for (let i = 0; i < n && !S.fin; i++) step(); draw(); };
    el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('pz')), pick([[0, t('p0')], [1, t('p1')]], 0, v => { k = v; reset(); }).el), h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('ord')), pick([[0, t('o0')], [1, t('o1')]], 0, v => { m = v; reset(); }).el), h('div', { class: 'row' }, btn(t('one'), () => many(1), 'primary'), btn(t('ten'), () => many(20)), btn(t('all'), () => many(1e7)), btn(t('zero'), reset, 'sm')), view);
    function draw() {
      const q = 38, G = svg(9 * q + 6, 9 * q + 6, { 'aria-label': t('aria'), style: 'max-width:348px' }), f = S.f[S.f.length - 1], dead = !S.fin && f.k >= f.c.length;
      for (let i = 0; i < 81; i++) { const x = 3 + i % 9 * q, y = 3 + (i / 9 | 0) * q, cur = !S.fin && f.i === i; G.append(s('rect', { x, y, width: q, height: q, style: `fill:var(${cur ? dead ? '--ngbg' : '--accsoft' : S.q[i] ? '--soft' : '--card'});stroke:var(--line)` })); if (S.g[i]) G.append(txt(x + q / 2, y + 25, S.g[i], 'm l' + (S.q[i] ? ' b' : ''), S.q[i] ? {} : { style: `fill:var(${S.fin ? '--ok' : '--blue'})` })); else if (cur && !dead) G.append(txt(x + q / 2, y + 23, t('of', { n: f.c.length - f.k }), 'm s')); }
      for (let i = 0; i <= 9; i += 3) [line(3 + i * q, 3, 3 + i * q, 3 + 9 * q, 'ln'), line(3, 3 + i * q, 3 + 9 * q, 3 + i * q, 'ln')].forEach(l => { l.style.strokeWidth = 2.5; G.append(l); });
      view.replaceChildren(h('div', { class: 'read' }, rd(t('cnt'), t('times', { n: num(S.c) }), S.fin ? 'ok' : ''), rd(t('bk'), t('times', { n: num(S.b) }))), G, msg(S.fin ? t(res[k][1 - m] ? 'cmp' : 'fin', { a: num(res[k][0] || 0), b: num(res[k][1] || 0) }) : t(dead ? 'dead' : S.c ? 'mid' : 's0')));
    }
    reset();
  });

  add('mapcolor', (el, t, api) => {
    const R = [[0, 0, 160, 100], [160, 0, 320, 70], [320, 0, 480, 110], [0, 100, 160, 200], [160, 70, 320, 150], [320, 110, 480, 210], [160, 150, 320, 220], [0, 200, 160, 300], [160, 220, 320, 300], [320, 210, 480, 300]], ov = (a, b, c, d) => Math.min(b, d) - Math.max(a, c) > 0;
    const A = R.map((p, i) => R.map((q, j) => j).filter(j => { const q = R[j]; return j !== i && (((p[2] === q[0] || q[2] === p[0]) && ov(p[1], p[3], q[1], q[3])) || ((p[3] === q[1] || q[3] === p[1]) && ov(p[0], p[2], q[0], q[2]))); })), COL = ['--acc', '--blue', '--ok']; let man = {}, auto = 0; const view = h('div');
    const calc = () => { const c = R.map((_, i) => i in man ? man[i] : -1), fr = i => [0, 1, 2].filter(v => !A[i].some(j => c[j] === v)); if (auto) for (let g = true; g;) { g = false; c.forEach((v, i) => { if (v < 0) { const o = fr(i); if (o.length === 1) { c[i] = o[0]; g = true; } } }); } return { c, fr }; };
    const reset = () => { man = {}; draw(); }; el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('auto')), pick([[0, t('a0')], [1, t('a1')]], 0, v => { auto = v; reset(); }).el, btn(t('zero'), reset, 'sm')), view);
    function draw() {
      const { c, fr } = calc(), dead = c.map((v, i) => v < 0 && !fr(i).length), nd = dead.some(Boolean), full = c.every(v => v >= 0), nm = 'ABCDEFGHIJ'; if (nd) api.done(0); if (full) api.done(1); if (full && auto && Object.keys(man).length <= 2) api.done(2);
      view.replaceChildren(h('div', { class: 'read' }, rd(t('cnt'), t('k', { n: Object.keys(man).length })), rd(t('left'), t('k', { n: c.filter(v => v < 0).length }), full ? 'ok' : '')), h('div', { role: 'group', 'aria-label': t('aria'), style: 'position:relative;width:100%;max-width:520px;aspect-ratio:8/5' }, ...R.map((p, i) => { const v = c[i], o = v < 0 ? fr(i) : []; return h('button', { type: 'button', 'aria-label': nm[i] + ' ' + (v < 0 ? t(o.length ? 'can' : 'none', { c: o.map(x => t('c' + x)).join('・') }) : t('c' + v)), style: `position:absolute;left:${p[0] / 4.8}%;top:${p[1] / 3}%;width:${(p[2] - p[0]) / 4.8}%;height:${(p[3] - p[1]) / 3}%;border:2px solid var(--ink);background:var(${v < 0 ? dead[i] ? '--ngbg' : '--card' : COL[v]});color:${v < 0 ? 'var(--ink)' : v ? 'var(--card)' : '#16181d'};font:inherit;font-weight:700;cursor:pointer;padding:0;line-height:1.3`, onclick: () => { const base = { ...man }; delete base[i]; const keep = man; man = base; const free = [0, 1, 2].filter(x => !A[i].some(j => calc0(j) === x)); const cur = keep[i]; const nx = cur === undefined ? free[0] : free.find(x => x > cur); if (nx !== undefined) man[i] = nx; draw(); const b = view.querySelectorAll('button')[i]; if (b && b.focus) b.focus(); } }, nm[i], h('br'), v < 0 ? dead[i] ? t('none') : h('span', { style: 'display:inline-flex;gap:4px' }, ...o.map(x => h('i', { style: `width:13px;height:13px;border-radius:50%;background:var(${COL[x]})` }))) : t('c' + v)); })), msg(t(full ? auto && Object.keys(man).length <= 2 ? 's4' : 's3' : nd ? 's2' : Object.keys(man).length ? 's1' : 's0')));
      function calc0(j) { return j in man ? man[j] : -1; }
    }
    draw();
  });
})();
