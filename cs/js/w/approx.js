/* 単元「最高でなくても、保証つき」：カメラの置き場所、素数の検査、仕事のふり分け */
(() => {
  const { add, h, s, svg, txt, line, btn, pick, slider, rng } = window.CS;
  const R = rng(11);
  const G = [
    { p: [[90, 60], [270, 60], [450, 60], [630, 60], [90, 180], [270, 180], [450, 180], [630, 180], [90, 300], [270, 300], [450, 300], [630, 300]], e: [[0, 1], [1, 2], [2, 3], [0, 4], [1, 5], [2, 6], [3, 7], [4, 5], [5, 6], [6, 7], [5, 9], [6, 10], [8, 9], [9, 10], [10, 11], [7, 11], [4, 8]] },
    { p: [[80, 60], [80, 180], [80, 300], [230, 110], [230, 250], [360, 180], [490, 110], [490, 250], [640, 60], [640, 180], [640, 300]], e: [[0, 3], [1, 3], [1, 4], [2, 4], [3, 5], [4, 5], [5, 6], [5, 7], [6, 8], [6, 9], [7, 9], [7, 10], [3, 6]] },
    (() => { const p = [], e = []; for (let i = 0; i < 6; i++) p.push([110 + i * 100, 300]); let x = 0; [[6, 1], [5, 1], [4, 1], [3, 2], [2, 3]].forEach(([d, c]) => { for (let k = 0; k < c; k++) { const id = p.length; p.push([60 + x++ * 86, 60]); for (let i = 0; i < d; i++) e.push([k * d + i, id]); } }); return { p, e }; })()
  ];
  const best = g => { const n = g.p.length; let b = null, c = 99; for (let m = 0; m < 1 << n; m++) { let k = 0; for (let q = m; q; q &= q - 1) k++; if (k < c && g.e.every(([a, d]) => m >> a & 1 || m >> d & 1)) { b = m; c = k; } } return new Set([...Array(n).keys()].filter(i => b >> i & 1)); };

  add('guard', (el, t, api) => {
    let m = 0, how = 0, cam = new Set(), pr = [], show = false; const B = [], view = h('div'), bar = h('div', { class: 'row' });
    const reset = () => { cam = new Set(); pr = []; show = false; draw(); }, open = () => G[m].e.filter(([a, b]) => !cam.has(a) && !cam.has(b));
    el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('map')), pick([0, 1, 2].map(i => [i, t('m' + i)]), 0, v => { m = v; reset(); }).el), h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('how')), pick([0, 1, 2].map(i => [i, t('h' + i)]), 0, v => { how = v; reset(); }).el), bar, view);
    function step() { const o = open(), n = G[m].p.length, d = Array(n).fill(0); o.forEach(([a, b]) => { d[a]++; d[b]++; }); let k = n - 1; for (let i = n - 1; i >= 0; i--) if (d[i] > d[k]) k = i; if (d[k]) cam.add(k); draw(); }
    function draw() {
      const g = G[m], o = open(), b = B[m] || (B[m] = best(g)), C = show ? b : cam, S = svg(480, 360, { 'aria-label': t('aria') }), fin = !o.length, gp = g.p.map(([x, y]) => [x * .667, y]);
      g.e.forEach(([a, c]) => { const [x, y] = gp[a], [z, w] = gp[c], un = !C.has(a) && !C.has(c), ch = !show && pr.some(q => q[0] === a && q[1] === c); S.append(line(x, y, z, w, 'ln ' + (un ? 'lnr' : ch ? 'lna' : 'lns'))); const L = S.lastChild; L.style.strokeWidth = ch ? 8 : un ? 4 : 3; if (how === 1 && un && !show) S.append(s('line', { x1: x, y1: y, x2: z, y2: w, stroke: 'transparent', 'stroke-width': m === 2 ? 12 : 30, style: 'cursor:pointer', 'data-edge': `${a}-${c}`, onclick: () => { cam.add(a); cam.add(c); pr.push([a, c]); draw(); } })); });
      gp.forEach(([x, y], i) => { const on = C.has(i); S.append(s('circle', { cx: x, cy: y, r: 19, 'data-node': i, style: `cursor:${how ? 'default' : 'pointer'};stroke-width:2.5;stroke:var(${on ? '--acc' : '--line'});fill:var(${on ? '--acc' : '--card'})`, onclick: () => { if (how || show) return; cam.has(i) ? cam.delete(i) : cam.add(i); draw(); } })); if (on) S.append(s('circle', { cx: x, cy: y, r: 7, style: 'fill:var(--card);pointer-events:none' })); });
      bar.replaceChildren(...[how === 2 && btn(t('step'), step, 'primary'), btn(t('clear'), reset, 'sm'), btn(t(show ? 'hide' : 'opt'), () => { show = !show; draw(); }, 'sm')].filter(Boolean));
      if (fin && !show) { api.done(how === 0 ? 0 : how === 1 ? 1 : cam.size > b.size ? 2 : 0); }
      const read = (k, v, c) => h('div', {}, h('span', {}, t(k)), h('b', { class: c || '' }, v));
      view.replaceChildren(h('div', { class: 'read' }, read('cam', t('nn', { n: C.size })), read('left', t('np', { n: show ? 0 : o.length }), !show && o.length ? 'ng' : 'ok'), ...(how === 1 ? [read('proof', t('np', { n: pr.length }))] : [])), S, h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, show ? t('best', { n: b.size }) : fin ? t('done' + how, { n: cam.size, k: pr.length }) : t('say' + how)));
    }
    draw();
  });

  const pw = (a, e, n) => { let r = 1; a %= n; while (e) { if (e & 1) r = r * a % n; a = a * a % n; e = Math.floor(e / 2); } return r; };
  const T = [(n, a) => pw(a, n - 1, n) === 1, (n, a) => { let d = n - 1, q = 0; while (d % 2 === 0) { d /= 2; q++; } let x = pw(a, d, n); if (x === 1 || x === n - 1) return true; for (let i = 1; i < q; i++) { x = x * x % n; if (x === n - 1) return true; } return false; }];
  add('witness', (el, t, api) => {
    const N = [221, 561, 97, 91, 703]; let n = 221, way = 0, seen = new Set(), all = false, last = 0, run = 0; const view = h('div'), fac = v => { const r = []; for (let d = 2; d * d <= v; d++) while (v % d === 0) { r.push(d); v /= d; } if (v > 1) r.push(v); return r; }, reset = () => { seen = new Set(); all = false; last = run = 0; draw(); };
    el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('n')), pick(N.map(v => [v, t('nv', { n: v })]), n, v => { n = v; reset(); }).el), h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('way')), pick([[0, t('w0')], [1, t('w1')]], 0, v => { way = v; const a = all; reset(); if (a) { all = true; draw(); } }).el),
      h('div', { class: 'row' }, btn(t('one'), () => { last = 1 + Math.floor(R() * (n - 1)); seen.add(last); if (T[way](n, last)) run++; else { run = 0; if (n === 221) api.done(0); } draw(); }, 'primary'), btn(t('all'), () => { all = true; last = 0; draw(); }, 'sm'), btn(t('again'), reset, 'sm')), view);
    function draw() {
      const F = fac(n), K = n > 300 ? 40 : 20, W = 480 / K, rows = Math.ceil((n - 1) / K), H = K === 40 ? 18 : 30, S = svg(480, rows * H, { 'aria-label': t('aria') }); let bad = 0;
      for (let a = 1; a < n; a++) { const ok = T[way](n, a); if (ok) bad++; const k = all || seen.has(a), i = a - 1; S.append(s('rect', { x: i % K * W + 1.5, y: (i / K | 0) * H + 1.5, width: W - 3, height: H - 3, rx: 3, style: `fill:${!k ? 'color-mix(in srgb,var(--ink) 14%,var(--card))' : ok ? 'var(--acc)' : 'var(--blue)'};${a === last ? 'stroke:var(--ink);stroke-width:4' : ''}` })); }
      const pass = last && T[way](n, last), comp = F.length > 1, lg = (c, k) => h('span', { style: 'display:inline-flex;align-items:center;gap:6px;margin-right:14px' }, h('i', { style: `width:14px;height:14px;border-radius:4px;background:${c}` }), t(k));
      if (all && n === 561) api.done(way ? 2 : 1);
      view.replaceChildren(h('div', { class: 'read' }, h('div', {}, h('span', {}, t('passed')), h('b', {}, run)), h('div', {}, h('span', {}, t('fool')), h('b', { class: all && comp ? 'ng' : '' }, !all ? t('unk') : comp ? `${bad} / ${n - 1}` : '0'))), S, h('p', { class: 'lbl' }, lg('var(--blue)', 'lgb'), lg('var(--acc)', 'lgr')),
        h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, all ? comp ? t('allc', { n, f: F.join(' × ') }) : t('allp', { n }) : !last ? t('ask') : t(pass ? 'pass' : 'caught', { a: last, n })));
    }
    draw();
  });

  add('choices', (el, t, api) => {
    let c = 1, L = null, asks = 0; const did = new Set(), view = h('div');
    el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('way')), pick([1, 2, 3, 100].map(v => [v, t('c' + v)]), 1, v => { c = v; L = null; draw(); }).el), h('div', { class: 'row' }, btn(t('run'), run, 'primary')), view);
    function run() { L = Array(100).fill(0); asks = 0; for (let q = 0; q < 1000; q++) { let b = -1; const st = Math.floor(R() * 100); for (let i = 0; i < c; i++) { const k = c === 100 ? (st + i) % 100 : Math.floor(R() * 100); if (b < 0 || L[k] < L[b]) b = k; } if (c > 1) asks += c; L[b]++; } did.add(c); if (did.has(1) && did.has(2)) api.done(0); if (c === 100) api.done(1); draw(); }
    function draw() {
      const S = svg(480, 260, { 'aria-label': t('aria') }), Y = v => 240 - v * 8.4, mx = L ? Math.max(...L) : 0;
      [0, 10, 20].forEach(v => S.append(line(32, Y(v), 476, Y(v), 'ln ' + (v === 10 ? 'lna dash' : 'lns')), txt(27, Y(v) + 5, v, 'e s mono')));
      if (L) L.forEach((v, i) => S.append(s('rect', { x: 34 + i * 4.4, y: Y(v), width: 3.5, height: v * 8.4, style: `fill:var(${v === mx && mx > 10 ? '--ng' : '--blue'})` })));
      view.replaceChildren(h('div', { class: 'read' }, h('div', {}, h('span', {}, t('max')), h('b', {}, L ? t('nq', { n: mx }) : '–')), h('div', {}, h('span', {}, t('asks')), h('b', {}, L ? t('nt', { n: asks.toLocaleString() }) : '–'))), S, h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, t(L ? 's' + c : 'ask')));
    }
    draw();
  });
})();
