/* 追加の体験：量子ビットを増やすと、まちがいは減るのか（境目の前と後） */
(() => {
  const { add, h, s, svg, txt, line, slider, path } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v));
  add('qecsize', (el, t, api) => {
    /* よく使われる目安の式：守った後のまちがい ＝ 0.1 ×（部品のまちがい ÷ 1%）^((d+1)/2)、使う数 ＝ 2d²−1 */
    const PS = [3, 2, 1.5, 1, .7, .5, .3, .2, .1], D = [3, 5, 7, 9, 11, 15, 19, 25, 31]; let i = 1, k = 0; const view = h('div'), f = (p, d) => Math.min(.5, .1 * p ** ((d + 1) / 2)); el.append(slider(t('p'), 0, 8, 1, i, v => PS[v] + '%', v => { i = +v; draw(1); }).el, slider(t('d'), 0, 8, 1, k, v => t('ko', { n: (2 * D[v] ** 2 - 1).toLocaleString('ja-JP') }), v => { k = +v; draw(1); }).el, view);
    function draw(u) {
      const p = PS[i], v = f(p, D[k]), g = svg(480, 238, { 'aria-label': t('aria') }), X = j => 92 + j * 45.5, Y = q => 22 + (-Math.log10(Math.max(q, 1e-15))) * 12.6; for (const [e, l] of [[0, 'e0'], [3, 'e3'], [6, 'e6'], [9, 'e9'], [12, 'e12']]) g.append(line(82, Y(10 ** -e), 474, Y(10 ** -e), 'dash'), txt(78, Y(10 ** -e) + 4, t(l), 'e s')); g.append(line(82, Y(1e-12), 474, Y(1e-12), 'lng')); let d = ''; D.forEach((q, j) => d += (j ? 'L' : 'M') + X(j) + ' ' + Y(f(p, q)).toFixed(1)); g.append(path(d, p < 1 ? 'lna' : 'lnr')); D.forEach((q, j) => g.append(s('circle', { cx: X(j), cy: Y(f(p, q)), r: j === k ? 8 : 4, class: p < 1 ? 'fa' : 'fr' }))); g.append(txt(82, 232, t('sukunai'), 's'), txt(474, 232, t('ooi'), 'e s'));
      const ok = v <= 1e-12, inv = 1 / v, big = q => q >= 1e12 ? t('cho', { n: Math.round(q / 1e12).toLocaleString('ja-JP') }) : q >= 1e8 ? t('oku', { n: Math.round(q / 1e8).toLocaleString('ja-JP') }) : q >= 1e4 ? t('man', { n: Math.round(q / 1e4).toLocaleString('ja-JP') }) : Math.round(q).toLocaleString('ja-JP'); view.replaceChildren(g, h('div', { class: 'read' }, rd(t('v'), t('kai', { n: inv > 1e16 ? t('kei') : big(inv) }), ok ? 'ok' : p >= 1 ? 'ng' : '')), h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, h('b', { class: ok ? 'ok' : p >= 1 ? 'ng' : '' }, t(p > 1 ? 's0' : p === 1 ? 's1' : ok ? 's3' : 's2')))); if (!u) return; if (p > 1 && k >= 4) api.done(0); if (ok) api.done(1);
    }
    draw();
  });
})();
