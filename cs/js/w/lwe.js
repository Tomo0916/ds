/* 講座「ノイズを、鍵にする」：格子暗号とLWE */
(() => {
  const { add, h, s, svg, txt, line, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);
  const Q = 97, N = 3, SEC = [31, 58, 12], md = v => ((v % Q) + Q) % Q, dot = (a, b) => md(a.reduce((x, y, i) => x + y * b[i], 0));
  const mkA = sd => { const r = rng(sd); return Array.from({ length: 24 }, () => Array.from({ length: N }, () => Math.floor(r() * Q))); };
  const inv = a => { for (let i = 1; i < Q; i++) if (md(a * i) === 1) return i; return 0; };
  /* 連立方程式を、ふつうに解く（mod 97の掃き出し法） */
  function solve(A, B) {
    const M = A.slice(0, N).map((r, i) => [...r, B[i]]);
    for (let c = 0; c < N; c++) { let p = -1; for (let r = c; r < N; r++) if (md(M[r][c])) { p = r; break; } if (p < 0) return null; [M[c], M[p]] = [M[p], M[c]]; const v = inv(M[c][c]); M[c] = M[c].map(x => md(x * v)); for (let r = 0; r < N; r++) if (r !== c && md(M[r][c])) { const f = M[r][c]; M[r] = M[r].map((x, j) => md(x - f * M[c][j])); } }
    return M.map(r => r[N]);
  }
  add('lwesolve', (el, t, api) => {
    let e = 0, sd = 1, u = 0; const view = h('div'), D = new Set();
    el.append(slider(t('zatsu'), 0, 6, 1, 0, v => v ? '±' + v : t('nashi'), v => { e = +v; u = 1; draw(); }).el, h('div', { class: 'row' }, btn(t('betsu'), () => { sd++; u = 1; draw(); })), view);
    function draw() {
      const A = mkA(sd), r = rng(sd * 97 + e), B = A.map(a => md(dot(a, SEC) + (e ? Math.round((r() * 2 - 1) * e) : 0))), g = solve(A, B), ok = g && g.every((x, i) => x === SEC[i]);
      const err = q => A.map((a, i) => { const d = md(dot(a, q) - B[i]); return Math.min(d, Q - d); }), eg = g ? err(g) : [], es = err(SEC), sum = x => x.reduce((a, b) => a + b, 0);
      const sv = svg(480, 184, { 'data-fit': 1, 'aria-label': t('aria') }); A.slice(0, 4).forEach((a, i) => sv.append(txt(10, 20 + i * 22, t('shiki', { a: a[0], b: a[1], c: a[2], d: B[i] }), 's mono'))); sv.append(txt(10, 118, t('kotae'), 's'), txt(10, 142, g ? g.join(', ') : '—', 'b mono ' + (ok ? 'g' : 'r')), txt(250, 118, t('honto'), 's'), txt(250, 142, SEC.join(', '), 'b mono g'));
      const bar = (y, E, c) => E.forEach((v, i) => sv.append(s('rect', { x: 10 + i * 19, y: y - v * 1.4, width: 15, height: Math.max(1, v * 1.4), class: c, opacity: .7 }))); if (g) { bar(178, eg, 'fr'); }
      view.replaceChildren(sv, h('div', { class: 'read' }, rd(t('atari'), t(ok ? 'seikai' : 'hazure'), ok ? 'ok' : 'bad'), rd(t('zure'), g ? Math.round(sum(eg) / 24) : '—'), rd(t('hontozure'), Math.round(sum(es) / 24))), msg(t(!e ? 's_nashi' : 's_ari'))); view.dataset.v = [e, ok, g ? Math.round(sum(eg) / 24) : -1, Math.round(sum(es) / 24)].join(); if (!u) return; if (!e && ok) D.add(1); if (e >= 1 && !ok) D.add(2); if (D.size === 2) api.done(0);
    }
    draw();
  });

  /* 2. 1ビットを、ノイズでくるむ */
  add('lwebox', (el, t, api) => {
    let bit = 1, k = 3, e = 2, u = 0, sd = 3; const view = h('div'), D = new Set();
    el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('okuru')), pick([['0', '0'], ['1', '1']], '1', v => { bit = +v; u = 1; draw(); }).el), slider(t('mazeru'), 1, 10, 1, 3, v => t('hon', { n: v }), v => { k = +v; u = 1; draw(); }).el, slider(t('zatsu'), 0, 12, 1, 2, v => v ? '±' + v : t('nashi'), v => { e = +v; u = 1; draw(); }).el, h('div', { class: 'row' }, btn(t('betsu'), () => { sd++; u = 1; draw(); })), view);
    function draw() {
      const A = mkA(sd), r = rng(sd * 31 + e * 7 + k), B = A.map(a => md(dot(a, SEC) + Math.round((r() * 2 - 1) * e))), I = []; for (let i = 0; i < k; i++) I.push(i);
      const ca = [0, 1, 2].map(j => md(I.reduce((x, i) => x + A[i][j], 0))), cb = md(I.reduce((x, i) => x + B[i], 0) + bit * 48), v = md(cb - dot(ca, SEC)), got = Math.min(md(v), Q - md(v)) > 24 ? 1 : 0, ok = got === bit;
      const g = svg(480, 150, { 'data-fit': 1, 'aria-label': t('aria') }), X = q => 24 + q / Q * 432; g.append(line(24, 72, 456, 72, 'ln'), s('rect', { x: X(24), y: 56, width: X(73) - X(24), height: 32, class: 'fa', opacity: .16 }), txt(X(0), 108, '0', 'm s'), txt(X(48), 108, t('han'), 'm s'), txt(X(96), 108, 'q', 'm s'), txt(X(24), 42, t('kyoukai'), 'm s'), txt(X(72), 42, t('kyoukai'), 'm s'), s('circle', { cx: X(v), cy: 72, r: 8, class: ok ? 'fg' : 'fr' }), txt(X(v), 134, v, 'm s'), txt(24, 20, t('toita'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('yonda'), got, ok ? 'ok' : 'bad'), rd(t('tsumi'), t('made', { n: Math.round(e * k) }))), msg(t(!e ? 's_zero' : ok ? (Math.abs(Math.min(md(v), Q - md(v)) - 24) < 9 ? 's_giri' : 's_ok') : 's_ng'))); view.dataset.v = [bit, k, e, v, got, ok].join(); if (!u) return; if (ok && e >= 1) D.add(1); if (!ok) D.add(2); if (D.size === 2) api.done(0); if (bit === 0 && ok && e >= 1) D.add(3); if (D.has(1) && D.has(3)) api.done(1);
    }
    draw();
  });

  /* 3. 鍵の大きさと、いつ替えるか */
  add('pqsize', (el, t, api) => {
    let y = 10, m = 'now', u = 0; const view = h('div'), D = new Set();
    el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('itsu')), pick([['now', t('ima')], ['l5', t('go5')], ['l10', t('go10')]], 'now', v => { m = v; u = 1; draw(); }).el), slider(t('himitsu'), 1, 30, 1, 10, v => t('nen', { n: v }), v => { y = +v; u = 1; draw(); }).el, view);
    function draw() {
      const B0 = 2026, kae = m === 'now' ? B0 : m === 'l5' ? B0 + 5 : B0 + 10, Qy = 2036, g = svg(480, 170, { 'data-fit': 1, 'aria-label': t('aria') }), X = q => 30 + (q - B0) / 26 * 420;
      g.append(line(30, 120, 460, 120, 'ln')); for (let q = 2026; q <= 2050; q += 5) g.append(line(X(q), 115, X(q), 125, 'ln'), txt(X(q), 140, q, 'm s'));
      g.append(s('rect', { x: X(B0), y: 34, width: X(kae) - X(B0), height: 22, class: 'fr', opacity: .45 }), s('rect', { x: X(kae), y: 34, width: X(B0 + 26) - X(kae), height: 22, class: 'fg', opacity: .45 }), txt(30, 28, t('tsuushin'), 's'), line(X(Qy), 20, X(Qy), 132, 'lnr', { style: 'stroke-width:2.5' }), txt(X(Qy), 162, t('ryoushi'), 'm s'));
      const risk = Math.max(0, Math.min(kae, Qy) - B0), span = y; g.append(s('rect', { x: X(B0), y: 74, width: Math.max(2, X(Math.min(B0 + 26, B0 + span)) - X(B0)), height: 22, class: 'fa', opacity: .4 }), txt(30, 70, t('himitsu2'), 's'));
      const abunai = B0 + span > Qy && risk > 0;
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('atobarai'), t('nenkan', { n: risk }), risk > 0 ? 'bad' : 'ok'), rd(t('kiken'), t(abunai ? 'aru' : 'nai'), abunai ? 'bad' : 'ok')), h('div', { class: 'read' }, rd(t('kagi'), '32 → 1,184 ' + t('byte')), rd(t('fuugo'), '32 → 1,088 ' + t('byte'))), msg(t(abunai ? 's_abunai' : risk ? 's_sukoshi' : 's_ima'))); view.dataset.v = [m, y, risk, abunai].join(); if (!u) return; if (abunai) D.add(1); if (!abunai && y >= 15) D.add(2); if (D.size === 2) api.done(0);
    }
    draw();
  });
})();
