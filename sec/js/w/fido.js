(() => {
  const { add, h, say, btn, pick, hex, utf8 } = window.CS;
  add('cr', (el, t, api) => {
    const { hmac, sha256 } = window.CS.SHA; let n = 0, last = null; const o = h('div'), m = say(); const f = c => hex(hmac(sha256, utf8('the secret'), utf8(c))).slice(0, 8), rnd = () => Array.from({ length: 8 }, () => '0123456789abcdef'[Math.floor(Math.random() * 16)]).join('');
    const show = (c, r, ok) => { o.replaceChildren(h('p', { class: 'lbl' }, t('ch')), h('div', { class: 'pre big' }, c), h('p', { class: 'lbl' }, t('re')), h('div', { class: 'pre big ' + (ok ? 'g2' : 'r2') }, r)); m.set(t(ok ? 'ok' : 'ng'), ok ? 'ok' : 'ng'); };
    el.append(h('div', { class: 'row' }, btn(t('login'), () => { const c = rnd(); last = f(c); n++; show(c, last, 1); if (n > 1) api.done(0); }, 'primary'), btn(t('rep'), () => { if (!last) return m.set(t('none')); show(rnd(), last, 0); api.done(1); })), o, m.el);
  });
  add('origin', (el, t, api) => {
    let s = 1, w = 1; const seen = new Set(), m = say(); const p1 = pick([[1, t('s1')], [2, t('s2')]], 1, v => { s = v; m.set(''); }), p2 = pick([[1, t('h1')], [2, t('h2')], [3, t('h3')]], 1, v => { w = v; m.set(''); });
    el.append(h('p', { class: 'lbl' }, t('site')), p1.el, h('p', { class: 'lbl' }, t('how')), p2.el, h('div', { class: 'row' }, btn(t('go'), () => { const bad = s === 2 && w < 3; m.set(t(`r${w}${s}`), bad ? 'ng' : 'ok'); if (s === 2) { seen.add(w); if (seen.size === 3) api.done(0); } }, 'primary')), m.el);
  });
})();
