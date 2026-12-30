(() => {
  const { add, h, say, btn, pick } = window.CS;
  add('signtoy', (el, t, api) => {
    const pw = (b, e) => { let r = 1; for (let i = 0; i < e; i++) r = r * b % 33; return r; }, H = { d1: 8, d2: 14, d3: 26 }; let d = 'd1', s = null, by = null; const o = h('div', { class: 'scroll' }), m = say();
    const pk = pick(['d1', 'd2', 'd3'].map(x => [x, t(x)]), d, v => { d = v; draw(); }); el.append(h('p', { class: 'lbl' }, t('doc')), pk.el, h('div', { class: 'row' }, btn(t('sign'), () => { s = pw(H[d], 7); by = d; draw(); }, 'primary')), o, m.el); draw();
    function draw() { const r = (l, v, c) => h('tr', {}, h('td', {}, l), h('td', { class: 'mono ' + (c || ''), style: 'font-size:20px;font-weight:600' }, v)); const v = s === null ? null : pw(s, 3), ok = v === H[d]; o.replaceChildren(h('table', { class: 't' }, r(t('h'), H[d]), r(t('sig'), s === null ? '−' : s, 'a2'), r(t('v'), v === null ? '−' : v, v === null ? '' : ok ? 'ok' : 'ng'))); if (v === null) m.set(t('first')); else if (ok) { m.set(t('ok'), 'ok'); api.done(0); } else { m.set(t('ng'), 'ng'); if (by !== d) api.done(1); } }
  });
})();
