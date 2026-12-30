/* 単元「電力の壁」 */
(() => {
  const { add, h, s, svg, txt, line, path, pick, slider } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x);
  const gl = (x1, y1, x2, y2) => s('line', { x1, y1, x2, y2, style: 'stroke:var(--line);stroke-width:1' });

  add('clockhist', (el, t, api) => {
    const P = [[1978, 10], [1982, 12], [1985, 33], [1989, 50], [1993, 66], [1997, 233], [2000, 1000], [2005, 3800], [2024, 6200]], view = h('div'); let y = 1993; const E = v => 33 * Math.pow(3800 / 33, (v - 1985) / 20), A = v => { let r = P[0][1]; P.forEach(p => { if (p[0] <= v) r = p[1]; }); return r; }, nm = v => v < 1000 ? t('mhz', { n: Math.round(v) }) : t('ghz', { n: v < 1e4 ? (v / 1000).toFixed(1) : Math.round(v / 1000) });
    el.append(slider(t('y'), 1985, 2024, 1, y, v => t('yn', { n: v }), v => { y = +v; draw(1); }).el, view);
    function draw(u) {
      const g = svg(480, 250, { 'aria-label': t('aria') }), X = v => 62 + (v - 1976) / 50 * 410, Y = v => 220 - (Math.log10(v) - 1) / 5 * 206; [[10, '10M'], [100, '100M'], [1e3, '1G'], [1e4, '10G'], [1e5, '100G'], [1e6, '1000G']].forEach(([v, l]) => g.append(gl(62, Y(v), 472, Y(v)), txt(56, Y(v) + 5, l, 'e s mono'))); [1980, 1990, 2000, 2010, 2020].forEach(v => g.append(txt(X(v), 242, String(v), 'm s mono')));
      g.append(line(X(1985), Y(E(1985)), X(2025), Y(E(2025)), 'ln lna dash'), path('M' + P.map(p => X(p[0]).toFixed(1) + ',' + Y(p[1]).toFixed(1)).join('L'), 'ln lnb', { style: 'fill:none;stroke-width:2.4' })); P.forEach(p => g.append(s('circle', { cx: X(p[0]), cy: Y(p[1]), r: 5, class: 'fb' })));
      g.append(line(X(y), 14, X(y), 220, 'ln lns'), s('circle', { cx: X(y), cy: Y(E(y)), r: 7, class: 'fa' }));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('now'), nm(A(y))), rd(t('if'), nm(E(y)))), msg(t(y <= 2005 ? 'm0' : y < 2012 ? 'm1' : 'm2'))); if (!u) return; if (y === 2005) api.done(0); if (y === 2024) api.done(1);
    }
    draw();
  });

  const V = f => .5 + .13 * f, SW = f => 12.6 * V(f) ** 2 * f, LK = f => 12.6 * .6 * V(f), W = f => SW(f) + LK(f), FS = Array.from({ length: 57 }, (_, i) => (4 + i) / 10), BE = Math.min(...FS.map(f => W(f) / f));
  add('cvf', (el, t, api) => {
    let f = 4; const view = h('div'); el.append(slider(t('f'), .4, 6, .1, f, v => t('fn', { n: (+v).toFixed(1) }), v => { f = Math.round(v * 10) / 10; draw(1); }).el, view);
    function draw(u) {
      const g = svg(480, 230, { 'aria-label': t('aria') }), X = v => 44 + v / 6 * 428, Y = v => 200 - v / 140 * 188, w = W(f), e = W(f) / f / BE; [0, 50].forEach(v => g.append(gl(44, Y(v), 472, Y(v)), txt(38, Y(v) + 5, String(v), 'e s mono'))); [1, 2, 3, 4, 5, 6].forEach(v => g.append(txt(X(v), 222, String(v), 'm s mono')));
      const area = (fn, st) => g.append(s('path', { d: `M${X(.4)},${Y(0)}` + FS.map(v => `L${X(v).toFixed(1)},${Y(fn(v)).toFixed(1)}`).join('') + `L${X(6)},${Y(0)}Z`, style: st })); area(W, 'fill:var(--accsoft)'); area(LK, 'fill:var(--bluesoft)'); g.append(path('M' + FS.map(v => X(v).toFixed(1) + ',' + Y(W(v)).toFixed(1)).join('L'), 'ln lna', { style: 'fill:none;stroke-width:2.6' }), line(44, Y(100), 472, Y(100), 'ln lnr dash'), txt(50, Y(100) - 7, t('lim'), 's b r'), line(X(f), 12, X(f), 200, 'ln lns'), s('circle', { cx: X(f), cy: Y(w), r: 8, class: 'fa' }));
      const key = (c, l) => h('span', { style: 'display:inline-flex;align-items:center;gap:6px;margin-right:14px' }, h('i', { style: `width:16px;height:12px;border-radius:3px;background:var(${c});border:1px solid var(--sub)` }), l);
      view.replaceChildren(g, h('p', { class: 'lbl' }, key('--accsoft', t('a')), key('--bluesoft', t('b'))), h('div', { class: 'read' }, rd(t('v'), t('vn', { n: V(f).toFixed(2) })), rd(t('p'), t('pn', { n: Math.round(w) }), w > 100 ? 'ng' : ''), rd(t('e'), t('en', { n: e.toFixed(2) }), e < 1.005 ? 'ok' : '')), msg(t(w > 100 ? 'm3' : e < 1.03 ? 'm1' : f < 1.4 ? 'm0' : 'm2'))); if (!u) return; if (w > 100) api.done(0); if (e < 1.005) api.done(1);
    }
    draw();
  });

  add('dennard', (el, t, api) => {
    let n = 0, v = 0, c = 0; const view = h('div'); el.append(slider(t('g'), 0, 6, 1, 0, x => t('gn', { n: x }), x => { n = +x; draw(1); }).el, row(t('v'), pick([[0, t('v0')], [1, t('v1')]], 0, x => { v = +x; draw(1); }).el), row(t('c'), pick([[0, t('c0')], [1, t('c1')]], 0, x => { c = +x; draw(1); }).el), view);
    function draw(u) {
      const k = Math.SQRT1_2, heat = Math.pow(2 * k * (v ? 1 : k * k) * (c ? 1 : 1 / k), n), on = Math.min(1, 1 / heat), g = svg(480, 210, { 'aria-label': t('aria') }), N = 1 << n, cols = 1 << Math.ceil(n / 2), rows = N / cols, S = 190, lit = Math.round(N * on), H = Math.min(1, Math.log2(Math.max(1, heat)) / 6);
      for (let i = 0; i < N; i++) { const w = S / cols, z = S / rows, a = i < lit; g.append(s('rect', { x: 10 + i % cols * w + 1, y: 10 + (i / cols | 0) * z + 1, width: w - 2, height: z - 2, rx: 2, style: a ? 'fill:var(--acc)' : 'fill:var(--soft);stroke:var(--sub);stroke-width:1' })); }
      g.append(txt(240, 40, t('h'), 's'), s('rect', { x: 240, y: 52, width: 226, height: 24, rx: 6, style: 'fill:var(--soft);stroke:var(--sub)' }), s('rect', { x: 240, y: 52, width: 12 + H * 214, height: 24, rx: 6, style: `fill:var(${heat > 1.1 ? '--ng' : '--ok'})` }), txt(240, 104, t('x', { n: heat < 10 ? heat.toFixed(1) : Math.round(heat) }), 'b xl'), txt(240, 144, t('n'), 's'), txt(240, 172, t('x', { n: N }), 'b xl'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('on'), t('pc', { n: Math.round(on * 100) }), on < .5 ? 'ng' : '')), msg(t(!n ? 's' : !v ? (c ? 'm3' : 'm0') : c ? 'm2' : 'm1'))); if (!u) return; if (!v && !c && n >= 4) api.done(0); if (v && !c && heat > 10) api.done(1); if (n === 6 && v && on > .1) api.done(2);
    }
    draw();
  });
})();
