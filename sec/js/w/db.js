(() => {
  const { add, h, svg, txt, line, s, say, btn } = window.CS;
  add('recover', (el, t, api) => {
    const T = [['T1', 40, 170, 1, 'n'], ['T2', 90, 330, 1, 'f'], ['T3', 150, null, 0, 'b'], ['T4', 270, 400, 1, 'f'], ['T5', 340, null, 0, 'b']], CP = 220, CR = 460, ok = new Set(), m = say(), g = h('div'), rows = h('div'); el.append(g, rows, m.el);
    const v = svg(680, 220, { 'aria-label': 'timeline' }); v.append(line(CP, 24, CP, 210, 'lnb dash'), txt(CP, 16, t('cp'), 'm b'), line(CR, 24, CR, 210, 'lnr'), txt(CR, 16, t('crash'), 'm b')); T.forEach(([n, a, b], i) => { const y = 50 + i * 34; v.append(txt(8, y + 5, n, 'b'), line(a, y, b || CR, y, b ? 'lna' : 'lna dash'), s('circle', { cx: a, cy: y, r: 5, style: 'fill:var(--ink)' })); if (b) v.append(s('circle', { cx: b, cy: y, r: 8, style: 'fill:var(--ok)' }), txt(b + 13, y + 5, t('commit'), 's')); }); g.append(v);
    T.forEach(([n, , , , a]) => { const bs = ['n', 'f', 'b'].map(k => btn(t(k), () => { if (k === a) { ok.add(n); bs.forEach((x, i) => { x.disabled = true; x.classList.toggle('on', 'nfb'[i] === a); }); m.set(`${n}：${t('r' + a)}`, 'ok'); if (ok.size === 5) api.done(0); } else m.set(t('no'), 'ng'); }, 'sm')); rows.append(h('div', { class: 'row', style: 'margin:6px 0' }, h('b', { style: 'min-width:2.2em' }, n), ...bs)); });
  });
})();
