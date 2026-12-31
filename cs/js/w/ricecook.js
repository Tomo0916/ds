/* 技術の紹介「炊飯器の頭脳」 */
(() => {
  const { add, h, s, svg, txt, line, path, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, m);
  /* 練習用：1合＝米150g（比熱1.6）＋水200g、釜500J/K、効いている火力320W */
  const cap = n => n * (150 * 1.6 + 200 * 4.19) + 500, sec = (n, a, b) => cap(n) * (b - a) / 320;
  const mmss = (t, x) => x >= 60 ? t('fun', { m: Math.floor(Math.round(x) / 60), s: Math.round(x) % 60 }) : t('byo', { n: Math.round(x) });

  add('ricup', (el, t, api) => {
    let w = 10; const view = h('div'), seen = {}; el.append(slider(t('mizu'), 2, 20, 1, w, x => t('hai', { n: (x / 10).toFixed(1) }), x => { w = +x; draw(1); }).el, view);
    function draw(u) {
      const up = 3, ev = w / 10 * 20, off = up + ev, g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria') }), X = m => 44 + m / 50 * 426, Y = T => 160 - (T - 20) / 130 * 142; [20, 60, 100, 140].forEach(T => g.append(line(44, Y(T), 470, Y(T), T === 100 ? 'ln dash' : 'ln', T === 100 ? {} : { style: 'opacity:.25' }), txt(40, Y(T) + 4, String(T), 'e s'))); [0, 10, 20, 30, 40, 50].forEach(m => g.append(txt(X(m), 176, String(m), m === 50 ? 'e s' : 'm s'))); g.append(txt(4, 10, '℃', 's'), txt(470, 194, t('fun2'), 'e s'), path(`M${X(0)} ${Y(20)}L${X(up)} ${Y(100)}L${X(off)} ${Y(100)}L${X(off + 1.2)} ${Y(130)}L${X(Math.min(50, off + 8))} ${Y(100)}`, 'lna', { 'stroke-width': 3, fill: 'none' }), s('circle', { cx: X(off + 1.2), cy: Y(130), r: 6, class: 'fr' }), txt(X(off + 1.2) + (off > 38 ? -10 : 10), Y(130) - 4, t('kiru'), off > 38 ? 'e s' : 's'));
      const st = ev < 16 ? 'kata' : ev > 25 ? 'koge' : 'yoi'; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('nieru'), t('funn', { n: Math.round(ev) })), rd(t('gohan'), t(st), st === 'yoi' ? 'ok' : 'bad')), msg(t('s_' + st))); view.dataset.v = [w, ev, st].join(); if (!u) return; if (st === 'yoi') api.done(0); if (st !== 'yoi') { seen[st] = 1; if (seen.kata && seen.koge) api.done(1); }
    }
    draw();
  });

  add('ritime', (el, t, api) => {
    let n = 3, T0 = 20, r = rng(9), q = 0, hid = 0; const view = h('div'), did = {}; const sn = slider(t('ryo'), 1, 5.5, .5, n, x => t('gou', { n: x }), x => { n = +x; draw(1); }), row = h('div'); el.append(slider(t('ondo'), 5, 30, 5, T0, x => x + '℃', x => { T0 = +x; draw(1); }).el, h('div', { class: 'row' }, pick([[0, t('miru')], [1, t('ateru')]], 0, v => { hid = +v; q = 0; if (hid) hidn = pickn(); draw(1); }).el), row, view); let hidn = 2, ans = null; const pickn = () => { ans = null; return [1, 2, 3, 4, 5][r() * 5 | 0]; };
    function draw(u) {
      row.replaceChildren(...(hid ? [h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('nango')), ...[1, 2, 3, 4, 5].map(k => btn(t('gou', { n: k }), () => { if (ans === null) { ans = k; if (k === hidn) { q++; if (q >= 2) api.done(1); } else q = 0; } draw(1); }))), ...(ans === null ? [] : [h('div', { class: 'row' }, btn(t('tugi'), () => { hidn = pickn(); draw(1); }, 'pri'))])] : [sn.el]));
      const m = hid ? hidn : n, a = sec(m, T0, 100), b = sec(m, 70, 80), g = svg(480, 196, { 'data-fit': 1, 'aria-label': t('aria') }), X = x => 44 + x / 1950 * 426, Y = T => 160 - T / 110 * 146, tt = T => sec(m, T0, T); [0, 50, 100].forEach(T => g.append(line(44, Y(T), 470, Y(T), 'ln', { style: 'opacity:.25' }), txt(40, Y(T) + 4, String(T), 'e s'))); [0, 5, 10, 15, 20, 25, 30].forEach(k => g.append(txt(X(k * 60), 176, String(k), 'm s'))); g.append(txt(4, 10, '℃', 's'), txt(470, 194, t('fun2'), 'e s')); g.append(s('rect', { x: X(tt(70)), y: 14, width: Math.max(2, X(tt(80)) - X(tt(70))), height: 146, class: 'fa', style: 'opacity:.3' }), path(`M${X(0)} ${Y(T0)}L${X(a)} ${Y(100)}L${X(1950)} ${Y(100)}`, 'lnb', { 'stroke-width': 3, fill: 'none' }));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('zenbu'), mmss(t, a)), rd(t('naka'), mmss(t, b), 'ok')), msg(hid ? t(ans === null ? 's_toi' : ans === hidn ? 's_ata' : 's_hazu', { n: hidn }) : t('s_miru'))); view.dataset.v = [m, T0, Math.round(a), Math.round(b), ans].join(); if (!u || hid) return; (did[n] ??= {})[T0] = 1; if (Object.values(did).some(o => { const k = Object.keys(o).map(Number); return Math.max(...k) - Math.min(...k) >= 20; })) api.done(0);
    }
    draw();
  });

  /* ファジィ：70→80度の時間から、少なめ・ふつう・多め */
  const tri = x => { const up = (a, b) => Math.max(0, Math.min(1, (x - a) / (b - a))); return [1 - up(60, 110), Math.min(up(60, 110), 1 - up(130, 190)), up(130, 190)]; }, OUT = [90, 190, 330];
  add('rifuzzy', (el, t, api) => {
    let x = 118, m = 0; const view = h('div'); const seen = {}; el.append(slider(t('jikan'), 40, 220, 1, x, v => t('byo', { n: v }), v => { x = +v; draw(1); }).el, h('div', { class: 'row' }, pick([[0, t('kukkiri')], [1, t('aimai')]], m, v => { m = +v; draw(1); }).el), view);
    const cr = v => v < 120 ? v < 85 ? [1, 0, 0] : [0, 1, 0] : v < 160 ? [0, 1, 0] : [0, 0, 1], of = v => { const w = m ? tri(v) : cr(v); return w.reduce((q, k, i) => q + k * OUT[i], 0) / w.reduce((a, b) => a + b, 0); };
    function draw(u) {
      const g = svg(480, 262, { 'data-fit': 1, 'aria-label': t('aria') }), X = v => 44 + (v - 40) / 180 * 426, Y1 = v => 92 - v * 66, Y2 = p => 232 - p / 360 * 104; ['lnb', 'lng', 'lna'].forEach((c, i) => { let d = ''; for (let v = 40; v <= 220; v++) d += (d ? 'L' : 'M') + X(v).toFixed(1) + ' ' + Y1((m ? tri(v) : cr(v))[i]).toFixed(1); g.append(path(d, c, { 'stroke-width': 2.5, fill: 'none' })); }); g.append(txt(X(42), 14, t('sukuna'), 's'), txt(X(118), 14, t('futu'), 'm s'), txt(470, 14, t('oome'), 'e s'), txt(40, Y1(1) + 4, '1', 'e s'), txt(40, Y1(0) + 4, '0', 'e s')); let d = ''; for (let v = 40; v <= 220; v++) d += (d ? 'L' : 'M') + X(v).toFixed(1) + ' ' + Y2(of(v)).toFixed(1); g.append(txt(44, 118, t('hi'), 's'), line(44, 232, 470, 232, 'ln'), path(d, 'lnr', { 'stroke-width': 3, fill: 'none' }), line(X(x), 22, X(x), 232, 'ln dash'), s('circle', { cx: X(x), cy: Y2(of(x)), r: 6, class: 'fr' }), txt(470, 252, t('yoko'), 'e s'));
      const w = m ? tri(x) : cr(x), st = Math.abs(of(x + 1) - of(x)); view.replaceChildren(g, h('div', { class: 'read' }, rd(t('sukuna'), Math.round(w[0] * 100) + '%'), rd(t('futu'), Math.round(w[1] * 100) + '%'), rd(t('oome'), Math.round(w[2] * 100) + '%'), rd(t('hi'), t('watt', { n: Math.round(of(x)) }))), msg(t(m ? w.filter(k => k > 0).length > 1 ? 's_mazaru' : 's_hitotu' : st > 50 ? 's_tobu' : 's_kukkiri'))); view.dataset.v = [m, x, Math.round(of(x)), Math.round(st)].join(); if (!u) return; if (!m && st > 50) api.done(0); if (m && w.filter(k => k >= .2).length > 1) api.done(1);
    }
    draw();
  });

  add('ricook', (el, t, api) => {
    /* 沸騰してから12分。とばす水は1合あたり20g。火力は、固定か、量に合わせるか */
    let n = 3, auto = 0; const view = h('div'), ok = {}; el.append(slider(t('ryo'), .5, 5.5, .5, n, x => t('gou', { n: x }), x => { n = +x; draw(1); }).el, h('div', { class: 'row' }, pick([[0, t('kotei')], [1, t('awase')]], 0, v => { auto = +v; draw(1); }).el), view);
    function draw(u) {
      const a = sec(n, 20, 60) / 60, soak = 12, b = sec(n, 60, 100) / 60, P = auto ? 62.7 * n : 188, E = P * 720 / 2257, need = 20 * n, r = E / need, T1 = a + soak + b, T2 = T1 + 12, T3 = T2 + 10, g = svg(480, 206, { 'data-fit': 1, 'aria-label': t('aria') }), X = m => 44 + m / 62 * 426, Y = T => 150 - (T - 10) / 110 * 132; [20, 60, 100].forEach(T => g.append(txt(40, Y(T) + 4, String(T), 'e s'), line(44, Y(T), 470, Y(T), 'ln', { style: 'opacity:.25' }))); [[0, a + soak, 'fb', 'yo'], [a + soak, T1, 'fa', 'wa'], [T1, T2, 'fr', 'ta'], [T2, T3, 'fg', 'mu']].forEach(([p, q, c, k]) => g.append(s('rect', { x: X(p), y: 156, width: X(q) - X(p) - 1, height: 20, rx: 3, class: c, style: 'opacity:.55' }), txt((X(p) + X(q)) / 2, 191, t(k), 'm s'))); g.append(path(`M${X(0)} ${Y(20)}L${X(a)} ${Y(60)}L${X(a + soak)} ${Y(60)}L${X(T1)} ${Y(100)}L${X(T2)} ${Y(100)}` + (r > 1.4 ? `L${X(T2 + .6)} ${Y(118)}` : '') + `L${X(T3)} ${Y(98)}`, 'ln', { 'stroke-width': 3, fill: 'none' }), txt(4, 12, '℃', 's'), txt(470, 204, t('zen', { n: Math.round(T3) }), 'e s'));
      const k = r > 1.4 ? 'koge' : r < .72 ? 'mizu' : 'yoi'; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('tobasu'), t('gr', { n: Math.round(E) })), rd(t('hituyo'), t('gr', { n: Math.round(need) })), rd(t('dekiba'), t(k), k === 'yoi' ? 'ok' : 'bad')), msg(t('s_' + k + (k === 'yoi' && auto ? '2' : '')))); view.dataset.v = [n, auto, Math.round(E), need, k].join(); if (!u) return; if (!auto) { ok[k] = 1; if (ok.koge && ok.mizu) api.done(0); } else { ok['a' + n] = 1; if ((ok['a0.5'] || ok.a1) && (ok.a5 || ok['a5.5'])) api.done(1); }
    }
    draw();
  });
})();
