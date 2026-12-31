/* 講座「何段でも、たどる」 */
(() => {
  const { add, h, s, svg, txt, line, path, slider, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, m);
  const arrow = (g, x1, y1, x2, y2, r, c, o) => { const d = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / d, uy = (y2 - y1) / d, ax = x1 + ux * r, ay = y1 + uy * r, bx = x2 - ux * (r + 2), by = y2 - uy * (r + 2); g.append(line(ax, ay, bx, by, c, { opacity: o }), path(`M${bx} ${by}l${-ux * 8 - uy * 4.5} ${-uy * 8 + ux * 4.5}l${uy * 9} ${-ux * 9}z`, c === 'lna' ? 'fa' : 'fs', { opacity: o })); };

  // 1. つなぐ回数を、先に決めなければならない
  const PP = [[60, 105], [150, 40], [150, 170], [240, 25], [240, 105], [240, 190], [330, 40], [330, 150], [420, 105]], EG = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 4], [2, 5], [3, 6], [4, 6], [4, 7], [5, 7], [6, 8], [7, 8]];
  add('hopjoin', (el, t, api) => {
    let n = 1, u = 0; const view = h('div'), se = {}; el.append(slider(t('dan'), 1, 8, 1, n, v => t('kai', { n: v }), v => { n = +v; u = 1; se[n] = 1; draw(); }).el, view);
    function draw() {
      let F = [[0]]; const hist = [1]; for (let k = 0; k < n; k++) { F = F.flatMap(p => EG.filter(e => e[0] === p[p.length - 1]).map(e => [...p, e[1]])); hist.push(F.length); } const at = new Set(F.map(p => p[p.length - 1])), us = new Set(F.flatMap(p => p.slice(0, -1).map((v, i) => v + '-' + p[i + 1]))), g = svg(480, 222, { 'data-fit': 1, 'aria-label': t('aria') }); EG.forEach(([a, b]) => arrow(g, ...PP[a], ...PP[b], 16, us.has(a + '-' + b) ? 'lna' : 'lns', us.has(a + '-' + b) ? 1 : .8)); PP.forEach(([x, y], i) => g.append(s('circle', { cx: x, cy: y, r: 16, class: at.has(i) ? 'bxa' : i ? 'bx' : 'bxb', 'stroke-width': at.has(i) ? 3 : 1.6 }), txt(x, y + 5, t('na' + i), 'm b')));
      const jn = Array.from({ length: n - 1 }, (_, i) => `JOIN follow f${i + 2} ON f${i + 2}.dare = f${i + 1}.dareo`); view.replaceChildren(g, h('pre', { class: 'sql', style: 'font-size:12.5px;overflow:auto;margin:6px 0;min-height:11.5em;padding:8px 10px;background:var(--soft);border-radius:8px' }, [`SELECT f${n}.dareo`, 'FROM follow f1', ...jn, `WHERE f1.dare = '${t('na0')}'`].join('\n')), h('div', { class: 'read' }, rd(t('gyou'), t('ngyou', { n: F.length })), rd(t('hito'), t('nnin', { n: at.size }))), msg(t(!F.length ? 's_0' : F.length > at.size ? 's_kasa' : 's_1', { n, g: F.length, h: at.size }))); view.dataset.v = [n, F.length, at.size].join(); if (!u) return; if (F.length > at.size) api.done(0); if (n >= 6) api.done(1);
    }
    draw();
  });

  // 2. 待ち行列で、1行ずつ
  const NX = { A: ['B', 'C'], B: ['D'], C: ['D', 'E'], D: ['F'], E: ['F'], F: [] }, XY = { A: [40, 100], B: [130, 45], C: [130, 155], D: [220, 60], E: [220, 165], F: [300, 105] };
  add('ctestep', (el, t, api) => {
    let all = 1, cyc = 0, Q, D, seen, cur, u = 0; const view = h('div'), init = () => { Q = ['A']; D = []; seen = new Set(['A']); cur = null; }, nx = v => cyc && v === 'F' ? ['A'] : NX[v]; const step = () => { if (!Q.length || D.length >= 40) return; cur = Q.shift(); D.push(cur); nx(cur).forEach(v => { if (all || !seen.has(v)) { Q.push(v); seen.add(v); } }); };
    el.append(h('div', { class: 'row' }, pick([['a', 'UNION ALL'], ['b', 'UNION']], 'a', v => { all = v === 'a' ? 1 : 0; u = 1; init(); draw(); }).el, pick([['a', t('nashi')], ['b', t('ari')]], 'a', v => { cyc = v === 'b' ? 1 : 0; u = 1; init(); draw(); }).el), view);
    function draw() {
      const g = svg(480, 292, { 'data-fit': 1, 'aria-label': t('aria') }), end = !Q.length, stop = D.length >= 40; Object.keys(XY).forEach(a => nx(a).forEach(b => { if (a === 'F') g.append(path('M296 124C270 216 70 222 44 122', 'lnr', { style: 'fill:none;stroke-width:2' }), path('M44 118l-3 11l9 -3z', 'fr')); else arrow(g, ...XY[a], ...XY[b], 15, cur === a ? 'lna' : 'lns', 1); })); Object.keys(XY).forEach(a => { const c = D.filter(v => v === a).length; g.append(s('circle', { cx: XY[a][0], cy: XY[a][1], r: 15, class: cur === a ? 'bxa' : c ? 'bxg' : 'bx' }), txt(XY[a][0], XY[a][1] + 5, a, 'm b')); if (c > 1) g.append(txt(XY[a][0] + 17, XY[a][1] - 10, '×' + c, 's')); }); g.append(txt(350, 24, t('retu'), 's')); Q.slice(0, 7).forEach((v, i) => g.append(s('rect', { x: 350, y: 32 + i * 25, width: 60, height: 21, rx: 4, class: 'bxb' }), txt(380, 47 + i * 25, v, 'm b'))); if (Q.length > 7) g.append(txt(350, 222, t('hoka', { n: Q.length - 7 }), 's')); g.append(txt(10, 250, t('hyou'), 's')); D.slice(-15).forEach((v, i) => g.append(s('rect', { x: 10 + i * 31, y: 258, width: 27, height: 22, rx: 4, class: 'bxs' }), txt(23.5 + i * 31, 274, v, 'm')));
      view.replaceChildren(g, h('div', { class: 'row' }, btn(t('susumu'), () => { u = 1; step(); draw(); }, 'pri'), btn(t('saigo'), () => { u = 1; for (let i = 0; i < 40; i++) step(); draw(); }), btn(t('modosu'), () => { u = 1; init(); draw(); })), h('div', { class: 'read' }, rd(t('gyou'), t('ngyou', { n: D.length }), stop && !end ? 'bad' : ''), rd(t('matsu'), t('ngyou', { n: Q.length }))), msg(t(stop && !end ? 's_tomaranai' : end ? (D.length > 6 ? 's_kasa' : 's_owari') : cur ? 's_go' : 's0', { c: cur || '', n: D.length, v: cur ? (nx(cur).join('、') || t('naiyo')) : '' }))); view.dataset.v = [all, cyc, D.join(''), Q.join('')].join(); if (!u) return; if (cyc && all && stop && !end) api.done(0); if (cyc && !all && end) api.done(1);
    }
    init(); draw();
  });

  // 3. 索引を引くか、となりを直接指すか
  add('hopcost', (el, t, api) => {
    let k = 6, f = 20, d = 3, u = 0; const view = h('div'); el.append(slider(t('ninzuu'), 4, 9, 1, k, v => t('nin' + v), v => { k = +v; u = 1; draw(); }).el, slider(t('tomo'), 5, 100, 5, f, v => t('nnin', { n: v }), v => { f = +v; u = 1; draw(); }).el, slider(t('dan'), 1, 5, 1, d, v => t('ndan', { n: v }), v => { d = +v; u = 1; draw(); }).el, view);
    function draw() {
      const N = 10 ** k; let fr = 1, vis = 0, near = 0; for (let i = 0; i < d; i++) { vis += fr; near += Math.min(N, fr * f); fr = Math.min(N, fr * f); } const lev = Math.ceil(Math.log(N * f) / Math.log(200)), A = N * f * d, B = vis * lev + near / 100, C = vis + near / 100, L = [['zen', A, 'fr'], ['saku', B, 'fa'], ['choku', C, 'fg']], mx = Math.log10(Math.max(A, B, 10)), g = svg(480, 150, { 'data-fit': 1, 'aria-label': t('aria') }), fm = v => v >= 1e12 ? t('chou', { n: (v / 1e12).toFixed(v < 1e13 ? 1 : 0) }) : v >= 1e8 ? t('oku', { n: (v / 1e8).toFixed(v < 1e9 ? 1 : 0) }) : v >= 1e4 ? t('man', { n: (v / 1e4).toFixed(v < 1e5 ? 1 : 0) }) : t('kai', { n: Math.ceil(v) }); L.forEach(([q, v, c], i) => { const y = 14 + i * 46, w = Math.max(3, Math.log10(Math.max(1.3, v)) / mx * 330); g.append(txt(6, y, t(q), 's'), s('rect', { x: 6, y: y + 6, width: w, height: 18, rx: 3, class: c, opacity: .85 }), txt(w + 14, y + 20, fm(v), 's b')); }); g.append(txt(6, 148, t('jiku'), 's'));
      const st = fr >= N ? 's_zenin' : B / C < 1.5 ? 's_onaji' : 's_sa'; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('todoku'), t('ninn', { n: fm(near).replace(t('kaiji'), '') })), rd(t('sa'), t('bai', { n: (B / C).toFixed(1) }))), msg(t(st, { l: lev }))); view.dataset.v = [k, f, d, fm(A), fm(B), fm(C), (B / C).toFixed(1), st].join('|'); if (!u) return; if (fr >= N) api.done(0); if (k === 9) api.done(1);
    }
    draw();
  });
})();
