/* 追加の体験：同じ言葉をくり返したページを、上に出さない */
(() => {
  const { add, h, s, svg, txt, slider, pick } = window.CS;
  add('stuffing', (el, t, api) => {
    let n = 30, m = 0; const view = h('div'); el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('m')), pick([0, 1, 2].map(i => [i, t('m' + i)]), 0, v => { m = +v; draw(1); }).el), slider(t('n'), 1, 300, 1, n, v => t('kai', { n: v }), v => { n = +v; draw(1); }).el, view);
    function draw(u) {
      const P = [['a', 12, 1000, 40], ['b', 5, 300, 12], ['c', 1, 800, 1], ['x', n, 400 + n, 0]], avg = 650, sc = ([, f, len, lk]) => { if (!m) return f; const q = f * 2.2 / (f + 1.2 * (.25 + .75 * len / avg)); return m === 1 ? q : q * (1 + Math.log10(1 + lk)); }, R = P.map(p => [p, sc(p)]).sort((a, b) => b[1] - a[1]), mx = R[0][1], g = svg(480, 216, { 'data-fit': 1, 'aria-label': t('aria') }); R.forEach(([p, v], i) => { const y = 6 + i * 52, x = p[0] === 'x'; g.append(s('rect', { x: 2, y, width: 476, height: 46, rx: 8, class: 'bx' }), txt(22, y + 29, i + 1, 'm b'), txt(44, y + 20, t(p[0]), 's b' + (x ? ' r' : '')), txt(44, y + 37, t('info', { f: p[1], l: p[3] }), 's'), s('rect', { x: 268, y: y + 13, width: Math.max(2, 140 * v / mx), height: 20, rx: 4, class: x ? 'fr' : 'fa' }), txt(470, y + 29, m ? v.toFixed(2) : v, 'e s b')); });
      const r = R.findIndex(q => q[0][0] === 'x'); view.replaceChildren(g, h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, h('b', { class: r ? 'ok' : 'ng' }, t(r === 0 ? (m ? 's1' : 's0') : m === 2 ? 's3' : 's2')))); if (!u) return; if (!m && r === 0) api.done(0); if (m === 2 && n >= 200 && r) api.done(1);
    }
    draw();
  });
})();
