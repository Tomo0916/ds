/* 講座「締め切りを守る：速さより、まにあうこと」 */
(() => {
  const { add, h, s, svg, txt, line, slider, pick, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = (m, c) => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, c ? h('b', { class: c }, m) : m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x), ink = 'fill:#101114;font-weight:700';

  add('fastorfit', (el, t, api) => {
    /* A はふだん速いが、まれに遅い。B はいつも同じくらい */
    const r = rng(4), N = 1000, A = [...Array(N)].map(() => r() < .012 ? 14 + r() * 22 : 1.4 + r() * 1.6), B = [...Array(N)].map(() => 7.2 + r() * 1.6), av = a => a.reduce((x, y) => x + y, 0) / N; let d = 40; const view = h('div'); el.append(slider(t('d'), 2, 40, 1, d, v => t('ms', { n: v }), v => { d = +v; draw(1); }).el, view);
    function draw(u) {
      const g = svg(480, 250, { 'aria-label': t('aria') }), X = v => 20 + v * 11.2, out = [A, B].map(a => a.filter(v => v > d).length); g.append(s('rect', { x: X(d), y: 6, width: Math.max(0, 472 - X(d)), height: 216, style: 'fill:var(--ngbg)' })); [A, B].forEach((a, k) => { const y0 = 104 + k * 112, H = Array(40).fill(0); a.forEach(v => { H[Math.min(39, Math.floor(v))]++; }); g.append(line(16, y0, 472, y0, 'ln'), txt(20, y0 - 84, t(k ? 'b' : 'a'), 'b')); H.forEach((n, i) => { if (n) { const q = Math.max(4, Math.log10(n + 1) * 24); g.append(s('rect', { x: X(i) + 1, y: y0 - q, width: 9.4, height: q, class: i >= d ? 'fr' : k ? 'fg' : 'fb' })); } }); }); g.append(line(X(d), 6, X(d), 222, 'lna')); [0, 10, 20, 30, 40].forEach(v => g.append(txt(Math.min(X(v), 460), 242, v, 'm s mono')));
      const k = out[0] ? out[1] ? 's2' : 's1' : 's0'; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('ava'), t('ms', { n: av(A).toFixed(1) })), rd(t('avb'), t('ms', { n: av(B).toFixed(1) }))), h('div', { class: 'read' }, rd(t('lta'), t('kai', { n: out[0] }), out[0] ? 'ng' : 'ok'), rd(t('ltb'), t('kai', { n: out[1] }), out[1] ? 'ng' : 'ok')), msg(t(k))); if (!u) return; if (out[0] && !out[1]) api.done(0);
    }
    draw();
  });

  const COL = ['var(--acc)', 'var(--blue)', 'var(--ok)'];
  add('rtsched', (el, t, api) => {
    const P = [4, 10], C = [1, 7], HZ = 40; let m = 0; const view = h('div'), nm = ['a', 'b']; el.append(slider(t('ca'), 1, 4, 1, C[0], v => t('ms', { n: v }), v => { C[0] = +v; draw(1); }).el, slider(t('cb'), 1, 10, 1, C[1], v => t('ms', { n: v }), v => { C[1] = +v; draw(1); }).el, row(t('m'), pick([0, 1, 2].map(i => [i, t('m' + i)]), m, v => { m = +v; draw(1); }).el), view);
    const run = m => { const L = [0, 0], D = [0, 0], G = [], miss = []; let cur = -1, Q = []; for (let x = 0; x <= HZ; x++) { for (const i of [0, 1]) if (x % P[i] === 0) { if (L[i] > 0) { miss.push([i, x]); L[i] = 0; Q = Q.filter(q => q !== i); if (cur === i) cur = -1; } if (x < HZ) { L[i] = C[i]; D[i] = x + P[i]; Q.push(i); } } if (x === HZ) break; const R = [0, 1].filter(i => L[i] > 0); let k = -1; if (R.length) { if (!m) { if (cur < 0 || !L[cur]) { cur = Q.find(q => L[q] > 0); } k = cur; } else k = m === 1 ? R[0] : R.sort((a, b) => D[a] - D[b] || (a === G[x - 1] ? -1 : b === G[x - 1] ? 1 : a - b))[0]; } G.push(k); if (k >= 0 && !--L[k]) { Q = Q.filter(q => q !== k); if (!m) cur = -1; } } return { G, miss }; };
    function draw(u) {
      const { G, miss } = run(m), use = C[0] / P[0] + C[1] / P[1], g = svg(480, 262, { 'aria-label': t('aria') }), W = 22.8, X = x => 12 + x * W; [0, 1].forEach(hf => { const y = 8 + hf * 128; [0, 1].forEach(i => { const yy = y + 18 + i * 42; g.append(line(12, yy + 30, 468, yy + 30, 'lns')); for (let x = 0; x < 20; x++) { const q = hf * 20 + x; if (G[q] === i) g.append(s('rect', { x: X(x) + .5, y: yy, width: W - 1, height: 30, style: `fill:${COL[i]}` })); } for (let q = hf * 20; q <= hf * 20 + 20; q++) if (q % P[i] === 0) { const bad = miss.some(z => z[0] === i && z[1] === q), l = line(X(q - hf * 20), yy - 7, X(q - hf * 20), yy + 34, bad ? 'lnr' : 'ln'); l.style.strokeWidth = bad ? 4 : 1.6; g.append(l); if (bad) g.append(s('circle', { cx: X(q - hf * 20), cy: yy - 7, r: 6, class: 'fr' })); } }); [0, 4, 8, 12, 16, 20].forEach(x => g.append(txt(Math.max(18, Math.min(X(x), 460)), y + 116, hf * 20 + x, 'm s mono'))); });
      const over = use > 1.0001; view.replaceChildren(h('div', { class: 'row', style: 'gap:1em' }, ...nm.map((n, i) => h('span', { style: 'display:inline-flex;gap:.4em;align-items:center' }, h('i', { style: `width:12px;height:12px;background:${COL[i]}` }), t(n)))), g, h('div', { class: 'read' }, rd(t('use'), `${(use * 100).toFixed(0)}%`, over ? 'ng' : ''), rd(t('miss'), t('kai', { n: miss.length }), miss.length ? 'ng' : 'ok')), msg(t(over ? 's3' : miss.length ? 's' + m : 's4'), miss.length ? '' : 'ok')); if (!u) return; if (!over && run(0).miss.length && !run(1).miss.length && m === 1) api.done(0); if (!over && run(1).miss.length && m === 2) api.done(1);
    }
    draw();
  });

  add('invert', (el, t, api) => {
    /* 低：0から動き、1〜4の仕事の間は鍵を持つ。高：3に来て、鍵が2いる。中：4に来る */
    let L = 2, inh = 0; const view = h('div'), DL = 14; el.append(slider(t('len'), 0, 14, 1, L, v => t('ms', { n: v }), v => { L = +v; draw(1); }).el, row(t('m'), pick([0, 1].map(i => [i, t('m' + i)]), inh, v => { inh = +v; draw(1); }).el), view);
    function run() { let lo = 0, mi = L, hi = 0, own = -1, fin = -1; const G = []; for (let x = 0; x < 30; x++) { const hr = x >= 3 && hi < 4, mr = x >= 4 && mi > 0, lr = lo < 8; const wait = hr && hi >= 1 && hi < 3 && own === 2; let k = -1, st = ''; if (hr && !wait) k = 0; else if (wait && inh && lr) k = 2; else if (mr) k = 1; else if (lr) k = 2; if (k === 0) { if (hi === 1) own = 0; st = own === 0 ? 'k' : ''; hi++; if (hi === 3) own = -1; if (hi === 4) fin = x + 1; } if (k === 1) mi--; if (k === 2) { if (lo === 1) own = 2; st = own === 2 ? 'k' : ''; lo++; if (lo === 6) own = -1; } G.push([k, st, wait]); } return { G, fin }; }
    function draw(u) {
      const { G, fin } = run(), g = svg(480, 206, { 'aria-label': t('aria') }), W = 15.2, X = x => 14 + x * W; ['h', 'c', 'l'].forEach((n, i) => { const y = 26 + i * 54; g.append(txt(14, y - 6, t(n), 's'), line(14, y + 30, 470, y + 30, 'lns')); G.forEach(([k, st, w], x) => { if (k === i) { g.append(s('rect', { x: X(x) + .5, y, width: W - 1, height: 30, style: `fill:${COL[i]}` })); if (st) g.append(s('circle', { cx: X(x) + W / 2, cy: y + 15, r: 4, style: 'fill:#101114' })); } if (!i && w) g.append(s('rect', { x: X(x) + .5, y: y + 8, width: W - 1, height: 14, style: 'fill:none;stroke:var(--ng);stroke-dasharray:3 2' })); }); });
      const late = fin > DL; g.append(line(X(DL), 14, X(DL), 176, 'lnr'), txt(X(DL) + 5, 14, t('dl'), 's'), ...[0, 5, 10, 15, 20, 25, 30].map(x => g.append(txt(Math.min(X(x), 462), 196, x, 'm s mono')) || '')); view.replaceChildren(g, h('div', { class: 'read' }, rd(t('fin'), t('ms', { n: fin }), late ? 'ng' : 'ok')), msg(t(late ? 's1' : inh ? 's2' : 's0'), late ? 'ng' : '')); if (!u) return; if (late) api.done(0); if (inh && L >= 10 && !late) api.done(1);
    }
    draw();
  });
})();
