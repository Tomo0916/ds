/* 技術の紹介「通知が届くしくみ」 */
(() => {
  const { add, h, s, svg, txt, arrow, pick, slider, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x);

  add('pushradio', (el, t, api) => {
    const T = 1800, GAP = [15, 10, 5, 3, 1], MSG = [190, 410, 1010, 1430]; let m = 0, n = 3, gi = 2; const view = h('div'), tried = new Set();
    el.append(row(t('m'), pick([0, 1, 2].map(i => [i, t('m' + i)]), 0, v => { m = v; draw(1); }).el), slider(t('n'), 1, 8, 1, 3, v => t('nn', { n: v }), v => { n = v; draw(1); }).el, slider(t('i'), 0, 4, 1, 2, v => t('in', { n: GAP[v] }), v => { gi = v; draw(1); }).el, view);
    function draw(u) {
      const gap = GAP[gi] * 60, ev = []; if (m === 2) ev.push(...MSG, 60, 960); else for (let a = 0; a < n; a++) for (let q = (m ? 20 : 20 + a * gap * .137 % gap + a * 7); q < T; q += gap) ev.push(q); ev.sort((a, b) => a - b);
      const seg = []; let hi = -1, lo = -1, on = 0; const st = Array(T).fill(0); ev.forEach(q => { for (let i = Math.floor(q); i < Math.min(T, q + 18); i++) st[i] = Math.max(st[i], i < q + 6 ? 2 : 1); }); st.forEach((v, i) => { if (v) on++; const e = seg[seg.length - 1]; if (e && e[2] === v) e[1] = i + 1; else seg.push([i, i + 1, v]); });
      const g = svg(480, 176, { 'aria-label': t('aria') }), W = 420, ROW = 3; for (let r = 0; r < ROW; r++) { g.append(s('rect', { x: 50, y: 12 + r * 50, width: W, height: 32, rx: 4, style: 'fill:var(--soft);stroke:var(--line)' }), txt(44, 33 + r * 50, `${r * 10}`, 'e s')); }
      seg.forEach(([a, b, v]) => { if (!v) return; for (let r = 0; r < ROW; r++) { const x0 = Math.max(a, r * 600), x1 = Math.min(b, r * 600 + 600); if (x1 > x0) g.append(s('rect', { x: 50 + (x0 - r * 600) * W / 600, y: v === 2 ? 12 + r * 50 : 24 + r * 50, width: (x1 - x0) * W / 600, height: v === 2 ? 32 : 20, style: `fill:var(${v === 2 ? '--acc' : '--blue'})` })); } }); g.append(txt(470, 170, t('min'), 'e s'));
      const p = Math.round(on / T * 100), d = m === 2 ? 3 : gap / 2;
      view.replaceChildren(h('div', { class: 'read' }, rd(t('aw'), t('pn', { n: p }), p >= 50 ? 'ng' : p <= 8 ? 'ok' : ''), rd(t('dl'), d < 60 ? t('ds', { n: d }) : t('dm', { n: +(d / 60).toFixed(1) }), d < 60 ? 'ok' : ''), rd(t('hb'), t('hn', { n: ev.length }))), g, msg(t('r' + m))); if (!u) return; tried.add(m); if (m === 0 && p >= 50) api.done(0); if (m === 1 && n > 1) api.done(1); if (m === 2) api.done(2);
    }
    draw();
  });

  add('pushpath', (el, t, api) => {
    let p = 0, k = 0; const view = h('div'), N = [4, 5]; const PATH = [[[3, 3], [3, 2], [2, 3], [3, 1]], [[0, 1], [1, 2], [2, 3], [3, 3], [3, 1]]];
    el.append(row(t('p'), pick([0, 1].map(i => [i, t('p' + i)]), 0, v => { p = v; k = 0; draw(); }).el), view, h('div', { class: 'row' }, btn(t('nx'), () => { if (k < N[p] - 1) { k++; if (k === N[p] - 1) api.done(p); draw(); } }, 'primary'), btn(t('re'), () => { k = 0; draw(); }, 'sm')));
    function draw() {
      const g = svg(480, 236, { 'aria-label': t('aria') }), B = [[64, 60], [64, 176], [240, 176], [404, 116]], [a, b] = PATH[p][k];
      if (a !== b) { const [x1, y1] = B[a], [x2, y2] = B[b], far = Math.abs(a - b) > 1, up = k === 2 && !p ? 12 : 0; if (far) { g.append(s('path', { d: `M404 84 C 380 14, 190 14, 128 150`, style: 'fill:none;stroke:var(--acc);stroke-width:4;stroke-dasharray:8 5' })); g.append(s('circle', { cx: 128, cy: 152, r: 7, style: 'fill:var(--acc)' })); } else { const L = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / L, uy = (y2 - y1) / L, da = a === 0 || b === 0 ? 28 : 66, db = da; g.append(arrow(x1 + ux * da, y1 + uy * da + up, x2 - ux * db, y2 - uy * db + up, 'lna')); } }
      B.forEach(([x, y], i) => { const on = i === a || i === b, H = i === 3 ? 92 : 50; g.append(s('rect', { x: x - 60, y: y - H / 2, width: 120, height: H, rx: 10, style: `fill:var(${on ? '--accsoft' : '--card'});stroke:var(${on ? '--acc' : '--sub'});stroke-width:${on ? 2.6 : 1.4}` }), txt(x, i === 3 ? y - 24 : y + 5, t('b' + i), 'm b s')); });
      const wake = p ? k === 4 : k !== 2; g.append(s('rect', { x: 356, y: 100, width: 96, height: 52, rx: 8, style: `fill:var(${wake ? '--okbg' : '--soft'});stroke:var(${wake ? '--ok' : '--line'});stroke-width:1.6` }), txt(404, 120, t('b4'), 'm s b'), txt(404, 140, t(wake ? 'wk' : 'sl'), 'm s'));
      view.replaceChildren(g, msg(t(`n${p}${k}`)), h('p', { class: 'lbl' }, t('tb') + '：', h('b', { style: 'font-family:monospace;color:var(--ink)' }, t(p || k === 3 ? 't1' : 't0'))));
    }
    draw();
  });

  add('pushoff', (el, t, api) => {
    const M = [[0, 2.8, 'c0'], [1, 2.6, 'g0'], [2, 2.4, 'e0'], [1, 1.9, 'g1'], [0, 1.6, 'c1'], [1, 1.2, 'g2'], [1, .8, 'g3'], [0, .5, 'c2']], st = [0, 0, 0]; let on = false; const view = h('div');
    [0, 1, 2].forEach(k => el.append(h('div', { style: 'margin:.5em 0' }, h('div', { class: 'lbl' }, t('k' + k)), pick([0, 1, 2].map(i => [i, t('s' + i)]), 0, v => { st[k] = v; on = false; draw(); }).el))); el.append(h('div', { class: 'row' }, btn(t('go'), () => { on = true; draw(1); }, 'primary')), view);
    function draw(u) {
      const got = M.filter(([k, a], i) => st[k] === 0 || (st[k] === 1 ? !M.slice(i + 1).some(x => x[0] === k) : a <= 1)), cnt = k => got.filter(x => x[0] === k).length, bad = [cnt(0) < 3 && 'b0', cnt(1) > 1 && 'b1', !got.some(x => x[2] === 'g3') && 'b3', cnt(2) > 0 && 'b2'].filter(Boolean);
      const card = ([k, a, x]) => h('div', { style: 'display:flex;gap:10px;justify-content:space-between;background:var(--card);border:1px solid var(--line);border-radius:10px;padding:7px 11px;margin:5px 0' }, h('span', {}, h('b', { style: 'display:block;font-size:.82rem;color:var(--sub)' }, t('k' + k)), t(x)), h('span', { class: 'lbl', style: 'white-space:nowrap' }, `${Math.floor(15 - a)}:${String(Math.round((15 - a) % 1 * 60)).padStart(2, '0')}`));
      view.replaceChildren(h('div', { class: 'lbl' }, t('scr')), h('div', { style: 'border:3px solid var(--sub);border-radius:18px;background:var(--soft);padding:10px 12px;min-height:130px;max-width:360px' }, ...(!on ? [h('p', { class: 'lbl', style: 'text-align:center;margin-top:44px' }, t('off'))] : got.length ? [...got].reverse().map(card) : [t('no')])), msg(!on ? '' : bad.length ? bad.map(b => t(b)).join('') : t('ok')));
      if (!u) return; if (st.every(x => x === 0)) api.done(0); if (!bad.length) api.done(1);
    }
    draw();
  });
})();
