/* 技術の紹介「救急車を、どこに置くか」 */
(() => {
  const { add, h, s, svg, txt, line, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, m);
  const G = 10, R = 3, J = [];
  for (let y = 0; y < G; y++) { J.push([]); for (let x = 0; x < G; x++) J[y].push(1 + Math.max(0, 9 - (Math.abs(x - 3) + Math.abs(y - 3))) * 3 + Math.max(0, 5 - (Math.abs(x - 8) + Math.abs(y - 7))) * 2); }
  const ZEN = J.flat().reduce((a, b) => a + b, 0), MAX = Math.max(...J.flat());
  const todoku = ky => { let n = 0; for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) if (ky.some(p => Math.abs(x - p[0]) + Math.abs(y - p[1]) <= R)) n += J[y][x]; return n; };
  const donyoku = (k, fix = []) => { const ky = fix.slice(); for (let i = ky.length; i < k; i++) { let best = null, bv = -1; for (let x = 0; x < G; x++) for (let y = 0; y < G; y++) { const v = todoku(ky.concat([[x, y]])); if (v > bv) { bv = v; best = [x, y]; } } ky.push(best); } return ky; };
  const ooijun = k => J.flat().map((v, i) => [v, i % G, (i / G) | 0]).sort((a, b) => b[0] - a[0]).slice(0, k).map(q => [q[1], q[2]]);
  const mannaka = k => [[4, 4], [5, 5], [4, 5], [5, 4], [3, 4], [4, 3]].slice(0, k);
  function grid(t, ky, w) {
    const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria') }), C = 18, X0 = 150;
    for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
      const near = ky.some(p => Math.abs(x - p[0]) + Math.abs(y - p[1]) <= R);
      g.append(s('rect', { x: X0 + x * C, y: 6 + y * C, width: C - 2, height: C - 2, rx: 2, class: near ? 'fg' : 'fs', style: 'opacity:' + (.12 + J[y][x] / MAX * .88).toFixed(2) }));
    }
    ky.forEach(p => g.append(s('circle', { cx: X0 + p[0] * C + 8, cy: 6 + p[1] * C + 8, r: 6, class: 'fr' })));
    g.append(txt(X0, 196, t('zu'), 's'));
    return g;
  }
  add('ambplace', (el, t, api) => {
    let k = 3, mode = 'donyoku', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['mannaka', t('mannaka')], ['ooi', t('ooi')], ['donyoku', t('donyoku')]], mode, v => { mode = v; u = 1; draw(); }).el),
      slider(t('daisuu'), 1, 6, 1, 3, v => v + t('dai'), v => { k = +v; u = 1; draw(); }).el, view);
    function draw() {
      const ky = mode === 'mannaka' ? mannaka(k) : mode === 'ooi' ? ooijun(k) : donyoku(k), wari = todoku(ky) / ZEN;
      view.replaceChildren(grid(t, ky), h('div', { class: 'read' }, rd(t('todoku'), (wari * 100).toFixed(0) + '%', wari > .7 ? 'ok' : 'bad'), rd(t('daisuu2'), k + t('dai'))),
        msg(t(mode === 'mannaka' ? 's_mannaka' : mode === 'ooi' ? 's_ooi' : wari > .7 ? 's_donyoku' : 's_tarinai')));
      view.dataset.v = [mode, k, (wari * 100).toFixed(0)].join(); if (!u) return;
      if (mode === 'donyoku' && wari > .7) api.done(0); if (mode !== 'donyoku' && k === 3 && wari < .6) api.done(1);
    }
    draw();
  });

  add('ambbusy', (el, t, api) => {
    let n = 3, ken = 4, u = 0; const view = h('div'), JIKAN = 1;      /* 1件に1時間 */
    el.append(slider(t('daisuu'), 1, 10, 1, 3, v => v + t('dai'), v => { n = +v; u = 1; draw(); }).el,
      slider(t('ken'), 1, 12, 1, 4, v => v + t('kenji'), v => { ken = +v; u = 1; draw(); }).el, view);
    const erlangB = (a, m) => { let b = 1; for (let i = 1; i <= m; i++) b = a * b / (i + a * b); return b; };
    function draw() {
      const a = ken * JIKAN, p = erlangB(a, n);
      const g = svg(480, 140, { 'data-fit': 1, 'aria-label': t('aria') }), X = q => 24 + (q - 1) / 9 * 420, Y = v => 120 - v * 100;
      let d = ''; for (let q = 1; q <= 10; q++) d += (d ? 'L' : 'M') + X(q).toFixed(1) + ' ' + Y(erlangB(a, q)).toFixed(1);
      g.append(line(24, Y(.05), 456, Y(.05), 'lnr', { style: 'stroke-dasharray:4 3' }), txt(28, Y(.05) - 6, t('gomanzoku'), 's r'),
        s('path', { d, class: 'lnb', style: 'fill:none;stroke-width:2.4' }), line(24, 120, 456, 120, 'ln'),
        s('circle', { cx: X(n), cy: Y(p), r: 6, class: p < .05 ? 'fg' : 'fr' }), txt(24, 136, '1' + t('dai'), 's'), txt(456, 136, '10' + t('dai'), 'e s'), txt(24, 16, t('tate'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('fusagaru'), (p * 100).toFixed(1) + '%', p < .05 ? 'ok' : 'bad'), rd(t('isogashi'), (a * (1 - p) / n * 100).toFixed(0) + '%', a * (1 - p) / n > .8 ? 'bad' : 'ok')),
        msg(t(p < .01 ? 's_yoyuu' : p < .05 ? 's_girigiri' : 's_tarinai2')));
      view.dataset.v = [n, ken, (p * 100).toFixed(1)].join(); if (!u) return;
      if (ken >= 6 && p < .05) api.done(0); if (p > .25) api.done(1);
    }
    draw();
  });

  add('ambmove', (el, t, api) => {
    let shutsudou = 0, tsume = 0, u = 0; const view = h('div'), MOTO = donyoku(4);
    el.append(h('div', { class: 'row' }, pick([['0', t('zenbu')], ['1', t('ichidai')]], '0', v => { shutsudou = +v; u = 1; draw(); }).el,
      pick([['0', t('sonomama')], ['1', t('tsumenaosu')]], '0', v => { tsume = +v; u = 1; draw(); }).el), view);
    function draw() {
      let ky = MOTO;
      if (shutsudou) { const nokori = MOTO.slice(1); ky = tsume ? donyoku(3, [nokori[0]]) : nokori; }
      const wari = todoku(ky) / ZEN;
      view.replaceChildren(grid(t, ky), h('div', { class: 'read' }, rd(t('todoku'), (wari * 100).toFixed(0) + '%', wari > .8 ? 'ok' : 'bad'), rd(t('ugoku'), shutsudou ? (tsume ? t('ari') : t('nashi2')) : '—')),
        msg(t(!shutsudou ? 's_zenbu' : tsume ? 's_tsumeta' : 's_ana')));
      view.dataset.v = [shutsudou, tsume, (wari * 100).toFixed(0)].join(); if (!u) return;
      if (shutsudou && !tsume) api.done(0); if (shutsudou && tsume && wari > .7) api.done(1);
    }
    draw();
  });
})();
