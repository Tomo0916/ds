(() => {
  const { add, h, svg, txt, line, path, slider, say } = window.CS;
  add('fafr', (el, t, api) => {
    const W = 680, H = 230, MO = 38, SO = 10, MS = 70, SS = 9, X = v => 10 + v * 6.6, pdf = (x, m, s) => Math.exp(-((x - m) ** 2) / 2 / s / s) / s; const cdf = z => { const k = 1 / (1 + .2316419 * Math.abs(z)), d = .3989423 * Math.exp(-z * z / 2), p = d * k * (.3193815 + k * (-.3565638 + k * (1.781478 + k * (-1.821256 + k * 1.330274)))); return z > 0 ? 1 - p : p; };
    const g = h('div'), a = h('b'), r = h('b'), m = say(); let ready = 0; const s = slider(t('th'), 0, 100, 1, 50, String, () => draw());
    el.append(g, s.el, h('div', { class: 'read' }, h('span', { class: 'ng' }, t('far'), a)), h('div', { class: 'read' }, h('span', { class: 'a2' }, t('frr'), r)), m.el); ready = 1; draw();
    function draw() {
      if (!ready) return; const T = s.v, cv = (m2, sd, lo, hi) => { let d = `M${X(lo)},200`; for (let x = lo; x <= hi; x += 1) d += ` L${X(x).toFixed(1)},${(200 - pdf(x, m2, sd) * 4000).toFixed(1)}`; return d + ` L${X(hi)},200`; };
      const v = svg(W, H, { 'aria-label': t('score') }); v.append(path(cv(MO, SO, 0, 100), 'ln'), path(cv(MS, SS, 0, 100), 'ln'), path(cv(MO, SO, T, 100) + 'Z', '', { style: 'fill:var(--ng);fill-opacity:.35' }), path(cv(MS, SS, 0, T) + 'Z', '', { style: 'fill:var(--blue);fill-opacity:.35' }), line(X(T), 8, X(T), 204, 'lna'), txt(X(MO), 20, t('other'), 'm b'), txt(X(MS), 20, t('self'), 'm b'), line(10, 200, 670, 200, 'ln'), txt(670, 222, t('score') + ' →', 'e s')); g.replaceChildren(v);
      const fa = (1 - cdf((T - MO) / SO)) * 100, fr = cdf((T - MS) / SS) * 100, f = x => x < .01 ? '0.00%' : x.toFixed(x < 1 ? 2 : 1) + '%'; a.textContent = f(fa); r.textContent = f(fr); const eq = Math.abs(fa - fr) < 1; m.set(eq ? t('eer') : fa < .5 ? t('bank') : fr < .5 ? t('phone') : t('mid'), eq ? 'ok' : ''); if (fa <= .1) api.done(0); if (eq) api.done(1);
    }
  });
})();
