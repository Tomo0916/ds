/* 理由を聞く：かくして調べる、タクシー代の分け方、家賃の内わけ、あと少し */
(() => {
  const { h, s, svg, txt, box, line, btn, slider, pick, rng } = window.CS;
  const read = (l, v) => h('span', { class: 'read' }, l, h('b', { class: 'mono' }, v));

  /* 1. かくすと、答えが変わる所 */
  window.CS.add('snowdog', (el, t, api) => {
    const W = 12, H = 8, BODY = ['............', '..#.#.......', '..###.......', '..####......', '...#######..', '...#######..', '...#.#.#.#..', '............'];
    let ph = 0, hid = new Set(), heat = null; const view = h('div');
    const cell = (x, y) => BODY[y][x] === '#' ? 'b' : (ph === 2 ? 'g' : 's');                     /* 0:おおかみ+雪 1:犬+雪 2:おおかみ+草 */
    const p = hd => { let z = -3.1; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { if (hd.has(y * W + x)) continue; const c = cell(x, y); if (c === 's') z += y > 4 ? .2 : .03; if (c === 'b' && y < 3) z += ph === 1 ? -.05 : .12; } return 1 / (1 + Math.exp(-z)); };
    function draw() {
      const v = svg(480, 296, { 'aria-label': t('aria'), 'data-fit': 1 }), q = 36, base = p(new Set());
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const i = y * W + x, c = cell(x, y), col = c === 'b' ? (ph === 1 ? '#8a5a34' : '#7d828c') : c === 's' ? (y > 4 ? '#f1f5fb' : '#dfe8f4') : (y > 4 ? '#5d8f45' : '#8fb8d8'); const g = s('rect', { x: 24 + x * q, y: 4 + y * q, width: q - 1, height: q - 1, style: `fill:${hid.has(i) ? '#6d6a75' : col};cursor:pointer`, 'data-hit': 1, tabindex: 0, role: 'button', 'aria-label': t('masu', { x: x + 1, y: y + 1 }) });
        const f = () => { heat = null; const off = hid.has(i); for (let b = y - 1; b <= y + 1; b++) for (let a = x - 1; a <= x + 1; a++) if (a >= 0 && b >= 0 && a < W && b < H) off ? hid.delete(b * W + a) : hid.add(b * W + a); draw(); if ((p(hid) < .5) !== (base < .5)) api.done(0); }; g.addEventListener('click', f); g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } }); v.append(g);
        if (heat) { const d = heat[i]; if (d > .1) v.append(s('rect', { x: 24 + x * q, y: 4 + y * q, width: q - 1, height: q - 1, style: `fill:#e8402a;opacity:${Math.min(.85, d).toFixed(2)};pointer-events:none` })); }
      }
      const eye = (x, y) => s('circle', { cx: 24 + x * q, cy: 4 + y * q, r: 3.5, style: 'fill:#161616;pointer-events:none' }); if (!hid.has(2 * W + 3)) v.append(eye(3.35, 2.6)); 
      const now = p(hid);
      view.replaceChildren(v, h('div', { class: 'reads' }, read(t('ans'), now >= .5 ? t('ook') : t('inu')), read(t('ji'), Math.round(now * 100) + '%')), h('p', { class: 'msg' }, heat ? t('s_heat') : hid.size === 0 ? t('s' + ph) : (now < .5) !== (base < .5) ? t('s_flip') : t('s_go')));
    }
    function all() { const b = p(new Set()), a = []; for (let i = 0; i < W * H; i++) { const x0 = i % W, y0 = i / W | 0, hd = new Set(); for (let y = y0 - 1; y <= y0 + 1; y++) for (let x = x0 - 1; x <= x0 + 1; x++) if (x >= 0 && y >= 0 && x < W && y < H) hd.add(y * W + x); a.push(Math.max(0, b - p(hd))); } const m = Math.max(...a, .001); heat = a.map(x => x / m * .85); hid.clear(); api.done(1); draw(); }
    el.append(pick([0, 1, 2].map(i => [i, t('p' + i)]), 0, v => { ph = v; hid.clear(); heat = null; draw(); }).el, h('div', { class: 'row' }, btn(t('zen'), all), btn(t('modo'), () => { hid.clear(); heat = null; draw(); })), view); draw();
  });

  /* 2. タクシー代の、公平な分け方 */
  window.CS.add('shapcab', (el, t, api) => {
    const F = [1200, 1800, 4800], N = [0, 1, 2], O = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]]; let k = 0; const seen = new Set(), view = h('div');
    const pay = o => { const r = [0, 0, 0]; let c = 0; o.forEach(i => { const n = Math.max(c, F[i]); r[i] = n - c; c = n; }); return r; };
    function draw() {
      const v = svg(480, 236, { 'aria-label': t('aria'), 'data-fit': 1 }), X = f => 24 + f / 4800 * 420, C = ['fa', 'fb', 'fg'];
      v.append(line(X(0), 26, X(4800), 26, 'ln')); N.forEach(i => v.append(s('circle', { cx: X(F[i]), cy: 26, r: 5, class: C[i] }), txt(X(F[i]) + (i ? 0 : 12), 14, t('n' + i) + ' ' + F[i], (i === 1 ? '' : 'e') + ' s')));
      O.forEach((o, j) => { const r = seen.has(j) ? pay(o) : null, y = 42 + j * 27; let x = 0; v.append(txt(24, y + 15, o.map(i => t('n' + i)).join('→'), 's' + (j === k && r ? ' b' : ''))); if (r) o.forEach(i => { if (r[i]) v.append(s('rect', { x: 200 + x / 4800 * 250, y, width: r[i] / 4800 * 250 - 1.5, height: 20, class: C[i] })); x += r[i]; }); });
      const n = seen.size, av = N.map(i => n ? [...seen].reduce((a, j) => a + pay(O[j])[i], 0) / n : 0); let x = 0; if (n) N.forEach(i => { v.append(s('rect', { x: 200 + x / 4800 * 250, y: 208, width: Math.max(0, av[i] / 4800 * 250 - 1.5), height: 24, class: C[i] })); x += av[i]; }); v.append(txt(24, 225, t('hei'), 'b'));
      const r = pay(O[k]);
      view.replaceChildren(v, h('div', { class: 'reads' }, ...N.map(i => read(t('n' + i), n ? t('en', { n: Math.round(av[i]) }) : '-'))), h('p', { class: 'msg' }, !n ? t('s0') : n < 6 ? t('s_go', { a: t('n' + O[k][0]), x: r[O[k][0]], b: t('n' + O[k][1]), y: r[O[k][1]], c: t('n' + O[k][2]), z: r[O[k][2]] }) : t('s_ok')));
    }
    el.append(h('div', { class: 'row' }, btn(t('tsugi'), () => { const r = O.findIndex((_, j) => !seen.has(j)); if (r < 0) return; k = r; seen.add(r); if (seen.size >= 3) api.done(0); if (seen.size === 6) api.done(1); draw(); }), btn(t('saisho'), () => { seen.clear(); k = 0; draw(); })), view); draw();
  });

  /* 3. 家賃の予想の、内わけ */
  window.CS.add('shapsum', (el, t, api) => {
    const f = ([m2, eki, age, fl]) => 2.2 + .11 * m2 - .1 * eki - .045 * age + .06 * fl + .05 * m2 * Math.max(0, 10 - eki) / 5 + (age > 40 ? -.6 : 0);
    const R = rng(8), BG = [...Array(40)].map(() => [18 + R() * 45, 1 + R() * 19, R() * 45, 1 + R() * 9]); const avg = BG.reduce((a, b) => a + f(b), 0) / 40;
    const val = (x, S) => BG.reduce((a, b) => a + f(b.map((q, i) => S & (1 << i) ? x[i] : q)), 0) / 40, FC = [1, 1, 2, 6, 24];
    const shap = x => { const V = [...Array(16)].map((_, S) => val(x, S)); return [0, 1, 2, 3].map(i => { let q = 0; for (let S = 0; S < 16; S++) if (!(S & (1 << i))) { const n = [0, 1, 2, 3].filter(j => S & (1 << j)).length; q += FC[n] * FC[3 - n] / 24 * (V[S | (1 << i)] - V[S]); } return q; }); };
    let x = [55, 4, 10, 3]; const m2 = {}, view = h('div');
    function draw(u) {
      const p = f(x), sh = shap(x), v = svg(480, 226, { 'aria-label': t('aria'), 'data-fit': 1 }), X = q => 110 + (q - 2) / 14 * 350; let c = avg;
      v.append(line(X(avg), 8, X(avg), 200, 'lns'), txt(X(avg), 218, t('hei', { n: avg.toFixed(1) }), 'm s'));
      sh.forEach((q, i) => { const a = X(c), b = X(c + q), y = 14 + i * 42; v.append(txt(100, y + 20, t('f' + i), 'e s'), s('rect', { x: Math.min(a, b), y, width: Math.max(1.5, Math.abs(b - a)), height: 28, rx: 2, class: q >= 0 ? 'fa' : 'fb' }), txt(Math.max(a, b) + 6, y + 19, (q >= 0 ? '+' : '−') + Math.abs(q).toFixed(1), 's mono')); c += q; if (i < 3) v.append(line(X(c), y + 28, X(c), y + 42, 'lns dash')); });
      v.append(line(X(p), 140, X(p), 200, 'lna')); const top = sh.reduce((b, q, i) => Math.abs(q) > Math.abs(sh[b]) ? i : b, 0);
      view.replaceChildren(v, h('div', { class: 'reads' }, read(t('yo'), t('man', { n: p.toFixed(1) })), read(t('top'), t('f' + top))), h('p', { class: 'msg' }, t('s0', { a: t('f' + top) }) + (sh[0] > 0 && x[1] <= 5 ? t('s_int') : '')));
      const k = Math.round(x[0]); (m2[k] = m2[k] || []).push(sh[0]);
      if (u) { if (top === 2) api.done(0); if (Math.max(...m2[k]) - Math.min(...m2[k]) >= .3) api.done(1); }
    }
    const S = [[15, 70, 5, 'm2'], [1, 20, 1, 'fun'], [0, 60, 5, 'nen'], [1, 10, 1, 'kai']];
    el.append(...S.map(([a, b, c, u], i) => slider(t('f' + i), a, b, c, x[i], v => t(u, { n: v }), v => { x[i] = v; draw(1); }).el), view); draw();
  });

  /* 4. あと、何が変われば */
  window.CS.add('nearmiss', (el, t, api) => {
    const W = [.9, .5, .25], O = [62, 55, 70], NEED = 118; let x = [...O]; const view = h('div'), sc = a => a.reduce((q, v, i) => q + v * W[i], 0);
    function draw(u) {
      const z = sc(x), ok = z >= NEED, ch = x.filter((v, i) => v !== O[i]).length, sum = x.reduce((a, v, i) => a + Math.abs(v - O[i]), 0), v = svg(480, 100, { 'aria-label': t('aria'), 'data-fit': 1 }), X = q => 20 + (q - 60) / 105 * 440;
      v.append(box(20, 34, 440, 26, 'bx', 4), s('rect', { x: 20, y: 34, width: X(z) - 20, height: 26, rx: 4, class: ok ? 'fg' : 'fb' }), line(X(NEED), 22, X(NEED), 72, 'lna'), txt(X(NEED), 16, t('sen'), 'm s'), line(X(sc(O)), 34, X(sc(O)), 60, 'lnr dash'), txt(X(sc(O)), 80, t('moto'), 'm s'));
      view.replaceChildren(v, h('div', { class: 'reads' }, read(t('kekka'), t(ok ? 'go' : 'fu')), read(t('kaeta'), t('ten', { n: sum }))), h('p', { class: 'msg' }, !ok ? t('s0', { n: Math.ceil(NEED - z) }) : ch === 1 && sum <= 20 ? t('s_best') : t('s_ok')));
      if (u && ok) { api.done(0); if (ch === 1 && sum <= 20) api.done(1); }
    }
    el.append(...[0, 1, 2].map(i => slider(t('k' + i), 0, 100, 1, x[i], v => t('ten', { n: v }), v => { x[i] = v; draw(1); }).el), view); draw();
  });
})();
