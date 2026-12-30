(() => {
  const { add, h, say, btn, pick } = window.CS;
  add('lb', (el, t, api) => {
    const J = [6, 1, 1, 6, 2, 1, 6, 1, 2, 6, 1, 1]; let k = 'a', dn = 0; const seen = new Set(), bad = new Set(), o = h('div'), m = say(), f = say();
    const pk = pick([['a', t('a')], ['b', t('b')], ['c', t('c')]], k, v => { k = v; draw(); }), b = btn(t('brk'), () => { dn ^= 1; b.textContent = t(dn ? 'fix' : 'brk'); draw(); }); el.append(pk.el, h('div', { class: 'row', style: 'margin-top:8px' }, b), o, m.el, f.el); draw();
    function draw() {
      const q = [[], [], []]; let r = 0, fail = 0; const up = i => !(dn && i === 1);
      J.forEach(w => { if (k === 'a') { const i = r++ % 3; if (up(i)) q[i].push(w); else fail++; } else if (k === 'b') { while (!up(r % 3)) r++; q[r++ % 3].push(w); } else { const s = q.map(x => x.reduce((a, c) => a + c, 0)); let i = -1; s.forEach((v, j) => { if (up(j) && (i < 0 || v < s[i])) i = j; }); q[i].push(w); } });
      o.replaceChildren(...q.map((x, i) => h('div', { style: 'margin:10px 0' }, h('p', { class: 'cap' }, t('srv', { n: i + 1 }) + '　' + (up(i) ? t('w') + ' ' + x.reduce((a, c) => a + c, 0) : t('down'))), h('div', { style: 'display:flex;gap:3px;min-height:26px;background:var(--soft);border-radius:6px;padding:3px' }, ...(up(i) ? x : []).map(w => h('span', { class: 'cell ' + (w > 5 ? 'a' : 'b'), style: `width:${w * 4}%;min-width:0;padding:3px 0` }, String(w)))))));
      m.set(t('m' + k)); f.set(dn ? (k === 'a' ? t('fa', { f: fail }) : t('fb')) : '', dn ? (k === 'a' ? 'ng' : 'ok') : ''); seen.add(k); if (seen.size === 3) api.done(0); if (dn) { bad.add(k === 'a' ? 0 : 1); if (bad.size === 2) api.done(1); }
    }
  });
})();
