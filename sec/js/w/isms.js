(() => {
  const { add, h, s, svg, txt, line, say, btn } = window.CS;
  add('cycle', (el, t, api) => {
    let n = 1; const o = h('div'), m = say(); const A = [60, 52, 44, 37, 31, 26], B = [60, 66, 71, 75, 79, 82];
    el.append(o, h('div', { class: 'row' }, btn(t('next'), () => { n = Math.min(6, n + 1); draw(); }, 'primary'), btn(t('reset'), () => { n = 1; draw(); })), m.el); draw();
    function draw() {
      const W = 520, X = i => 60 + i * 82, Y = v => 190 - v * 1.8, g = svg(W, 230, { 'aria-label': t('y', { n }) }); g.append(line(40, 190, 500, 190), txt(8, 16, t('lvl'), 's2')); for (let i = 0; i < 6; i++) g.append(txt(X(i), 210, t('y', { n: i + 1 }), 'm s2'));
      const pl = (V, c, f) => { const p = V.slice(0, n); g.append(s('polyline', { points: p.map((v, i) => `${X(i)},${Y(v)}`).join(' '), class: c }), ...p.map((v, i) => s('circle', { cx: X(i), cy: Y(v), r: 5, class: f }))); }; pl(A, 'lnr', 'fr'); pl(B, 'lng', 'fg');
      o.replaceChildren(g, h('p', { class: 'cap' }, ...[['r', 'a'], ['g', 'b']].map(([c, k]) => h('span', { style: 'display:inline-block;margin-right:14px' }, h('span', { class: 'cell ' + c, style: 'margin-right:6px' }, '●'), t(k))))); m.set(t(n === 1 ? 'note0' : n < 4 ? 'note1' : 'note2')); if (n >= 5) api.done(0);
    }
  });
})();
