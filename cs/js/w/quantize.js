/* 技術の紹介「AIモデルの量子化」 */
(() => {
  const { add, h, svg, s, txt, box, line, slider, btn, rng } = window.CS;
  add('bf16', (el, t) => {
    const g = svg(720, 196, { 'aria-label': `${t('f32')} / ${t('bf')} / ${t('f16')}` });
    const u = 16.4, row = (y, name, e, m) => {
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
      const top = out ? 3.4 : 1.1, H = 260, Y = v => H / 2 - v / top * (H / 2 - 8), X = i => 24 + i * 29, g = svg(720, H, { 'aria-label': t('err') + ' ' + err.toFixed(3) });
      sc.forEach((c, k) => { const x0 = X(k * G) - 14, x1 = X((k + 1) * G - 1) + 14; if (q <= 31) for (let n = -q; n <= q; n++) if (Math.abs(n * c) <= top) g.append(line(x0, Y(n * c), x1, Y(n * c), 'lns')); if (k) g.append(line(x0 - .5, 0, x0 - .5, H, 'ln dash')); });
      if (q > 31) g.append(s('rect', { x: 10, y: 4, width: 696, height: H - 8, class: 'fx', rx: 6 }));
      w.forEach((x, i) => g.append(line(X(i), Y(x), X(i), Y(back[i]), 'lnr'), s('circle', { cx: X(i), cy: Y(x), r: 4.5, class: 'fk' }), s('rect', { x: X(i) - 6, y: Y(back[i]) - 1.5, width: 12, height: 3, class: 'fr' })));
      const bytes = N * b / 8 + sc.length * 4;
      view.replaceChildren(g, h('p', { class: 'read' }, h('span', {}, t('err'), h('b', {}, err.toFixed(3))), h('span', {}, t('scale'), h('b', {}, sc.map(c => c.toFixed(3)).join(' / ')))), h('p', { class: 'msg' }, t('sum', { a: dot(w).toFixed(2), b: dot(back).toFixed(2) }).replace(/-/g, '−')), h('p', { class: 'lbl' }, t('size', { n: bytes })));
      if (!u) return; seen.add(b); if (b === 2 && !out) api.done(0); if (b === 4 && out && !grp) api.done(1); if (b === 4 && out && grp) api.done(2);
    }
    draw();
  });
})();
