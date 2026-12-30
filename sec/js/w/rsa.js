(() => {
  const { add, h, say, btn, slider, pick } = window.CS;
  const pw = (b, e, n) => { let r = 1; for (let i = 0; i < e; i++) r = r * b % n; return r; };
  add('rsatoy', (el, t, api) => {
    const o = h('div', { class: 'read' }), m = say(), f = say(); let n = 33, mv = 0; const NS = [[33], [10403], [1022117], [999962000357]];
    const s = slider(t('m'), 2, 32, 1, 5, v => String(v), v => { mv++; draw(v); }); const pk = pick(NS.map(([x]) => [x, x.toLocaleString()]), 33, v => { n = v; f.set(''); });
    el.append(s.el, o, m.el, h('h4', { style: 'margin:18px 0 4px' }, t('fac')), h('p', { class: 'lbl' }, t('nsel')), pk.el, h('div', { class: 'row' }, btn(t('go'), () => { let p = 2, k = 1; while (n % p) { p += p === 2 ? 1 : 2; k++; } f.set(t('found', { n: n.toLocaleString(), p: p.toLocaleString(), q: (n / p).toLocaleString(), k: k.toLocaleString() }) + (n > 1e9 ? ' ' + t('real') : '')); if (n > 1e9) api.done(1); }, 'primary')), f.el); draw(5);
    function draw(v) { const c = pw(v, 3, 33), d = pw(c, 7, 33); o.replaceChildren(h('span', { class: 'ng' }, t('enc'), h('b', {}, c)), h('span', { class: 'ok' }, t('dec'), h('b', {}, d))); m.set(t('msg')); if (mv > 2) api.done(0); }
  });
})();
