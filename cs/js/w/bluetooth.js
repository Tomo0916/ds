/* 技術の紹介「Bluetooth」 */
(() => {
  const { add, h, s, svg, txt, line, pick, slider, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x);

  add('hopmap', (el, t, api) => {
    let w = 1, n = 3, a = 0; const view = h('div'), BAND = [[0, 21], [25, 46], [50, 71]], T = 72;
    el.append(row(t('w'), pick([0, 1, 2, 3].map(i => [i, t('w' + i)]), 1, v => { w = +v; draw(1); }).el), slider(t('n'), 0, 20, 1, n, v => t('ku', { n: v }), v => { n = +v; draw(1); }).el, row(t('a'), pick([[0, t('a0')], [1, t('a1')]], 0, v => { a = +v; draw(1); }).el), view);
    function draw(u) {
      const B = BAND.slice(0, w), bad = c => B.some(([x, y]) => c >= x && c <= y), free = Array.from({ length: 79 }, (_, i) => i).filter(c => !a || !bad(c)), sim = (R, k, on) => { let z = 0; for (let i = 0; i < k; i++) { const me = free[Math.floor(R() * free.length)], ot = Array.from({ length: n }, () => free[Math.floor(R() * free.length)]), hit = bad(me) || ot.includes(me); if (hit) z++; if (on) on(i, me, ot, hit); } return z / k; };
      const rate = sim(rng(5), 20000) * 100, g = svg(480, 276, { 'aria-label': t('aria') }), X = i => 34 + i * 6.1, Y = c => 250 - c * 3.05; B.forEach(([x, y]) => g.append(s('rect', { x: 34, y: Y(y), width: T * 6.1, height: Y(x) - Y(y) + 3, style: 'fill:var(--accsoft)' }))); g.append(s('rect', { x: 33, y: Y(78) - 1, width: T * 6.1 + 2, height: 79 * 3.05 + 3, style: 'fill:none;stroke:var(--sub);stroke-width:1' }), txt(29, Y(0) + 4, '1', 'e s mono'), txt(29, Y(78) + 10, '79', 'e s mono'), txt(473, 272, t('x'), 'e s'));
      sim(rng(9), T, (i, me, ot, hit) => { ot.forEach(c => g.append(s('rect', { x: X(i) + .5, y: Y(c), width: 5, height: 3, style: 'fill:var(--sub);opacity:.75' }))); g.append(s('rect', { x: X(i) - .4, y: Y(me) - 2, width: 6.6, height: 7, rx: 1.5, style: `fill:var(${hit ? '--ng' : '--blue'})` })); });
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('u'), t('hon', { n: free.length })), rd(t('c'), t('pc', { n: rate.toFixed(1) }), rate > 15 ? 'ng' : rate < 5 ? 'ok' : '')), msg(t(!w ? 'm0' : !a ? 'm1' : w === 3 ? 'm3' : 'm2'))); if (!u) return; if (w && !a && rate >= 20) api.done(0); if (w === 2 && a && rate <= 10) api.done(1); if (w === 3 && a && n === 20 && rate >= 50) api.done(2);
    }
    draw();
  });

  add('audiobuf', (el, t, api) => {
    let b = 40, l = 20, sd = 1; const view = h('div');
    el.append(slider(t('b'), 20, 200, 10, b, v => t('ms', { n: v }), v => { b = +v; draw(1); }).el, slider(t('l'), 0, 40, 5, l, v => t('pc', { n: v }), v => { l = +v; draw(1); }).el, view);
    function draw(u) {
      const R = rng(60 + sd), N = 300, ok = new Array(N).fill(0), Q = []; let burst = 0; for (let i = 0; i < N + b / 10; i++) { if (i < N) Q.push(i); for (let k = 0; k < 2; k++) { while (Q.length && i - Q[0] >= b / 10) Q.shift(); if (burst > 0) burst--; const lost = burst > 0 || (l && R() < l / 100 * .55 && ((burst = 1 + Math.floor(R() * 3)), true)); if (!Q.length) continue; if (!lost) ok[Q.shift()] = 1; } }
      let gaps = 0; ok.forEach((v, i) => { if (!v && (i === 0 || ok[i - 1])) gaps++; }); const g = svg(480, 104, { 'aria-label': t('aria') }), W = 468 / 100; ok.forEach((v, i) => { const y = 4 + (i / 100 | 0) * 33; g.append(s('rect', { x: 6 + i % 100 * W, y, width: W - .7, height: 26, style: `fill:var(${v ? '--blue' : '--ng'})` })); });
      view.replaceChildren(g, h('div', { class: 'row' }, btn(t('nw'), () => { sd++; draw(1); }, 'sm')), h('div', { class: 'read' }, rd(t('g'), t('kai', { n: gaps }), gaps ? 'ng' : 'ok'), rd(t('d'), t('ms', { n: b }))), msg(t(gaps ? 'm1' : b <= 40 ? 'm2' : 'm0'))); if (!u) return; if (b === 20 && gaps) api.done(0); if (l >= 30 && !gaps) api.done(1); if (b <= 40 && !gaps) api.done(2);
    }
    draw();
  });

  add('bleduty', (el, t, api) => {
    const S = [.02, .05, .1, .2, .5, 1, 2, 3, 5, 10, 30]; let i = 2; const view = h('div'); el.append(slider(t('i'), 0, S.length - 1, 1, i, v => t('sec', { n: S[v] }), v => { i = +v; draw(1); }).el, view);
    function draw(u) {
      const iv = S[i], avg = 8 * .003 / iv + .002, d = 220 / avg / 24, find = iv / 2, g = svg(480, 74, { 'aria-label': t('aria') }); g.append(line(6, 50, 474, 50, 'ln lnb')); const n = Math.min(400, Math.floor(10 / iv) + 1); for (let k = 0; k < n; k++) { const x = 8 + k * iv / 10 * 464; if (x < 474) g.append(s('rect', { x, y: 14, width: 2.4, height: 36, class: 'fa' })); } g.append(txt(6, 70, '0', 's mono'), txt(474, 70, t('sec', { n: 10 }), 'e s mono'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('y'), d >= 365 ? t('nen', { n: (d / 365).toFixed(1) }) : t('hi', { n: Math.round(d) }), d >= 365 ? 'ok' : d < 30 ? 'ng' : ''), rd(t('f'), t('sg', { n: +find.toFixed(2) })), rd(t('p'), t('pc', { n: (100 - .3 / iv).toFixed(iv < 1 ? 1 : 2) }))), msg(t(iv < .5 ? 'm0' : iv <= 3 ? 'm1' : 'm2'))); if (!u) return; if (d < 30) api.done(0); if (d >= 365 && find <= 1.5) api.done(1);
    }
    draw();
  });
})();
