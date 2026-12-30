(() => {
  const { add, h, say, btn, pick } = window.CS;
  add('qeffect', (el, t, api) => {
    const D = { a1: [112, 0], a2: [128, 0], a3: [128, 64], a4: [256, 128], a5: [256, 128] }, seen = new Set(), o = h('div'), m = say(); const pk = pick(Object.keys(D).map(k => [k, t(k)]), 'a1', show); el.append(pk.el, o, m.el); show('a1');
    function show(k) { seen.add(k); const bar = (l, v, c) => h('div', { style: 'display:grid;grid-template-columns:12em minmax(0,1fr) 5.5em;gap:10px;align-items:center;margin:8px 0;font-size:15px' }, h('span', {}, l), h('span', { style: `height:26px;border-radius:6px;width:${Math.max(1, v / 256 * 100)}%;background:var(${c})` }), h('b', { class: 'mono' }, (v || '≈ 0') + ' ' + t('bit'))); o.replaceChildren(bar(t('now'), D[k][0], '--ink'), bar(t('q'), D[k][1], D[k][1] ? '--acc' : '--ng')); m.set(t('m' + k[1]), D[k][1] >= 128 ? 'ok' : 'ng'); if ([...seen].some(x => x < 'a3') && [...seen].some(x => x >= 'a3')) api.done(0); }
  });
  add('bb84', (el, t, api) => {
    let eve = false; const o = h('div'), m = say(), ck = h('input', { type: 'checkbox', onchange: () => { eve = ck.checked; o.replaceChildren(); m.set(''); } });
    el.append(h('label', { style: 'display:flex;gap:10px;align-items:center;margin:0 0 10px' }, ck, t('eve')), h('div', { class: 'row' }, btn(t('run'), run, 'primary')), o, m.el);
    function run() {
      const R = () => Math.random() < .5 ? 0 : 1, L = []; for (let i = 0; i < 200; i++) { const b = R(), ba = R(), bb = R(); let v = b, bs = ba; if (eve) { const be = R(); if (be !== bs) { v = R(); bs = be; } } const r = bb === bs ? v : R(); L.push({ b, ba, bb, r }); }
      const S = L.filter(x => x.ba === x.bb), er = S.filter(x => x.b !== x.r).length, show = L.slice(0, 16), y = ['＋', '×'];
      const row = (n, f) => h('tr', {}, h('th', {}, n), ...show.map(x => h('td', { class: 'mono', style: `padding:4px 6px;text-align:center;${x.ba === x.bb ? x.b !== x.r ? 'background:var(--ngbg);color:var(--ng);font-weight:700' : 'background:var(--okbg)' : 'opacity:.35'}` }, f(x))));
      o.replaceChildren(h('div', { class: 'scroll' }, h('table', { class: 't' }, row(t('alice'), x => x.b + y[x.ba]), row(t('bob'), x => x.r + y[x.bb]))), h('div', { class: 'read' }, h('span', {}, t('same'), h('b', {}, S.length)), h('span', { class: er ? 'ng' : 'ok' }, t('err'), h('b', {}, er)))); m.set(t(eve ? 'ng' : 'ok'), eve ? 'ng' : 'ok'); api.done(eve ? 1 : 0);
    }
  });
})();
