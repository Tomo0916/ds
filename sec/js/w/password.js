(() => {
  const jp = n => n >= 1e12 ? (n / 1e12).toLocaleString() + '兆' : n >= 1e8 ? (n / 1e8).toLocaleString() + '億' : n >= 1e4 ? (n / 1e4).toLocaleString() + '万' : n.toLocaleString(); /* 大きな数は、兆・億・万で書く */
  const { add, h, say, pick, hex, utf8 } = window.CS;
  add('salt', (el, t, api) => {
    const S = window.CS.SHA.sha256, U = [['A', 'sakura2020'], ['B', 'tokyo!'], ['C', 'neko0222'], ['D', 'sakura2020'], ['E', 'iloveyou']], salt = ['9f3a', 'c07e', '51bd', 'e2a8', '7714'], N = 1e9, seen = new Set(); const o = h('div'), m = say();
    const pk = pick([0, 1, 2, 3].map(i => [i, t('m' + i)]), 0, show); el.append(pk.el, o, m.el); show(0, 1);
    function show(k) {
      seen.add(k); if (seen.size === 4) api.done(0); const slow = x => { let b = S(utf8(x)); for (let i = 0; i < 40; i++) b = S(b); return hex(b); };
      const d = U.map(([, p], i) => k === 0 ? p : k === 1 ? hex(S(utf8(p))).slice(0, 20) + '…' : k === 2 ? salt[i] + ' : ' + hex(S(utf8(salt[i] + p))).slice(0, 16) + '…' : '600000 : ' + salt[i] + ' : ' + slow(salt[i] + p).slice(0, 12) + '…');
      const c = [0, N, N * 5, N * 5 * 6e5][k], sec = c / 1e9;
      o.replaceChildren(h('div', { class: 'scroll' }, h('table', { class: 't' }, h('tr', {}, h('th', {}, t('name')), h('th', {}, t('data'))), ...U.map(([n], i) => h('tr', {}, h('td', {}, n), h('td', { class: 'mono' + (k === 0 || (k === 1 && (i === 0 || i === 3)) ? ' ng' : '') }, d[i]))))), h('div', { class: 'read' }, h('span', {}, t('cost'), h('b', {}, k ? jp(c) : t('zero')))), k ? h('div', { class: 'read' }, h('span', {}, t('time'), h('b', {}, sec < 86400 ? sec + t('sec') : Math.round(sec / 86400) + t('day')))) : ''); m.set(t('d' + k), k < 2 ? 'ng' : k === 3 ? 'ok' : '');
    }
  });
})();
