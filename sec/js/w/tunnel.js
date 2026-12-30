(() => {
  const { add, h, say, pick } = window.CS;
  add('capsule', (el, t, api) => {
    const F = { plain: [['iip', 0], ['data', 0]], tun: [['oip', 0], ['iip', 0], ['data', 0]], ah: [['oip', 0], ['ahh', 0], ['iip', 0], ['data', 0]], espt: [['iip', 0], ['esph', 0], ['data', 1], ['icv', 0]], espn: [['oip', 0], ['esph', 0], ['iip', 1], ['data', 1], ['icv', 0]] }, seen = new Set(), o = h('div'), m = say();
    const pk = pick(Object.keys(F).map(k => [k, t(k)]), 'plain', show); el.append(pk.el, o, m.el); show('plain');
    function show(k) {
      seen.add(k); if (seen.size === 5) api.done(0);
      o.replaceChildren(h('p', { class: 'cap', style: 'margin-top:12px' }, t('see')), h('div', { style: 'display:flex;flex-wrap:wrap;gap:4px;margin:6px 0 12px' }, ...F[k].map(([n, x]) => h('span', { class: 'cell ' + (x ? 'k' : n === 'oip' ? 'b' : n === 'ahh' || n === 'icv' || n === 'esph' ? 'a' : 'r'), style: 'padding:10px 12px;font-family:inherit' }, t(n), h('br'), h('small', {}, t(x ? 'x' : 'v'))))));
      m.set(t('m' + k), k === 'plain' ? 'ng' : k === 'espn' ? 'ok' : '');
    }
  });
})();
