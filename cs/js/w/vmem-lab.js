/* 追加の体験：メモリからあふれたとき、どれだけ急に遅くなるか */
(() => {
  const { add, h, s, svg, txt, line, slider, path } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v));
  add('memcliff', (el, t, api) => {
    let n = 4, m = 8, was = false; const view = h('div'), slow = (n, m) => { const need = 2 + n, p = Math.max(0, need - m) / need; return (100 + p * 80000) / 100; }; el.append(slider(t('n'), 1, 14, 1, n, v => t('ko', { n: v }), v => { n = +v; draw(1); }).el, slider(t('m'), 4, 16, 4, m, v => v + 'GB', v => { m = +v; draw(1); }).el, view);
    function draw(u) {
      const g = svg(480, 270, { 'aria-label': t('aria') }), W = 460 / 16, need = 2 + n, bw = i => 10 + i * W; for (let i = 0; i < 16; i++) g.append(s('rect', { x: bw(i) + 1, y: 26, width: W - 2, height: 34, rx: 4, class: i < need ? (i < m ? (i < 2 ? 'bxb' : 'bxa') : 'bxr') : i < m ? 'bx' : 'bx', style: i >= need && i >= m ? 'opacity:.25' : '' })); g.append(line(bw(m), 14, bw(m), 70, 'lng'), txt(Math.min(bw(m), 430), 11, t('koko', { n: m }), 'm s g'), txt(10, 84, t('os'), 's'));
      const X = i => 52 + (i - 1) * 31.5, Y = v => 232 - Math.log10(v) * 42; for (const v of [1, 10, 100, 1000]) g.append(line(48, Y(v), 470, Y(v), 'dash'), txt(44, Y(v) + 4, t('bai', { n: v }), 'e s')); let d = ''; for (let i = 1; i <= 14; i++) d += (i > 1 ? 'L' : 'M') + X(i) + ' ' + Y(slow(i, m)).toFixed(1); g.append(path(d, 'lna')); for (let i = 1; i <= 14; i++) g.append(txt(X(i), 252, i, 'm s')); g.append(s('circle', { cx: X(n), cy: Y(slow(n, m)), r: 7, class: slow(n, m) > 1 ? 'fr' : 'fg' }), txt(470, 268, t('jiku'), 'e s'));
      const z = slow(n, m), over = Math.max(0, need - m); view.replaceChildren(g, h('div', { class: 'read' }, rd(t('need'), need + 'GB'), rd(t('miss'), over + 'GB', over ? 'ng' : 'ok'), rd(t('z'), z > 1 ? t('bai', { n: Math.round(z) }) : t('nasi'), z > 1 ? 'ng' : 'ok')), h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, h('b', { class: z > 1 ? 'ng' : 'ok' }, t(z === 1 ? (need === m ? 's1' : 's0') : over <= 1 ? 's2' : 's3')))); if (!u) return; if (over === 1) { was = true; api.done(0); } if (n >= 9 && !over) api.done(1);
    }
    draw();
  });
})();
