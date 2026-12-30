(() => {
  const { add, h, say, inp } = window.CS;
  add('extend', (el, t, api) => {
    const M = 9973, step = (s, x) => [...x].reduce((a, c) => (a * 31 + c.codePointAt(0)) % M, s), KEY = 'k7#Q', D = 'pay=10'; let two = false; const o = h('div'), m = say(); const inner = x => step(step(7, KEY), x), fin = v => two ? step(step(11, KEY), String(v)) : v;
    const i = inp('', draw, { class: 'in', 'aria-label': t('add'), maxlength: 12 }); const ck = h('input', { type: 'checkbox', onchange: () => { two = ck.checked; draw(); } }); const seen = h('div', { class: 'pre big' });
    el.append(h('p', { class: 'lbl' }, t('seen')), seen, h('p', { class: 'lbl' }, t('add')), i, o, h('label', { style: 'display:flex;gap:10px;align-items:center;margin:12px 0' }, ck, t('hmac')), m.el); draw();
    function draw() { const x = i.value, tag = fin(inner(D)), srv = fin(inner(D + x)), you = step(tag, x), ok = srv === you; seen.textContent = `${D}　→　${tag}`; const r = (l, v, c) => h('tr', {}, h('td', {}, l), h('td', { class: 'mono ' + (c || ''), style: 'font-size:20px;font-weight:600' }, v));
      o.replaceChildren(h('div', { class: 'scroll' }, h('table', { class: 't' }, r(t('srv'), srv), r(t('you'), you, ok ? 'ok' : 'ng')))); if (!x) m.set(t('none')); else if (ok) { m.set(t('ok', { d: D + x }), 'ng'); if (!two && x === '0') api.done(0); } else m.set(t('stop'), 'ok'); if (two && x) api.done(1); }
  });
})();
