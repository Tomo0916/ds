(() => {
  const { add, h, say, pick } = window.CS;
  add('envelope', (el, t, api) => {
    const seen = new Set(), g = h('div', { style: 'display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:12px 0' }), m = say(), mk = h('div'); let v = 's1';
    const pk = pick(['s1', 's2', 's3'].map(x => [x, t(x)]), v, x => { v = x; draw(); }); pk.el.style.display = 'grid'; el.append(h('p', { class: 'lbl' }, t('v')), pk.el, mk, g, m.el); draw();
    function draw() { seen.add(v); if (seen.size === 3) api.done(0); const all = v === 's3';
      mk.replaceChildren(h('div', { class: 'bxrow' }, h('span', { class: 'bxn ' + (all ? 'r' : 'a') }, '🔑 ' + t('master'))));
      g.replaceChildren(...[1, 2, 3].map(n => { const op = all || (v === 's2' && n === 1); return h('div', { class: 'bxn ' + (op ? 'r' : 'g') }, h('b', {}, t('r', { n })), h('br'), h('small', {}, t('dek')), h('br'), op ? '🔓 ' + t('open') : '🔒 ' + t('safe')); })); m.set(t({ s1: 'm1', s2: 'm2', s3: 'm3' }[v]), v === 's1' ? 'ok' : 'ng'); }
  });
})();
