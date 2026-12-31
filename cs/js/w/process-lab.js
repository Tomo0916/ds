/* 「プロセス」に足した体験 */
(() => {
  const { add, h, s, svg, txt, line, slider, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = (m, c) => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, c ? h('b', { class: c }, m) : m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x);

  add('slicelen', (el, t, api) => {
    const S = [.2, .5, 1, 2, 5, 10, 20, 50, 100, 200]; let q = 9, n = 10, seen = 0; const view = h('div'), SW = .1; el.append(slider(t('q'), 0, 9, 1, q, v => t('ms', { n: S[v] }), v => { q = +v; draw(1); }).el, slider(t('n'), 2, 20, 1, n, v => t('ko', { n: v }), v => { n = +v; draw(1); }).el, view);
    function draw(u) {
      const Q = S[q], waste = SW / (Q + SW) * 100, wait = (n - 1) * (Q + SW) + SW, W = 100, g = svg(480, 132, { 'aria-label': t('aria') }), X = v => 6 + v / W * 468, CO = ['var(--acc)', 'var(--blue)', 'var(--ok)', '#b48cf2', '#f2c14e']; let k = 0, x = 0, c = 0; g.append(txt(6, 16, t('ax'), 's l')); while (x < W && c++ < 1200) { const e = Math.min(W, x + Q); if (k % n !== 0 || 1) g.append(s('rect', { x: X(x), y: 26, width: Math.max(.3, X(e) - X(x) - (Q >= 2 ? 1 : 0)), height: 34, style: `fill:${k % n ? CO[1 + (k % n - 1) % 4] : CO[0]};opacity:${k % n ? .45 : 1}` })); x += Q + SW; k++; }
      g.append(line(6, 60, 474, 60, 'ln')); [0, 50, 100].forEach(v => g.append(txt(X(v), 78, t('ms', { n: v }), v ? (v === 100 ? 'e s' : 'm s') : 's l'))); g.append(txt(6, 100, t('w100'), 's l'), s('rect', { x: 6, y: 108, width: 468, height: 16, rx: 4, style: 'fill:var(--ok)' }), s('rect', { x: 474 - waste / 100 * 468, y: 108, width: waste / 100 * 468, height: 16, rx: 4, style: 'fill:var(--ng)' }));
      const slow = wait > 100, w = waste > 5; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('wait'), t('ms', { n: wait < 10 ? wait.toFixed(1) : Math.round(wait) }), slow ? 'ng' : 'ok'), rd(t('waste'), `${waste < 1 ? waste.toFixed(2) : waste.toFixed(1)}%`, w ? 'ng' : 'ok')), msg(t(slow ? 's0' : w ? 's1' : 's2'), slow || w ? 'ng' : 'ok')); if (!u) return; if (slow) seen |= 1; if (w) seen |= 2; if (seen === 3) api.done(0); if (n >= 15 && wait <= 100 && waste <= 2.1) api.done(1);
    }
    draw();
  });
})();
