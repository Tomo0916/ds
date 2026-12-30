(() => {
  const { add, h, say, btn } = window.CS;
  add('chain', (el, t, api) => {
    const g = Array(7).fill(0), cuts = new Set(); let stop = null; const o = h('div', { style: 'display:grid;gap:6px;margin:12px 0' }), m = say(); el.append(o, h('div', { class: 'row' }, btn(t('go'), run, 'primary')), m.el); draw();
    function run() { stop = g.findIndex(Boolean); if (stop < 0) { stop = 7; m.set(t('free'), 'ng'); api.done(0); } else { m.set(t('cut', { s: t('s' + stop) }), 'ok'); cuts.add(stop < 4 ? 0 : 1); if (cuts.size === 2) api.done(1); } draw(); }
    function draw() {
      o.replaceChildren(...g.map((v, i) => { const hit = stop !== null && i < stop, c = stop !== null && i === stop; return h('button', { type: 'button', class: 'cell ' + (hit ? 'r' : c ? 'g' : v ? 'b' : ''), style: 'border:0;cursor:pointer;text-align:left;padding:9px 12px;font-family:inherit;display:block', 'aria-pressed': String(!!v), onclick: () => { if (i === 1) { m.set(t('no')); return; } g[i] ^= 1; stop = null; m.set(''); draw(); } }, h('b', {}, `${i + 1}. ${t('s' + i)}`), h('span', { style: 'margin-left:8px' }, t('e' + i)), h('span', { style: 'display:block;font-size:13px;color:var(--sub)' }, (v ? '✓ ' : '') + t('d' + i))); }));
    }
  });
})();
