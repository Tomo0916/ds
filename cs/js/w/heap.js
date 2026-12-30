/* 単元「ヒープ」 */
(() => {
  const { add, h, s, svg, txt, box, line, btn, pick, rng } = window.CS;
  add('pqheap', (el, t, api) => {
    const MAX = 15; let A, op, msg, got, k, runs; const view = h('div'), m = h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }), g0 = h('p', { class: 'lbl' });
    const inp = h('input', { type: 'number', class: 'in', value: 1, min: 1, max: 99, 'aria-label': t('num') });
    const bi = btn(t('ins'), ins), bp = btn(t('pop'), pop), bs = btn(t('step'), step, 'primary');
    el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('num')), inp, bi, bp), h('div', { class: 'row' }, bs, btn(t('reset'), init, 'sm')), m, view, g0);
    function init() { A = [3, 8, 5, 12, 9, 20, 7, 30, 15]; op = null; got = []; runs = 0; msg = t('start'); draw(); }
    function ins() {
      const v = Math.round(+inp.value); if (op || !(v >= 1 && v <= 99)) return; if (A.length >= MAX) { msg = t('full'); return draw(); }
      A.push(v); k = 0; got = []; runs = 0; op = { d: 'up', i: A.length - 1 }; msg = t('add', { v, p: A[(A.length >> 1) - 1] }); draw();
    }
    function pop() {
      if (op) return; if (A.length < 2) { msg = t('last'); return draw(); }
      const r = A[0], v = A.pop(); A[0] = v; got.push(r); k = 0; op = { d: 'down', i: 0 }; msg = t('out', { r, v }); draw();
    }
    const swap = (i, j) => { [A[i], A[j]] = [A[j], A[i]]; k++; op.i = j; };
    function step() {
      if (!op) return; const i = op.i, v = A[i];
      if (op.d === 'up') {
        const p = (i - 1) >> 1; if (A[p] > v) { const c = A[p]; swap(i, p); if (p === 0) { msg = t('top', { v, k }); op = null; api.done(0); } else msg = t('up', { v, c }); } else { msg = t('stop', { p: A[p], k }); op = null; if (!k) api.done(1); }
      } else {
        const l = 2 * i + 1, r = l + 1, c = r < A.length && A[r] < A[l] ? r : l;
        if (l >= A.length) { msg = t('leaf', { k }); end(); } else if (A[c] < v) { const x = A[c]; swap(i, c); msg = t('down', { c: x }); } else { msg = t('dstop', { v, k }); end(); }
      }
      draw();
    }
    function end() { op = null; if (++runs >= 3) api.done(2); }
    function draw() {
      const g = svg(480, 330, { 'aria-label': t('aria', { n: A.length, v: A[0] }) }), P = i => { const d = Math.floor(Math.log2(i + 1)), q = i + 1 - (1 << d), w = 472 / (1 << d); return [4 + w * (q + .5), 28 + d * 62]; };
      const cur = op ? op.i : -1, near = i => op && (op.d === 'up' ? i === (cur - 1) >> 1 && cur > 0 : i === 2 * cur + 1 || i === 2 * cur + 2), cls = i => i === cur ? 'bxa' : near(i) ? 'bxb' : 'bx';
      A.forEach((v, i) => { if (i) { const [x, y] = P(i), [u, w] = P((i - 1) >> 1); g.append(line(u, w, x, y, (i === cur && near((i - 1) >> 1)) || ((i - 1) >> 1 === cur && near(i)) ? 'lna' : 'ln')); } });
      A.forEach((v, i) => { const [x, y] = P(i); g.append(s('circle', { cx: x, cy: y, r: 19, class: cls(i) }), txt(x, y + 6, v, 'm b mono')); });
      g.append(txt(6, 262, t('arr'), 's')); A.forEach((v, i) => g.append(box(3 + i * 31.6, 272, 31.6, 34, cls(i), 0), txt(18.8 + i * 31.6, 295, v, 'm b mono'), txt(18.8 + i * 31.6, 323, i + 1, 'm s mono')));
      view.replaceChildren(g); m.textContent = msg; g0.textContent = got.length ? t('got', { l: got.join('、') }) : ''; bs.disabled = !op; bi.disabled = bp.disabled = !!op;
    }
    init();
  });
  add('topk', (el, t, api) => {
    const N = 1000, K = 5; let mode = 'rnd', D, n, H, ch, sd = 7; const view = h('div'), info = h('p', { class: 'read' });
    function init() { const r = rng(sd++); D = Array.from({ length: N }, () => 1 + Math.floor(r() * 99999)); if (mode === 'asc') D.sort((a, b) => a - b); n = 0; H = []; ch = []; draw(); }
    function see(c) { while (c-- && n < N) { const v = D[n++]; if (H.length < K) H.push(v); else if (v > H[0]) { H[0] = v; ch.push(n); } H.sort((a, b) => a - b); } if (n === N) { if (mode === 'rnd') { if (ch.length < 50) api.done(0); } else if (ch.length > N - 50) api.done(1); } draw(); }
    function draw() {
      const g = svg(480, 150, { 'aria-label': t('aria', { n, c: ch.length }) }), X = i => 10 + i * .46;
      g.append(txt(10, 16, t('top'), 's')); for (let i = 0; i < K; i++) g.append(box(10 + i * 92, 24, 86, 32, i === 0 && H.length ? 'bxa' : 'bx', 4), txt(53 + i * 92, 45, H[i] === undefined ? '—' : H[i].toLocaleString('en'), 'm b mono'));
      g.append(txt(10, 86, t('ax'), 's'), box(10, 94, 460, 30, 'bxs', 0), s('rect', { x: 10, y: 94, width: n * .46, height: 30, class: 'fb', opacity: .15 }));
      if (ch.length) g.append(s('path', { d: ch.map(i => `M${X(i).toFixed(1)} 94V124`).join(''), class: 'lna', style: 'stroke-width:' + (ch.length > 300 ? .7 : 1.6) })); [0, 250, 500, 750, 1000].forEach(i => g.append(txt(X(i), 142, i, (i ? i === N ? 'e' : 'm' : '') + ' s mono')));
      info.replaceChildren(...[['seen', n], ['chg', ch.length], ['bar', H.length === K ? H[0].toLocaleString('en') : '—']].map(([a, b]) => h('span', {}, t(a), h('b', {}, String(b))))); view.replaceChildren(g);
    }
    el.append(pick([['rnd', t('rnd')], ['asc', t('asc')]], mode, v => { mode = v; init(); }).el, h('div', { class: 'row' }, btn(t('one'), () => see(1)), btn(t('many'), () => see(100)), btn(t('all'), () => see(N), 'primary'), btn(t('again'), init, 'sm')), view, info); init();
  });
})();
