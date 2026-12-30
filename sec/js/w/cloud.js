(() => {
  const { add, h, say, pick } = window.CS;
  add('resp', (el, t, api) => {
    const N = [5, 3, 2, 1], seen = new Set(), o = h('div'), m = say(); const pk = pick([0, 1, 2, 3].map(i => [i, t('m' + i)]), 0, show); el.append(pk.el, o, m.el); show(0);
    function show(k) { seen.add(k); if (seen.size === 4) api.done(0); o.replaceChildren(h('div', { style: 'display:grid;gap:5px;margin:12px 0;max-width:520px' }, ...[0, 1, 2, 3, 4].map(i => { const me = i < N[k]; return h('div', { class: 'cell ' + (me ? 'a' : 'b'), style: 'display:flex;justify-content:space-between;gap:12px;padding:11px 14px;font-family:inherit;text-align:left' }, h('span', {}, t('l' + i)), h('b', { style: 'white-space:nowrap' }, t(me ? 'me' : 'they'))); }))); m.set(t('d' + k)); }
  });
})();
