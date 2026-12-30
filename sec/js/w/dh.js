(() => {
  const { add, h, slider, pick, btn, say, inline } = window.CS;
  const pw = (g, e, p) => { let r = 1n, b = BigInt(g) % BigInt(p); e = BigInt(e); const P = BigInt(p); while (e) { if (e & 1n) r = r * b % P; b = b * b % P; e >>= 1n; } return Number(r); };
  add('dhtoy', (el, t, api) => {
    const PS = [[23, 5], [1019, 2], [1000003, 2]]; let k = 0, moved = 0, sa, sb; const out = h('div'), ev = say(), wrap = h('div');
    const mk = () => { const p = PS[k][0], mx = p - 2; const fa = k === 0 ? 6 : Math.floor(mx * .83), fb = k === 0 ? 15 : Math.floor(mx * .37); sa = slider(t('a'), 1, mx, 1, fa, v => v.toLocaleString(), () => { moved++; draw(); }); sb = slider(t('b'), 1, mx, 1, fb, v => v.toLocaleString(), () => { moved++; draw(); }); wrap.replaceChildren(sa.el, sb.el); draw(); };
    const pk = pick(PS.map((x, i) => [i, 'p = ' + x[0].toLocaleString()]), 0, v => { k = v; mk(); });
    el.append(h('p', { class: 'lbl' }, t('size')), pk.el, wrap, out, h('div', { class: 'row' }, btn(t('eve'), () => { const [p, g] = PS[k], A = pw(g, sa.v, p); let x = 1, n = 0; do { x = x * g % p; n++; } while (x !== A && n < p); ev.set(t('tries', { n: n.toLocaleString() }) + (k === 2 ? ' ' + t('big') : ''), 'ng'); if (k === 2) api.done(1); })), ev.el); mk();
    function draw() { const [p, g] = PS[k], A = pw(g, sa.v, p), B = pw(g, sb.v, p), K1 = pw(B, sa.v, p), K2 = pw(A, sb.v, p); ev.set('');
      const row = (l, v, c) => h('tr', {}, h('td', { html: inline(l) }), h('td', { class: 'mono ' + (c || ''), style: 'font-size:19px;font-weight:600' }, v.toLocaleString()));
      out.replaceChildren(h('div', { class: 'scroll' }, h('table', { class: 't' }, h('tr', {}, h('td', {}, t('pub')), h('td', { class: 'mono ng' }, `p = ${p.toLocaleString()}, g = ${g}`)), row(t('A'), A, 'ng'), row(t('B'), B, 'ng'), row(t('ka'), K1, 'ok'), row(t('kb'), K2, 'ok'))), h('p', { class: 'msg' }, t('eq'))); if (moved > 1) api.done(0); }
  });
})();
