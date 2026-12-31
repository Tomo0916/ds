/* 講座「行を残したまま、くらべる：窓関数」 */
(() => {
  const { add, h, s, svg, txt, slider, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, m), pre = x => h('pre', { class: 'mono', style: 'white-space:pre-wrap;margin:.4em 0;padding:.6em .8em;border-radius:8px;background:var(--soft);font-size:.88em' }, x);
  const td = (x, st) => h('td', { style: st || '' }, x), HL = 'background:var(--bluesoft)', NOW = 'box-shadow:inset 0 0 0 2px var(--acc)';

  add('winframe', (el, t, api) => {
    const D = [['A', 1, 30], ['B', 1, 10], ['A', 2, 50], ['B', 2, 20], ['A', 3, 20], ['B', 3, 60], ['A', 4, 40], ['B', 4, 30]]; let p = 0, o = 0, f = 'range', k = 5; const view = h('div');
    const fr = h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('hani')), pick([['range', t('f_range')], ['rows', t('f_rows')], ['one', t('f_one')]], f, x => { f = x; draw(1); }).el);
    el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('wake')), pick([[0, t('nasi')], [1, t('mise')]], 0, x => { p = +x; draw(1); }).el), h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('jun')), pick([[0, t('nasi')], [1, t('hi')]], 0, x => { o = +x; draw(1); }).el), fr, slider(t('ima'), 1, 8, 1, k, x => t('ban', { n: x }), x => { k = +x; draw(1); }).el, view);
    function draw(u) {
      fr.style.opacity = o ? 1 : .4; const R = p ? [...D].sort((a, b) => a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : a[1] - b[1]) : D, W = i => R.map((_, j) => j).filter(j => { if (p && R[j][0] !== R[i][0]) return 0; if (!o) return 1; if (f === 'range') return R[j][1] <= R[i][1]; if (f === 'rows') return j <= i; return j <= i && j >= i - 1; }), S = R.map((_, i) => W(i).reduce((a, j) => a + R[j][2], 0)), w = W(k - 1);
      const sql = 'SUM(' + t('uriage') + ') OVER (' + [p ? 'PARTITION BY ' + t('misecol') : '', o ? 'ORDER BY ' + t('hicol') : '', o && f === 'rows' ? 'ROWS UNBOUNDED PRECEDING' : o && f === 'one' ? 'ROWS 1 PRECEDING' : ''].filter(Boolean).join(' ') + ')';
      view.replaceChildren(pre(sql), h('table', { class: 't' }, h('thead', {}, h('tr', {}, ...['misecol', 'hicol', 'uriage', 'kekka'].map(x => h('th', {}, t(x))))), h('tbody', {}, ...R.map((r, i) => h('tr', { style: (w.includes(i) ? HL : '') + ';' + (i === k - 1 ? NOW : '') + (p && i === 4 ? ';border-top:3px solid var(--sub)' : '') }, td(r[0]), td(t('nitime', { n: r[1] })), td(r[2]), td(h('b', {}, S[i])))))), msg((w.length > 1 ? w.map(j => R[j][2]).join(' + ') + ' ＝ ' : '') + S[k - 1] + '。' + t(!o ? p ? 's_mise' : 's_zen' : f === 'range' ? p ? 's_range1' : 's_range0' : f === 'rows' ? 's_rows' : 's_one')));
      view.dataset.v = [p, o, f, k, S.join(' ')].join(); if (!u) return; if (p && !o) api.done(0); if (p && o && f !== 'one') api.done(1); if (!p && o && f === 'range') api.done(2);
    }
    draw();
  });

  add('winrank', (el, t, api) => {
    const N = ['a', 'b', 'c', 'd', 'e'], V = [9, 8, 8, 6, 5], view = h('div'); let u = 0; N.forEach((n, i) => el.append(slider(t('h_' + n), 0, 10, 1, V[i], x => t('ten', { n: x }), x => { V[i] = +x; u = 1; draw(); }).el)); el.append(view);
    function draw() {
      const R = N.map((n, i) => [n, V[i]]).sort((a, b) => b[1] - a[1]), rk = R.map(r => 1 + R.filter(q => q[1] > r[1]).length), dn = R.map(r => 1 + new Set(R.filter(q => q[1] > r[1]).map(q => q[1])).size), mx = Math.max(...R.map(r => R.filter(q => q[1] === r[1]).length));
      view.replaceChildren(h('table', { class: 't' }, h('thead', {}, h('tr', {}, h('th', {}, t('namae')), h('th', {}, t('tensu')), ...['ROW_ NUMBER', 'RANK', 'DENSE_ RANK'].map(x => h('th', { style: 'font-size:.82em' }, x)))), h('tbody', {}, ...R.map((r, i) => h('tr', { style: R.filter(q => q[1] === r[1]).length > 1 ? HL : '' }, td(t('h_' + r[0])), td(r[1]), td(i + 1), td(rk[i]), td(dn[i]))))), msg(t(mx === 1 ? 's_tigau' : mx === 5 ? 's_minna' : 's_onaji'))); view.dataset.v = [R.join(' '), rk, dn].join('|'); if (!u) return; if (mx >= 3) api.done(0); if (mx === 1) api.done(1);
    }
    draw();
  });

  add('winisland', (el, t, api) => {
    const on = Array(15).fill(0); [1, 2, 3, 5, 6, 9, 10, 11, 12, 14].forEach(d => { on[d] = 1; }); let u = 0; const view = h('div'), bar = h('div', { class: 'row', style: 'gap:6px' }); const bs = []; for (let d = 1; d < 15; d++) { const b = btn(String(d), () => { on[d] ^= 1; u = 1; draw(); }); b.style.cssText = 'min-width:44px;padding:8px 4px'; bs[d] = b; bar.append(b); } el.append(h('span', { class: 'lbl' }, t('osu')), bar, view);
    function draw() {
      const L = []; for (let d = 1; d < 15; d++) { bs[d].setAttribute('aria-pressed', on[d] ? 'true' : 'false'); bs[d].style.background = on[d] ? 'var(--bluesoft)' : ''; if (on[d]) L.push(d); } const G = {}; L.forEach((d, i) => { (G[d - i - 1] = G[d - i - 1] || []).push(d); }); const ks = Object.keys(G).map(Number).sort((a, b) => a - b), best = Math.max(0, ...ks.map(k => G[k].length)), C = ['bxa', 'bxb', 'bxg', 'bxr'];
      const g = svg(480, 138, { 'data-fit': 1, 'aria-label': t('aria') }), X = d => 60 + (d - 1) * 30; ['r_hi', 'r_ban', 'r_sa'].forEach((r, j) => g.append(txt(4, 34 + j * 42, t(r), 's'))); for (let d = 1; d < 15; d++) { const i = L.indexOf(d); if (i < 0) { g.append(s('rect', { x: X(d), y: 14, width: 27, height: 28, rx: 4, class: 'bxs' })); continue; } const c = C[ks.indexOf(d - i - 1) % 4]; [d, i + 1, d - i - 1].forEach((v, j) => g.append(s('rect', { x: X(d), y: 14 + j * 42, width: 27, height: 28, rx: 4, class: j === 1 ? 'bx' : c }), txt(X(d) + 13.5, 33 + j * 42, String(v), 'm' + (j === 2 ? ' b' : ' s')))); }
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('saityo'), t('niti', { n: best })), rd(t('katamari'), t('ko', { n: ks.length }))), msg(t(!L.length ? 's_nasi' : ks.length === 1 ? 's_1' : 's_n'))); view.dataset.v = [L.join(' '), best, ks.length].join(); if (!u) return; if (best >= 7) api.done(0); if (ks.length >= 5) api.done(1);
    }
    draw();
  });
})();
