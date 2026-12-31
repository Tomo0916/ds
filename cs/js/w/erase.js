/* 講座「忘れると、熱が出る」 */
(() => {
  const { add, h, s, svg, txt, line, path, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = (m, c) => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, c ? h('b', { class: c }, m) : m);

  add('mergemap', (el, t, api) => {
    const F = { not: [1, a => [1 - a[0]]], and: [2, a => [a[0] & a[1]]], xor: [2, a => [a[0] ^ a[1]]], cx: [2, a => [a[0], a[0] ^ a[1]]], tof: [3, a => [a[0], a[1], a[2] ^ (a[0] & a[1])]], set: [1, () => [0]] }; let k = 'and', seen = {}; const view = h('div'); el.append(h('div', { class: 'row' }, pick(Object.keys(F).map(q => [q, t('g_' + q)]), k, v => { k = v; draw(1); }).el), view);
    function draw(u) {
      const [n, f] = F[k], N = 1 << n, I = [...Array(N)].map((_, i) => [...Array(n)].map((_, j) => i >> (n - 1 - j) & 1)), O = I.map(f).map(o => o.join('')), m = O[0].length, all = [...Array(1 << m)].map((_, i) => i.toString(2).padStart(m, '0')), M = {}; O.forEach(o => { M[o] = (M[o] || 0) + 1; });
      const lost = O.reduce((a, o) => a + Math.log2(M[o]), 0) / N, H = 34 + Math.max(N, all.length) * 25, g = svg(480, H, { 'data-fit': 1, 'aria-label': t('aria', { n: lost.toFixed(2) }) }), yi = i => 34 + (i + .5) * (H - 34) / N, yo = i => 34 + (i + .5) * (H - 34) / all.length; g.append(txt(110, 18, t('in'), 'm s'), txt(370, 18, t('out'), 'm s'));
      O.forEach((o, i) => { const j = all.indexOf(o), bad = M[o] > 1; g.append(s('path', { d: `M142 ${yi(i)}C230 ${yi(i)} 250 ${yo(j)} 338 ${yo(j)}`, class: 'ln ' + (bad ? 'lnr' : 'lng'), style: 'fill:none;stroke-width:2.5' })); }); I.forEach((a, i) => g.append(s('rect', { x: 78, y: yi(i) - 10, width: 64, height: 20, rx: 5, class: 'bx' }), txt(110, yi(i) + 5, a.join(' '), 'm mono'))); all.forEach((o, j) => g.append(s('rect', { x: 338, y: yo(j) - 10, width: 64, height: 20, rx: 5, class: M[o] > 1 ? 'bxr' : M[o] ? 'bxg' : 'bx', ...(M[o] ? {} : { style: 'opacity:.35' }) }), txt(370, yo(j) + 5, [...o].join(' '), 'm mono', M[o] ? {} : { opacity: .4 })));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('lost'), t('bit', { n: lost ? lost.toFixed(2) : 0 }), lost ? 'ng' : 'ok')), msg(t(k === 'set' ? 's2' : lost ? 's1' : 's0'), lost ? 'ng' : 'ok')); if (!u) return; seen[k] = 1; if (k === 'set') api.done(0); if (seen.not && seen.cx && seen.tof) api.done(1);
    }
    draw();
  });

  add('piston', (el, t, api) => {
    let x = 100, side = 1, was = 1, T = 27, seen = {}, sd = 5; const r = rng(17), view = h('div'), sl = slider(t('push'), 0, 100, 5, 0, v => v + '%', v => { x = 100 - v / 2; draw(1); }), tl = slider(t('temp'), -200, 200, 1, T, v => v + '℃', v => { T = +v; draw(); }); el.append(sl.el, tl.el, h('div', { class: 'row' }, btn(t('next'), () => { was = side = r() < .5 ? 0 : 1; x = 100; sl.set(0); sd++; draw(); }, '')), view);
    function draw(u) {
      const W = 400, x0 = 40, xp = x0 + W * x / 100, q = rng(sd * 100 + Math.round(x)), pos = x === 100 ? x0 + W * (was ? .74 : .24) : x0 + 14 + q() * (xp - x0 - 28), py = x === 100 ? 78 : 50 + q() * 62, z = 1.380649e-23 * (T + 273.15) * Math.log(100 / x) * 1e21, full = 1.380649e-23 * (T + 273.15) * Math.LN2 * 1e21, g = svg(480, 168, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(s('rect', { x: x0, y: 34, width: W, height: 94, class: 'bx' }), txt(x0 + W / 4, 26, t('zero'), 'm s'), txt(x0 + W * .75, 26, t('one'), 'm s')); if (x === 100) g.append(s('line', { x1: x0 + W / 2, y1: 34, x2: x0 + W / 2, y2: 128, class: 'ln', style: 'stroke-width:3' })); else g.append(s('rect', { x: xp, y: 34, width: 10, height: 94, class: 'fa' }), s('rect', { x: xp + 10, y: 77, width: x0 + W + 24 - xp, height: 8, class: 'fa' })); if (x === 50) g.append(s('line', { x1: xp - 2, y1: 34, x2: xp - 2, y2: 128, class: 'ln', style: 'stroke-width:3' })); g.append(s('circle', { cx: Math.min(pos, xp - 10), cy: py, r: 9, class: 'fb' }), s('rect', { x: x0, y: 144, width: W, height: 12, rx: 3, class: 'bx' }), s('rect', { x: x0, y: 144, width: Math.max(.1, W * Math.log2(100 / x)), height: 12, rx: 3, class: 'fr' }));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('bef'), was), rd(t('aft'), x === 50 ? '0' : x === 100 ? was : '？'), rd(t('heat'), z.toFixed(2) + ' zJ', x === 50 ? 'ng' : '')), msg(t(x === 100 ? 's0' : x === 50 ? (seen[1 - was] ? 's3' : 's2') : 's1', { f: full.toFixed(2) }), x === 50 ? 'ng' : '')); if (!u) return; if (x === 50) { seen[was] = 1; if (seen[0] && seen[1]) api.done(0); if (T <= -100) api.done(1); }
    }
    draw();
  });

  add('undoit', (el, t, api) => {
    const OPS = { A: v => { v[3] ^= v[0] & v[1]; }, B: v => { v[4] ^= v[3] & v[2]; }, C: v => { v[5] ^= v[4]; } }; let inp = [1, 1, 1], seq = [], got = false; const view = h('div'), ctl = h('div', { class: 'row' }); el.append(h('div', { class: 'row' }, ...'ABC'.split('').map(k => btn(t('op' + k), () => { if (seq.length < 12) seq.push(k); draw(1); }, 'primary'))), h('div', { class: 'row' }, btn(t('back'), () => { seq.pop(); draw(); }, 'sm'), btn(t('clr'), () => { seq = []; draw(); }, 'sm')), ctl, view);
    const run = i => { const v = [...i, 0, 0, 0]; seq.forEach(k => OPS[k](v)); return v; };
    function draw(u) {
      ctl.replaceChildren(h('span', { class: 'lbl' }, t('inp')), ...inp.map((v, i) => btn('abc'[i] + '＝' + v, () => { inp[i] ^= 1; draw(); ctl.children[i + 1].focus(); }, 'sm'))); const v = run(inp), g = svg(480, 156, { 'data-fit': 1, 'aria-label': t('aria') }), nm = ['a', 'b', 'c', t('w1'), t('w2'), t('ans')]; nm.forEach((n, i) => { const x = 12 + i * 78, c = i < 3 ? 'bxb' : i < 5 ? (v[i] ? 'bxr' : 'bx') : 'bxa'; g.append(txt(x + 33, 20, n, 'm s'), s('rect', { x, y: 28, width: 66, height: 50, rx: 8, class: c }), txt(x + 33, 61, v[i], 'm l b')); }); g.append(txt(12, 108, t('seq'), 's'), txt(12, 136, seq.length ? seq.map(k => t('n' + k)).join(' → ') : t('empty'), 'b s'));
      let okA = 0, okW = 0; for (let i = 0; i < 8; i++) { const a = [i >> 2 & 1, i >> 1 & 1, i & 1], q = run(a); okA += q[5] === (a[0] & a[1] & a[2]); okW += !q[3] && !q[4]; } const full = okA === 8, clean = okW === 8; if (full) got = got || true;
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('okA'), okA + ' / 8', full ? 'ok' : ''), rd(t('okW'), okW + ' / 8', clean ? 'ok' : 'ng')), msg(t(full && clean ? 's3' : full ? 's2' : seq.length ? 's1' : 's0'), full && clean ? 'ok' : '')); if (!u) return; if (full) api.done(0); if (full && clean) api.done(1);
    }
    draw();
  });
})();
