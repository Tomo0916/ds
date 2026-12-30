(() => {
  const { add, h, say, slider, inp, hex, utf8 } = window.CS;
  add('totp', (el, t, api) => {
    const { hmac, sha1 } = window.CS.SHA; const code = (sec, c) => { const b = new Uint8Array(8); let x = c; for (let i = 7; i >= 0; i--) { b[i] = x % 256; x = Math.floor(x / 256); } const m = hmac(sha1, utf8(sec), b), p = m[19] & 15, n = ((m[p] & 127) << 24 | m[p + 1] << 16 | m[p + 2] << 8 | m[p + 3]) >>> 0; return { m, p, n, v: String(n % 1e6).padStart(6, '0') }; };
    const DEF = 'my shared secret', i = inp(DEF, () => { draw(); if (i.value !== DEF) api.done(0); }, { 'aria-label': t('sec'), maxlength: 40 }), o = h('div'), m = say(); let ready = 0; const s = slider(t('skew'), 0, 10, 1, 0, v => v + t('sk'), () => draw());
    el.append(h('p', { class: 'lbl' }, t('sec')), i, s.el, o, m.el); ready = 1; draw(); const iv = setInterval(() => { if (!el.isConnected) return clearInterval(iv); draw(); }, 1000);
    function draw() {
      if (!ready) return; const now = Math.floor(Date.now() / 1000), c = Math.floor((now + s.v * 60) / 30), r = code(i.value, c), sv = code(i.value, Math.floor(now / 30)), hx = hex(r.m).match(/../g), ok = r.v === sv.v;
      o.replaceChildren(h('p', { class: 'lbl' }, t('cnt')), h('div', { class: 'pre' }, String(c)), h('p', { class: 'lbl' }, t('mac')), h('div', { class: 'cellg' }, ...hx.map((x, j) => h('span', { class: 'cell ' + (j >= r.p && j < r.p + 4 ? 'a' : j === 19 ? 'b' : '') }, x))), h('p', { class: 'lbl' }, t('pos', { x: hx[19][1] })), h('div', { class: 'pre' }, `${hx.slice(r.p, r.p + 4).join(' ')} → ${r.n}`), h('p', { class: 'lbl' }, t('num')), h('div', { style: 'font:600 44px/1.2 var(--mono);letter-spacing:.08em' }, r.v.slice(0, 3) + ' ' + r.v.slice(3)), h('p', { class: 'lbl' }, t('left') + '：' + (30 - now % 30) + t('unit') + '　' + t('srv', { v: sv.v })));
      m.set(ok ? t('same') : t('bad'), ok ? 'ok' : 'ng'); if (!ok) api.done(1);
    }
  });
})();
