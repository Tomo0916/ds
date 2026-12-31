/* 技術の紹介「在庫と発注の計算」 */
(() => {
  const { add, h, s, svg, txt, line, path, slider, pick, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = (m, c) => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, c ? h('b', { class: c }, m) : m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x), gauss = r => Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(6.28318 * r());

  add('newsorder', (el, t, api) => {
    const D = [...Array(121)].map((_, i) => Math.exp(-((i - 50) ** 2) / 2 / 225)), sm = D.reduce((a, b) => a + b, 0); D.forEach((v, i) => { D[i] = v / sm; }); let q = 50, p = 60, l = 100; const view = h('div'), yen = n => t('yen', { n: Math.round(n).toLocaleString('en-US').replace('-', '−') });
    el.append(slider(t('q'), 0, 110, 1, q, v => t('ko', { n: v }), v => { q = +v; draw(1); }).el, slider(t('p'), 10, 200, 10, p, v => t('yen', { n: v }), v => { p = +v; draw(1); }).el, slider(t('l'), 10, 200, 10, l, v => t('yen', { n: v }), v => { l = +v; draw(1); }).el, view);
    function draw(u) {
      const G = k => D.reduce((a, w, d) => a + w * (Math.min(k, d) * p - Math.max(0, k - d) * l), 0), A = [...Array(111)].map((_, k) => G(k)), mx = Math.max(...A), best = A.indexOf(mx), mn = Math.min(0, A[110], ...A), g = svg(480, 250, { 'aria-label': t('aria') }), X = k => 20 + k / 110 * 440, Y = v => 214 - (v - Math.max(mn, -mx)) / (mx - Math.max(mn, -mx)) * 190; for (let k = 2; k < 110; k += 4) { const w = D[k - 1] + D[k] + D[k + 1] + D[k + 2]; g.append(s('rect', { x: X(k) - 7, y: 214 - w * 900, width: 14, height: w * 900, class: 'fb', style: `opacity:${k <= q ? .75 : .3}` })); }
      const P = A.map((v, k) => [X(k), Math.min(214, Y(v))]), c = path('M' + P.map(z => z.map(n => n.toFixed(1)).join(' ')).join('L'), 'lna'); c.style.fill = 'none'; c.style.strokeWidth = 3; g.append(c, line(20, 214, 460, 214, 'ln'), line(X(q), 16, X(q), 214, 'dash ln'), s('circle', { cx: X(q), cy: Math.min(214, Y(A[q])), r: 8, class: 'fa', style: 'stroke:var(--card);stroke-width:2' })); [0, 20, 40, 60, 80, 100].forEach(k => g.append(txt(X(k), 231, k, 'm s mono'))); g.append(txt(462, 247, t('xax'), 'e s'));
      const ok = Math.abs(q - best) <= 1, sh = D.reduce((a, w, d) => a + (d > q ? w : 0), 0), rs = D.reduce((a, w, d) => a + w * Math.max(0, q - d), 0); view.replaceChildren(g, h('div', { class: 'read' }, rd(t('g'), yen(A[q]), ok ? 'ok' : ''), rd(t('short'), t('pc', { n: Math.round(sh * 100) })), rd(t('rest'), t('ko', { n: rs.toFixed(1) }))), msg(t(!ok ? 's0' : Math.abs(best - 50) <= 2 ? 's2' : 's1'), ok ? 'ok' : '')); if (!u || !ok) return; if (p === 60 && l === 100) api.done(0); else if (best < 48) api.done(1);
    }
    draw();
  });

  add('reorderpt', (el, t, api) => {
    let R = 20, L = 4, v = 0; const view = h('div'), Z = (() => { const r = rng(12); return [...Array(101)].map(() => gauss(r)); })(); el.append(slider(t('r'), 0, 120, 5, R, x => t('ko', { n: x }), x => { R = +x; draw(1); }).el, slider(t('d'), 1, 8, 1, L, x => t('nichi', { n: x }), x => { L = +x; draw(1); }).el, row(t('v'), pick([0, 1].map(i => [i, t('v' + i)]), v, x => { v = +x; draw(1); }).el), view);
    function draw(u) {
      let S = 90, out = 0, tot = 0; const Q = [], A = []; for (let i = 0; i < 100; i++) { while (Q.length && Q[0] <= i) { Q.shift(); S += 80; } A.push([i, S]); const d = Math.max(0, Math.round(10 + Z[i] * (v ? 6 : 2))); if (d > S) { out++; S = 0; } else S -= d; if (S + Q.length * 80 <= R) Q.push(i + L); A.push([i + .95, S]); tot += S; }
      const av = tot / 100, mx = Math.max(160, ...A.map(a => a[1])), g = svg(480, 230, { 'aria-label': t('aria') }), X = i => 40 + i / 100 * 430, Y = n => 194 - n / mx * 176; [0, 50, 100, 150].forEach(n => g.append(line(40, Y(n), 470, Y(n), 'lns'), txt(34, Y(n) + 4, n, 'e s mono'))); const p = path('M' + A.map(([i, n]) => `${X(i).toFixed(1)} ${Y(n).toFixed(1)}`).join('L'), 'lnb'); p.style.fill = 'none'; p.style.strokeWidth = 2.5; g.append(p, line(40, Y(R), 470, Y(R), 'lna dash'), txt(470, Y(R) - 5, t('line'), 'e s ac')); A.forEach(([i, n], j) => { if (j % 2 && !n) g.append(s('circle', { cx: X(i), cy: Y(0), r: 5, class: 'fr' })); }); [0, 25, 50, 75, 100].forEach(i => g.append(txt(X(i), 212, i, 'm s mono'))); g.append(txt(470, 227, t('xax'), 'e s'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('out'), t('of', { n: out }), out ? 'ng' : 'ok'), rd(t('av'), t('ko', { n: Math.round(av) }))), msg(t(out ? 's0' : av > 80 ? 's1' : 's2'), out ? 'ng' : av > 80 ? '' : 'ok')); if (!u || out) return; if (!v && av <= 75) api.done(0); if (v) api.done(1);
    }
    draw();
  });

  add('bullwhip', (el, t, api) => {
    let p = 8, l = 2, m = 0, big = false; const view = h('div'), r = rng(5), N = 80, C = [...Array(N + 40)].map((_, i) => (i - 40 < 30 ? 100 : 110) + gauss(r) * 1.2); el.append(slider(t('p'), 3, 20, 1, p, x => t('nichi', { n: x }), x => { p = +x; draw(1); }).el, slider(t('l'), 1, 5, 1, l, x => t('nichi', { n: x }), x => { l = +x; draw(1); }).el, row(t('s'), pick([0, 1].map(i => [i, t('s' + i)]), m, x => { m = +x; draw(1); }).el), view);
    function draw(u) {
      const avg = (A, i) => { let q = 0; for (let k = 0; k < p; k++) q += A[Math.max(0, i - k)]; return q / p; }, S = [C]; for (let k = 1; k < 4; k++) { const I = S[k - 1], F = m ? C : I; S.push(I.map((d, i) => Math.max(0, d + (l + 1) * (avg(F, i) - avg(F, i - 1))))); }
      const V = S.map(a => a.slice(40)), sp = V.map(a => Math.max(...a) - Math.min(...a)), g = svg(480, 316, { 'aria-label': t('aria') }), X = i => 14 + i / (N - 1) * 452, col = ['lng', 'lnb', 'lnb', 'lna']; V.forEach((a, k) => { const y0 = 76 * k + 48, Y = v => y0 - Math.max(-34, Math.min(34, (v - 105) * .34)); g.append(line(14, y0, 466, y0, 'lns'), txt(14, y0 - 31, t('c' + k), 's')); const q = path('M' + a.map((v, i) => `${X(i).toFixed(1)} ${Y(v).toFixed(1)}`).join('L'), col[k]); q.style.fill = 'none'; q.style.strokeWidth = 2.5; g.append(q); });
      const f = sp[3] / sp[0]; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('amp'), t('bai', { n: f.toFixed(1) }), f >= 6 ? 'ng' : f < 4 ? 'ok' : '')), msg(t(m ? 'm1' : f >= 4 ? 'm0' : 'm2'))); if (!u) return; if (!m && f >= 10) { api.done(0); big = `${p},${l}`; } if (m && big === `${p},${l}`) api.done(1);
    }
    draw();
  });
})();
