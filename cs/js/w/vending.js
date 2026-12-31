/* 技術の紹介「自動販売機：お金を見分けて、おつりを出す」 */
(() => {
  const { add, h, s, svg, txt, line, slider, pick, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = (m, c) => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, c ? h('b', { class: c }, m) : m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x), ink = 'fill:#101114;font-weight:700';
  const gs = r => { let u = 0; while (!u) u = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r()); };

  add('coinjudge', (el, t, api) => {
    /* 横：重さ、縦：電気の通しやすさ（銅を100とした、めやす） */
    const N = 200, r = rng(31), mk = (w, c, sw, sc) => [...Array(N)].map(() => [w + gs(r) * sw, c + gs(r) * sc]), Y = [{ w: 7.2, c: 5, g: mk(7.2, 5, .045, .28), f: mk(7.2, 5, .08, .28), raw: mk(7.7, 5, .05, .28) }, { w: 7, c: 8, g: mk(7, 8, .045, .28), f: mk(7, 5, .08, .28), raw: mk(7.7, 5, .05, .28) }]; let y = 0, z = 10; const view = h('div'); el.append(row(t('y'), pick([0, 1].map(i => [i, t('y' + i)]), y, v => { y = +v; draw(1); }).el), slider(t('z'), 1, 30, 1, z, v => t('zu', { n: v }), v => { z = +v; draw(1); }).el, view);
    function draw(u) {
      const q = Y[y], dw = z * .015, dc = z * .095, X = v => 40 + (v - 6.7) * 370, Q = v => 214 - (v - 3) * 28, inn = p => Math.abs(p[0] - q.w) <= dw && Math.abs(p[1] - q.c) <= dc, g = svg(480, 256, { 'aria-label': t('aria') }); g.append(line(36, 220, 474, 220, 'ln'), line(36, 10, 36, 220, 'ln')); [6.8, 7, 7.2, 7.4, 7.6, 7.8].forEach(v => g.append(txt(X(v), 236, v.toFixed(1), 'm s mono'))); [4, 6, 8, 10].forEach(v => g.append(txt(30, Q(v) + 5, v, 'e s mono'))); g.append(txt(474, 252, t('ax'), 'e s'), txt(42, 14, t('ay'), 's'));
      const clip = (a, b, c) => Math.max(b, Math.min(c, a)), x0 = clip(X(q.w - dw), 37, 474), x1 = clip(X(q.w + dw), 37, 474), y0 = clip(Q(q.c + dc), 10, 219), y1 = clip(Q(q.c - dc), 10, 219); g.append(s('rect', { x: x0, y: y0, width: x1 - x0, height: y1 - y0, rx: 4, style: 'fill:var(--accsoft);stroke:var(--acc);stroke-width:2.5' })); [[q.raw, 'fk', 2.4], [q.f, 'fr', 2.8], [q.g, 'fb', 2.8]].forEach(([P, c, R]) => P.forEach(p => g.append(s('circle', { cx: X(p[0]).toFixed(1), cy: Q(p[1]).toFixed(1), r: R, class: c, style: 'opacity:.75' + (c === 'fk' ? ';fill:var(--sub)' : '') }))));
      const rej = 100 * q.g.filter(p => !inn(p)).length / N, acc = 100 * q.f.filter(inn).length / N; view.replaceChildren(g, h('div', { class: 'row', style: 'gap:1em;flex-wrap:wrap' }, ...[['var(--blue)', 'l0'], ['var(--ng)', 'l1'], ['var(--sub)', 'l2']].map(([c, k]) => h('span', { style: 'display:inline-flex;gap:.4em;align-items:center' }, h('i', { style: `width:12px;height:12px;border-radius:50%;background:${c}` }), t(k)))), h('div', { class: 'read' }, rd(t('rej'), `${rej.toFixed(1)}%`, rej > 5 ? 'ng' : 'ok'), rd(t('acc'), `${acc.toFixed(1)}%`, acc > 5 ? 'ng' : 'ok')), msg(t(rej > 5 && acc <= 5 ? 's1' : acc > 5 ? (y ? 's3' : 's0') : 's2'), rej <= 5 && acc <= 5 ? 'ok' : '')); if (!u) return; if (!y && acc > 80) api.done(0); if (y && rej <= 1 && acc <= 1) api.done(1);
    }
    draw();
  });

  add('coinskin', (el, t, api) => {
    /* 渦電流のとどく深さ δ = √(ρ / πfμ)。表面からの重みは e^(−2z/δ) */
    const RC = 1.75e-8, RN = 3.4e-7, TH = 1.8, SK = .35, mu = 4e-7 * Math.PI; let k = 45; const F = () => Math.round(10 * Math.pow(100, k / 100)), d = f => Math.sqrt(RN / (Math.PI * f * 1000 * mu)) * 1000, view = h('div'), sense = (f, core) => { const D = d(f); let a = 0, w = 0; for (let z = .01; z < TH / 2; z += .02) { const q = Math.exp(-2 * z / D); w += q; a += q * (core && z > SK ? Math.log(RN / RC) : 0); } return Math.exp(a / w); }; const one = 1;
    el.append(slider(t('f'), 0, 100, 1, k, () => `${F()} kHz`, v => { k = +v; draw(1); }).el, view);
    function draw(u) {
      const f = F(), D = d(f), g = svg(480, 190, { 'aria-label': t('aria') }), sc = 62, a = sense(f, false) / one, b = sense(f, true) / one, H = TH * sc; [0, 1].forEach(i => { const x = 14 + i * 240, y = 34; g.append(txt(x, 20, t(i ? 'b' : 'a'), 's b'), s('rect', { x, y, width: 210, height: H, rx: 4, style: 'fill:var(--soft);stroke:var(--sub)' })); if (i) g.append(s('rect', { x: x + 1, y: y + SK * sc, width: 208, height: (TH - 2 * SK) * sc, style: 'fill:#c9824a;opacity:.75' })); for (let j = 0; j < 18; j++) { const z = j * .05; const o = Math.exp(-2 * z / D); g.append(...[y + z * sc, y + H - (z + .05) * sc].map(yy => s('rect', { x: x + 1, y: yy, width: 208, height: .05 * sc + .3, style: `fill:var(--acc);opacity:${(o * .72).toFixed(3)}` }))); } g.append(txt(x + 105, 166, t(i ? 'mb' : 'ma'), 'm s')); });
      const df = b / a; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('dep'), t('mm', { n: Math.min(9.9, D / 2).toFixed(2) })), rd(t('va'), a.toFixed(1)), rd(t('vb'), b.toFixed(1), df > 3 ? 'ok' : '')), msg(t(df < 1.6 ? 's0' : df < 4 ? 's1' : 's2'), df >= 4 ? 'ok' : '')); if (!u) return; if (df < 1.6) api.done(0); if (df >= 4) api.done(1);
    }
    draw();
  });

  add('changebox', (el, t, api) => {
    const K = [[500, 100, 50, 10], [50, 20, 10]], ST = [[1, 4, 1, 4], [2, 6, 0]]; let c = 0, a = [380, 60]; const seen = new Set(), view = h('div'), ctl = h('div');
    const greedy = () => { let r = a[c]; const u = K[c].map((v, i) => { const n = Math.min(ST[c][i], Math.floor(r / v)); r -= n * v; return n; }); return { u, r }; }, all = () => { let best = null; const go = (i, r, u) => { if (!r) { const n = u.reduce((x, y) => x + y, 0); if (!best || n < best.n) best = { n, u: [...u, ...Array(K[c].length - u.length).fill(0)] }; return; } if (i === K[c].length) return; for (let k = Math.min(ST[c][i], Math.floor(r / K[c][i])); k >= 0; k--) go(i + 1, r - k * K[c][i], [...u, k]); }; go(0, a[c], []); return best; };
    const mk = () => ctl.replaceChildren(slider(t('a'), 10, c ? 200 : 990, 10, a[c], v => t('en', { n: v, u: t('u' + c) }), v => { a[c] = +v; draw(1); }).el, ...K[c].map((v, i) => slider(t('ko', { n: v, u: t('u' + c) }), 0, c ? 8 : 10, 1, ST[c][i], x => t('mai', { n: x }), x => { ST[c][i] = +x; draw(1); }).el)); el.append(row(t('c'), pick([0, 1].map(i => [i, t('c' + i)]), c, v => { c = +v; mk(); draw(); }).el), ctl, view); const COL = ['var(--acc)', 'var(--blue)', 'var(--ok)', '#d9a514'];
    function draw(u) {
      const G = greedy(), B = all(), show = (U, y, g) => { let x = 24; U.forEach((n, i) => { for (let k = 0; k < n; k++) { if (x > 466) return; const q = txt(x, y + 5, K[c][i], 'm s mono'); q.setAttribute('style', ink + ';font-size:12px'); g.append(s('circle', { cx: x, cy: y, r: 17, style: `fill:${COL[i]}` }), q); x += U.reduce((p, q) => p + q, 0) > 12 ? 24 : 36; } }); if (x === 24) g.append(txt(10, y + 5, '—')); }, g = svg(480, 138, { 'aria-label': t('aria') }); g.append(txt(4, 14, t('g0'), 's')); show(G.u, 38, g); g.append(txt(4, 82, t('g1'), 's')); if (B) show(B.u, 108, g); else g.append(txt(10, 114, t('no'), 'b'));
      const k = G.r ? (B ? 's1' : 's2') : B.n < G.u.reduce((x, y) => x + y, 0) ? 's3' : 's0'; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('left'), t('en', { n: G.r, u: t('u' + c) }), G.r ? 'ng' : 'ok')), msg(t(k), k === 's0' ? 'ok' : G.r ? 'ng' : '')); if (!u) return; if (!c && !B) api.done(0); if (c && k === 's1') api.done(1); seen.add(k);
    }
    mk(); draw();
  });

  add('coldzone', (el, t, api) => {
    const D = 30, CT = 90; /* 30日、1本が冷えるのに90分 */ const sim = (k, per) => { const r = rng(per * 7 + 3); let warm = 0, n = 0, q = Array(k).fill(0), T = 0; while (T < D * 1440) { T += -Math.log(1 - r()) * 1440 / per; if (T >= D * 1440) break; n++; if (!q.length) { warm++; continue; } const rdy = q.shift(); if (rdy > T) warm++; q.push(T + CT); } return 100 * warm / n; }; const PR = [20, 60, 150]; let k = 1, p = 0; const view = h('div'); el.append(row(t('p'), pick([0, 1, 2].map(i => [i, t('p' + i)]), p, v => { p = +v; draw(1); }).el), slider(t('k'), 1, 24, 1, k, v => t('hon', { n: v }), v => { k = +v; draw(1); }).el, view);
    function draw(u) {
      const A = [...Array(24)].map((_, i) => sim(i + 1, PR[p])), w = A[k - 1], best = A.findIndex(x => x <= 1) + 1, E = v => 20 + v * 80 / 24, g = svg(480, 232, { 'aria-label': t('aria') }), X = i => 42 + i * 18, Y = v => 200 - v * 1.75; [0, 50, 100].forEach(v => g.append(line(42, Y(v), 474, Y(v), 'lns'), txt(36, Y(v) + 5, v, 'e s mono'))); A.forEach((v, i) => g.append(s('rect', { x: X(i) + 1.5, y: Y(v), width: 7, height: Math.max(1, 200 - Y(v)), class: 'fr', style: `opacity:${i === k - 1 ? 1 : .4}` }), s('rect', { x: X(i) + 9, y: Y(E(i + 1)), width: 7, height: 200 - Y(E(i + 1)), class: 'fb', style: `opacity:${i === k - 1 ? 1 : .4}` }))); [1, 6, 12, 18, 24].forEach(i => g.append(txt(X(i - 1) + 9, 220, i, 'm s mono')));
      view.replaceChildren(g, h('div', { class: 'row', style: 'gap:1em' }, ...[['var(--ng)', 'l0'], ['var(--blue)', 'l1']].map(([c, q]) => h('span', { style: 'display:inline-flex;gap:.4em;align-items:center' }, h('i', { style: `width:12px;height:12px;background:${c}` }), t(q)))), h('div', { class: 'read' }, rd(t('w'), `${w.toFixed(1)}%`, w <= 1 ? 'ok' : 'ng'), rd(t('e'), `${Math.round(E(k))}%`)), msg(t(w > 1 ? 's0' : k <= best ? 's2' : 's1'), w <= 1 ? 'ok' : '')); if (!u) return; if (k === best && p !== 1) api.done(p ? 1 : 0);
    }
    draw();
  });
})();
