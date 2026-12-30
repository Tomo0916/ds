(() => {
  const { add, h, say, btn } = window.CS;
  add('csf', (el, t, api) => {
    const M = [1, 2, 2, 3, 0, 4], on = new Set(), o = h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:6px;margin:12px 0' }), l = h('div', { style: 'display:grid;gap:6px' }), m = say(), q = h('p', { class: 'sq', style: 'margin-top:14px' }, t('a')), c = h('div', { class: 'row' });
    const bs = M.map((_, i) => h('button', { type: 'button', class: 'btn', style: 'text-align:left;justify-content:flex-start', onclick: () => { on.add(i); draw(); } }, t('m' + i))); l.append(...bs); c.append(...[0, 1, 2, 3, 4, 5].map(f => btn(t('f' + f), () => { if (on.size < 6) { m.set(t('more')); return; } if (f === 5) { m.set(t('ok'), 'ok'); api.done(1); } else m.set(t('ng'), 'ng'); }, 'sm'))); el.append(l, o, q, c, m.el); draw();
    function draw() { bs.forEach((b, i) => { b.classList.toggle('on', on.has(i)); b.textContent = t('m' + i) + (on.has(i) ? ' → ' + t('f' + M[i]) : ''); }); o.replaceChildren(...[0, 1, 2, 3, 4, 5].map(f => { const n = [...on].filter(i => M[i] === f).length; return h('div', { class: 'cell ' + (n ? 'g' : ''), style: 'padding:10px 6px;font-family:inherit' }, h('b', {}, t('f' + f)), h('br'), h('small', {}, t('g' + f)), h('br'), h('span', { style: 'letter-spacing:3px' }, n ? '●'.repeat(n) : '—')); })); if (on.size === 6) api.done(0); }
  });
})();
