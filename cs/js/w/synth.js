/* 技術紹介「書いた回路が、部品の並びになるまで」 */
(() => {
  const { add, h, svg, txt, box, line, btn, slider, pick } = window.CS;

  add('tsukaimawashi', (el, t, api) => {
    let n = 1, job = 16, u = 0;
    const out = h('div');
    const pk = pick([[1, t('p1')], [2, t('p2')], [4, t('p4')], [8, t('p8')], [16, t('p16')]], 1, v => { n = v; u = 1; draw(); });
    const sl = slider(t('shigoto'), 4, 16, 4, 16, v => t('kai').replace('N', v), v => { job = v; u = 1; draw(); });
    el.append(pk.el, sl.el, out);

    function draw() {
      const use = Math.min(n, job);
      const cyc = Math.ceil(job / use);
      const ns = cyc * 2;
      const g = svg(480, 192, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 20, t('jiku'), 's'));
      const rows = [[t('menseki'), use, 16, 'bxa'], [t('kurokku'), cyc, 16, 'bxb'], [t('jikan'), ns, 32, 'bxk']];
      rows.forEach((r, i) => {
        const y = 36 + i * 42;
        g.append(txt(20, y + 14, r[0], 's'));
        g.append(box(140, y, Math.max(3, 300 * r[1] / r[2]), 20, r[3], 3));
        g.append(txt(452, y + 14, i === 2 ? r[1] + ' ns' : String(r[1]), 's e'));
      });
      const key = use === 1 ? 'h1' : use >= job ? 'hzen' : 'hchu';
      g.append(txt(20, 180, t(key), 's ac'));
      out.replaceChildren(g, h('p', { class: 'note' }, t('s_' + (use === 1 ? '1' : use >= job ? 'zen' : 'chu'))));
      if (!u) return;
      if (use === 1 && job >= 8) api.done(0);
      if (use >= job) api.done(1);
    }
    draw();
  });

  add('kudou', (el, t, api) => {
    let d = 1, u = 0;
    const out = h('div');
    const sl = slider(t('chikara'), 1, 16, 1, 1, v => v + ' 倍', v => { d = v; u = 1; draw(); });
    el.append(sl.el, out);
    const own = x => 20 + 300 / x, prev = x => 20 + 15 * x;
    let best = 1; for (let x = 1; x <= 16; x++) if (own(x) + prev(x) < own(best) + prev(best)) best = x;

    function draw() {
      const a = own(d), b = prev(d), s = a + b;
      const lo = own(best) + prev(best), ok = s <= lo + 5;
      const g = svg(480, 196, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 20, t('jiku2'), 's'));
      const rows = [[t('jibun'), a, 'bxa'], [t('maedan'), b, 'bxb'], [t('goukei'), s, 'bxk']];
      rows.forEach((r, i) => {
        const y = 36 + i * 40;
        g.append(txt(20, y + 14, r[0], 's'));
        g.append(box(150, y, Math.max(3, 260 * r[1] / 360), 20, r[2], 3));
        g.append(txt(452, y + 14, Math.round(r[1]) + ' ps', 's e'));
      });
      g.append(line(150, 166, 410, 166, 'ln'));
      for (let x = 1; x <= 16; x++) {
        const px = 150 + 260 * (x - 1) / 15, v = own(x) + prev(x);
        g.append(box(px - 2, 166 - 1 - Math.round(22 * (360 - v) / 200), 4, 4, x === d ? 'bxa' : own(x) + prev(x) <= lo + 5 ? 'bxg' : 'bxs', 2));
      }
      g.append(txt(20, 170, t('curve'), 's g'));
      g.append(txt(20, 190, ok ? t('hbest') : d < best ? t('hsmall') : t('hbig'), 's ac'));
      out.replaceChildren(g, h('p', { class: 'note' }, t('s_' + (ok ? 'best' : d < best ? 'small' : 'big'))));
      if (!u) return;
      if (d >= best + 4) api.done(0);
      if (ok) api.done(1);
    }
    draw();
  });

  add('shuusoku', (el, t, api) => {
    let cyc = 20, st = 0, u = 0;
    const out = h('div');
    const need = () => cyc >= 26 ? 0 : cyc >= 20 ? 1 : cyc >= 16 ? 2 : cyc >= 13 ? 4 : 99;
    const sl = slider(t('seiyaku'), 10, 30, 1, 20, v => (v / 10).toFixed(1) + ' ns', v => { cyc = v; st = 0; u = 1; draw(); });
    const b1 = btn(t('susumu'), () => { st = Math.min(st + 1, 6); u = 1; draw(); });
    const b2 = btn(t('saigo'), () => { st = 6; u = 1; draw(); });
    const b3 = btn(t('hajime'), () => { st = 0; u = 1; draw(); });
    el.append(sl.el, h('div', { class: 'row' }, b1, b2, b3), out);

    const names = ['n0', 'n1', 'n2', 'n3', 'n4', 'n5', 'n6'];
    function draw() {
      const nd = need();
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 20, t('jiku3'), 's'));
      for (let i = 0; i < 7; i++) {
        const y = 30 + i * 22;
        const on = i <= st;
        g.append(box(20, y, 300, 18, on ? (i === st ? 'bxa' : 'bxs') : 'bx', 3));
        g.append(txt(28, y + 13, t(names[i]), 's'));
      }
      const mitsu = 14, jissoku = 14 + 6;
      g.append(txt(340, 48, t('mitsumori'), 's'));
      g.append(txt(452, 48, (mitsu / 10).toFixed(1) + ' ns', 's e ac'));
      if (st >= 2) {
        g.append(txt(340, 70, t('jissoku'), 's'));
        g.append(txt(452, 70, (jissoku / 10).toFixed(1) + ' ns', 's e r'));
      }
      g.append(txt(340, 100, t('kaisuu'), 's'));
      g.append(txt(452, 100, nd === 99 ? t('mugen') : nd + ' 回', 's e'));
      const key = nd === 99 ? 'hmugen' : nd === 0 ? 'hraku' : 'hkibishii';
      g.append(txt(20, 194, t(key), 's ac'));
      out.replaceChildren(g, h('p', { class: 'note' }, t('s_' + (nd === 99 ? 'mugen' : nd === 0 ? 'raku' : 'kibishii'))));
      if (!u) return;
      if (st >= 2) api.done(0);
      if (nd === 99) api.done(1);
    }
    draw();
  });
})();
