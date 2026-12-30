(() => {
  const { add, h, say, pick, utf8 } = window.CS;
  add('jwt', (el, t, api) => {
    const { hmac, sha256 } = window.CS.SHA, b64 = b => { const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'; let r = ''; for (let i = 0; i < b.length; i += 3) { const n = b[i] << 16 | (b[i + 1] || 0) << 8 | (b[i + 2] || 0); r += A[n >> 18] + A[n >> 12 & 63] + (i + 1 < b.length ? A[n >> 6 & 63] : '') + (i + 2 < b.length ? A[n & 63] : ''); } return r; };
    let role = 'user', none = false; const o = h('div'), m = say(), pay = r => JSON.stringify({ sub: '1207', name: 'Tanaka', role: r, exp: 1801440000 }), HD = JSON.stringify({ alg: 'HS256', typ: 'JWT' }); const sg = p => b64(hmac(sha256, utf8('server secret'), utf8(b64(utf8(HD)) + '.' + b64(utf8(p))))), S0 = sg(pay('user'));
    const pk = pick([['user', t('u')], ['admin', t('a')]], 'user', v => { role = v; draw(); if (v === 'admin' && !none) api.done(0); }), ck = h('input', { type: 'checkbox', onchange: () => { none = ck.checked; draw(); if (none) api.done(1); } });
    el.append(h('p', { class: 'lbl' }, t('role')), pk.el, h('label', { style: 'display:flex;gap:10px;align-items:center;margin:10px 0' }, ck, t('none')), o, m.el); draw();
    function draw() { const hd = none ? '{"alg":"none","typ":"JWT"}' : HD, p = pay(role), ok = !none && sg(p) === S0; o.replaceChildren(h('div', { class: 'pre' }, h('span', { class: 'a' }, b64(utf8(hd))), '.', h('span', { class: 'r' }, b64(utf8(p))), '.', h('span', { class: 'g' }, none ? '' : S0)), h('p', { class: 'lbl' }, t('h')), h('div', { class: 'pre a2' }, hd), h('p', { class: 'lbl' }, t('p')), h('div', { class: 'pre r2' }, p), h('p', { class: 'lbl' }, t('s')), h('div', { class: 'pre g2' }, none ? '−' : S0)); m.set(t(none ? 'nm' : ok ? 'ok' : 'ng'), ok ? 'ok' : 'ng'); }
  });
})();
