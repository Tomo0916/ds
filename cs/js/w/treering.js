/* 技術の紹介「年輪で、年を当てる」 */
(() => {
  const { add, h, s, svg, txt, line, path, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, m);
  const G = r => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.2832 * r()), Y0 = 400, NM = 700;
  const M = (() => { const r = rng(31), o = []; let a = 0; for (let i = 0; i < NM; i++) { a = .35 * a + G(r); o.push(a); } return o; })();
  const mean = a => a.reduce((x, y) => x + y, 0) / a.length, nz = w => w.map((v, i) => { const q = w.slice(Math.max(0, i - 2), i + 3); return Math.log(v / mean(q)); }), cor = (a, b, k) => { const n = a.length; let ma = 0, mb = 0; for (let i = 0; i < n; i++) { ma += a[i]; mb += b[k + i]; } ma /= n; mb /= n; let x = 0, p = 0, q = 0; for (let i = 0; i < n; i++) { const u = a[i] - ma, v = b[k + i] - mb; x += u * v; p += u * u; q += v * v; } return x / Math.sqrt(p * q); }, tv = (r, n) => r * Math.sqrt((n - 2) / (1 - r * r));
  const MW = M.map(v => Math.exp(v * .22)), MN = nz(MW), tree = (st, n, sd, no, old) => { const r = rng(sd); return Array.from({ length: n }, (_, i) => (old ? .55 + 1.7 * Math.exp(-i / 16) : 1) * Math.exp((M[st + i] + G(r) * no) * .22)); };
  const P = (a, k, X, Y) => 'M' + a.map((v, i) => X(k + i).toFixed(1) + ' ' + Y(v).toFixed(1)).join('L');

  // 1. ずらして重ねる。見せるのは 600〜800年
  const LO = 200, LN = 200, TR = 283, SP = tree(TR, 60, 5, .75, 1), SN = nz(SP);
  add('trmatch', (el, t, api) => {
    let k = 20, nr = 0, u = 0; const view = h('div'), se = {}; el.append(slider(t('zurasu'), 0, LN - 60, 1, k, v => t('nen', { n: Y0 + LO + +v }), v => { k = +v; u = 1; draw(); }).el, h('div', { class: 'row' }, h('span', { class: 'lab' }, t('kurabe')), pick([['a', t('mama')], ['b', t('narasu')]], 'a', v => { nr = v === 'b' ? 1 : 0; u = 1; draw(); }).el), view);
    function draw() {
      const A = nr ? SN : SP, B = (nr ? MN : MW).slice(LO, LO + LN), r = cor(A, B, k), T = tv(r, 60), g = svg(480, 220, { 'data-fit': 1, 'aria-label': t('aria') }), X = i => 10 + i / (LN - 1) * 460, ys = (a, y) => { const lo = Math.min(...a), hi = Math.max(...a); return v => y - (v - lo) / (hi - lo || 1) * 72; }; g.append(txt(10, 14, t('mihon'), 's'), path(P(B, 0, X, ys(B, 92)), 'ln', { style: 'fill:none;stroke-width:1.5' }), s('rect', { x: X(k), y: 18, width: X(59) - X(0), height: 78, class: 'fa', opacity: .1 }), path(P(A, k, X, ys(A, 180)), 'lna', { style: 'fill:none;stroke-width:1.8' })); [0, 50, 100, 150, 199].forEach(i => g.append(txt(X(i), 196, String(Y0 + LO + (i === 199 ? 200 : i)), i ? (i === 199 ? 'e s' : 'm s') : 's'))); g.append(txt(X(k), 214, t('kizai'), X(k) > 340 ? 'e s' : 's', X(k) > 340 ? { x: X(k + 59) } : {})); se[k] = T;
      const hit = LO + k === TR; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('nite'), r.toFixed(2)), rd(t('tchi'), T.toFixed(1), T >= 5 ? 'ok' : ''), rd(t('soto'), t('nen', { n: Y0 + LO + k + 59 }))), msg(t(hit && nr ? 's_hit' : hit ? 's_mama' : T >= 2.5 ? 's_osii' : 's_no'))); view.dataset.v = [k, nr, r.toFixed(2), T.toFixed(1)].join(); if (!u) return; if (hit && T >= 5) api.done(0); if (se.a === undefined) se.a = 0; se['n' + nr] = 1; if (hit) { se['h' + nr] = 1; if (se.h0 && se.h1) api.done(1); }
    }
    draw();
  });

  // 2. 年輪の数と、まぐれ
  const L = tree(330, 120, 13, 2.1, 0);
  add('trlen', (el, t, api) => {
    let n = 60, u = 0; const view = h('div'); el.append(slider(t('kazu'), 10, 120, 5, n, v => t('hon', { n: v }), v => { n = +v; u = 1; draw(); }).el, view);
    function draw() {
      const A = nz(L.slice(0, n)), T = []; for (let k = 0; k + n <= NM; k++) T.push(tv(cor(A, MN, k), n)); let b = 0, w = -9; T.forEach((v, i) => { if (v > T[b]) b = i; if (i !== 330 && v > w) w = v; }); const top = Math.max(7, T[b] + .8), g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria') }), X = i => 34 + i / (NM - 10) * 434, Y = v => 166 - v / top * 146; T.forEach((v, i) => { if (v > 0 && i !== 330) g.append(line(X(i), 166, X(i), Y(v), 'ln', { opacity: .55, 'stroke-width': 1 })); }); g.append(line(X(330), 166, X(330), Y(Math.max(0, T[330])), 'lna', { 'stroke-width': 3 }), s('circle', { cx: X(330), cy: Y(Math.max(0, T[330])), r: 4.5, class: 'fa' }), line(34, Y(5), 468, Y(5), 'dash'), txt(30, Y(5) + 4, '5', 'e s'), txt(30, 168, '0', 'e s'), txt(X(330) + 8, Y(Math.max(.6, T[330])) - 6, t('tadashii'), 's'), line(34, 166, 468, 166, 'ln')); [0, 200, 400, 600].forEach(i => g.append(txt(X(i), 184, t('nen', { n: Y0 + i }), i ? 'm s' : 's')));
      const ok = b === 330; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('atari'), T[330].toFixed(1), T[330] >= 5 ? 'ok' : ''), rd(t('hazure'), w.toFixed(1), ok ? '' : 'bad')), msg(t(!ok ? 's_make' : T[330] < 5 ? 's_kiwa' : 's_kati', { n: T.length, y: Y0 + b }))); view.dataset.v = [n, T[330].toFixed(1), w.toFixed(1), ok].join(); if (!u) return; if (!ok) api.done(0); if (ok && T[330] >= 5) api.done(1);
    }
    draw();
  });

  // 3. 993年のしるしと、外がわ
  add('trcut', (el, t, api) => {
    let c = 24, q = 20, u = 0; const N = 70, SPK = 41, SAP = 26, view = h('div'); el.append(slider(t('kezuru'), 0, 60, 1, c, v => t('hon', { n: v }), v => { c = +v; u = 1; draw(); }).el, slider(t('shirusi'), 0, N - 1, 1, q, v => t('uchi', { n: +v + 1 }), v => { q = +v; u = 1; draw(); }).el, view);
    const r = rng(9), C = Array.from({ length: N }, (_, i) => G(r) * 1.1 + (i < SPK ? 0 : i === SPK ? 9 : 9 * Math.exp(-(i - SPK) / 16))), W = Array.from({ length: N }, () => .7 + r() * .6), S = W.reduce((a, b) => a + b, 0), XS = W.reduce((a, w) => [...a, a[a.length - 1] + w / S * 440], [16]);
    function draw() {
      const k = N - c, g = svg(480, 218, { 'data-fit': 1, 'aria-label': t('aria') }); for (let i = 0; i < N; i++) { const on = i < k; g.append(s('rect', { x: XS[i], y: 24, width: Math.max(.8, XS[i + 1] - XS[i] - .9), height: 50, class: i >= N - SAP ? 'fs' : 'fa', opacity: on ? (i >= N - SAP ? .45 : .55) : .06 })); if (on) g.append(s('rect', { x: XS[i] + .5, y: 170 - Math.max(0, 12 + C[i] * 6), width: XS[i + 1] - XS[i] - 1.4, height: Math.max(0, 12 + C[i] * 6), class: i === q ? 'fg' : 'fb', opacity: i === q ? 1 : .6 })); } if (!c) g.append(s('rect', { x: XS[N], y: 21, width: 6, height: 56, class: 'fk' })); if (q < k) g.append(path(`M${(XS[q] + XS[q + 1]) / 2 - 5} 84h10l-5 -8z`, 'fg')); g.append(txt(16, 16, t('naka'), 's'), txt(464, 16, t(c ? 'nai' : 'juhi'), 'e s'), line(16, 170, 456, 170, 'ln'), txt(16, 188, t('tanso'), 's'), txt(XS[N - SAP] - 4, 208, t('shin'), 'e s'), txt(XS[N - SAP] + 4, 208, t('hen'), 's'), line(XS[N - SAP], 194, XS[N - SAP], 212, 'dash'));
      const lost = SPK >= k, hit = q === SPK && !lost, y = 993 + k - 1 - q, st = !c ? 'A' : c < SAP ? 'B' : 'C'; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('soto'), hit ? t('nen', { n: y }) : '？'), rd(t('kitta'), !hit ? '？' : st === 'A' ? t('nen', { n: y }) : t('ato', { n: y }), hit && st === 'A' ? 'ok' : '')), msg(t(lost ? 's_kieta' : !hit ? 's_sagasu' : 's_' + st, { n: k - 1 - q, y, m: SAP - c }))); view.dataset.v = [c, q + 1, y, st, hit].join(); if (!u) return; if (hit && st === 'A') api.done(0); if (hit && st === 'C') api.done(1);
    }
    draw();
  });
})();
