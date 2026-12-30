(() => {
  const { add, h, say, slider } = window.CS;
  add('spread', (el, t, api) => {
    const F = [30, 60, 120, 180, 240, 300], D = [5, 30, 60, 120, 180]; let ready = 0, a = 2, b = 3; const f = m => m < 60 ? t('min', { n: m }) : m % 60 ? t('hourm', { h: m / 60 | 0, n: m % 60 }) : t('hour', { h: m / 60 }), N = m => Math.min(500, Math.floor(2 ** (m / 30)));
    const x = slider(t('find'), 0, 5, 1, 2, v => f(F[v]), v => { a = v; draw(); }), y = slider(t('dec'), 0, 4, 1, 2, v => f(D[v]), v => { b = v; draw(); }); b = 2; const o = h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fill,minmax(9px,1fr));gap:2px;margin:12px 0' }), m = say(), p = say(), g = say(); el.append(x.el, y.el, o, m.el, p.el, g.el); ready = 1; draw();
    function draw() { if (!ready) return; const n0 = N(F[a]), n = N(F[a] + D[b]); o.replaceChildren(...Array.from({ length: 250 }, (_, i) => h('span', { style: `height:9px;border-radius:2px;background:var(${i * 2 < n0 ? '--ng' : i * 2 < n ? '--acc' : '--rule'})` }))); m.set(t('m', { n }), n > 100 ? 'ng' : ''); p.set(t('part', { n: n - n0 })); g.set(D[b] <= 5 ? t('good') : '', 'ok'); if (F[a] === 120 && D[b] === 120) api.done(0); if (F[a] === 120 && n < 20) api.done(1); }
  });
})();
