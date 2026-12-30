(() => {
  const { add, h, say, slider, pick } = window.CS;
  add('avail', (el, t, api) => {
    const A = [90, 95, 99, 99.5, 99.9]; let ready = 0, a = 2, n = 2, k = 'ser'; const seen = new Set(), o = h('div'), m = say(), x = say();
    const pk = pick([['ser', t('ser')], ['par', t('par')]], k, v => { k = v; draw(); }), s1 = slider(t('a'), 0, 4, 1, 2, v => A[v] + '%', v => { a = v; draw(); }), s2 = slider(t('n'), 1, 5, 1, 2, v => String(v), v => { n = v; draw(); }); el.append(pk.el, s1.el, s2.el, o, m.el, x.el); ready = 1; draw();
    function draw() {
      if (!ready) return; const p = A[a] / 100, v = k === 'ser' ? p ** n : 1 - (1 - p) ** n, d = 1 - v, min = d * 525600; seen.add(k); if (seen.size === 2) api.done(0); if (k === 'par' && A[a] === 99 && v >= .9999 - 1e-12) api.done(1);
      const bx = i => h('span', { class: 'cell b', style: 'padding:10px 14px' }, String(i + 1)); o.replaceChildren(h('div', { style: `display:flex;flex-direction:${k === 'ser' ? 'row' : 'column'};align-items:center;gap:6px;margin:14px 0;width:max-content;max-width:100%` }, ...Array.from({ length: n }, (_, i) => k === 'ser' && i ? [h('span', {}, '→'), bx(i)] : [bx(i)]).flat()));
      const pc = v * 100, dg = Math.min(8, Math.max(2, Math.ceil(-Math.log10(Math.max(d, 1e-12))) + 0)); m.set(t('m', { v: (Math.floor(pc * 10 ** dg + 1e-6) / 10 ** dg).toFixed(dg).replace(/0+$/, '').replace(/\.$/, '') + '%', h: min >= 90 ? t('hour', { n: Math.round(min / 60).toLocaleString('en-US') }) : t('min', { n: min >= 1 ? Math.round(min) : min.toFixed(2) }) })); x.set(t(k === 'ser' ? 'mser' : 'mpar'));
    }
  });
})();
