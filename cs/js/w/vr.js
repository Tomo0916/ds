/* 技術の紹介「VRゴーグル」 */
(() => {
  const { add, h, s, svg, txt, pick, slider, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x);
  const L = (x1, y1, x2, y2, st) => s('line', { x1, y1, x2, y2, style: st }), P = (p, st) => s('polyline', { points: p.map(([a, b]) => a.toFixed(1) + ',' + b.toFixed(1)).join(' '), style: `fill:none;stroke-linejoin:round;${st}` });

  add('stereo', (el, t, api) => {
    const D = [.3, .4, .5, .6, .7, .8, 1, 1.3, 1.6, 2, 2.5, 3, 4, 5, 7, 10, 20, 100]; let i = 9, e = 6.4, was5 = false; const view = h('div');
    el.append(slider(t('d'), 0, D.length - 1, 1, i, v => t('dn', { n: D[v] }), v => { i = v; draw(1); }).el, slider(t('e'), 5.6, 7.2, .2, 6.4, v => t('en', { n: (+v).toFixed(1) }), v => { e = +v; draw(1); }).el, view);
    function draw(u) {
      const d = D[i], sh = e * (1 - 1 / d), g = svg(480, 270, { 'aria-label': t('aria') }), EY = 246, SY = 150, y = d <= 1 ? EY - (EY - SY) * d : SY - 118 * (1 - 1 / d), hw = e * 8, xl = 240 - hw, xr = 240 + hw, at = x => x + (240 - x) * (EY - SY) / (EY - y);
      g.append(L(30, SY, 450, SY, 'stroke:var(--sub);stroke-width:3'), txt(450, SY + 20, t('sc'), 'e s')); [[xl, '--blue'], [xr, '--acc']].forEach(([x, c]) => { const far = y > SY ? SY - 6 : y; const k = (EY - far) / (EY - y); g.append(L(x, EY, x + (240 - x) * k, far, `stroke:var(${c});stroke-width:2;opacity:.8`), s('circle', { cx: x, cy: EY, r: 13, style: `fill:var(--card);stroke:var(${c});stroke-width:3` }), s('circle', { cx: x, cy: EY - 5, r: 5, style: `fill:var(${c})` })); });
      [[xl, '--blue'], [xr, '--acc']].forEach(([x, c]) => g.append(s('circle', { cx: at(x), cy: SY, r: 8, style: `fill:var(${c});stroke:var(--ink);stroke-width:1.5` }))); g.append(s('rect', { x: 230, y: y - 10, width: 20, height: 20, rx: 4, style: 'fill:var(--ok);stroke:var(--ink);stroke-width:1.5' }), txt(258, y + 5, t('ob'), 's b'));
      const k = d === 1 ? 'm0' : d < 1 ? 'm1' : d >= 7 ? 'm3' : 'm2'; view.replaceChildren(h('div', { class: 'read' }, rd(t('s'), t('sn', { n: sh.toFixed(1).replace('-', '−') }))), g, h('p', { class: 'lbl' }, t('lg')), msg(t(k))); if (!u) return; if (d === 1) api.done(0); if (d < 1) api.done(1); if (d === 5) was5 = true; if (d === 10 && was5) api.done(2);
    }
    draw();
  });

  add('gyromix', (el, t, api) => {
    let m = 0, w = 0, b = .8; const W = [.05, .1, .2, .5, 1, 2, 6, 25, 60], view = h('div'), DT = .01, N = 3000, r = rng(4), nz = Array.from({ length: N }, () => (r() + r() + r() - 1.5) * 1.2), T = i => { const x = i * DT; return 14 * Math.sin(x * .62) * Math.exp(-(((x - 9) / 7) ** 2)) - 11 * Math.exp(-(((x - 21) / 1.6) ** 2)) + 7 * Math.exp(-(((x - 26) / .7) ** 2)); };
    const sw = slider(t('w'), 0, 8, 1, 0, v => String(+v + 1), v => { w = +v; draw(1); }); el.append(row(t('m'), pick([0, 1, 2].map(i => [i, t('m' + i)]), 0, v => { m = v; draw(1); }).el), sw.el, slider(t('b'), 0, 2, .1, .8, v => t('bn', { n: (+v).toFixed(1) }), v => { b = +v; draw(); }).el, view);
    function draw(u) {
      sw.el.style.opacity = m === 2 ? 1 : .4; let a = 0, er = 0, sm = 0; const p = [], q = []; for (let i = 1; i < N; i++) { const v = (T(i) - T(i - 1)) / DT, acc = Math.abs(T(i + 1) - 2 * T(i) + T(i - 1)) / DT / DT; sm = sm * .985 + acc * .015; const g = T(i) + nz[i] * (2 + sm * .28) + Math.sin(i * .5) * sm * .3; a = m === 1 ? g : a + (v + b) * DT; if (m === 2) a += (g - a) * W[w] * DT; er += Math.abs(a - T(i)); if (i % 12 === 0) { p.push([i, a]); q.push([i, T(i)]); } }
      er /= N; const g = svg(480, 232, { 'aria-label': t('aria') }), X = i => 44 + i * 430 / N, Y = v => 116 - Math.max(-27, Math.min(27, v)) * 3.7; [-20, -10, 0, 10, 20].forEach(v => g.append(L(44, Y(v), 474, Y(v), 'stroke:var(--line);stroke-width:1'), txt(40, Y(v) + 4, (v < 0 ? '−' : '') + Math.abs(v) + '°', 'e s'))); [0, 10, 20, 30].forEach(v => g.append(txt(v === 30 ? 474 : X(v / DT), 228, v + (v === 30 ? t('sec') : ''), (v === 30 ? 'e' : 'm') + ' s')));
      g.append(P(q.map(([i, v]) => [X(i), Y(v)]), 'stroke:var(--sub);stroke-width:5;opacity:.6'), P(p.map(([i, v]) => [X(i), Y(v)]), 'stroke:var(--acc);stroke-width:2')); const ok = er < 1; view.replaceChildren(h('div', { class: 'read' }, rd(t('er'), t('en', { n: er.toFixed(1) }), ok ? 'ok' : er > 5 ? 'ng' : '')), g, msg(t(m < 2 ? 'r' + m : ok ? 'r2' : 'r3'))); if (!u) return; if (m === 2 && ok && b >= .5) api.done(1); if (m === 0) api.done(0);
    }
    draw();
  });

  add('vrwarp', (el, t, api) => {
    let v = 60, l = 25, w = 0; const view = h('div'); el.append(slider(t('v'), 0, 300, 20, 60, x => t('vn', { n: x }), x => { v = +x; draw(1); }).el, slider(t('l'), 5, 60, 5, 25, x => t('ln', { n: x }), x => { l = +x; draw(1); }).el, row(t('w'), pick([0, 1].map(i => [i, t('w' + i)]), 0, x => { w = x; draw(1); }).el), view);
    function draw(u) {
      const raw = v * l / 1000, e = w ? v * .002 : raw, ppd = 9, sh = w ? raw - e : 0, g = svg(480, 214, { 'aria-label': t('aria') }), id = 'vw' + Math.random().toString(36).slice(2, 8), c = s('g', { 'clip-path': `url(#${id})` }), x0 = 240, off = e * ppd, img = -sh * ppd; g.append(s('clipPath', { id }, s('rect', { x: 6, y: 6, width: 468, height: 202, rx: 14 })), c);
      c.append(s('rect', { x: 0, y: 0, width: 480, height: 214, style: 'fill:var(--rule)' })); const B = 8 * 0; c.append(s('rect', { x: 6 + img - B, y: 0, width: 468 + 2 * B, height: 150, style: 'fill:var(--bluesoft)' }), s('rect', { x: 6 + img - B, y: 150, width: 468 + 2 * B, height: 64, style: 'fill:var(--okbg)' }));
      const tree = (x, k, d) => [s('rect', { x: x - 7 * k, y: 158 - 38 * k, width: 14 * k, height: 44 * k, style: d ? 'fill:none;stroke:var(--ink);stroke-width:2;stroke-dasharray:5 4' : 'fill:var(--accsoft);stroke:var(--acc);stroke-width:2' }), s('circle', { cx: x, cy: 158 - 62 * k, r: 34 * k, style: d ? 'fill:none;stroke:var(--ink);stroke-width:2;stroke-dasharray:5 4' : 'fill:var(--ok);stroke:var(--ink);stroke-width:1.5;fill-opacity:.8' })]; [-190, -95, 105, 200].forEach((q, i) => c.append(s('path', { d: `M${x0 + off + q - 46} 150 L${x0 + off + q} ${108 - i % 2 * 14} L${x0 + off + q + 46} 150Z`, style: 'fill:var(--soft);stroke:var(--sub);stroke-width:1.2' })));
      c.append(...tree(x0 + off, 1, 0), ...tree(x0, 1, 1)); if (e > .15) c.append(L(x0, 196, x0 + off, 196, 'stroke:var(--ng);stroke-width:5')); g.append(s('rect', { x: 6, y: 6, width: 468, height: 202, rx: 14, style: 'fill:none;stroke:var(--sub);stroke-width:3' }));
      const k = w ? (sh > 6 ? 'r3' : 'r2') : raw < 2 ? 'r0' : 'r1'; view.replaceChildren(h('div', { class: 'read' }, rd(t('e'), t('en', { n: e.toFixed(1) }), e < 1 ? 'ok' : e >= 4 ? 'ng' : ''), ...(w ? [rd(t('ed'), t('en', { n: sh.toFixed(1) }), sh > 6 ? 'ng' : '')] : [])), g, msg(t(k))); if (!u) return; if (!w && raw >= 4) api.done(0); if (w && raw >= 1) api.done(1); if (w && sh > 6) api.done(2);
    }
    draw();
  });

  add('lenswarp', (el, t, api) => {
    let k = .25, c = 0; const view = h('div'), bend = r => r + k * r ** 3, inv = q => { let r = q; for (let i = 0; i < 12; i++) r -= (bend(r) - q) / (1 + 3 * k * r * r); return r; };
    el.append(slider(t('k'), 0, .4, .05, .25, v => (+v).toFixed(2), v => { k = +v; draw(1); }).el, row(t('c'), pick([0, 1, 2].map(i => [i, t('c' + i)]), 0, v => { c = v; draw(1); }).el), view);
    function draw(u) {
      const g = svg(480, 250, { 'aria-label': t('aria') }), pre = r => c === 1 ? inv(r) : c === 2 ? (r + inv(r)) / 2 : r, map = (f, x, y) => { const r = Math.hypot(x, y) || 1e-9, q = f(r) / r; return [x * q, y * q]; }, grid = (cx, f, col) => { for (let i = -4; i <= 4; i++) for (const o of [0, 1]) { const p = []; for (let j = -20; j <= 20; j++) { const a = i / 4 * .8, b = j / 20 * .8, [x, y] = map(f, o ? a : b, o ? b : a); p.push([cx + x * 96, 138 + y * 96]); } g.append(P(p, `stroke:var(${col});stroke-width:${i === 0 ? 2.4 : 1.6}`)); } };
      g.append(txt(118, 16, t('a'), 'm b s'), txt(362, 16, t('b'), 'm b s'), s('rect', { x: 4, y: 24, width: 228, height: 222, rx: 10, style: 'fill:none;stroke:var(--line)' }), s('rect', { x: 248, y: 24, width: 228, height: 222, rx: 10, style: 'fill:none;stroke:var(--line)' })); grid(118, pre, '--blue'); grid(362, r => bend(pre(r)), c === 1 ? '--ok' : '--acc');
      view.replaceChildren(g, msg(t('r' + c))); if (!u) return; if (c === 0 && k >= .35) api.done(0); if (c === 1 && k >= .1) api.done(1);
    }
    draw();
  });
})();
