/* 技術の紹介「乱数」 */
(() => {
  const { add, h, s, svg, txt, box, line, arrow, btn, pick, slider } = window.CS;
  const f = v => v.toLocaleString('en-US');

  add('lcg', (el, t, api) => {
    const M = 16; let a = 3, c = 4, x = 1; const out = h('div'), msg = h('p', { class: 'msg', 'aria-live': 'polite' });
    function draw() {
      const g = svg(720, 360, { 'aria-label': t('aria') }), P = i => [180 + 145 * Math.sin(i / M * 2 * Math.PI), 180 - 145 * Math.cos(i / M * 2 * Math.PI)], seq = [x]; const seen = { [x]: 0 }; let v = x, n = 0;
      for (;;) { v = (a * v + c) % M; n++; if (seen[v] !== undefined) { seq.push(v); break; } seen[v] = n; seq.push(v); } const cyc = n - seen[v];
      for (let i = 0; i + 1 < seq.length; i++) { const [p, q] = P(seq[i]), [u, w] = P(seq[i + 1]), d = Math.hypot(u - p, w - q); if (d > 1) g.append(arrow(p + (u - p) * 19 / d, q + (w - q) * 19 / d, u - (u - p) * 19 / d, w - (w - q) * 19 / d, i >= seen[v] ? 'lna' : 'lns', i >= seen[v] ? 'fa' : 'fs')); }
      for (let i = 0; i < M; i++) { const [p, q] = P(i), on = seen[i] !== undefined; g.append(s('circle', { cx: p, cy: q, r: 17, class: i === x ? 'bxk' : on ? 'bxa' : 'bxs' }), txt(p, q + 5, i, 'm mono s' + (i === x ? ' inv' : ''))); }
      g.append(txt(400, 60, t('rule'), 's'), txt(400, 92, `(${a} × x + ${c}) ÷ 16`, 'mono b l'), txt(400, 140, t('seq'), 's')); seq.slice(0, 17).forEach((q, i) => g.append(txt(412 + i % 9 * 32, 170 + Math.floor(i / 9) * 28, q, 'm mono' + (i && i === seq.length - 1 ? ' r b' : ''))));
      out.replaceChildren(g); msg.className = 'msg' + (cyc === M ? ' ok' : ''); msg.textContent = t(cyc === M ? 'full' : cyc === 1 ? 'one' : 'cyc', { n: cyc }); if (cyc === M) api.done(0); if (cyc <= 2) api.done(1);
    }
    el.append(slider(t('a'), 0, 15, 1, a, String, v => { a = v; draw(); }).el, slider(t('c'), 0, 15, 1, c, String, v => { c = v; draw(); }).el, slider(t('x'), 0, 15, 1, x, String, v => { x = v; draw(); }).el, msg, out); draw();
  });

  /* RANDU：x ← 65539 x mod 2^31。続く3つを (x,y,z) にすると 9x − 6y + z が整数の面に乗る */
  add('planes', (el, t, api) => {
    const N = 900; let bad = true, ang = 42; const out = h('div'), msg = h('p', { class: 'msg', 'aria-live': 'polite' });
    let r = 1; const R = () => (r = (65539 * r) % 2147483648) / 2147483648; const good = window.CS.rng(3); const A = Array.from({ length: N }, () => [R(), R(), R()]), G = Array.from({ length: N }, () => [good(), good(), good()]);
    const L = Math.sqrt(118), u = [9 / L, -6 / L, 1 / L], w0 = [6, 9, 0], l1 = Math.sqrt(117), w = w0.map(v => v / l1), q = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    function draw() {
      const k = ang * Math.PI / 180, X = u.map((v, i) => v * Math.cos(k) + q[i] * Math.sin(k)), g = svg(720, 380, { 'aria-label': t(bad ? 'bad' : 'good') }), pr = p => { const d = p.map(v => v - .5); return [360 + dot(d, X) * 215, 190 - dot(d, w) * 215]; };
      const V = [0, 1, 2, 3, 4, 5, 6, 7].map(i => pr([i & 1, i >> 1 & 1, i >> 2 & 1])); for (let i = 0; i < 8; i++) for (const b of [1, 2, 4]) if (!(i & b)) g.append(line(...V[i], ...V[i | b], 'lns'));
      (bad ? A : G).forEach(p => { const [x, y] = pr(p); g.append(s('circle', { cx: x.toFixed(1), cy: y.toFixed(1), r: 2.2, class: bad ? 'fa' : 'fb' })); });
      out.replaceChildren(g); const hit = Math.abs(ang) <= 1; msg.textContent = t(hit ? (bad ? 'see' : 'nosee') : 'turn'); if (hit) api.done(bad ? 0 : 1);
    }
    el.append(pick([[true, t('bad')], [false, t('good')]], bad, v => { bad = v; draw(); }).el, slider(t('ang'), -60, 60, 1, ang, v => String(v).replace('-', '−') + '°', v => { ang = v; draw(); }).el, msg, out); draw();
  });

  add('gacha', (el, t, api) => {
    let p = 1, n = 50, seed = 1; const out = h('div'), msg = h('p', { class: 'msg', 'aria-live': 'polite' });
    function draw() {
      const r = window.CS.rng(seed * 7919 + n * 31 + p * 101), g = svg(720, 306, { 'aria-label': t('aria') }), pr = 1 - (1 - p / 100) ** n; let hit = 0; const res = Array.from({ length: 1000 }, () => { const u = r() < pr; if (u) hit++; return u; });
      res.forEach((u, i) => g.append(s('rect', { x: 10 + i % 50 * 14, y: 6 + Math.floor(i / 50) * 14, width: 11, height: 11, rx: 2, class: u ? 'fa' : 'bxs' }))); out.replaceChildren(g);
      msg.replaceChildren(h('b', {}, t('calc', { p: (pr * 100).toFixed(1) })), h('br'), t('sim', { a: f(hit), b: f(1000 - hit) })); if (p === 1 && n === 100) api.done(0); if (p === 1 && pr >= .95) api.done(1);
    }
    el.append(slider(t('p'), 1, 10, 1, p, v => v + '%', v => { p = v; draw(); }).el, slider(t('n'), 10, 400, 10, n, v => t('nn', { n: v }), v => { n = v; draw(); }).el, out, h('div', { class: 'row' }, btn(t('again'), () => { seed++; draw(); })), msg); draw();
  });

  add('shuffle', (el, t, api) => {
    let m = 0, C = {}, tot = 0; const out = h('div'), msg = h('p', { class: 'msg', 'aria-live': 'polite' }), O = ['ABC', 'ACB', 'BAC', 'BCA', 'CAB', 'CBA'];
    function run(k) { for (let z = 0; z < k; z++) { const a = ['A', 'B', 'C']; if (m === 0) for (let i = 0; i < 3; i++) { const j = Math.floor(Math.random() * 3); [a[i], a[j]] = [a[j], a[i]]; } else for (let i = 2; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } const s0 = a.join(''); C[s0] = (C[s0] || 0) + 1; tot++; } if (tot >= 54000) api.done(m); draw(); }
    function draw() {
      const g = svg(720, 250, { 'aria-label': t('aria', { n: f(tot) }) }); g.append(line(40, 220 - 150, 700, 220 - 150, 'lna dash'), txt(700, 62, t('fair'), 'e s'));
      O.forEach((o, i) => { const v = tot ? (C[o] || 0) / tot * 6 : 0, x = 50 + i * 110; g.append(box(x, 220 - v * 150, 80, v * 150, Math.abs(v - 1) > .06 && tot > 5000 ? 'bxa' : 'bxb', 3), txt(x + 40, 240, o, 'm mono b'), txt(x + 40, 212 - v * 150, tot ? (v / 6 * 100).toFixed(1) + '%' : '', 'm s')); }); g.append(line(40, 220, 700, 220, 'ln')); out.replaceChildren(g);
      msg.textContent = tot ? t('did', { n: f(tot) }) + (tot >= 54000 ? t('r' + m) : '') : t('start');
    }
    el.append(pick([[0, t('m0')], [1, t('m1')]], m, v => { m = v; C = {}; tot = 0; draw(); }).el, h('div', { class: 'row' }, btn(t('one'), () => run(1)), btn(t('many'), () => run(54000), 'primary')), msg, out); draw();
  });
})();
