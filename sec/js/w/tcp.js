(() => {
  const { add, h, say, btn, slider, cells } = window.CS;
  add('win', (el, t, api) => {
    let ready = 0; const W = [16, 64, 256, 1024, 2048, 4096], m = say(), n = say(); let w = 1, r = 20;
    const a = slider(t('w'), 0, 5, 1, 1, v => W[v] + 'KB', v => { w = v; draw(); }), b = slider(t('rtt'), 20, 200, 20, 20, v => v + 'ms', v => { r = v; draw(); });
    const bar = h('div', { style: 'height:18px;border:2px solid var(--line);border-radius:9px;overflow:hidden;margin:10px 0' }), f = h('div', { style: 'height:100%;background:var(--acc)' }); bar.append(f); el.append(a.el, b.el, bar, m.el, n.el); ready = 1; draw();
    function draw() { if (!ready) return; const s = Math.min(1000, W[w] * 8 * 1024 / (r / 1000) / 1e6); f.style.width = Math.max(.5, s / 10) + '%'; m.set(t('m', { w: W[w], s: s < 10 ? s.toFixed(1) : Math.round(s) })); n.set(s < 100 ? t('fast') : ''); if (r === 200 && s >= 100) api.done(0); }
  });
  add('synq', (el, t, api) => {
    let q = 0, ck = 0; const o = h('div'), m = say(), c = h('div', { class: 'row' }); el.append(o, c, m.el);
    const cb = btn(t('cookie'), () => { ck = 1; q = 0; m.set(t('ck')); draw(); });
    c.append(btn(t('good'), () => { if (ck) { m.set(t('okc'), 'ok'); if (el.dataset.f) api.done(1); } else if (q >= 8) { m.set(t('full'), 'ng'); api.done(0); } else m.set(t('ok'), 'ok'); draw(); }, 'primary'), btn(t('bad'), () => { if (ck) { m.set(t('fc'), 'ok'); el.dataset.f = 1; } else { q = Math.min(8, q + 4); m.set(t('flood'), 'ng'); } draw(); }), cb, btn(t('reset'), () => { q = 0; ck = 0; delete el.dataset.f; m.set(''); draw(); })); draw();
    function draw() { cb.disabled = !!ck; o.replaceChildren(h('p', { class: 'cap' }, t('seat')), cells(Array.from({ length: 8 }, (_, i) => t(i < q ? 'b' : 'free')), i => i < q ? 'r' : '')); }
  });
})();
