/* 技術の紹介「オンライン対戦」 */
(() => {
  const { add, h, s, svg, txt, line, path, box, pick, slider, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x), chk = (l, f) => { const c = h('input', { type: 'checkbox', onchange: () => f(c.checked) }); return h('label', { style: 'display:flex;gap:10px;align-items:flex-start;margin:.7em 0;cursor:pointer' }, c, h('span', {}, l)); };
  const stepd = P => 'M' + P.map(([x, y], i) => (i ? `H${x.toFixed(1)}V` : `${x.toFixed(1)},`) + y.toFixed(1)).join('');

  add('npredict', (el, t, api) => {
    let m = 0, L = 250, blk = false, back0 = false; const view = h('div');
    el.append(row(t('m'), pick([0, 1, 2].map(i => [i, t('m' + i)]), 0, v => { m = v; draw(); }).el), slider(t('l'), 20, 400, 10, L, v => t('ms', { n: v }), v => { L = v; draw(); }).el, chk(t('b'), v => { blk = v; draw(); }), view);
    function draw() {
      const E = []; for (let i = 1; i <= 6; i++) { E.push([i * 120, 0, i]); E.push([i * 120 + L, 1, i]); } E.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const sv = k => blk ? Math.min(3, k) : k; let x = 0, sent = 0, ack = 0, bk = 0; const P = [[0, 0]]; E.forEach(([tm, k, i]) => { const o = x; if (!k) { sent = i; if (m) x++; } else { ack = i; x = m === 0 ? sv(i) : m === 1 ? sv(i) : sv(i) + sent - i; } if (x !== o) P.push([tm, x]); if (x < o) bk++; });
      P.push([1180, x]); const S = svg(480, 244, { 'aria-label': t('aria') }), X = v => 34 + v * .372, Y = v => 200 - v * 29; for (let i = 0; i <= 6; i++) S.append(line(34, Y(i), 474, Y(i), 'lns'), txt(26, Y(i) + 5, i, 'e s mono')); for (let i = 1; i <= 6; i++) S.append(line(X(i * 120), 18, X(i * 120), 200, 'ln dash')); [0, 200, 400, 600, 800, 1000].forEach(v => S.append(txt(X(v), 218, v, 'm s mono'))); S.append(txt(474, 238, t('ax'), 'e s'), txt(4, 12, t('ay'), 's')); const p = path(stepd(P.map(([a, b]) => [X(a), Y(b)])), 'ln ' + (bk ? 'lnr' : 'lna')); p.style.strokeWidth = 3.5; S.append(p);
      if (m === 1 && bk && !blk) { api.done(0); back0 = true; } if (m === 2 && !blk && back0) api.done(1); if (m === 2 && blk && bk) api.done(2); view.replaceChildren(h('div', { class: 'read' }, rd(t('d'), t('ms', { n: m ? 0 : L }), m ? 'ok' : 'ng'), rd(t('bk'), t('tm', { n: bk }), bk ? 'ng' : 'ok')), S, msg(t(m === 0 ? 's0' : m === 2 ? bk ? 's3' : 's2' : bk ? blk && L <= 120 ? 's3' : 's1' : 's4')));
    }
    draw();
  });

  add('interp', (el, t, api) => {
    let m = 0, g = 100, ls = false; const view = h('div'), seen = new Set(), KP = [[-.3, .15], [0, .3], [.45, .85], [.6, .85], [.95, .2], [1.15, .35], [1.35, .35], [1.7, .8], [2, .9]], tr = a => { for (let i = 1; i < KP.length; i++) if (a <= KP[i][0]) { const [p, q] = [KP[i - 1], KP[i]], u = (a - p[0]) / (q[0] - p[0]); return p[1] + (q[1] - p[1]) * u; } return .9; };
    el.append(row(t('m'), pick([0, 1, 2].map(i => [i, t('m' + i)]), 0, v => { m = v; draw(); }).el), slider(t('g'), 20, 200, 10, g, v => t('ms', { n: v }), v => { g = v; draw(); }).el, chk(t('ls'), v => { ls = v; draw(); }), view);
    function draw() {
      const G = g / 1000, K = []; for (let k = -4; k * G <= 1.7; k++) { if (ls && k === Math.round(.8 / G)) continue; K.push([k * G, tr(k * G)]); } const dl = Math.max(.1, G * (ls ? 2 : 1.01)), sh = a => { let i = 0; while (i + 1 < K.length && K[i + 1][0] <= a) i++; if (m === 0) return K[i][1]; if (m === 1) { const [p, q] = [K[Math.max(0, i - 1)], K[i]]; return q[1] + (q[1] - p[1]) / (q[0] - p[0] || 1) * (a - q[0]); } const b = a - dl; i = 0; while (i + 1 < K.length && K[i + 1][0] <= b) i++; const p = K[i], q = K[i + 1]; return q ? p[1] + (q[1] - p[1]) * (b - p[0]) / (q[0] - p[0]) : p[1]; };
      const S = svg(480, 220, { 'aria-label': t('aria') }), X = a => 8 + a * 290, Y = v => 188 - v * 170, D = [], T = []; let j = 0, e = 0, last = null; for (let f = 0; f <= 96; f++) { const a = f / 60, v = sh(a); if (last !== null) j = Math.max(j, Math.abs(v - last)); last = v; e += Math.abs(v - tr(a)) / 97; D.push([X(a), Y(v)]); T.push([X(a), Y(tr(a))]); }
      const l = path('M' + T.map(p => p.map(v => v.toFixed(1)).join(',')).join('L'), 'ln'); l.style.cssText = 'opacity:.28;stroke-width:7'; const c = path(m === 0 ? stepd(D) : 'M' + D.map(p => p.map(v => v.toFixed(1)).join(',')).join('L'), 'ln ' + (m === 2 ? 'lng' : 'lnr')); c.style.strokeWidth = 2.6; S.append(line(4, 196, 476, 196, 'ln'), l, c); K.forEach(([a, v]) => { if (a >= 0 && a <= 1.6) S.append(s('circle', { cx: X(a), cy: Y(v), r: 4, style: 'fill:var(--ink)' })); }); S.append(txt(476, 214, t('ax'), 'e s'));
      seen.add(m); if (seen.size === 3) api.done(0); if (m === 2 && ls && j < .06) api.done(1); view.replaceChildren(h('div', { class: 'read' }, rd(t('j'), t('p', { n: (j * 100).toFixed(0) }), j > .06 ? 'ng' : 'ok'), rd(t('e'), t('p', { n: (e * 100).toFixed(0) }))), S, msg(t(m === 2 ? ls ? 's3' : 's2' : 's' + m)));
    }
    draw();
  });

  add('lagcomp', (el, t, api) => {
    let c = 0, L = 100, x = 240; const view = h('div'), man = (cx, col, op, dash) => { const g = s('g', { style: `opacity:${op}` }); g.append(s('circle', { cx, cy: 74, r: 13, style: `fill:var(${col});stroke:var(--line);${dash ? 'stroke-dasharray:3 3' : ''}` }), s('rect', { x: cx - 13, y: 89, width: 26, height: 38, rx: 9, style: `fill:var(${col});stroke:var(--line);${dash ? 'stroke-dasharray:3 3' : ''}` })); return g; };
    el.append(row(t('c'), pick([[0, t('c0')], [1, t('c1')]], 0, v => { c = v; draw(); }).el), slider(t('l'), 0, 250, 10, L, v => t('ms', { n: v }), v => { L = v; draw(); }).el, slider(t('x'), 140, 320, 5, x, v => String(v - 140), v => { x = v; draw(); }).el, view);
    function draw() {
      const ago = 2 * L + 50, nx = Math.min(455, x + ago * .34), hit = c || nx - x < 20, hid = nx > 366, S = svg(480, 176, { 'aria-label': t('aria') }); S.append(line(4, 128, 476, 128, 'ln')); const w = s('rect', { x: 350, y: 34, width: 126, height: 94, rx: 4, style: 'fill:var(--sub);fill-opacity:.28;stroke:var(--line)' }); S.append(man(nx, '--blue', 1), w, txt(413, 52, t('wl'), 'm s b'), man(x, '--blue', .38, 1)); S.append(s('circle', { cx: 40, cy: 74, r: 13, style: 'fill:var(--acc);stroke:var(--line)' }), s('rect', { x: 27, y: 89, width: 26, height: 38, rx: 9, style: 'fill:var(--acc);stroke:var(--line)' }), txt(40, 146, t('sh'), 'm s')); const l = line(56, 104, hit ? x - 13 : 476, 104, 'ln ' + (hit ? 'lng' : 'lnr')); l.style.strokeWidth = 2.5; S.append(l, txt(x, 146, t('bk'), 'm s'), txt(x, 164, t('ago', { n: ago }), 'm s b'));
      if (!hit) api.done(0); if (c && ago > 90) api.done(1); if (c && hid) api.done(2); view.replaceChildren(h('div', { class: 'read' }, rd(t('r'), t(hit ? 'hit' : 'miss'), hit ? 'ok' : 'ng')), S, msg(t(!hit ? 's0' : !c ? 's3' : hid ? 's2' : 's1')));
    }
    draw();
  });

  add('rollback', (el, t, api) => {
    let m = 0, L = 3; const Q = [...'・'.repeat(5) + '→'.repeat(10) + '↓'.repeat(6) + '→'.repeat(11)], view = h('div'); let six = false;
    el.append(row(t('m'), pick([[0, t('m0')], [1, t('m1')]], 0, v => { m = v; draw(); }).el), slider(t('l'), 0, 10, 1, L, v => t('fr', { n: v }), v => { L = v; draw(); }).el, view);
    function draw() {
      const U = Q.map((_, i) => m ? Q[Math.max(0, i - L)] : i < L ? '' : Q[i - L]), bad = m ? U.map((u, i) => u !== Q[i]) : U.map(() => false), n = bad.filter(Boolean).length, S = svg(480, 150, { 'aria-label': t('aria') }), cell = (i, y, v, st) => { const x = 3 + i * 14.85; S.append(s('rect', { x, y, width: 13.4, height: 30, rx: 3, style: st }), txt(x + 6.7, y + 20, v === '・' ? '–' : v, 'm b', { style: 'font-size:12px' })); }; S.append(txt(4, 16, t('rl'), 's b'), txt(4, 92, t('us'), 's b')); Q.forEach((v, i) => { cell(i, 24, v, 'fill:var(--bluesoft);stroke:var(--blue)'); cell(i, 100, U[i], bad[i] ? 'fill:var(--ngbg);stroke:var(--ng);stroke-width:2' : U[i] ? 'fill:var(--okbg);stroke:var(--ok)' : 'fill:var(--soft);stroke:var(--rule)'); }); for (const i of [5, 15, 21]) if (i + L < 32) { const l = line(9.7 + i * 14.85, 54, 9.7 + (i + L) * 14.85, 100, 'ln dash'); l.style.opacity = .45; S.append(l); }
      if (!m && L >= 6) { api.done(0); six = true; } if (m && L >= 6 && six) api.done(1); view.replaceChildren(h('div', { class: 'read' }, rd(t('d'), t('fr', { n: m ? 0 : L }), m || L < 3 ? 'ok' : 'ng'), rd(t('rb'), m ? t('of', { n }) : '—')), S, msg(t(m ? 's1' : 's0')));
    }
    draw();
  });
})();
