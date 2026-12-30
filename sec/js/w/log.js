(() => {
  const { add, h, say, slider } = window.CS;
  add('corr', (el, t, api) => {
    /* 本当の時刻：門番 12, ログイン 25, 読み出し 58, 持ち出し 95。Webサーバーの時計は 40秒ずれている */
    const base = 9 * 3600 + 14 * 60; let ready = 0; const o = h('div', { class: 'scroll' }), m = say(), f = s => [s / 3600 | 0, (s / 60 | 0) % 60, s % 60].map(x => String(x).padStart(2, '0')).join(':');
    const sl = slider(t('off'), -60, 60, 10, 0, v => t('sec', { n: (v > 0 ? '+' : '') + v }), draw); el.append(sl.el, o, m.el); ready = 1; draw(0);
    function draw(v) {
      if (!ready) return; const E = [[12, 'fw', 'e0'], [25 - 40 + v, 'web', 'e1'], [58, 'db', 'e2'], [95, 'fw', 'e3']], s = [...E].sort((a, b) => a[0] - b[0]);
      o.replaceChildren(h('table', { class: 't' }, ...s.map(x => h('tr', {}, h('td', { class: 'mono' }, f(base + x[0])), h('td', {}, h('span', { class: 'cell ' + ({ fw: 'a', web: 'b', db: 'g' })[x[1]] }, t(x[1]))), h('td', {}, t(x[2]))))));
      const w = E[1][0]; if (w < 12) m.set(t('bad'), 'ng'); else if (w > 58) m.set(t('bad2'), 'ng'); else { m.set(t('good'), 'ok'); api.done(0); }
    }
  });
})();
