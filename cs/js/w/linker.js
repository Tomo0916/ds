/* 講座「ばらばらに作って、つなぐ：リンカ」 */
(() => {
  const { add, h, s, svg, txt, line, slider, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = (m, c) => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, c ? h('b', { class: c }, m) : m);
  const tog = (lab, on, f) => { const b = btn(lab, f, on ? 'on' : ''); b.setAttribute('aria-pressed', String(on)); return b; };

  add('symresolve', (el, t, api) => {
    const F = { main: { d: ['main'], n: ['add', 'show'] }, calc: { d: ['add', 'mul'], n: [] }, view: { d: ['show'], n: ['round'] }, math: { d: ['round'], n: [] }, old: { d: ['add'], n: [] } }, K = Object.keys(F), on = { main: 1 }; let seen = {}; const row = h('div', { class: 'row' }), view = h('div'); el.append(row, view);
    function draw(u) {
      row.replaceChildren(...K.map((k, i) => tog(k + '.o', !!on[k], () => { on[k] = !on[k]; draw(1); row.children[i].focus(); }))); const U = K.filter(k => on[k]), def = {}, need = new Set(); U.forEach(k => { F[k].d.forEach(x => { (def[x] = def[x] || []).push(k); }); F[k].n.forEach(x => need.add(x)); }); const und = [...need].filter(x => !def[x]), dup = Object.keys(def).filter(x => def[x].length > 1), ok = U.length && on.main && !und.length && !dup.length;
      const g = svg(480, Math.max(60, U.length * 58 + 8), { 'data-fit': 1, 'aria-label': t('aria', { u: und.join('、') || t('none') }) }); if (!U.length) g.append(txt(240, 34, t('emp'), 'm s')); U.forEach((k, i) => { const y = 6 + i * 58; g.append(s('rect', { x: 4, y, width: 472, height: 50, rx: 8, class: 'bx' }), txt(14, y + 30, k + '.o', 'b')); let x = 100; F[k].d.forEach(n => { const w = 34 + n.length * 9; g.append(s('rect', { x, y: y + 11, width: w, height: 28, rx: 6, class: dup.includes(n) ? 'bxr' : 'bxg' }), txt(x + w / 2, y + 30, '●' + n, 'm s')); x += w + 8; }); x = 290; F[k].n.forEach(n => { const w = 34 + n.length * 9; g.append(s('rect', { x, y: y + 11, width: w, height: 28, rx: 6, class: def[n] ? 'bxb' : 'bxr', ...(def[n] ? {} : { 'stroke-dasharray': '5 4' }) }), txt(x + w / 2, y + 30, '？' + n, 'm s')); x += w + 8; }); });
      view.replaceChildren(g, h('pre', { style: 'min-height:4.2em;white-space:pre-wrap' }, !on.main ? 'undefined reference to `main\'' : [...und.map(x => `undefined reference to \`${x}'`), ...dup.map(x => `multiple definition of \`${x}'`)].join('\n') || t('okk')), msg(t(!on.main ? 's0' : dup.length ? 's2' : und.length ? 's1' : 's3', { n: und[0] || dup[0] || '' }), ok ? 'ok' : 'ng')); if (!u) return; if (dup.length) api.done(1); if (ok) api.done(0);
    }
    draw();
  });

  add('relocate', (el, t, api) => {
    /* main 0x34バイト、add 0x18、show 0x40。call は main の 0x12（次の命令は 0x17） */
    const SZ = { main: 0x40, calc: 0x20, view: 0x50 }; let ord = ['main', 'calc', 'view'], base = 0x1140, seen = {}; const view = h('div'), hx = (v, n) => (v >>> 0).toString(16).padStart(n, '0'), le = v => [0, 8, 16, 24].map(k => hx((v >> k) & 255, 2)).join(' '); el.append(h('div', { class: 'row' }, ...['main', 'calc', 'view'].map(k => btn(t('up', { n: k }), () => { ord = [k, ...ord.filter(x => x !== k)]; draw(1); }, 'sm'))), slider(t('base'), 0x1000, 0x2000, 0x40, base, v => hx(+v, 4), v => { base = +v; draw(1); }).el, view);
    function draw(u) {
      const A = {}; let a = base; ord.forEach(k => { A[k] = a; a += SZ[k]; }); const nx = A.main + 0x17, d = A.calc - nx, g = svg(480, 206, { 'data-fit': 1, 'aria-label': t('aria', { d }) }); let y = 8; const Y = {}; ord.forEach(k => { const H = SZ[k] * .95 + 6; Y[k] = [y, H]; g.append(s('rect', { x: 96, y, width: 190, height: H, class: k === 'main' ? 'bxa' : k === 'calc' ? 'bxb' : 'bx' }), txt(88, y + 14, hx(A[k], 4), 'e s mono'), txt(276, y + 18, k + '.o', 'e s')); y += H + 2; });
      const cy = Y.main[0] + 30, ty = Y.calc[0] + 3; g.append(txt(104, cy + 5, 'call add', 'mono s'), txt(104, Y.calc[0] + 18, 'add:', 'mono s'), s('path', { d: `M286 ${cy}C370 ${cy} 370 ${ty + 8} 290 ${ty + 8}`, class: 'ln lna', style: 'fill:none;stroke-width:2.5' }), s('path', { d: `M298 ${ty + 2}L288 ${ty + 8}L298 ${ty + 14}`, class: 'ln lna', style: 'fill:none;stroke-width:2.5' }), txt(360, (cy + ty) / 2 + 8, (d >= 0 ? '+' : '−') + Math.abs(d), 'b'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('before'), 'e8 00 00 00 00'), rd(t('after'), 'e8 ' + le(d))), msg(t(d < 0 ? 's1' : 's0', { n: hx(nx, 4), a: hx(A.calc, 4), d: Math.abs(d) }))); if (!u) return; seen[ord.join()] = 1; if (d < 0) api.done(0); if (seen.b !== undefined && seen.b !== base && seen.o === ord.join()) api.done(1); seen.b = base; seen.o = ord.join();
    }
    draw();
  });

  add('sharelib', (el, t, api) => {
    let n = 40, dyn = false, bug = false, fixed = 0, seen = {}; const LIB = 800, APP = 16, view = h('div'), ctl = h('div', { class: 'row' }); el.append(h('div', { class: 'row' }, pick([['0', t('m0')], ['1', t('m1')]], '0', v => { dyn = v === '1'; bug = false; fixed = 0; draw(1); }).el), slider(t('n'), 1, 100, 1, n, v => t('ko', { n: v }), v => { n = +v; fixed = 0; draw(1); }).el, ctl, view);
    function draw(u) {
      ctl.replaceChildren(bug ? btn(dyn ? t('fixd') : t('fixs'), () => { fixed = dyn ? n : Math.min(n, fixed + 1); if (fixed >= n) { seen[dyn ? 'd' : 's'] = 1; } if (dyn) api.done(1); else if (fixed >= 3) api.done(0); draw(); (ctl.querySelector('button') || {}).focus?.(); }, 'primary') : btn(t('bug'), () => { bug = true; fixed = 0; draw(); ctl.querySelector('button').focus(); }, 'primary')); const tot = dyn ? n * APP + 2100 : n * (LIB - 16 + APP), g = svg(480, 176, { 'data-fit': 1, 'aria-label': t('aria', { n: n - fixed }) }), left = bug ? n - fixed : 0;
      for (let i = 0; i < n; i++) { const x = 8 + i % 25 * 18.6, y = 6 + Math.floor(i / 25) * 27, bad = bug && i >= fixed; g.append(s('rect', { x, y, width: 15, height: 9, rx: 2, class: 'fb' })); if (!dyn) g.append(s('rect', { x, y: y + 9, width: 15, height: 13, rx: 2, class: bad ? 'fr' : 'fg' })); } if (dyn) { g.append(s('rect', { x: 120, y: 124, width: 240, height: 34, rx: 8, class: bug && fixed < n ? 'bxr' : 'bxg' }), txt(240, 146, t('lib1'), 'm s')); } else g.append(txt(8, 146, t('lg'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('size'), tot >= 1000 ? (tot / 1000).toFixed(1) + ' MB' : tot + ' KB'), rd(t('bad'), t('ko', { n: left }), left ? 'ng' : 'ok')), msg(t(!bug ? (dyn ? 'd0' : 's0') : left ? (dyn ? 'd1' : 's1') : dyn ? 'd2' : 's2', { n: left }), bug ? (left ? 'ng' : 'ok') : ''));
    }
    draw();
  });
})();
