(() => {
  const { add, h, say, slider } = window.CS;
  add('amp', (el, t, api) => {
    const S = [.1, .2, .5, 1, 2, 5], F = [1, 10, 30, 50, 100, 500]; let ready = 0, a = 0, b = 0;
    const x = slider(t('src'), 0, 5, 1, 0, v => S[v] + ' Gbps', v => { a = v; draw(); }), y = slider(t('fac'), 0, 5, 1, 0, v => '×' + F[v], v => { b = v; draw(); });
    const bar = (w, c) => h('div', { style: 'height:16px;border-radius:8px;background:var(--soft);overflow:hidden;margin:4px 0 10px' }, h('div', { style: `height:100%;width:${w}%;background:var(${c})` })), o = h('div'), m = say(); el.append(x.el, y.el, o, m.el); ready = 1; draw();
    function draw() { if (!ready) return; const r = Math.round(S[a] * F[b] * 100) / 100, big = r > 10; o.replaceChildren(h('p', { class: 'cap' }, t('src')), bar(Math.max(1, Math.min(100, S[a] * 5)), '--blue'), h('p', { class: 'cap' }, t('res')), bar(Math.max(1, Math.min(100, r * 5)), big ? '--ng' : '--ok')); m.set(t('m', { r }) + ' ' + t(big ? 'over' : 'under'), big ? 'ng' : ''); if (big && S[a] <= .5) api.done(0); }
  });
})();
