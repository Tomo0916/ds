(() => {
  const { add, h, say, pick, btn, cells, slider } = window.CS;
  add('share', (el, t, api) => {
    const P = t('people').split(' | '), C = ['b', 'g', 'a'], D = ['1100010011000000', '0011000100110000', '1000110000001100'], seen = new Set(), o = h('div'), m = say();
    const pk = pick([['c', t('circuit')], ['p', t('packet')]], 'c', show); el.append(pk.el, o, m.el); show('c');
    function show(k) {
      seen.add(k); let L = [];
      if (k === 'c') D.forEach((d, i) => { const e = d.lastIndexOf('1') + 1; [...d.slice(0, e)].forEach(x => L.push(x === '1' ? i : -1)); });
      else { const q = [[], [], []]; for (let s = 0; s < 16 || q.some(x => x.length); s++) { D.forEach((d, i) => { if (d[s] === '1') q[i].push(s); }); const i = [0, 1, 2].filter(j => q[j].length).sort((a, b) => q[a][0] - q[b][0] || a - b)[0]; if (i === undefined) L.push(-1); else { q[i].shift(); L.push(i); } } while (L[L.length - 1] === -1) L.pop(); }
      o.replaceChildren(h('p', { class: 'cap' }, t('line')), cells(L.map(i => i < 0 ? '·' : P[i][0]), i => L[i] < 0 ? '' : C[L[i]]));
      m.set(t(k === 'c' ? 'mc' : 'mp', { n: L.length, i: L.filter(x => x < 0).length })); if (seen.size === 2) api.done(0);
    }
  });
  add('subnet', (el, t, api) => {
    const A = [192, 168, 10, 37], B = [192, 168, 10, 200], o = h('div'), m = say(), n = say(); let ready = 0;
    const sl = slider(t('len'), 16, 30, 1, 16, v => '/' + v, draw); el.append(sl.el, o, m.el, n.el); ready = 1; draw(16);
    function draw(v) {
      if (!ready) return; const bits = a => a.map(x => x.toString(2).padStart(8, '0')).join('');
      const a = bits(A), b = bits(B); const row = (nm, x, d) => h('div', { style: 'margin:10px 0' }, h('p', { class: 'cap' }, nm + '　' + d.join('.')), h('div', { style: 'display:flex;flex-wrap:wrap;gap:4px 10px' }, ...[0, 8, 16, 24].map(s => h('div', { class: 'cellg', style: 'gap:2px;margin:0;flex-wrap:nowrap' }, ...[...x.slice(s, s + 8)].map((c, i) => h('span', { class: 'cell ' + (s + i < v ? (a[s + i] === b[s + i] ? 'b' : 'r') : ''), style: 'min-width:0;width:19px;padding:3px 0;text-align:center' }, c))))));
      o.replaceChildren(row(t('a'), a, A), row(t('b'), b, B)); const same = a.slice(0, v) === b.slice(0, v);
      m.set(t(same ? 'same' : 'diff'), same ? 'ok' : 'ng'); n.set(t('info', { n: 2 ** (32 - v) })); if (v > 16) api.done(same ? 0 : 1);
    }
  });
  add('napt', (el, t, api) => {
    const D = t('dev').split(' | '), ip = ['192.168.0.11', '192.168.0.12', '192.168.0.13'], G = '203.0.113.5', R = [], used = new Set(); let p = 40001;
    const tb = h('div', { class: 'scroll' }), m = say(), c1 = h('div', { class: 'row' }), c2 = h('div', { class: 'row' }); el.append(c1, tb, c2, m.el); draw();
    c1.append(...D.map((d, i) => btn(t('send', { d }), () => { const sp = 50000 + i * 111 + R.length * 7; R.push([i, ip[i] + ':' + sp, G + ':' + p, p]); used.add(i); m.set(t('out', { a: ip[i] + ':' + sp, b: G + ':' + p }), 'ok'); p++; if (R.length > 5) R.shift(); if (used.size > 1) api.done(0); draw(); })));
    function draw() {
      tb.replaceChildren(R.length ? h('table', { class: 't' }, h('tr', {}, h('th', {}, t('h1')), h('th', {}, t('h2'))), ...R.map(r => h('tr', {}, h('td', { class: 'mono' }, r[1]), h('td', { class: 'mono' }, r[2])))) : h('p', { class: 'cap' }, t('none')));
      const l = R[R.length - 1], f = R[0];
      c2.replaceChildren(...[...new Set([f, l])].filter(Boolean).map(r => btn(t('back', { p: r[3] }), () => { m.set(t('in', { a: r[1], d: D[r[0]] }), 'ok'); api.done(1); })), btn(t('stray'), () => { m.set(t('drop'), 'ng'); api.done(2); }));
    }
  });
})();
