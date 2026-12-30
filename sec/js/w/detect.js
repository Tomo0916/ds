(() => {
  const { add, h, s, svg, path, line, say, slider } = window.CS;
  add('thresh', (el, t, api) => {
    /* 正規分布の上側の割合（誤差関数の近似） */
    const q = z => { const a = Math.abs(z), k = 1 / (1 + .2316419 * a), d = .3989422804 * Math.exp(-a * a / 2), p = d * k * (.31938153 + k * (-.356563782 + k * (1.781477937 + k * (-1.821255978 + k * 1.330274429)))); return z >= 0 ? p : 1 - p; };
    const N = 1e6, A = 20, mn = 30, sn = 9, ma = 64, sa = 9; let ready = 0; const o = h('div'), tb = h('div'), m = say();
    const sl = slider(t('th'), 30, 80, 1, 50, v => String(v), draw); el.append(sl.el, o, tb, m.el); ready = 1; draw(50);
    function draw(v) {
      if (!ready) return; const X = x => 20 + x * 5.2, Y = d => 150 - d * 3000, cur = (mu, sd) => { let p = ''; for (let x = 0; x <= 100; x += 2) p += (p ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(Math.exp(-((x - mu) ** 2) / 2 / sd / sd) / sd / 2.5066).toFixed(1); return p; };
      const g = svg(560, 175, { 'aria-label': t('th') + ' ' + v }); g.append(line(20, 150, 545, 150), path(cur(mn, sn), 'lnb'), path(cur(ma, sa), 'lnr'), line(X(v), 8, X(v), 150, 'lna'), window.CS.txt(X(mn), 168, t('norm'), 'm'), window.CS.txt(X(ma), 168, t('atk'), 'm')); o.replaceChildren(g);
      const fp = Math.round(N * q((v - mn) / sn)), tp = Math.round(A * q((v - ma) / sa)), fn = A - tp, al = fp + tp, c = n => t('cnt', { n: n.toLocaleString('en-US') });
      tb.replaceChildren(h('table', { class: 't' }, ...[['fp', c(fp), 'a'], ['tp', c(tp), 'g'], ['fn', c(fn), 'r'], ['ppv', al ? (tp / al * 100 < 1 ? (tp / al * 100).toFixed(2) : (tp / al * 100).toFixed(0)) + '%' : '—', 'b']].map(([k, x, cl]) => h('tr', {}, h('th', {}, t(k)), h('td', {}, h('span', { class: 'cell ' + cl }, x))))));
      if (al > 200) m.set(t('noise', { h: Math.round(al * 5 / 60).toLocaleString('en-US') }), 'ng'); else m.set(t(fn > A / 2 ? 'miss' : 'mid'), fn > A / 2 ? 'ng' : ''); if (tp === A) api.done(0); if (al <= 200) api.done(1);
    }
  });
})();
