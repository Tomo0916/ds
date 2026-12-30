(() => {
  const { add, h, say, pick, btn, slider, rng } = window.CS;
  add('collide', (el, t, api) => {
    const N = 120, L = 4, M = 8; let mode = 'aloha', p = 3, ready = 0; const seen = {}, g = h('div', { class: 'cellg', style: 'gap:2px' }), m = say();
    const pk = pick([['aloha', t('aloha')], ['csma', t('csma')]], mode, v => { mode = v; draw(); });
    const sl = slider(t('p'), 1, 10, 1, p, v => v < 4 ? t('low') : v > 7 ? t('high') : '·'.repeat(v - 3), v => { p = v; draw(); });
    el.append(pk.el, sl.el, g, m.el); ready = 1; draw();
    function draw() {
      if (!ready) return; const r = rng(7 + p), on = Array(M).fill(-1), use = Array.from({ length: N }, () => []), fr = [];
      for (let s = 0; s < N; s++) { const busy = s > 0 && use[s - 1].some(f => f.s + L > s); for (let i = 0; i < M; i++) { const x = r(); if (on[i] >= s || x > p * .012 || (mode === 'csma' && busy)) continue; const f = { s, bad: 0 }; on[i] = s + L - 1; fr.push(f); for (let k = s; k < Math.min(N, s + L); k++) use[k].push(f); } }
      use.forEach(u => { if (u.length > 1) u.forEach(f => { f.bad = 1; }); });
      const c = use.map(u => !u.length ? 0 : u.some(f => f.bad) ? 2 : 1), n = v => c.filter(x => x === v).length;
      g.replaceChildren(...c.map(v => h('span', { class: 'cell ' + ['', 'g', 'r'][v], style: 'min-width:0;width:14px;height:22px;padding:0' })));
      m.set(t('m', { g: n(1), r: n(2), e: n(0) })); (seen[p] = seen[p] || new Set()).add(mode); if (seen[p].size === 2) api.done(0);
    }
  });
  add('swtab', (el, t, api) => {
    const N = ['A', 'B', 'C', 'D']; let a = 'A', b = 'B', tab = {}, full = 0; const o = h('div', { class: 'cellg' }), tb = h('div', { class: 'scroll' }), m = say();
    const pa = pick(N.map(x => [x, x]), a, v => { a = v; }), pb = pick(N.map(x => [x, x]), b, v => { b = v; });
    el.append(h('div', { class: 'row' }, h('span', { class: 'cap' }, t('from')), pa.el), h('div', { class: 'row' }, h('span', { class: 'cap' }, t('to')), pb.el), h('div', { class: 'row' }, btn(t('send'), send, 'primary'), btn(t('full'), () => { full = 1; tab = {}; draw([], ''); m.set(t('fullm'), 'ng'); api.done(1); }), btn(t('reset'), () => { full = 0; tab = {}; draw([], ''); m.set(''); })), o, tb, m.el); draw([], '');
    function send() { if (a === b) { m.set(t('same'), 'ng'); return; } if (!full) tab[a] = N.indexOf(a) + 1; const p = tab[b]; if (p) { draw([b], a); m.set(t('one', { p }), 'ok'); api.done(0); } else { draw(N.filter(x => x !== a), a); m.set(t('flood'), full ? 'ng' : ''); } }
    function draw(hit, src) {
      o.replaceChildren(...N.map((x, i) => h('span', { class: 'cell ' + (x === src ? 'b' : hit.includes(x) ? (x === b ? 'g' : 'r') : ''), style: 'padding:10px 14px' }, `${t('port')}${i + 1}　${x}`)));
      const r = full ? [['4', 'xx:01'], ['4', 'xx:02'], ['4', 'xx:03'], ['4', '…']] : Object.keys(tab).map(k => [tab[k], k]);
      tb.replaceChildren(r.length ? h('table', { class: 't' }, h('tr', {}, h('th', {}, t('port')), h('th', {}, t('mac'))), ...r.map(x => h('tr', {}, h('td', {}, x[0]), h('td', { class: 'mono' }, x[1])))) : h('p', { class: 'cap' }, t('none')));
    }
  });
})();
