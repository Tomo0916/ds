(() => {
  const { add, h, say, btn } = window.CS;
  add('suite', (el, t, api) => {
    const L = [[['TLS'], ['ECDHE'], ['RSA'], ['WITH'], ['AES_128_GCM'], ['SHA256'], 1, 'w0'], [['TLS'], ['RSA', 'RSAK'], ['WITH'], ['AES_128_CBC'], ['SHA'], 0, 'w1'], [['TLS'], ['ECDHE'], ['RSA'], ['WITH'], ['RC4_128'], ['SHA'], 0, 'w2'], [['TLS'], ['ECDHE'], ['ECDSA'], ['WITH'], ['CHACHA20_POLY1305'], ['SHA256'], 1, 'w3'], [['TLS'], ['RSA', 'RSAK'], ['WITH'], ['NULL'], ['MD5'], 0, 'w4']]; let k = 0, n = 0; const nm = h('div', { class: 'cellg', style: 'margin:6px 0 12px' }), ex = say(), m = say(), ctl = h('div', { class: 'row' }); el.append(nm, ex.el, ctl, m.el); show();
    function show() {
      const c = L[k], ps = c.slice(0, -2), good = c[c.length - 2], w = c[c.length - 1]; ex.set(t('pick')); m.set('');
      nm.replaceChildren(...ps.map(([x, key]) => { const fix = x === 'TLS' || x === 'WITH'; return h('button', { type: 'button', class: 'cell ' + (fix ? '' : 'b'), style: 'border:0;font-size:16px;padding:8px 10px;' + (fix ? 'opacity:.5' : 'cursor:pointer'), disabled: fix, onclick: () => ex.set('**' + x + '**：' + t(key || x)) }, x); }));
      const ans = v => { if (v === good) { n++; m.set(t('right') + ' ' + t(w) + '　' + t('score', { n }), 'ok'); if (n >= 5) api.done(0); ctl.replaceChildren(btn(t('next'), () => { k = (k + 1) % 5; if (!k) n = 0; show(); }, 'primary')); } else m.set(t('wrong'), 'ng'); };
      ctl.replaceChildren(btn(t('ok'), () => ans(1)), btn(t('ng'), () => ans(0)));
    }
  });
})();
