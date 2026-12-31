/* 「CDN」に足した体験 */
(() => {
  const { add, h, s, svg, txt, line, path, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = (m, c) => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, c ? h('b', { class: c }, m) : m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x);

  add('ttlsim', (el, t, api) => {
    const TT = [0, 10, 60, 300, 3600, 86400], CH = [60, 600, 3600, 86400]; let a = 3, b = 1, nm = false; const view = h('div'), dur = v => v === 0 ? t('zero') : v < 60 ? t('sec', { n: v }) : v < 3600 ? t('min', { n: v / 60 }) : v < 86400 ? t('hour', { n: v / 3600 }) : t('day', { n: v / 86400 });
    el.append(slider(t('ttl'), 0, 5, 1, a, v => dur(TT[v]), v => { a = +v; draw(1); }).el, row(t('ch'), pick(CH.map((v, i) => [i, dur(v)]), b, v => { b = +v; draw(1); }).el), row(t('nm'), pick([0, 1].map(i => [i, t('nm' + i)]), 0, v => { nm = !!+v; draw(1); }).el), view);
    function draw(u) {
      const ttl = TT[a], T = CH[b], RATE = 100, load = nm ? 1 / T : ttl ? Math.min(RATE, 1 / ttl) : RATE, st = nm ? 0 : ttl ? (ttl >= T ? 1 - T / (2 * ttl) : ttl / (2 * T)) : 0, hit = 1 - load / RATE, g = svg(480, 100, { 'aria-label': t('aria') }); [[t('hit'), hit, 'ok'], [t('old'), st, 'ng']].forEach(([l, v, c], i) => { const y = 4 + i * 48; g.append(txt(4, y + 13, l, 's'), s('rect', { x: 4, y: y + 19, width: 390, height: 20, rx: 4, style: 'fill:var(--soft)' }), s('rect', { x: 4, y: y + 19, width: Math.max(v ? 2 : 0, v * 390), height: 20, rx: 4, style: `fill:var(--${c})` }), txt(402, y + 34, `${v > 0 && v < .01 ? '<1' : v > .99 && v < 1 ? '99+' : Math.round(v * 100)}%`, 'b')); });
      const day = load * 86400; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('ori'), t('kai', { n: Math.round(day).toLocaleString('en') }), day > 1e6 ? 'ng' : 'ok')), msg(t(nm ? 's4' : !ttl ? 's0' : st > .5 ? 's2' : st > .05 ? 's1' : 's3'), nm || (st <= .05 && ttl) ? 'ok' : st > .5 || !ttl ? 'ng' : '')); if (!u) return; if (st > .5) api.done(0); if (nm) api.done(1);
    }
    draw();
  });
})();
