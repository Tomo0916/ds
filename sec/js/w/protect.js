(() => {
  const { add, h, slider, say, inline } = window.CS;
  add('layers', (el, t, api) => {
    let same = false; const S = ['n1', 'n2', 'n3'].map(k => slider(t(k), 0, 100, 5, 60, v => v + '%', () => draw()));
    const ck = h('input', { type: 'checkbox', onchange: () => { same = ck.checked; draw(); } });
    const dots = h('div', { class: 'cellg', style: 'gap:3px;margin:10px 0' }), out = h('b'), m = say(); let ready = false;
    el.append(...S.map(x => x.el), h('label', { style: 'display:flex;gap:10px;align-items:center;margin:10px 0' }, ck, t('same')), h('div', { class: 'read' }, t('read'), out, t('unit')), dots, m.el); ready = true; draw();
    function draw() {
      if (!ready) return; const v = S.map(x => x.v / 100), n = Math.round(1000 * (same ? Math.max(...v) : v[0] * v[1] * v[2]));
      out.textContent = n; dots.replaceChildren(...Array.from({ length: 100 }, (_, i) => h('span', { style: `width:14px;height:14px;border-radius:50%;background:${i < n / 10 ? 'var(--ng)' : 'var(--soft)'}` })));
      m.set(t(same ? 'msg2' : 'msg'), same ? 'ng' : '');
      if (!same && n <= 50 && v.every(x => x >= .3)) api.done(0); if (same) api.done(1);
    }
  });
})();
