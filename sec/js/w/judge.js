(() => {
  const { add, h, say, slider, btn } = window.CS;
  add('eal', (el, t, api) => {
    let ready = 0, v = 1; const o = h('div', { style: 'display:grid;gap:5px;margin:12px 0' }), m = say(), r = say();
    const s1 = slider(t('s'), 1, 7, 1, 1, x => 'EAL' + x, x => { v = x; draw(); });
    const c = h('div', { class: 'row' }, ...['a', 'b', 'c'].map((k, i) => btn(t('q' + k), () => { const ok = i === 1; r.set(t(ok ? 'r1' : i ? 'r2' : 'r0'), ok ? 'ok' : 'ng'); if (ok) api.done(1); }, 'sm')));
    el.append(s1.el, o, m.el, h('p', { class: 'sq', style: 'margin-top:16px' }, t('q')), c, r.el); ready = 1; draw();
    function draw() {
      if (!ready) return; o.replaceChildren(...[1, 2, 3, 4, 5, 6, 7].map(i => h('div', { style: `display:flex;gap:8px;align-items:baseline;opacity:${i <= v ? 1 : .35}` }, h('span', { class: 'cell ' + (i <= v ? 'b' : ''), style: 'flex:none' }, String(i)), h('span', { style: 'font-size:15px;line-height:1.6' }, t('l' + i)))));
      m.set(t('m' + (v === 1 ? 1 : v === 2 ? 2 : v === 3 ? 3 : 4))); if (v === 7) api.done(0);
    }
  });
})();
