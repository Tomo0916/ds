/* 講座「1人では、開けられない」 */
(() => {
  const { add, h, s, svg, txt, line, slider, pick, btn, rng, path } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = (m, c) => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, c ? h('b', { class: c }, m) : m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x);

  add('sharepoint', (el, t, api) => {
    let k = 2, S = 40, seed = 3, on = new Set(), guess = 70; const N = 5, view = h('div'), ck = h('div', { class: 'row' });
    const coef = () => { const r = rng(seed * 97 + k); if (k === 2) return [S, (r() * .5 + .5) * (S > 50 ? -1 : 1) * 11, 0]; const c = (r() < .5 ? -1 : 1) * (2 + r() * 3), top = S > 50 ? 1 : -1; return [S, -c * 5.4 - top * 3, c]; };
    el.append(row(t('k'), pick([2, 3].map(v => [v, t('nin', { n: v })]), k, v => { k = +v; on.clear(); draw(1); }).el), slider(t('s'), 10, 90, 1, S, v => v, v => { S = +v; draw(1); }).el, view, ck, slider(t('g'), 0, 100, 1, guess, v => v, v => { guess = +v; draw(1); }).el);
    function draw(u) {
      const [a, b, c] = coef(), f = x => a + b * x + c * x * x, P = [...on].sort((p, q) => p - q), X = x => 46 + x * 78, Y = v => 238 - (v + 40) * 1.24, g = svg(480, 280, { 'aria-label': t('aria') }), known = P.length >= k;
      g.append(line(X(0), 8, X(0), 252, 'lna'), line(20, Y(0), 474, Y(0), 'ln')); g.append(txt(X(0) + 6, 20, t('jiku'), 's')); for (let i = 1; i <= N; i++) g.append(txt(X(i), 270, i, 'm s'));
      const curve = (F, cls, op) => { let d = ''; for (let i = 0; i <= 60; i++) { const x = i / 60 * 5.4, y = Y(F(x)); d += (i ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Math.max(-60, Math.min(340, y)).toFixed(1); } const p = path(d, cls); p.setAttribute('style', `fill:none;opacity:${op}`); g.append(p); };
      /* 分かっている点と、秘密の候補を通る線（足りない分だけ、いくらでも引ける） */
      const thru = q => { const pts = [[0, q], ...P.slice(0, k - 1).map(x => [x, f(x)])]; while (pts.length < k) { const x = [3, 5, 1, 2, 4].find(v => !pts.some(p => p[0] === v)); pts.push([x, 20 + (q * 7 + x * 13) % 60]); } return x => pts.reduce((m, [xi, yi], i) => m + yi * pts.reduce((z, [xj], j) => j === i ? z : z * (x - xj) / (xi - xj), 1), 0); };
      const seg = s('g', {}); if (known) curve(f, 'lna', 1); else { for (let q = 5; q <= 95; q += 15) curve(thru(q), 'ln', .35); curve(thru(guess), 'lnb', 1); g.append(s('circle', { cx: X(0), cy: Y(guess), r: 6, class: 'fb' })); }
      g.append(seg); for (const i of P) g.append(s('circle', { cx: X(i), cy: Math.max(8, Math.min(272, Y(f(i)))), r: 8, class: 'fa' }), txt(X(i) + 12, Math.max(16, Y(f(i)) - 10), Math.round(f(i)), 's b')); if (known) g.append(s('circle', { cx: X(0), cy: Y(S), r: 9, class: 'fg' }), txt(X(0) + 14, Y(S) + 5, S, 'b g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('got'), t('mai', { n: P.length })), rd(t('sec'), known ? S : '？', known ? 'ok' : '')), msg(t(known ? 's2' : P.length === k - 1 ? 's1' : 's0', { n: k }), known ? 'ok' : '')); ck.replaceChildren(h('span', { class: 'lbl' }, t('open')), ...[1, 2, 3, 4, 5].map(i => { const B = btn(t('ban', { n: i }), () => { on.has(i) ? on.delete(i) : on.add(i); draw(1); ck.children[i].focus(); }); B.setAttribute('aria-pressed', String(on.has(i))); if (on.has(i)) B.style.cssText = 'background:var(--accsoft);border-color:var(--acc)'; return B; }));
      if (!u) return; if (known) draw.ok = (draw.ok || new Set()).add(k); if (draw.ok && draw.ok.size === 2) api.done(0); if (P.length === k - 1 && !known) { (draw.gs = draw.gs || new Set()).add(guess); if (draw.gs.size >= 5) api.done(1); }
    }
    draw();
  });

  add('leakmod', (el, t, api) => {
    let x = 3, m = 0; const S = 41, A = 58, view = h('div'); el.append(row(t('m'), pick([0, 1].map(i => [i, t('m' + i)]), 0, v => { m = +v; draw(1); }).el), slider(t('x'), 1, 10, 1, x, v => t('ban', { n: v }), v => { x = +v; draw(1); }).el, view);
    function draw(u) {
      const y = m ? (S + A * x) % 97 : S + A * x, ok = q => { if (m) return true; const d = y - q; return d >= 0 && d % x === 0 && d / x <= 96; }, g = svg(480, 268, { 'data-fit': 1, 'aria-label': t('aria') }); let n = 0; for (let q = 0; q < 97; q++) { const c = ok(q); n += c; const X = 4 + q % 14 * 34, Y = 4 + (q / 14 | 0) * 37; g.append(s('rect', { x: X, y: Y, width: 31, height: 33, rx: 5, class: c ? 'bxa' : 'bx', style: c ? '' : 'opacity:.4' }), txt(X + 15.5, Y + 21, q, 'm s' + (c ? ' b' : ''))); }
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('y'), y), rd(t('n'), t('ko', { n }), n === 97 ? 'ok' : 'ng')), msg(t(m ? 's2' : x === 1 && n > 80 ? 's0' : 's1', { n, x }), m ? 'ok' : 'ng')); if (!u) return; if (!m && n <= 20) api.done(0); if (m) api.done(1);
    }
    draw();
  });

  add('avgsecret', (el, t, api) => {
    let V = [62, 85, 47, 78], st = 0, seed = 1, eye = 1, C; const view = h('div'), ctl = h('div'), seen = new Set(), names = [0, 1, 2, 3].map(i => t('n' + i)); const split = () => { const r = rng(seed * 131 + 7); C = V.map(v => { const p = [0, 0, 0].map(() => Math.floor(r() * 1000)); p.push(((v - p[0] - p[1] - p[2]) % 1000 + 3000) % 1000); return p; }); }; split();
    const sl = V.map((v, i) => slider(names[i], 0, 100, 1, v, q => t('ten', { n: q }), q => { V[i] = +q; st = 0; split(); draw(1); }).el); el.append(...sl, view, ctl, row(t('eye'), pick(names.map((n, i) => [i, n]), eye, v => { eye = +v; draw(1); }).el));
    function draw(u) {
      const g = svg(480, 246, { 'data-fit': 1, 'aria-label': t('aria') }), X = j => 82 + j * 98, Y = i => 34 + i * 40, col = [0, 1, 2, 3].map(j => C.reduce((a, r) => a + r[j], 0) % 1000), tot = col.reduce((a, b) => a + b) % 1000; names.forEach((n, i) => { g.append(txt(X(i) + 46, 22, t('he', { n }), 'm s'), txt(72, Y(i) + 23, n, 'e s b')); }); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const sees = i === eye || (st >= 1 && j === eye); g.append(s('rect', { x: X(j), y: Y(i), width: 92, height: 34, rx: 6, class: sees ? 'bxa' : 'bx' }), txt(X(j) + 46, Y(i) + 23, sees ? C[i][j] : '？？？', 'm mono' + (sees ? ' b' : ''))); } for (let j = 0; j < 4; j++) { const sh = st >= 2; g.append(s('rect', { x: X(j), y: 202, width: 92, height: 36, rx: 6, class: sh ? 'bxg' : 'bx', style: sh ? '' : 'opacity:.4' }), txt(X(j) + 46, 226, sh ? col[j] : '', 'm mono b')); } g.append(txt(72, 226, t('kei'), 'e s'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('tot'), st >= 2 ? tot : '？'), rd(t('avg'), st >= 2 ? (tot / 4).toFixed(1) : '？', st >= 2 ? 'ok' : '')), msg(t('s' + st, { n: names[eye] }), st >= 2 ? 'ok' : '')); ctl.replaceChildren(h('div', { class: 'row' }, btn(t('go' + Math.min(st, 1)), () => { if (st < 2) st++; draw(1); ctl.querySelector('button').focus(); }), btn(t('re'), () => { seed++; split(); draw(1); ctl.querySelectorAll('button')[1].focus(); }))); ctl.querySelector('button').disabled = st >= 2; if (!u) return; if (st >= 2) { seen.add(seed); api.done(0); if (seen.size >= 3) api.done(1); }
    }
    draw();
  });
})();
