/* 技術の紹介「ガベージコレクション」。小さなメモリで、参照の数えあげと、印つけを動かす */
(() => {
  const { add, h, s, svg, txt, box, line, path, arrow, btn, pick } = window.CS;
  const POS = { v1: [70, 60], v2: [70, 165], v3: [70, 270], A: [220, 60], B: [360, 40], C: [500, 60], D: [360, 135], E: [220, 250], F: [360, 270], G: [500, 235], H: [620, 130] };
  const START = 'v1A AB AD BC v2D v3E EF FG GE CH'.split(' ').map(x => x[0] === 'v' ? [x.slice(0, 2), x[2]] : [x[0], x[1]]);
  add('heap', (el, t, api) => {
    let mode = 'rc', E, dead, mark, phase, last; const out = h('div'), msg = h('p', { class: 'msg', 'aria-live': 'polite' }), row = h('div', { class: 'row' });
    const O = 'ABCDEFGH'.split(''), cnt = o => E.filter(e => e[1] === o).length, live = () => { const q = ['v1', 'v2', 'v3'], S = new Set(q); while (q.length) { const x = q.pop(); E.forEach(e => { if (e[0] === x && !S.has(e[1])) { S.add(e[1]); q.push(e[1]); } }); } return S; };
    function init() { E = START.map(e => e.slice()); dead = new Set(); mark = new Set(); phase = 0; last = ''; msg.className = 'msg'; msg.textContent = t('start'); draw(); }
    function free(o) { dead.add(o); E = E.filter(e => e[0] !== o && e[1] !== o); }
    function cut(i) {
      const e = E[i]; if (!e) return; E.splice(i, 1); mark = new Set(); phase = 0; const f = []; msg.className = 'msg';
      if (mode === 'rc') { for (;;) { const o = O.find(x => !dead.has(x) && !cnt(x)); if (!o) break; free(o); f.push(o); } }
      const L = live(), lost = O.filter(o => !dead.has(o) && !L.has(o)); msg.textContent = t('cut', { a: name(e[0]), b: e[1] }) + (f.length ? t('freed', { l: f.join('・') }) : '');
      if (mode === 'rc') { if (f.length >= 2) api.done(0); if (lost.length) { msg.className = 'msg ng'; msg.textContent += t('leak', { l: lost.join('・') }); api.done(1); } } else if (lost.length) msg.textContent += t('trash', { l: lost.join('・') }); draw();
    }
    const name = x => x[0] === 'v' ? t('var', { n: x[1] }) : x;
    function markIt() { mark = live(); phase = 1; msg.className = 'msg'; msg.textContent = t('marked', { l: O.filter(o => mark.has(o)).join('・') || '—' }); draw(); }
    function sweep() { const L = O.filter(o => !dead.has(o) && !mark.has(o)), cyc = L.some(o => cnt(o) > 0); L.forEach(free); phase = 0; mark = new Set(); msg.className = 'msg ok'; msg.textContent = L.length ? t('swept', { l: L.join('・') }) : t('none'); if (L.length && cyc) api.done(2); draw(); }
    function draw() {
      const g = svg(720, 330, { 'aria-label': t('aria', { n: O.length - dead.size }) }); g.append(box(8, 14, 124, 306, 'bxs', 10), txt(70, 34, t('vars'), 'm s'), txt(600, 312, t('hp'), 'm s'));
      E.forEach(([a, b], i) => { const [x, y] = POS[a], [u, w] = POS[b], d = Math.hypot(u - x, w - y), r1 = a[0] === 'v' ? 38 : 26, ux = (u - x) / d, uy = (w - y) / d, on = mark.has(a) && mark.has(b), gg = s('g', { 'data-hit': 1, role: 'button', tabindex: 0, 'aria-label': t('tip', { a: name(a), b }), style: 'cursor:pointer', onclick: () => cut(i), onkeydown: q => { if (q.key === 'Enter' || q.key === ' ') { q.preventDefault(); cut(i); } } }, s('line', { x1: x + ux * r1, y1: y + uy * r1, x2: u - ux * 27, y2: w - uy * 27, style: 'stroke:transparent;stroke-width:22' }), arrow(x + ux * r1, y + uy * r1, u - ux * 27, w - uy * 27, on ? 'lng' : 'ln', on ? 'fg' : 'fk')); g.append(gg); });
      ['v1', 'v2', 'v3'].forEach(v => { const [x, y] = POS[v]; g.append(box(x - 38, y - 17, 76, 34, mark.has(v) ? 'bxg' : 'bx', 6), txt(x, y + 5, name(v), 'm s b')); });
      O.forEach(o => { const [x, y] = POS[o], k = dead.has(o); g.append(s('circle', { cx: x, cy: y, r: 25, class: k ? 'bxs' : mark.has(o) ? 'bxg' : 'bxb', style: k ? 'stroke-dasharray:4 4' : '' }), txt(x, y + (mode === 'rc' && !k ? 0 : 6), k ? t('empty') : o, 'm ' + (k ? 's' : 'b'))); if (mode === 'rc' && !k) g.append(txt(x, y + 17, t('cnt', { n: cnt(o) }), 'm s')); });
      out.replaceChildren(g); row.replaceChildren(...(mode === 'gc' ? [btn(t('mark'), markIt, phase ? '' : 'primary'), ...(phase ? [btn(t('sweep'), sweep, 'primary')] : [])] : []), btn(t('reset'), init, 'sm'));
    }
    el.append(pick([['rc', t('rc')], ['gc', t('gc')]], mode, v => { mode = v; init(); }).el, out, row, msg); init();
  });
})();

