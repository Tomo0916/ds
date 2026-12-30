(() => {
  const { add, h, say, slider } = window.CS;
  add('budget', (el, t, api) => {
    const S = [99, 99.5, 99.9, 99.95, 99.99], U = [0, 1, 5, 10, 20, 40, 60, 120, 240, 480]; let ready = 0, s = 0, u = 0; const f = m => m >= 60 ? t('hour', { h: Math.floor(m / 60), n: Math.round(m % 60) }) : m >= 5 ? t('min', { n: Math.round(m * 10) / 10 }) : t('sec', { n: Math.round(m * 60) });
    const a = slider(t('slo'), 0, 4, 1, 0, v => S[v] + '%', v => { s = v; draw(); }), b = slider(t('used'), 0, 9, 1, 0, v => U[v] ? f(U[v]) : '0', v => { u = v; draw(); });
    const bar = h('div', { style: 'height:18px;border-radius:9px;background:var(--okbg);overflow:hidden;margin:10px 0' }), fill = h('div', { style: 'height:100%' }), m = say(), n = say(); bar.append(fill); el.append(a.el, b.el, bar, m.el, n.el); ready = 1; draw();
    function draw() { if (!ready) return; const B = 43200 * (100 - S[s]) / 100, l = B - U[u]; fill.style.width = Math.min(100, U[u] / B * 100) + '%'; fill.style.background = l < 0 ? 'var(--ng)' : 'var(--acc)'; m.set(t('m', { b: f(B) })); n.set(l > 0 ? t('left', { l: f(l) }) : t('over'), l > 0 ? 'ok' : 'ng'); if (S[s] === 99.9) api.done(0); if (l <= 0) api.done(1); }
  });
})();
