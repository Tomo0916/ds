/* 技術の紹介「顔を見分ける」：足し算の表、似た顔を近づける学習、大勢から探す */
(() => {
  const { add, h, s, svg, txt, line, btn, pick, slider, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, m), nf = v => v.toLocaleString('ja-JP');

  add('integral', (el, t, api) => {
    const N = 10, R = rng(4), P = Array.from({ length: N }, (_, r) => Array.from({ length: N }, (_, c) => Math.max(0, Math.min(9, Math.round((r > 1 && r < 4 && ((c > 1 && c < 4) || (c > 5 && c < 8)) ? 1 : r > 6 && r < 8 && c > 2 && c < 7 ? 2 : 7) + R() * 2 - 1))))), I = Array.from({ length: N + 1 }, () => Array(N + 1).fill(0)); for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) I[r + 1][c + 1] = P[r][c] + I[r][c + 1] + I[r + 1][c] - I[r][c];
    let m = 0, x = 1, y = 2, w = 8, b = 2, tried = {}; const view = h('div'), mv = f => { f(); x = Math.max(0, Math.min(N - w, x)); y = Math.max(0, Math.min(N - b, y)); draw(); };
    const sx = slider(t('w'), 1, 10, 1, w, v => t('k', { n: v }), v => mv(() => w = v)), sy = slider(t('h'), 1, 10, 1, b, v => t('k', { n: v }), v => mv(() => b = v)); el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('way')), pick([[0, t('m0')], [1, t('m1')]], 0, v => { m = v; draw(); }).el), sx.el, sy.el, h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('mv')), ...[['←', () => x--], ['↑', () => y--], ['↓', () => y++], ['→', () => x++]].map(([l, f]) => btn(l, () => mv(f), 'sm'))), view);
    function draw() {
      const q = 40, S = svg(N * q + 48, N * q + 48, { 'aria-label': t('aria'), style: 'max-width:448px' }), X = v => 24 + v * q, sum = I[y + b][x + w] - I[y][x + w] - I[y + b][x] + I[y][x], n = m ? 4 : w * b;
      for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) { const on = r >= y && r < y + b && c >= x && c < x + w; S.append(s('rect', { x: X(c), y: X(r), width: q, height: q, style: `fill:color-mix(in srgb,var(--ink) ${m ? 0 : (9 - P[r][c]) * 8}%,var(--card));stroke:var(--line)` })); S.append(txt(X(c) + (m ? q - 3 : q / 2), X(r) + (m ? q - 4 : 25), m ? I[r + 1][c + 1] : P[r][c], (m ? 'e s' : 'm') + ' mono' + (on && !m ? ' b' : ''), !m && P[r][c] < 5 ? { style: 'fill:var(--card)' } : {})); }
      S.append(s('rect', { x: X(x), y: X(y), width: w * q, height: b * q, style: 'fill:none;stroke:var(--acc);stroke-width:4' })); if (m) [[x + w, y + b, '＋'], [x + w, y, '−'], [x, y + b, '−'], [x, y, '＋']].forEach(([c, r, g]) => S.append(s('circle', { cx: X(c), cy: X(r), r: 12, style: `fill:var(${g === '＋' ? '--ok' : '--ng'})` }), txt(X(c), X(r) + 5, g, 'm b', { style: 'fill:var(--card)' })));
      tried[m] = Math.max(tried[m] || 0, w * b); if (tried[1] >= 40 && tried[0] >= 40) api.done(0); if (!m && y === 2 && b === 2 && x === 1 && w === 8) tried.eye = 1; if (tried.eye && !m && y === 4 && b === 2 && x === 1 && w === 8) api.done(1);
      view.replaceChildren(h('div', { class: 'read' }, rd(t('sum'), String(sum)), rd(t('avg'), (sum / w / b).toFixed(1)), rd(t('cnt'), t('times', { n }), m ? 'ok' : n > 20 ? 'ng' : '')), S, msg(t(m ? 's1' : 's0', { a: I[y + b][x + w], b: I[y][x + w], c: I[y + b][x], d: I[y][x] })));
    }
    draw();
  });

  add('triplet', (el, t, api) => {
    const K = 5, F = 5, COL = ['--acc', '--blue', '--ok', '--ng', '--ink'], SH = ['●', '■', '▲', '◆', '★']; let P, n, th = 60; const view = h('div'), init = () => { const r = rng(23); P = Array.from({ length: K * F }, (_, i) => ({ k: i / F | 0, x: 70 + r() * 340, y: 40 + r() * 230 })); n = 0; draw(); };
    const step = () => { const r = rng(100 + n); for (let q = 0; q < 60; q++) { const a = r() * P.length | 0, A = P[a]; let p; do p = P[A.k * F + (r() * F | 0)]; while (p === A); let g; do g = P[r() * P.length | 0]; while (g.k === A.k); const dp = Math.hypot(A.x - p.x, A.y - p.y) || 1, dn = Math.hypot(A.x - g.x, A.y - g.y) || 1; if (dp + 70 < dn) continue; const l = .12; const vx = (p.x - A.x) * l, vy = (p.y - A.y) * l; A.x += vx; A.y += vy; p.x -= vx; p.y -= vy; const f = Math.min(9, 500 / dn) * .9, ux = (g.x - A.x) / dn * f, uy = (g.y - A.y) / dn * f; g.x += ux; g.y += uy; A.x -= ux; A.y -= uy; [A, p, g].forEach(o => { o.x = Math.max(20, Math.min(460, o.x)); o.y = Math.max(20, Math.min(290, o.y)); }); } n++; };
    el.append(h('div', { class: 'row' }, btn(t('one'), () => { step(); draw(); }, 'primary'), btn(t('ten'), () => { for (let i = 0; i < 10; i++) step(); draw(); }), btn(t('zero'), init, 'sm')), slider(t('th'), 10, 200, 5, th, v => String(v), v => { th = v; draw(); }).el, view);
    function draw() {
      let fr = 0, fa = 0, sN = 0, dN = 0; const S = svg(480, 310, { 'aria-label': t('aria') }); S.append(s('rect', { x: 1, y: 1, width: 478, height: 308, rx: 8, style: 'fill:none;stroke:var(--line)' })); for (let i = 0; i < P.length; i++) for (let j = 0; j < i; j++) { const d = Math.hypot(P[i].x - P[j].x, P[i].y - P[j].y), sm = P[i].k === P[j].k; sm ? sN++ : dN++; if (sm && d > th) fr++; if (!sm && d <= th) { fa++; S.append(line(P[i].x, P[i].y, P[j].x, P[j].y, 'lnr')); S.lastChild.style.strokeWidth = 1; S.lastChild.style.opacity = .4; } if (sm && d <= th) { S.append(line(P[i].x, P[i].y, P[j].x, P[j].y, 'ln')); S.lastChild.style.stroke = `var(${COL[P[i].k]})`; S.lastChild.style.strokeWidth = 1.5; } }
      P.forEach(p => S.append(txt(p.x, p.y + 6, SH[p.k], 'm l', { style: `fill:var(${COL[p.k]})` }))); const ok = !fr && !fa; if (n) api.done(0); if (ok && n) api.done(1); if (n && (th >= 180 || th <= 20)) api.done(2);
      view.replaceChildren(h('div', { class: 'read' }, rd(t('cnt'), t('times', { n })), rd(t('fr'), `${fr} / ${sN}`, fr ? 'ng' : 'ok'), rd(t('fa'), `${fa} / ${dN}`, fa ? 'ng' : 'ok')), S, msg(t(!n ? 's0' : ok ? 's2' : fr > sN / 2 || (fr && !fa && n > 9) ? 's3' : fa > dN / 4 || (fa && !fr && n > 9) ? 's4' : 's1')));
    }
    init();
  });

  add('manyface', (el, t, api) => {
    const NN = [1, 100, 1e4, 1e6, 1e8], PP = [1e-3, 1e-4, 1e-5, 1e-6]; let i = 0, j = 3; const view = h('div'), seen = new Set();
    el.append(slider(t('n'), 0, 4, 1, 0, v => t('ppl', { n: nf(NN[v]) }), v => { i = v; draw(); }).el, slider(t('p'), 0, 3, 1, 3, v => t('one', { n: nf(Math.round(1 / PP[v])) }), v => { j = v; draw(); }).el, view);
    function draw() {
      const L = NN[i] * PP[j], any = 1 - Math.exp(-L), D = Math.min(400, Math.round(L)), S = svg(480, 176, { 'aria-label': t('aria') }); for (let k = 0; k < 400; k++) S.append(s('rect', { x: 2 + k % 40 * 11.9, y: 4 + (k / 40 | 0) * 16.8, width: 9.5, height: 14, rx: 3, style: `fill:var(${k < D ? '--ng' : '--soft'})` })); if (i === 0) seen.add(0); if (i === 0 && j === 3) api.done(0); if (i >= 3 && j === 3 && seen.has(0)) api.done(1); if (i === 4 && j === 3) api.done(2);
      view.replaceChildren(h('div', { class: 'read' }, rd(t('wr'), t('ppl', { n: L >= 10 ? nf(Math.round(L)) : L >= .1 ? String(+L.toFixed(1)) : L.toFixed(6).replace(/0+$/, '') }), L >= 1 ? 'ng' : 'ok'), rd(t('any'), t('pc', { n: any >= .01 ? (any * 100).toFixed(0) : String(+(any * 100).toPrecision(2)) }), any > .5 ? 'ng' : '')), S, h('p', { class: 'lbl' }, t('dot')), msg(t(L < .01 ? 's0' : L < 1 ? 's1' : 's2')));
    }
    draw();
  });
})();
