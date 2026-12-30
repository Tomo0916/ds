(() => {
  const { add, h, say, slider, pick } = window.CS;
  add('iv', (el, t, api) => {
    const N = [100, 500, 1000, 2000, 5000, 10000, 50000, 200000]; let ready = 0, n = 1, b = 24, hit = 0;
    const a = slider(t('n'), 0, 7, 1, 1, v => N[v].toLocaleString('en-US'), v => { n = v; draw(); }), k = pick([[24, '24'], [48, '48']], 24, v => { b = v; draw(); }), m = say(), x = say();
    el.append(a.el, h('div', { class: 'row' }, h('span', { class: 'cap' }, t('bits')), k.el), m.el, x.el); ready = 1; draw();
    function draw() { if (!ready) return; const q = N[n], p = -Math.expm1(-q * (q - 1) / 2 / 2 ** b); m.set(t('m', { p: p > .9995 ? '99.9%↑' : p > .001 ? (p * 100).toFixed(1) + '%' : '0.1%↓' }), p > .5 ? 'ng' : ''); x.set(b === 24 && p > .5 ? t('b') : b === 48 ? t('g') : ''); if (b === 24 && p > .5) { hit = q; api.done(0); } if (b === 48 && hit && q === hit) api.done(1); }
  });
})();
