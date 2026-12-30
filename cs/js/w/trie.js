/* 単元「トライ木」 */
(() => {
  const { add, h, s, svg, txt, line, pick, btn, esc } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x);
  const mk = (W, join) => { const R = { c: '', k: new Map() }; let n = 0; W.forEach(w => { let o = R; for (const c of w) { if (!o.k.has(c)) { o.k.set(c, { c, k: new Map() }); n++; } o = o.k.get(c); } o.e = w; }); if (join) { n = 0; const go = o => { const K = [...o.k.values()]; o.k = new Map(K.map(x => { while (!x.e && x.k.size === 1) { const [y] = x.k.values(); x = { c: x.c + y.c, k: y.k, e: y.e }; } n++; go(x); return [x.c, x]; })); }; go(R); } return { R, n }; };
  const lay = (R, dx, wid) => { let y = 0, dep = 0; const L = []; const go = (o, d, x, p) => { const K = [...o.k.values()], me = { o, d, x, p, y: 0 }; L.push(me); dep = Math.max(dep, d); if (!K.length) me.y = y++; else { const ys = K.map(k => go(k, d + 1, x + (wid ? 26 + [...k.c].length * wid : dx), me)); me.y = (ys[0] + ys[ys.length - 1]) / 2; } return me.y; }; go(R, 0, 0, null); return { L, rows: y, dep }; };

  add('triet', (el, t, api) => {
    let W = ['とうふ', 'とけい'], m = '', q = ''; const view = h('div'), i1 = h('input', { class: 'in', type: 'text', maxlength: 8, value: 'とうだい', 'aria-label': t('w') }), i2 = h('input', { class: 'in', type: 'text', maxlength: 8, value: '', 'aria-label': t('q'), oninput: () => { q = i2.value.trim(); m = ''; draw(); } });
    const ins = w => { w = w.trim(); if (!w) return; if (W.includes(w)) { m = t('ex', { w }); return draw(); } const a = mk(W).n, N = [...W, w], b = mk(N); if (lay(b.R, 1).rows > 11) { m = t('fl'); return draw(); } W = N; m = t('wa', { w, n: b.n - a }); if (b.n - a === 1 && [...w].length > 1) api.done(0); draw(); };
    el.append(row(t('w'), i1, btn(t('add'), () => ins(i1.value), 'primary')), h('div', { class: 'row' }, btn(t('pre'), () => { W = ['とうふ', 'とけい', 'とうだい', 'とうきょう', 'とんぼ', 'さくら', 'さくらんぼ', 'さかな']; m = ''; draw(); }, 'sm'), btn(t('clr'), () => { W = []; m = ''; draw(); }, 'sm')), row(t('q'), i2), view);
    i1.addEventListener('keydown', e => { if (e.key === 'Enter') ins(i1.value); });
    function draw() {
      const { R, n } = mk(W), { L, rows } = lay(R, 1), H = 34, dx = 52, S = svg(480, Math.max(1, rows) * H + 16, { 'aria-label': t('aria') }), X = d => 20 + d * dx, Y = y => 22 + y * H, on = new Set([R]); let o = R, k = 0; for (const c of q) { if (!o.k.has(c)) break; o = o.k.get(c); on.add(o); k++; } const len = [...q].length, ok = len && k === len, sub = new Set(); if (ok) (function g(x) { sub.add(x); x.k.forEach(g); })(o);
      L.forEach(p => { if (p.p) S.append(line(X(p.p.d) + 12, Y(p.p.y), X(p.d) - 14, Y(p.y), 'ln' + (on.has(p.o) ? ' lna' : sub.has(p.o) ? ' lng' : ' lns'))); }); L.forEach(p => { const c = on.has(p.o) ? 'acc' : sub.has(p.o) ? 'ok' : 'line'; if (p.o.e) S.append(s('circle', { cx: X(p.d), cy: Y(p.y), r: 16, style: `fill:none;stroke:var(--${c})` })); S.append(s('circle', { cx: X(p.d), cy: Y(p.y), r: 12.5, style: `fill:var(--${c === 'acc' ? 'accsoft' : c === 'ok' ? 'okbg' : 'card'});stroke:var(--${c});stroke-width:1.5` }), txt(X(p.d), Y(p.y) + 5, p.o.c, 'm b')); });
      const l = []; (function g(x) { if (x.e) l.push(x.e); x.k.forEach(g); })(o); if (ok && l.length >= 3) api.done(1); if (len && !ok && k < 2) api.done(2);
      view.replaceChildren(msg(!len ? m || t('non') : ok ? t('ok', { q, l: l.join('、') }) : t('no', { q, n: k + 1 })), S, h('p', { class: 'lbl' }, t('info', { n: W.length, k: n, c: W.reduce((a, w) => a + [...w].length, 0) })));
    }
    draw();
  });

  add('radix', (el, t, api) => {
    const D = [['さくら', 'さくらんぼ', 'とうきょう', 'とうきょうタワー', 'とうふ', 'とうほく'], ['international', 'internet', 'interval', 'interview', 'into'], ['/home/tomo/photo/2026', '/home/tomo/photo/2027', '/home/tomo/report', '/usr/bin']]; let m = 0, d = 0; const view = h('div'), seen = new Set();
    el.append(row(t('d'), pick([0, 1, 2].map(i => [i, t('d' + i)]), 0, v => { d = v; draw(); }).el), row(t('m'), pick([[0, t('m0')], [1, t('m1')]], 0, v => { m = v; draw(); }).el), view);
    function draw() {
      const { R, n } = mk(D[d], m), { L, rows, dep } = lay(R, 1, m ? d ? 9.2 : 15.5 : 0), mx = Math.max(...L.map(p => p.d)), dx = 456 / Math.max(6, mx), X = p => m ? 12 + p.x : 12 + p.d * dx, Y = y => 20 + y * 36, S = svg(480, rows * 36 + 6, { 'aria-label': t('aria') }); L.forEach(p => { if (!p.p) return; const x0 = X(p.p), x1 = X(p); S.append(line(x0, Y(p.p.y), m ? x0 + 14 : x0, Y(p.y), 'ln'), line(m ? x0 + 14 : x0, Y(p.y), x1, Y(p.y), 'ln')); S.append(txt(m ? x0 + 16 : (x0 + x1) / 2, Y(p.y) - 6, p.o.c, (m ? '' : 'm ') + 'b mono s')); }); L.forEach(p => S.append(s('circle', { cx: X(p), cy: Y(p.y), r: p.o.e ? 5.5 : 4, style: `fill:var(${p.o.e ? '--acc' : '--ink'})` })));
      seen.add(d + '' + m); if ([0, 1, 2].some(i => seen.has(i + '0') && seen.has(i + '1'))) api.done(0); if ([0, 1, 2].every(i => seen.has(i + '1'))) api.done(1); view.replaceChildren(h('div', { class: 'read' }, rd(t('k'), t('n', { n }), m ? 'ok' : ''), rd(t('lv'), t('s', { n: dep }))), S, msg(t('s' + m)));
    }
    draw();
  });

  add('lpm', (el, t, api) => {
    const T = [['', 1], ['1', 2], ['101', 3], ['1011', 4], ['001', 5]]; let B = [1, 0, 0, 1, 1, 0]; const view = h('div'), bs = B.map((_, i) => h('button', { type: 'button', class: 'btn', style: 'min-width:44px;font-family:monospace;font-size:1.1rem', onclick: () => { B[i] ^= 1; draw(); } })); el.append(h('p', { class: 'lbl' }, t('ip')), h('div', { class: 'row' }, ...bs), view);
    function draw() {
      const a = B.join(''); bs.forEach((b, i) => { b.textContent = B[i]; b.setAttribute('aria-label', `${i + 1}: ${B[i]}`); }); const M = T.filter(r => a.startsWith(r[0])), best = M.reduce((x, y) => y[0].length > x[0].length ? y : x); if (M.length >= 3) api.done(0); if (M.length === 1) api.done(1);
      const S = svg(480, 214, { 'aria-label': t('aria') }), N = new Map(); T.forEach(([p]) => { for (let i = 0; i <= p.length; i++) N.set(p.slice(0, i), 1); }); const P = p => { let x = 240, w = 118; for (const c of p) { x += c === '1' ? w : -w; w *= .55; } return [x, 22 + p.length * 45]; }; [...N.keys()].forEach(p => { if (!p) return; const [x0, y0] = P(p.slice(0, -1)), [x1, y1] = P(p), on = a.startsWith(p), l = line(x0, y0, x1, y1, 'ln' + (on ? ' lna' : ' lns')); if (on) l.style.strokeWidth = 4; S.append(l, txt((x0 + x1) / 2 + (p.endsWith('1') ? 12 : -12), (y0 + y1) / 2 + 2, p.slice(-1), 'm b mono')); }); [...N.keys()].forEach(p => { const [x, y] = P(p), r = T.find(q => q[0] === p), on = a.startsWith(p), w = best[0] === p; S.append(s('circle', { cx: x, cy: y, r: r ? 15 : 6, style: `fill:var(${w ? '--ok' : r ? '--card' : '--sub'});stroke:var(${on ? '--acc' : '--line'});stroke-width:${on ? 2.5 : 1.2}` })); if (r) S.append(txt(x, y + 5, r[1], 'm b', w ? { style: 'fill:var(--card)' } : {})); });
      const tb = h('table', { class: 't' }, h('tbody', {}, ...T.map(r => { const on = M.includes(r), w = r === best; return h('tr', { style: `opacity:${on ? 1 : .5};${w ? 'background:var(--okbg);font-weight:700' : ''}` }, h('td', { style: 'font-family:monospace' }, r[0] ? r[0] + '…' : t('any')), h('td', {}, t('out', { n: r[1] })), h('td', {}, on ? '○' : '')); })));
      view.replaceChildren(S, h('div', { class: 'read' }, rd(t('r'), t('out', { n: best[1] }), 'ok'), rd(t('p'), t('b', { n: best[0].length }))), h('p', { class: 'lbl' }, t('rt')), h('div', { class: 'scroll' }, tb), msg(M.length === 1 ? t('s0') : t('s2', { n: M.length })));
    }
    draw();
  });
})();
