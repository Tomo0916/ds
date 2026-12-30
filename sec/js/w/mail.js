(() => {
  const { add, h, say, pick } = window.CS;
  add('mailauth', (el, t, api) => {
    const X = 'evil.example', J = 'example.jp', L = 'examp1e.jp';
    /* 封筒, 便せん, 機械, 印, SPF, SPFのそろい, DKIM, DKIMのそろい */
    const M = [[J, J, 'own', J, 1, 1, 1, 1], [J, J, 'oth', '', 0, 1, 0, 0], [X, J, 'atk', X, 1, 0, 1, 0], [J, J, 'fwd', J, 0, 1, 1, 1], [L, L, 'atk', L, 1, 1, 1, 1]];
    let i = 0, p = 'none'; const rej = new Set(), pol = new Set(), o = h('div', { class: 'scroll' }), m = say();
    const a = pick([['none', 'p=none'], ['quarantine', 'p=quarantine'], ['reject', 'p=reject']], p, v => { p = v; draw(); }), b = pick(M.map((_, k) => [k, t('n' + k)]), 0, v => { i = v; draw(); });
    el.append(h('p', { class: 'cap' }, t('pol')), a.el, h('div', { style: 'height:8px' }), b.el, o, m.el); draw();
    function draw() {
      const [e, d, ip, s, sp, sa, dk, da] = M[i], ok = (sp && sa) || (dk && da), c = (v, x) => h('span', { class: 'cell ' + (v ? 'g' : 'r'), style: 'margin-right:6px' }, x), row = (k, ...v) => h('tr', {}, h('th', {}, t(k)), h('td', {}, ...v));
      o.replaceChildren(h('table', { class: 't' }, row('hdr', h('b', {}, 'info@' + d)), row('env', 'info@' + e), row('ip', t(ip)), row('sig', s || t('no')), row('spf', c(sp, t(sp ? 'pass' : 'fail')), ...(sp ? [c(sa, t(sa ? 'al' : 'nal'))] : [])), row('dkim', c(dk, t(dk ? 'pass' : 'fail')), ...(dk ? [c(da, t(da ? 'al' : 'nal'))] : [])), row('dmarc', c(ok, t(ok ? 'pass' : 'fail')))));
      m.set(ok ? t('in') + (i === 3 ? ' ' + t('x3') : i === 4 ? ' ' + t('x4') : '') : t({ none: 'none', quarantine: 'q', reject: 'r' }[p]), ok ? (i === 4 ? 'ng' : 'ok') : p === 'none' ? 'ng' : 'ok');
      if (p === 'reject') { rej.add(i); if (rej.size === 5) api.done(0); } if (i === 1 || i === 2) { pol.add(p); if (pol.size === 3) api.done(1); }
    }
  });
})();
