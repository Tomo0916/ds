/* 技術の紹介「量子化」に足した体験：1つの大きな数と、グループ分け */
(() => {
  const { add, h, s, svg, txt, line, slider, pick, rng } = window.CS;
  add('clipscale', (el, t, api) => {
    const N = 32, r = rng(4), W = [...Array(N)].map(() => +(((r() + r() + r()) / 1.5 - 1) * .45).toFixed(3)); let out = 30, gr = 32; const view = h('div'); el.append(slider(t('out'), 4, 40, 1, out, v => (v / 10).toFixed(1), v => { out = +v; draw(1); }).el, h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('gr')), pick([32, 16, 8, 4].map(v => [v, t('ko', { n: v })]), gr, v => { gr = v; draw(1); }).el), view);
    function draw(u) {
      const A = W.map((v, i) => i === 20 ? out / 10 : v), B = []; for (let a = 0; a < N; a += gr) { const G = A.slice(a, a + gr), sc = Math.max(...G.map(Math.abs)) / 7; G.forEach(v => B.push(Math.round(v / sc) * sc)); } const err = Math.sqrt(A.reduce((q, v, i) => q + (i === 20 ? 0 : (v - B[i]) ** 2), 0) / 31), zero = B.filter(v => Math.abs(v) < 1e-9).length, g = svg(480, 210, { 'data-fit': 1, 'aria-label': t('aria') }), X = i => 8 + i * 14.6, Y = v => 105 - Math.max(-1.02, Math.min(1.02, v / .6)) * 88; for (let a = 0; a < N; a += gr * 2) g.append(s('rect', { x: X(a) - 1, y: 6, width: gr * 14.6, height: 198, style: 'fill:var(--soft)' })); g.append(line(4, 105, 476, 105, 'ln')); A.forEach((v, i) => { const y = Y(v), q = Y(B[i]); g.append(s('rect', { x: X(i) + 1, y: Math.min(y, 105), width: 6, height: Math.max(1, Math.abs(y - 105)), class: 'fb' }), s('rect', { x: X(i) + 7, y: Math.min(q, 105), width: 6, height: Math.max(1, Math.abs(q - 105)), class: 'fa' })); }); g.append(txt(X(20) + 7, 14, '↑', 'm s b'));
      const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)); view.replaceChildren(g, h('div', { class: 'read' }, rd(t('err'), err.toFixed(3), err < .05 ? 'ok' : err > .1 ? 'ng' : ''), rd(t('zero'), t('ko', { n: zero }), zero > 16 ? 'ng' : ''), rd(t('bits'), t('b', { n: (4 + 16 / gr).toFixed(1) }))), h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, t(zero >= 16 ? 's0' : gr <= 8 && out >= 15 ? 's2' : 's1'))); if (!u) return; if (zero > 20) api.done(0); if (out >= 25 && err < .06) api.done(1);
    }
    draw();
  });
})();
