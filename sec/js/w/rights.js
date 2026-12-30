(() => {
  const { add, h, say, pick } = window.CS;
  add('matrix', (el, t, api) => {
    const M = { dac: [[1, 1, 1], [1, 1, 0], [1, 0, 1]], mac: [[1, 1, 1], [0, 0, 1], [0, 0, 1]], rbac: [[1, 1, 0], [1, 1, 0], [0, 0, 1]], abac: [[1, 1, 0], [0, 0, 0], [0, 0, 1]] }, seen = new Set(), o = h('div', { class: 'scroll' }), m = say();
    const pk = pick(Object.keys(M).map(k => [k, t(k)]), 'dac', show); el.append(pk.el, o, m.el); show('dac');
    function show(k) { seen.add(k); if (seen.size === 4) api.done(0); o.replaceChildren(h('table', { class: 't' }, h('tr', {}, h('th', {}, t('who')), ...[1, 2, 3].map(i => h('th', {}, t('f' + i)))), ...M[k].map((r, i) => h('tr', {}, h('td', {}, t('p' + (i + 1))), ...r.map(v => h('td', {}, h('span', { class: 'cell ' + (v ? 'g' : 'r') }, t(v ? 'yes' : 'no')))))))); m.set(t(k + 'm')); }
  });
})();
