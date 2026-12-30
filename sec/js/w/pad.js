(() => {
  const { add, h, say, btn, pick, hex, utf8, rng, inp } = window.CS;
  add('otp', (el, t, api) => {
    const C = Uint8Array.from([0x4b, 0xd1, 0x07, 0x9e, 0x33, 0xc8, 0x5a, 0xf0, 0x12, 0x6d, 0xa4, 0x81]), seen = new Set(), k = h('div', { class: 'pre big a2' }), m = say(); let g;
    const show = v => { g = v; const p = utf8(t(v)); k.textContent = hex(C.map((c, i) => c ^ p[i])).replace(/(..)/g, '$1 '); seen.add(v); m.set(t('msg')); if (seen.size === 3) api.done(0); };
    const pk = pick(['g1', 'g2', 'g3'].map(x => [x, t(x)]), 'g1', show);
    el.append(h('p', { class: 'lbl' }, t('cipher')), h('div', { class: 'pre big' }, hex(C).replace(/(..)/g, '$1 ')), h('p', { class: 'lbl' }, t('guess')), pk.el, h('p', { class: 'lbl' }, t('key')), k, m.el); show('g1');
  });
  add('reuse', (el, t, api) => {
    const N = 48, M = Math.round(N * .62);
    const heart = (x, y) => { const X = (x - N / 2) / (M * .42), Y = -(y - M / 2 + 1) / (M * .42); return (X * X + Y * Y - .8) ** 3 - X * X * Y ** 3 < 0; };
    const key = (x, y) => { const cx = N * .28, cy = M / 2, d = Math.hypot(x - cx, y - cy); return (d < 8 && d > 4) || (Math.abs(y - cy) < 2 && x > cx + 6 && x < N * .86) || (x > N * .7 && x < N * .86 && y > cy && y < cy + 7 && Math.floor(x / 3) % 2 === 0); };
    const img = f => Array.from({ length: N * M }, (_, i) => f(i % N, Math.floor(i / N)) ? 1 : 0), r = seed => { const g = rng(seed); return Array.from({ length: N * M }, () => g() < .5 ? 1 : 0); };
    const A = img(heart), B = img(key), K1 = r(5), K2 = r(9); let same = true, done = false;
    const draw = a => { const c = h('canvas', { width: N, height: M, style: 'width:100%;max-width:260px;image-rendering:pixelated;border-radius:8px;border:1px solid var(--rule)' }); const g = c.getContext && c.getContext('2d'); if (g) { const d = g.createImageData(N, M); a.forEach((v, i) => { const q = v ? 20 : 240; d.data.set([q, q, q, 255], i * 4); }); g.putImageData(d, 0, 0); } return c; };
    const row = h('div', { class: 'two' }), res = h('div', { style: 'margin-top:14px' }), m = say(); const x = (a, b) => a.map((v, i) => v ^ b[i]);
    const pk = pick([[1, t('same')], [0, t('diff')]], 1, v => { same = !!v; done = false; show(); });
    const go = btn(t('go'), () => { done = true; show(); api.done(same ? 0 : 1); }, 'primary'); el.append(pk.el, row, h('div', { class: 'row' }, go), res, m.el); show();
    function show() { const c1 = x(A, K1), c2 = x(B, same ? K1 : K2); row.replaceChildren(h('div', {}, h('p', { class: 'lbl' }, t('c1')), draw(c1)), h('div', {}, h('p', { class: 'lbl' }, t('c2')), draw(c2))); res.replaceChildren(...(done ? [h('p', { class: 'lbl' }, t('x')), draw(x(c1, c2))] : [])); m.set(done ? t(same ? 'bad' : 'good') : '', same ? 'ng' : 'ok'); }
  });
  add('lcg', (el, t, api) => {
    let s = 42, a; const o = h('div', { class: 'pre big' }), i = inp('', () => {}, { class: 'in', inputmode: 'numeric', 'aria-label': t('next') }), m = say(); const f = x => (x * 13 + 7) % 100;
    const init = () => { a = [s]; a.push(f(a[0])); a.push(f(a[1])); o.textContent = a.join('　') + '　?'; i.value = ''; m.set(''); };
    const go = () => { const v = +i.value.normalize('NFKC'), n = f(a[2]); if (v === n && i.value !== '') { m.set(t('ok'), 'ok'); o.textContent = [...a, n, f(n), f(f(n)), f(f(f(n)))].join('　') + ' …'; api.done(0); } else m.set(t('ng', { a: a[2], b: a[2] * 13 + 7 }), 'ng'); };
    i.addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
    el.append(h('p', { class: 'lbl' }, t('seq')), o, h('p', { class: 'lbl' }, t('next')), h('div', { class: 'row' }, i, btn(t('go'), go, 'primary'), btn(t('new'), () => { s = (s * 7 + 19) % 100; init(); })), m.el); init();
  });
})();
