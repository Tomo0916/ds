/* 講座「つなぐだけで、使えるわけ」 */
(() => {
  const { add, h, s, svg, txt, line, path, slider, pick, btn, box, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, m);

  add('dhfour', (el, t, api) => {
    let n = 0, sv = 2, u = 0; const view = h('div'); el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('kasu')), pick([['0', t('k0')], ['1', t('k1')], ['2', t('k2')]], '2', v => { sv = +v; n = 0; u = 1; draw(); }).el), view);
    const MS = () => sv === 0 ? [['p', 'all', 'm1'], ['p', 'all', 'm1b'], ['p', 'self', 'm0']] : [['p', 'all', 'm1'], ['a', 'p', 'm2'], ...(sv === 2 ? [['b', 'p', 'm2b']] : []), ['p', 'all', 'm3'], ['a', 'p', 'm4']];
    function draw() {
      const L = MS(), g = svg(480, 66 + 5 * 46, { 'data-fit': 1, 'aria-label': t('aria') }), XX = { p: 70, a: 250, b: 410 }; for (const k of ['p', 'a', 'b']) { const on = k === 'p' || (k === 'a' ? sv >= 1 : sv === 2); g.append(s('rect', { x: XX[k] - 58, y: 8, width: 116, height: 30, rx: 6, class: k === 'p' ? 'bxa' : 'bx', opacity: on ? 1 : .3 }), txt(XX[k], 28, t('n_' + k), 'm s', { opacity: on ? 1 : .4 }), line(XX[k], 38, XX[k], 62 + 5 * 46, 'ln', { opacity: on ? .5 : .15 })); }
      const ar = (x0, x1, y, c) => g.append(line(x0, y, x1, y, c, { 'stroke-width': 3 }), path(`M${x1} ${y}l${x1 > x0 ? -9 : 9} -5v10z`, c === 'lna' ? 'fa' : 'fb')); L.slice(0, n).forEach((m, i) => { const y = 78 + i * 46, last = i === n - 1; const o = s('g', { opacity: last ? 1 : .55 }); g.append(o); if (m[1] === 'all') { ar(XX.p, XX.a - 4, y, 'lna'); ar(XX.p, XX.b - 4, y, 'lna'); g.append(txt(XX.p + 8, y - 8, t(m[2]), 's')); } else if (m[1] === 'self') g.append(txt(XX.p + 8, y - 2, t(m[2]), 's b')); else { ar(XX[m[0]], XX.p + 4, y, 'lnb'); g.append(txt(XX.p + 14, y - 8, t(m[2]), 's')); } });
      const end = n === L.length, ip = end ? (sv ? '192.168.1.23' : '169.254.80.5') : t('nashi'); view.replaceChildren(g, h('div', { class: 'row' }, btn(t(n === 0 ? 'tsunagu' : end ? 'nuku' : 'tsugi'), () => { u = 1; n = end ? 0 : n + 1; draw(); }, 'pri')), h('div', { class: 'read' }, rd(t('jusho'), ip, end ? (sv ? 'ok' : 'bad') : '')), msg(t(n === 0 ? 's0' : 'x_' + L[n - 1][2]))); view.dataset.v = [sv, n, ip].join(); if (!u) return; if (end && sv) api.done(0); if (end && !sv) api.done(1);
    }
    draw();
  });

  add('dhlease', (el, t, api) => {
    const LS = [.25, .5, 1, 2, 4, 8, 24]; let q = 6, per = 60, u = 0; const view = h('div'); el.append(slider(t('kigen'), 0, 6, 1, q, v => LS[v] < 1 ? t('fun', { n: LS[v] * 60 }) : t('jikan', { n: LS[v] }), v => { q = +v; u = 1; draw(); }).el, slider(t('kyaku'), 20, 100, 10, per, v => t('nin', { n: v }), v => { per = +v; u = 1; draw(); }).el, view);
    function draw() {
      const H = LS[q], P = 100, st = 5, N = 10 * 60 / st; let hold = [], no = 0, all = 0, req = 0; const used = [], here = []; let acc = 0; for (let k = 0; k < N; k++) { const m = k * st; hold = hold.filter(x => x.end > m); acc += per * st / 60; while (acc >= 1) { acc--; all++; if (hold.length < P) { const stay = 30, R = H * 60 / 2; const ren = Math.floor(stay / R); req += 1 + ren; hold.push({ end: m + ren * R + H * 60, go: m + stay }); } else no++; } used.push(hold.length); here.push(hold.filter(x => x.go > m).length); }
      const g = svg(480, 204, { 'data-fit': 1, 'aria-label': t('aria') }), X = k => 44 + k / (N - 1) * 424, Y = v => 168 - v / 110 * 150, A = (B, c, o) => g.append(s('path', { d: 'M44 168' + B.map((v, k) => `L${X(k).toFixed(1)} ${Y(v).toFixed(1)}`).join('') + 'L468 168Z', class: c, opacity: o })); A(used, 'fr', .5); A(here, 'fg', .8); g.append(line(44, Y(100), 468, Y(100), 'dash'), txt(466, Y(100) - 5, t('zenbu'), 'e s'), txt(40, 172, '0', 'e s'), txt(40, Y(100) + 4, '100', 'e s'), txt(44, 188, t('t0'), 's'), txt(468, 188, t('t1'), 'e s'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kotowari'), t('hito', { n: no }), no ? 'bad' : 'ok'), rd(t('tetsuzuki'), t('kai', { n: req }))), msg(t(no ? 's_tarinai' : H <= .25 ? 's_isogashii' : 's_ok'))); view.dataset.v = [H, per, no, req, Math.max(...used), Math.max(...here)].join(); if (!u) return; if (per >= 60 && !no) api.done(0); if (no && H >= 8) api.done(1);
    }
    draw();
  });

  add('dharp', (el, t, api) => {
    const H = { a: ['.10', 'A1'], b: ['.20', 'B2'], c: ['.30', 'C3'], r: ['.1', 'F0'] }; let to = 'b', n = 0, tab = {}, u = 0; const view = h('div'); el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('ate')), pick([['b', '192.168.1.20'], ['c', '192.168.1.30'], ['x', '203.0.113.7']], to, v => { to = v; n = 0; u = 1; draw(); }).el), view);
    function draw() {
      const nx = to === 'x' ? 'r' : to, know = tab[nx], g = svg(480, 212, { 'data-fit': 1, 'aria-label': t('aria') }), P = { a: [70, 150], b: [190, 150], c: [310, 150], r: [420, 150] }; g.append(line(70, 96, 420, 96, 'lnk', { 'stroke-width': 3 })); for (const k in P) { const [x, y] = P[k]; g.append(line(x, 96, x, y - 22, 'ln')); g.append(s('rect', { x: x - 52, y: y - 22, width: 104, height: 54, rx: 7, class: k === 'a' ? 'bxa' : (n === 1 && k !== 'a') ? 'bxr' : (n >= 2 && k === nx) ? 'bxg' : 'bx' }), txt(x, y - 4, t('n_' + k), 'm s'), txt(x, y + 11, H[k][0], 'm s mono'), txt(x, y + 25, 'MAC ' + H[k][1], 'm s mono')); }
      const ink = n === 1 ? t('b_dare', { ip: H[nx][0] }) : n === 2 ? t('b_watashi', { mac: H[nx][1] }) : n === 3 ? t('b_okuru', { mac: H[nx][1] }) : ''; if (ink) g.append(s('rect', { x: 60, y: 30, width: 372, height: 34, rx: 8, class: n === 1 ? 'bxr' : n === 2 ? 'bxb' : 'bxg' }), txt(246, 52, ink, 'm s')); if (n) { const x0 = n === 2 ? P[nx][0] : 70, x1 = n === 1 ? 420 : n === 2 ? 70 : P[nx][0]; g.append(line(x0, 84, x1, 84, n === 2 ? 'lnb' : n === 1 ? 'lnr' : 'lng', { 'stroke-width': 4 }), path(`M${x1} 84l${x1 > x0 ? -11 : 11} -6v12z`, n === 2 ? 'fb' : n === 1 ? 'fr' : 'fg')); } if (to === 'x') g.append(txt(470, 206, t('soto'), 'e s'));
      const tb = Object.keys(tab); view.replaceChildren(g, h('div', { class: 'row' }, btn(t(n === 0 || n === 3 ? 'okuru' : 'tsugi'), () => { u = 1; if (n === 0 || n === 3) n = know ? 3 : 1; else { if (n === 1) tab[nx] = 1; n++; } if (n === 3 && u) { el._s = el._s || {}; if (know) api.done(0); if (to === 'x') api.done(1); } draw(); }, 'pri'), btn(t('wasureru'), () => { tab = {}; n = 0; u = 1; draw(); })), h('div', { class: 'read' }, rd(t('memo'), tb.length ? tb.map(k => H[k][0] + '→' + H[k][1]).join('　') : t('kara'))), msg(t(n === 0 ? (know ? 's_shitteru' : 's_shiranai') : n === 3 ? (to === 'x' ? 's_soto' : know ? 's_okutta' : 's_okutta') : 's_' + n))); view.dataset.v = [to, n, tb.join('')].join();
    }
    draw();
  });

  add('dhloop', (el, t, api) => {
    const E = [[0, 1], [1, 2], [2, 0]]; let on = [1, 1, 0], pk = [], k = 0, seen = 0, u = 0; const view = h('div'), PT = [[240, 50], [390, 170], [90, 170]]; el.append(view); const start = () => { pk.push([-1, 0]); }, step = () => { const nx = []; pk.forEach(([fr, at]) => E.forEach((e, i) => { if (!on[i] || !e.includes(at)) return; const to = e[0] === at ? e[1] : e[0]; if (to !== fr) nx.push([at, to]); })); pk = nx; k++; seen += nx.length; };
    function draw(sh) {
      const g = svg(480, 226, { 'data-fit': 1, 'aria-label': t('aria') }); E.forEach((e, i) => { const [a, b] = e.map(q => PT[q]); g.append(line(a[0], a[1], b[0], b[1], on[i] ? 'lnk' : 'dash', { 'stroke-width': on[i] ? 4 : 1.5, opacity: on[i] ? 1 : .5 })); }); PT.forEach(([x, y], i) => { const c = pk.filter(p => p[1] === i).length; g.append(s('rect', { x: x - 58, y: y - 20, width: 116, height: 40, rx: 8, class: c ? 'bxr' : 'bx' }), txt(x, y - 2, t('sw', { n: i + 1 }), 'm s'), txt(x, y + 14, c ? t('ima', { n: c }) : '—', 'm s')); });
      const lp = on.every(v => v); view.replaceChildren(g, h('div', { class: 'row' }, btn(t('sakebu'), () => { u = 1; if (!pk.length) { k = 0; seen = 0; } start(); draw(1); }, 'pri'), btn(t('susumu'), () => { u = 1; if (pk.length) step(); if (lp && k >= 8 && pk.length) api.done(0); if (!pk.length && k > 0 && on.filter(v => v).length === 2) api.done(1); draw(); }), btn(t(on[2] ? 'nuku' : 'sasu'), () => { on[2] = 1 - on[2]; u = 1; pk = []; k = 0; seen = 0; draw(); })), h('div', { class: 'read' }, rd(t('nagareteiru'), t('ko', { n: pk.length }), pk.length && k > 5 ? 'bad' : ''), rd(t('nagareta'), t('kai', { n: seen }))), msg(t(!k && !pk.length ? 's0' : sh ? 's_hajime' : !pk.length ? 's_owari' : lp && k >= 6 ? 's_mawaru' : 's_tochu'))); view.dataset.v = [on.join(''), k, pk.length, seen].join();
    }
    draw();
  });
})();
