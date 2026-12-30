/* 技術の紹介「AIモデルの量子化」 */
(() => {
  const { add, h, svg, s, txt, box, line, slider, btn, rng } = window.CS;
  add('bf16', (el, t) => {
    const g = svg(480, 196, { 'aria-label': `${t('f32')} / ${t('bf')} / ${t('f16')}` });
    const u = 14.95, row = (y, name, e, m) => {
      g.append(txt(0, y, name, 'b'));
      let x = 0;
      for (const [n, c, l] of [[1, 'bxk', ''], [e, 'bxa', t('e')], [m, 'bxb', t('m')]]) { g.append(box(x, y + 8, n * u - 2, 28, c, 4)); if (l) g.append(txt(x + n * u / 2 - 1, y + 27, n >= 7 || e === 8 ? `${l} ${n}` : `${l} ${n}`, 'm s')); x += n * u; }
    };
    row(16, t('f32'), 8, 23); row(84, t('bf'), 8, 7); row(152, t('f16'), 5, 10);
    g.append(txt(16 * u + 14, 111, `${t('s')} 1 + ${t('e')} 8 + ${t('m')} 7 = 16`, 's'), txt(16 * u + 14, 179, `${t('s')} 1 + ${t('e')} 5 + ${t('m')} 10 = 16`, 's'));
    el.append(g);
  });
  add('quant', (el, t, api) => {
    const N = 24, r = rng(303), nz = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
    const base = Array.from({ length: N }, () => Math.max(-1, Math.min(1, nz() * .38))), inp = Array.from({ length: N }, () => +(r() * 2 - 1).toFixed(2));
    let b = 8, out = false, grp = false; const seen = new Set(), view = h('div');
    const ck = (k, f) => { const i = h('input', { type: 'checkbox', onchange: () => { f(i.checked); draw(true); } }); return h('label', { class: 'sl', style: 'grid-template-columns:auto 1fr' }, i, t(k)); };
    el.append(slider(t('bits'), 2, 8, 1, b, v => String(v), v => { b = v; draw(true); }).el, ck('out', v => { out = v; }), ck('grp', v => { grp = v; }), view);
    function draw(u) {
      const w = base.slice(); if (out) w[13] = 3.2;
      const q = 2 ** (b - 1) - 1, G = grp ? 8 : N, sc = [];
      for (let i = 0; i < N; i += G) sc.push(Math.max(...w.slice(i, i + G).map(Math.abs)) / q);
      const back = w.map((x, i) => Math.round(x / sc[Math.floor(i / G)]) * sc[Math.floor(i / G)]);
      const err = w.reduce((a, x, i) => a + Math.abs(x - back[i]), 0) / N, dot = v => v.reduce((a, x, i) => a + x * inp[i], 0);
      const top = out ? 3.4 : 1.1, H = 260, Y = v => H / 2 - v / top * (H / 2 - 8), X = i => 16 + i * 19.4, g = svg(480, H, { 'aria-label': t('err') + ' ' + err.toFixed(3) });
      sc.forEach((c, k) => { const x0 = X(k * G) - 9, x1 = X((k + 1) * G - 1) + 9; if (q <= 31) for (let n = -q; n <= q; n++) if (Math.abs(n * c) <= top) g.append(line(x0, Y(n * c), x1, Y(n * c), 'lns')); if (k) g.append(line(x0 - .5, 0, x0 - .5, H, 'ln dash')); });
      if (q > 31) g.append(s('rect', { x: 5, y: 4, width: 470, height: H - 8, class: 'fx', rx: 6 }));
      w.forEach((x, i) => g.append(line(X(i), Y(x), X(i), Y(back[i]), 'lnr'), s('circle', { cx: X(i), cy: Y(x), r: 4.5, class: 'fk' }), s('rect', { x: X(i) - 5, y: Y(back[i]) - 1.5, width: 10, height: 3, class: 'fr' })));
      const bytes = N * b / 8 + sc.length * 4;
      view.replaceChildren(g, h('p', { class: 'read' }, h('span', {}, t('err'), h('b', {}, err.toFixed(3))), h('span', {}, t('scale'), h('b', {}, sc.map(c => c.toFixed(3)).join(' / ')))), h('p', { class: 'msg' }, t('sum', { a: dot(w).toFixed(2), b: dot(back).toFixed(2) }).replace(/-/g, '−')), h('p', { class: 'lbl' }, t('size', { n: bytes })));
      if (!u) return; seen.add(b); if (b === 2 && !out) api.done(0); if (b === 4 && out && !grp) api.done(1); if (b === 4 && out && grp) api.done(2);
    }
    draw();
  });
})();

/* どの機械に入るか、どれくらい速いか */
(() => {
  const { add, h, s, svg, txt, line, path, pick, slider, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, m);
  add('modelfit', (el, t, api) => {
    const PN = [10, 30, 80, 140, 320, 700, 4050], BT = [32, 16, 8, 4], DV = [['d0', 6, 60], ['d1', 12, 100], ['d2', 22, 1000], ['d3', 76, 3000]]; let i = 2, b = 1; const view = h('div');
    el.append(slider(t('p'), 0, 6, 1, i, v => t('pk', { n: PN[v] }), v => { i = v; draw(); }).el, h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('b')), pick(BT.map((x, k) => [k, t('bit', { n: x })]), 1, v => { b = v; draw(); }).el), view);
    function draw() {
      const gb = PN[i] / 10 * BT[b] / 8, ok = DV.map(d => gb <= d[1]), S = svg(480, 196, { 'aria-label': t('aria') }), W = v => Math.max(3, Math.min(1, Math.log10(v + 1) / Math.log10(200)) * 300); S.append(line(130 + W(gb), 4, 130 + W(gb), 172, 'ln lna'), txt(Math.min(440, Math.max(130, 130 + W(gb))), 192, t('gb', { n: gb >= 10 ? Math.round(gb) : gb.toFixed(1) }), 'm s b')); DV.forEach((d, k) => { const y = 6 + k * 42; S.append(txt(4, y + 21, t(d[0]), 's b'), s('rect', { x: 130, y: y + 3, width: W(d[1]), height: 28, rx: 5, style: `fill:var(${ok[k] ? '--okbg' : '--ngbg'});stroke:var(${ok[k] ? '--ok' : '--ng'})` }), txt(138, y + 22, ok[k] ? t('sp', { n: d[2] / gb >= 10 ? Math.round(d[2] / gb) : (d[2] / gb).toFixed(1) }) : t('no'), 's')); });
      if (PN[i] === 80 && b === 3) api.done(0); if (PN[i] === 700 && ok[3]) api.done(1);
      view.replaceChildren(h('div', { class: 'read' }, rd(t('sz'), t('gb', { n: gb >= 10 ? Math.round(gb) : gb.toFixed(1) })), rd(t('fit'), `${ok.filter(Boolean).length} / 4`, ok.some(Boolean) ? 'ok' : 'ng')), S, msg(t(!ok.some(Boolean) ? 's2' : b === 3 ? 's1' : 's0')));
    }
    draw();
  });
})();
