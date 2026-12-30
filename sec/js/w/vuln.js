(() => {
  const { add, h, say, pick, btn } = window.CS;
  /* CVSS v3.1 の基本値（FIRST の仕様書の式） */
  const W = { AV: { N: .85, A: .62, L: .55, P: .2 }, AC: { L: .77, H: .44 }, PR: { U: { N: .85, L: .62, H: .27 }, C: { N: .85, L: .68, H: .5 } }, UI: { N: .85, R: .62 }, X: { H: .56, L: .22, N: 0 } };
  const up = x => { const i = Math.round(x * 100000); return i % 10000 === 0 ? i / 100000 : (Math.floor(i / 10000) + 1) / 10; };
  const base = v => { const s = 1 - (1 - W.X[v.C]) * (1 - W.X[v.I]) * (1 - W.X[v.A]), im = v.S === 'U' ? 6.42 * s : 7.52 * (s - .029) - 3.25 * Math.pow(s - .02, 15), ex = 8.22 * W.AV[v.AV] * W.AC[v.AC] * W.PR[v.S][v.PR] * W.UI[v.UI]; return im <= 0 ? 0 : up(Math.min(v.S === 'U' ? im + ex : 1.08 * (im + ex), 10)); };
  window.CS.cvss31 = base;
  add('cvss', (el, t, api) => {
    const O = { AV: 'NALP', AC: 'LH', PR: 'NLH', UI: 'NR', S: 'UC', C: 'HLN', I: 'HLN', A: 'HLN' }, EX = [['N', 'L', 'N', 'N', 'U', 'H', 'H', 'H'], ['N', 'L', 'N', 'R', 'C', 'L', 'L', 'N'], ['L', 'L', 'L', 'N', 'U', 'H', 'H', 'H']], K = Object.keys(O), v = {}; const seen = new Set(), P = {}, out = h('div', { style: 'display:flex;align-items:baseline;gap:12px;margin:14px 0 4px' }), vec = h('p', { class: 'mono', style: 'font-size:13px;overflow-wrap:anywhere;margin:0' });
    K.forEach((k, i) => { v[k] = EX[0][i]; });
    el.append(h('div', { class: 'row' }, ...EX.map((e, n) => btn(t('ex' + n), () => { K.forEach((k, i) => { v[k] = e[i]; P[k].set(e[i]); }); seen.add(n); if (seen.size === 3) api.done(1); draw(); }, 'sm'))));
    K.forEach(k => { P[k] = pick([...O[k]].map(x => [x, t(('CIA'.includes(k) && k !== 'AC' ? 'X' : k) + '_' + x)]), v[k], x => { v[k] = x; draw(); }); el.append(h('p', { class: 'cap', style: 'margin:10px 0 4px' }, t(k)), P[k].el); }); el.append(out, vec); draw();
    function draw() { const s = base(v), r = s === 0 ? 'none' : s < 4 ? 'low' : s < 7 ? 'mid' : s < 9 ? 'high' : 'crit'; out.replaceChildren(h('span', {}, t('score')), h('b', { style: 'font-size:34px;font-variant-numeric:tabular-nums' }, s.toFixed(1)), h('span', { class: 'cell ' + ({ none: '', low: 'g', mid: 'b', high: 'a', crit: 'r' })[r], style: 'padding:6px 12px' }, t(r))); vec.textContent = 'CVSS:3.1/' + K.map(k => k + ':' + v[k]).join('/'); if (s === 10) api.done(0); }
  });
})();
