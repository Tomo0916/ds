/* 講座「そろえてから、渡す」 */
(() => {
  const { add, h, s, svg, txt, line, path, slider, pick, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, m);
  const row = (l, el) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), el);

  // 50層を通る、値の大きさ
  const flow = (g, nm) => { const n = 24, m = 16, r = rng(5), G = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.2832 * r()), sd = a => { const u = a.flat(), k = u.reduce((x, y) => x + y, 0) / u.length; return Math.sqrt(u.reduce((x, y) => x + (y - k) ** 2, 0) / u.length); }; let x = Array.from({ length: m }, () => Array.from({ length: n }, G)); const o = [sd(x)]; for (let l = 0; l < 50; l++) { const W = Array.from({ length: n }, () => Array.from({ length: n }, () => G() * g / Math.sqrt(n))); x = x.map(v => W.map(w => { let z = 0; for (let i = 0; i < n; i++) z += w[i] * v[i]; return z; })); if (nm) for (let c = 0; c < n; c++) { let a = 0, b = 0; for (const v of x) a += v[c]; a /= m; for (const v of x) b += (v[c] - a) ** 2; b = Math.sqrt(b / m) + 1e-12; for (const v of x) v[c] = (v[c] - a) / b; } x = x.map(v => v.map(z => Math.max(0, z))); o.push(sd(x)); } return o; };
  add('nlsize', (el, t, api) => {
    let g = 1.4, nm = 0, u = 0; const view = h('div'); el.append(slider(t('omomi'), .6, 2.2, .1, g, v => (+v).toFixed(1), v => { g = +v; u = 1; draw(); }).el, row(t('souno'), pick([['a', t('sonomama')], ['b', t('soroeru')]], 'a', v => { nm = v === 'b' ? 1 : 0; u = 1; draw(); }).el), view);
    function draw() {
      const D = flow(g, nm), e = Math.log10(Math.max(D[50], 1e-30)), sv = svg(480, 232, { 'data-fit': 1, 'aria-label': t('aria') }), X = l => 66 + l * 8, Y = v => 108 - Math.max(-12, Math.min(12, Math.log10(Math.max(v, 1e-30)))) * 7.4; [[-12, 'c12'], [-6, 'c6'], [0, 'c0'], [6, 'o6'], [12, 'o12']].forEach(([q, k]) => sv.append(line(66, Y(10 ** q), 466, Y(10 ** q), 'ln', { opacity: q ? .3 : 1 }), txt(60, Y(10 ** q) + 4, t(k), 'e s'))); sv.append(path('M' + D.map((v, l) => X(l) + ' ' + Y(v).toFixed(1)).join('L'), 'lna', { style: 'fill:none;stroke-width:3' })); [0, 10, 20, 30, 40, 50].forEach(l => sv.append(txt(X(l), 218, t('sou', { n: l }), l === 50 ? 'e s' : 'm s')));
      const st = nm ? 's_soroe' : e < -4 ? 's_kieru' : e > 4 ? 's_fukuramu' : 's_naka'; view.replaceChildren(sv, h('div', { class: 'read' }, rd(t('deguchi'), nm || Math.abs(e) < 2 ? D[50].toFixed(2) : t(e < 0 ? 'shou' : 'dai', { n: Math.round(Math.abs(e)) }), Math.abs(e) > 4 ? 'bad' : 'ok')), msg(t(st))); view.dataset.v = [g, nm, e.toFixed(2), st].join(); if (!u) return; if (!nm && e < -4) api.done(0); if (nm) api.done(1);
    }
    draw();
  });

  // 学ばせた結果：深さ × 直す大きさ × そろえるか（5回の真ん中）
  const LR = ['0.01', '0.03', '0.1', '0.3', '1', '3', '10'], RS = { 3: [[85, 97, 100, 98, 99, 52, 52], [91, 97, 98, 99, 100, 99, 100]], 10: [[73, 98, 100, 98, 52, 50, 50], [91, 99, 100, 100, 100, 100, 100]], 20: [[91, 97, 99, 71, 52, 50, 50], [82, 96, 100, 100, 100, 99, 100]] };
  add('nllr', (el, t, api) => {
    let L = 3, i = 2, u = 0; const view = h('div'), se = {}; el.append(row(t('fukasa'), pick([['3', t('sou', { n: 3 })], ['10', t('sou', { n: 10 })], ['20', t('sou', { n: 20 })]], '3', v => { L = +v; u = 1; draw(); }).el), slider(t('naosu'), 0, 6, 1, i, v => LR[v], v => { i = +v; u = 1; draw(); }).el, view);
    function draw() {
      const g = svg(480, 214, { 'data-fit': 1, 'aria-label': t('aria') }), Y = v => 176 - (v - 40) / 60 * 144; [50, 75, 100].forEach(v => g.append(line(46, Y(v), 470, Y(v), v === 50 ? 'dash' : 'ln', { opacity: v === 50 ? 1 : .3 }), txt(40, Y(v) + 4, v + '%', 'e s'))); LR.forEach((_, k) => { const x = 58 + k * 59; if (k === i) g.append(s('rect', { x: x - 6, y: 20, width: 56, height: 160, rx: 5, class: 'fs', opacity: .22 })); [0, 1].forEach(q => g.append(s('rect', { x: x + q * 22, y: Y(RS[L][q][k]), width: 19, height: 176 - Y(RS[L][q][k]), class: q ? 'fg' : 'fa', opacity: k === i ? 1 : .55 }))); g.append(txt(x + 21, 194, LR[k], 'm s')); }); g.append(txt(470, 211, t('jiku'), 'e s'));
      const [a, b] = [RS[L][0][i], RS[L][1][i]], n0 = RS[L][0].filter(v => v >= 95).length, n1 = RS[L][1].filter(v => v >= 95).length; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('nashi'), a + '%', a < 60 ? 'bad' : a >= 95 ? 'ok' : ''), rd(t('ari'), b + '%', b >= 95 ? 'ok' : '')), msg(t(a < 60 ? 's_kowareru' : a >= 95 && b >= 95 ? 's_ryouhou' : 's_osoi', { a: n0, b: n1 }))); view.dataset.v = [L, i, a, b].join(); if (!u) return; se[L] = se[L] || {}; se[L][i] = 1; if (a < 60 && b >= 95) api.done(0); if (se[20] && se[20][3]) api.done(1);
    }
    draw();
  });

  const YOU = [2, 5, 11], OT = [[4, 3, 6], [1, 8, 9]];
  add('nlbatch', (el, t, api) => {
    let md = 'b', v3 = 5, sz = 4, u = 0; const view = h('div'); el.append(row(t('kata'), pick([['b', t('tate')], ['l', t('yoko')]], 'b', v => { md = v; u = 1; draw(); }).el), row(t('nin'), pick([['4', t('nnin', { n: 4 })], ['1', t('nnin', { n: 1 })]], '4', v => { sz = +v; u = 1; draw(); }).el), slider(t('aite'), 0, 60, 5, v3, v => v, v => { v3 = +v; u = 1; draw(); }).el, view);
    const nz = a => { const m = a.reduce((x, y) => x + y, 0) / a.length, d = Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / a.length); return a.map(z => (z - m) / (d + 1e-9)); }; let base = null;
    function draw() {
      const T = [YOU, ...OT, [v3, 6, v3]].slice(0, sz), C = md === 'l' ? T.map(nz) : (() => { const c = [0, 1, 2].map(k => nz(T.map(r => r[k]))); return T.map((_, i) => c.map(q => q[i])); })(), g = svg(480, 206, { 'data-fit': 1, 'aria-label': t('aria') }), nm = t('namae').split(','); g.append(txt(144, 18, t('mae'), 'm s'), txt(372, 18, t('ato'), 'm s')); T.forEach((r, i) => { const y = 30 + i * 42; g.append(txt(4, y + 23, nm[i], i ? 's' : 'b')); r.forEach((v, k) => { g.append(s('rect', { x: 76 + k * 48, y, width: 44, height: 34, rx: 4, class: md === 'b' ? ['bxa', 'bxb', 'bxg'][k] : ['bxa', 'bxb', 'bxg', 'bxr'][i] }), txt(98 + k * 48, y + 22, String(v), 'm')); g.append(s('rect', { x: 290 + k * 60, y, width: 56, height: 34, rx: 4, class: i ? 'bxs' : 'bxa' }), txt(318 + k * 60, y + 22, (C[i][k] < -.005 ? '−' : '') + Math.abs(C[i][k]).toFixed(2), i ? 'm s' : 'm b')); }); }); g.append(txt(264, 53, '→', 'm b'));
      const y0 = C[0].map(v => v.toFixed(2)).join(); if (!base) base = {}; if (base[md] === undefined && sz === 4 && v3 === 5) base[md] = y0; const ch = sz === 4 && base[md] !== undefined && base[md] !== y0; view.replaceChildren(g, msg(t(sz === 1 ? (md === 'b' ? 's_hitori' : 's_hitoril') : md === 'l' ? 's_yoko' : ch ? 's_kawatta' : 's_tate'))); view.dataset.v = [md, sz, v3, y0].join('|'); if (!u) return; if (md === 'b' && ch) api.done(0); if (sz === 1 && md === 'b') api.done(1); if (md === 'l' && v3 !== 5 && sz === 4) api.done(2);
    }
    draw();
  });
})();
