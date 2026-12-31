/* 技術の紹介「カードの不正」に足した体験：手口が変わると、見つけられなくなる */
(() => {
  const { add, h, s, svg, txt, line, slider, pick, rng } = window.CS;
  add('driftwatch', (el, t, api) => {
    /* 手口＝2つの数の点。毎月、中心が動く。過去3か月の不正に近い支払いを止める */
    const r = rng(17), g2 = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.2832 * r()), F = [...Array(16)].map((_, m) => { const a = m * .13, c = [50 + 34 * Math.cos(a), 50 + 34 * Math.sin(a)]; return [...Array(60)].map(() => [c[0] + g2() * 6, c[1] + g2() * 6]); }), mean = Q => Q.reduce((a, p) => [a[0] + p[0] / Q.length, a[1] + p[1] / Q.length], [0, 0]), hit = (C, P) => P.filter(p => C.some(c => Math.hypot(p[0] - c[0], p[1] - c[1]) < 11)).length / P.length; let iv = 12, mode = 0; const view = h('div'), seen = new Set(); el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('mode')), pick([[0, t('m0')], [1, t('m1')]], 0, v => { mode = v; draw(1); }).el), slider(t('iv'), 1, 12, 1, iv, v => t('go', { n: v }), v => { iv = +v; draw(1); }).el, view);
    function draw(u) {
      const learn = m => [m - 3, m - 2, m - 1].map(k => mean(F[k])), D = [...Array(12)].map((_, i) => { const m = i + 3, last = 3 + Math.floor(i / iv) * iv; return [hit(learn(last), F[m]), last === m]; }), avg = D.reduce((a, d) => a + d[0], 0) / 12, C = learn(3), rep = mode ? hit(C, [3, 4, 5].flatMap(k => F[k])) : hit(C, [0, 1, 2].flatMap(k => F[k])), g = svg(480, 230, { 'aria-label': t('aria') }), Y = v => 196 - v * 160; [0, .5, 1].forEach(v => g.append(line(44, Y(v), 474, Y(v), 'lns'), txt(40, Y(v) + 4, v * 100 + '%', 'e s'))); D.forEach(([v, L], i) => { const x = 50 + i * 35; g.append(s('rect', { x, y: Y(v), width: 27, height: Math.max(.1, v * 160), class: v > .7 ? 'fg' : v > .35 ? 'fb' : 'fr' }), txt(x + 13, 212, i + 1, 'm s')); if (L) g.append(txt(x + 13, 24, '▼', 'm s')); }); g.append(txt(474, 228, t('xl'), 'e s'), txt(44, 12, t('mk'), 's'));
      view.replaceChildren(h('div', { class: 'read' }, h('div', {}, h('span', {}, t('rep')), h('b', {}, Math.round(rep * 100) + '%')), h('div', {}, h('span', {}, t('avg')), h('b', { class: avg > .7 ? 'ok' : avg < .4 ? 'ng' : '' }, Math.round(avg * 100) + '%'))), g, h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, t(avg > .7 ? 's2' : mode ? 's1' : 's0'))); if (!u) return; seen.add(mode); if (seen.size === 2) api.done(0); if (avg > .7) api.done(1);
    }
    draw();
  });
})();