/* 止まる時間と、1枚の絵 */
(() => {
  const { add, h, s, svg, txt, line, path, pick, slider, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, m);
  add('gcpause', (el, t, api) => {
    const LV = [1e5, 3e5, 1e6, 3e6]; let m = 0, i = 2; const view = h('div'), seen = {};
    el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('how')), pick([0, 1, 2].map(k => [k, t('m' + k)]), 0, v => { m = v; draw(); }).el), slider(t('live'), 0, 3, 1, i, v => t('k', { n: LV[v] / 1e4 }), v => { i = v; draw(); }).el, view);
    function draw() {
      const full = LV[i] / 1e6 * 89, F = Array.from({ length: 60 }, () => [8, 0]); if (m === 0) { F[20][1] = full; } if (m === 1) { for (let k = 5; k < 60; k += 10) F[k][1] = 3; F[45][1] = full; } if (m === 2) { const per = Math.min(7, full * 1.4 / 40 + .6), k = Math.ceil(full * 1.4 / per); for (let j = 4; j < Math.min(60, 4 + k); j++) F[j][1] = per; }
      const S = svg(720, 210, { 'aria-label': t('aria') }), Y = v => 180 - Math.min(v, 60) * 2.6; F.forEach(([a, b], k) => { const x = 40 + k * 11.2; S.append(s('rect', { x, y: Y(a), width: 8.6, height: 180 - Y(a), style: 'fill:var(--blue);opacity:.45' })); if (b) S.append(s('rect', { x, y: Y(a + b), width: 8.6, height: Y(a) - Y(a + b), style: `fill:var(${a + b > 16.7 ? '--ng' : '--acc'})` })); if (a + b > 60) S.append(txt(x + 14, 34, t('ms', { n: Math.round(a + b) }), 's b')); });
      S.append(line(36, Y(16.7), 716, Y(16.7), 'ln dash'), txt(34, Y(16.7) + 4, '16.7', 'e s mono'), line(36, 180, 716, 180, 'ln'), txt(40, 202, t('ax'), 's')); const mx = Math.max(...F.map(f => f[0] + f[1])), sum = F.reduce((a, f) => a + f[1], 0), bad = Math.max(0, ...F.map(f => Math.ceil((f[0] + f[1]) / 16.7) - 1));
      seen[m] = 1; if (m === 0 && bad >= 5) api.done(0); if (m === 2 && i >= 2) api.done(1); if (m === 0 && i < 2) seen.s = 1;
      view.replaceChildren(h('div', { class: 'read' }, rd(t('mx'), t('ms', { n: mx.toFixed(0) }), bad ? 'ng' : 'ok'), rd(t('drop'), t('fr', { n: bad }), bad ? 'ng' : 'ok'), rd(t('sum'), t('ms', { n: sum.toFixed(0) }))), S, msg(t(m === 0 ? bad ? 's0' : 's3' : m === 1 ? 's1' : 's2')));
    }
    draw();
  });
})();
