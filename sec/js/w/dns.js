(() => {
  const { add, h, say, slider, btn } = window.CS;
  add('guess', (el, t, api) => {
    let ready = 0, fx = 0, big = 0; const N = [1, 10, 50, 100, 200], R = [1, 10, 100, 1000, 10000]; let n = 1, r = 1;
    const a = slider(t('n'), 0, 4, 1, 1, v => String(N[v]), v => { n = v; draw(); }), b = slider(t('r'), 0, 4, 1, 1, v => R[v].toLocaleString('en-US'), v => { r = v; draw(); });
    const f = btn(t('fix'), () => { fx ^= 1; f.classList.toggle('on', !!fx); f.setAttribute('aria-pressed', String(!!fx)); draw(); }, 'sm'), w = h('p', { class: 'cap' }), m = say(); el.append(a.el, b.el, h('div', { class: 'row' }, f), w, m.el); ready = 1; draw();
    function draw() { if (!ready) return; const p = -Math.expm1(N[n] * R[r] * Math.log1p(-1 / (fx ? 2 ** 32 : 65536))); w.textContent = t(fx ? 'idp' : 'id'); const s = p > .001 ? (p * 100).toFixed(p > .1 ? 0 : 1) + '%' : (p * 100).toPrecision(1).replace(/e-(\d+)/, ' × 10^{-$1}') + '%'; m.set(t('m', { p: s }) + ' ' + (p > .5 ? t('bad') : fx ? t('good') : ''), p > .5 ? 'ng' : fx ? 'ok' : ''); if (!fx && p > .5) { big = N[n] * R[r]; api.done(0); } if (fx && big && N[n] * R[r] >= big && p < .01) api.done(1); }
  });
})();
