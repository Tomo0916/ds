/* 講座「幅で、答える」：信頼区間 */
(() => {
  const { add, h, s, svg, txt, line, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m), gs = r => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.28319 * r());
  const MU = 60, SD = 15, Z = { 50: .674, 80: 1.282, 90: 1.645, 95: 1.96, 99: 2.576 };
  /* 人数が少ないときの、広げた倍率（t分布の表。自由度 n−1） */
  const TT = { 5: { 50: .741, 80: 1.533, 90: 2.132, 95: 2.776, 99: 4.604 }, 10: { 50: .703, 80: 1.383, 90: 1.833, 95: 2.262, 99: 3.25 }, 30: { 50: .683, 80: 1.311, 90: 1.699, 95: 2.045, 99: 2.756 }, 100: { 50: .677, 80: 1.29, 90: 1.66, 95: 1.984, 99: 2.626 } };
  add('ivcover', (el, t, api) => {
    let n = 30, c = 95, tt = 1, sd = 7, u = 0, tot = 0, hit = 0; const NS = [5, 10, 30, 100], CS_ = [50, 80, 90, 95, 99], view = h('div'), z = () => { tot = hit = 0; }; el.append(slider(t('nin'), 0, 3, 1, 2, v => t('ninn', { n: NS[v] }), v => { n = NS[+v]; z(); u = 1; draw(); }).el, slider(t('jishin'), 0, 4, 1, 3, v => CS_[v] + '%', v => { c = CS_[+v]; z(); u = 1; draw(); }).el, h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('bai')), pick([['1', t('hyou')], ['0', t('itsumo')]], '1', v => { tt = +v; z(); u = 1; draw(); }).el), h('div', { class: 'row' }, btn(t('mou'), () => { sd++; u = 1; draw(); })), view); const D = new Set();
    function draw() {
      const r = rng(1000 + sd * 31 + n), k = tt ? TT[n][c] : Z[c], R = []; for (let j = 0; j < 100; j++) { let a = 0, b = 0; for (let i = 0; i < n; i++) { const x = MU + SD * gs(r); a += x; b += x * x; } const m = a / n, sdv = Math.sqrt((b - n * m * m) / (n - 1)); R.push([m, k * sdv / Math.sqrt(n)]); } const ok = R.filter(([m, w]) => Math.abs(m - MU) <= w).length; tot += 100; hit += ok; const wd = R.reduce((a, q) => a + q[1], 0) / 100, g = svg(480, 222, { 'data-fit': 1, 'aria-label': t('aria') }), Y = v => Math.max(6, Math.min(208, 108 - (v - MU) * 3.1)); R.forEach(([m, w], j) => { const x = 14 + j * 4.56, bad = Math.abs(m - MU) > w; g.append(line(x, Y(m - w), x, Y(m + w), bad ? 'lnr' : 'lnb', { style: 'stroke-width:' + (bad ? 3 : 1.6) }), s('circle', { cx: x, cy: Y(m), r: 1.5, class: bad ? 'fr' : 'fb' })); }); g.append(line(10, 108, 470, 108, 'lng'), txt(470, 220, t('hon'), 'e s'));
      const h1 = hit / tot * 100; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('haitta'), ok + ' / 100'), rd(t('made'), t('wari', { a: h1.toFixed(1), n: tot })), rd(t('haba'), '±' + wd.toFixed(1))), msg(t(!tt && n <= 10 ? 's_chiisai' : c <= 80 ? 's_semai' : c === 99 ? 's_hiroi' : 's_futsuu'))); view.dataset.v = [n, c, tt, ok, h1.toFixed(1), wd.toFixed(1)].join(); if (!u) return; if (tot >= 500 && c === 95 && tt) api.done(0); if (n === 5 && c === 95 && !tt && tot >= 300) api.done(1); void D;
    }
    draw();
  });

  /* 2. 6つの文、どれが正しい？ ある学校の平均の、95%の区間が 55〜65 */
  const ST = [0, 0, 0, 0, 1, 0];
  add('ivtrue', (el, t, api) => {
    const A = Array(6).fill(null), view = h('div'); let u = 0; el.append(view);
    function draw() {
      const n = A.filter(a => a !== null).length, ok = A.filter((a, i) => a === ST[i]).length; view.replaceChildren(...ST.map((x, i) => h('div', { style: 'border-top:1px solid var(--line);padding:.6em 0' }, h('p', { style: 'margin:0 0 .4em' }, h('b', {}, i + 1 + '. '), t('b' + i)), h('div', { class: 'row' }, ...[[1, 'tadashii'], [0, 'chigau']].map(([v, k]) => h('button', { type: 'button', 'aria-pressed': A[i] === v ? 'true' : 'false', onclick: () => { A[i] = v; u = 1; draw(); } }, t(k)))), A[i] === null ? '' : h('p', { style: 'margin:.4em 0 0;color:var(' + (A[i] === x ? '--ok' : '--ng') + ')' }, t(A[i] === x ? 'maru' : 'batsu') + ' ' + t('e' + i)))), h('div', { class: 'read' }, rd(t('atatta'), ok + ' / 6', ok === 6 ? 'ok' : ''))); view.dataset.v = A.join(); if (u && n === 6) api.done(0);
    }
    draw();
  });

  /* 3. 2つの幅が重なっても */
  add('ivdiff', (el, t, api) => {
    let d = 3, n = 50, u = 0; const view = h('div'), NN = [10, 20, 50, 100, 200, 500]; el.append(slider(t('sa'), 0, 12, .5, d, v => t('ten', { n: v }), v => { d = +v; u = 1; draw(); }).el, slider(t('nin'), 0, 5, 1, 2, v => t('ninn', { n: NN[v] }), v => { n = NN[+v]; u = 1; draw(); }).el, view); const D = new Set();
    function draw() {
      const w = 1.96 * SD / Math.sqrt(n), wd = w * Math.SQRT2, g = svg(480, 196, { 'data-fit': 1, 'aria-label': t('aria') }), X = v => 60 + (v - 45) * 11.4, X0 = v => 175 + v * 11.4, bar = (y, m, ww, F, c) => g.append(line(F(m - ww), y, F(m + ww), y, c, { style: 'stroke-width:5' }), s('circle', { cx: F(m), cy: y, r: 6, class: 'fk' })); const ov = w * 2 > d, z = wd < d; if (ov) g.append(s('rect', { x: X(60 + d - w), y: 14, width: Math.max(0, X(60 + w) - X(60 + d - w)), height: 66, class: 'fa', opacity: .2 })); bar(30, 60, w, X, 'lnb'); bar(64, 60 + d, w, X, 'lng'); g.append(txt(8, 34, t('a'), 's'), txt(8, 68, t('b'), 's'), line(20, 96, 460, 96, 'dash'), line(X0(0), 110, X0(0), 168, 'lnr'), txt(X0(0), 184, t('zero'), 'm s'), txt(8, 134, t('ba'), 's')); bar(138, d, wd, X0, z ? 'lna' : 'lnk');
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kasanari'), t(ov ? 'aru' : 'nai')), rd(t('sahaba'), t('kara', { a: (d - wd).toFixed(1), b: (d + wd).toFixed(1) }), z ? 'ok' : '')), msg(t(ov && z ? 's_kasa' : ov ? 's_wakara' : 's_hanare'))); view.dataset.v = [d, n, ov, z].join(); if (!u) return; if (ov && z) api.done(0); if (d > 0 && d <= 2 && z) api.done(1);
    }
    draw();
  });
})();
