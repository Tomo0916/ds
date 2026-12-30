(() => {
  const { add, h, say, btn, inline } = window.CS;
  add('fwrule', (el, t, api) => {
    const R = [['bad', 'any', 'any', 0], ['any', 'web', '443', 1], ['lan', 'any', '443', 1], ['any', 'any', 'any', 0]];
    const Q = [['198.51.100.66', '10.0.0.80', 443, 0, 0], ['203.0.113.9', '10.0.0.80', 443, 1, 1], ['203.0.113.9', '10.0.0.80', 22, 0, 3], ['192.168.1.20', '203.0.113.200', 443, 1, 2], ['203.0.113.9', '192.168.1.20', 3389, 0, 3]]; let k = 0, on = -1;
    const o = h('div', { class: 'scroll' }), q = h('p', { class: 'sq' }), m = say(), c = h('div', { class: 'row' }); el.append(o, q, c, m.el); show();
    function table() { o.replaceChildren(h('table', { class: 't' }, h('tr', {}, ...[0, 1, 2, 3, 4].map(i => h('th', {}, t('c' + i)))), ...R.map((r, i) => h('tr', { style: i === on ? 'background:var(--accsoft)' : '' }, h('td', {}, String(i + 1)), h('td', {}, t(r[0])), h('td', {}, t(r[1])), h('td', {}, r[2] === 'any' ? t('any') : r[2]), h('td', {}, h('span', { class: 'cell ' + (r[3] ? 'g' : 'r') }, t(r[3] ? 'ok' : 'ng'))))))); }
    function show() { on = -1; table(); m.set(''); const [a, b, p, v, row] = Q[k]; q.innerHTML = inline(t('q', { a: '`' + a + '`', b: '`' + b + '`', p })); const ans = x => { if (x !== v) { m.set(t('wrong'), 'ng'); return; } on = row; table(); m.set(t('right') + ' ' + t('w' + k), 'ok'); if (k === 4) { api.done(0); c.replaceChildren(); } else c.replaceChildren(btn(t('next'), () => { k++; show(); }, 'primary')); }; c.replaceChildren(btn(t('ok'), () => ans(1)), btn(t('ng'), () => ans(0))); }
  });
})();
