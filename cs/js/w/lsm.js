/* 講座「書きこみに強いしまい方：LSM木」 */
(() => {
  const { add, h, s, svg, txt, line, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x);

  add('lsmwrite', (el, t, api) => {
    const ME = t('me'), N = t('names').split('/'); let mem, files, r, no, m, hot, lost; const view = h('div');
    const put = (k, v, note) => { mem.set(k, v); m = note; hot = null; if (mem.size === 4) { files.unshift({ id: ++no, d: [...mem].sort((a, b) => (a[0] > b[0] ? 1 : -1)) }); mem = new Map(); if (v !== null) m = t('m2'); } draw(); };
    const old = () => { const S = new Set(mem.keys()); let n = 0; files.forEach(f => f.d.forEach(([k, v]) => { if (S.has(k) || v === null) n++; S.add(k); })); return n; };
    const reset = () => { mem = new Map(); files = []; r = rng(9); no = 0; m = t('m0'); hot = null; lost = 0; draw(); };
    const find = () => { let n = 0; for (const [id, d] of [['m', [...mem]], ...files.map(f => [f.id, f.d])]) { n++; const x = d.find(e => e[0] === ME); if (x) { hot = id; m = x[1] === null ? t('m6', { n }) : t('m5', { n, v: x[1] }); if (x[1] === null && files.some(f => f.id !== id && f.d.some(e => e[0] === ME && e[1] !== null))) api.done(0); draw(); return; } } hot = null; m = t('m7', { n }); draw(); };
    const merge = () => { if (files.length + (mem.size ? 1 : 0) < 2) { m = t('m8'); draw(); return; } const o = old(), M = new Map(); [...files].reverse().forEach(f => f.d.forEach(([k, v]) => M.set(k, v))); mem.forEach((v, k) => M.set(k, v)); mem = new Map(); files = [{ id: ++no, d: [...M].filter(e => e[1] !== null).sort((a, b) => (a[0] > b[0] ? 1 : -1)) }]; m = t('m4'); hot = null; if (o && !old()) api.done(1); draw(); };
    el.append(h('div', { class: 'row' }, btn(t('w'), () => put(ME, 10 + Math.floor(r() * 90), t('m1')), ''), btn(t('w2'), () => put(N[Math.floor(r() * N.length)], 10 + Math.floor(r() * 90), t('m1')), ''), btn(t('d'), () => put(ME, null, t('m3')), '')), h('div', { class: 'row' }, btn(t('g'), find, 'primary'), btn(t('c'), merge, ''), btn(t('re'), reset, 'sm')), view);
    function draw() {
      const S = new Set(), cell = ([k, v]) => { const o = S.has(k); S.add(k); return h('span', { style: `border:1.5px solid var(${k === ME ? '--acc' : '--line'});border-radius:7px;padding:2px 9px;background:var(${v === null ? '--ngbg' : '--card'});${o ? 'opacity:.42;text-decoration:line-through' : ''}` }, k + ' ', h('b', {}, v === null ? t('del') : v)); }, box = (l, d, on, me) => h('div', { style: `border:${on ? 3 : 2}px solid var(${on ? '--acc' : me ? '--blue' : '--rule'});border-radius:10px;padding:7px 10px;background:var(${me ? '--bluesoft' : '--card'})` }, h('span', { class: 'lbl', style: 'display:block;margin-bottom:4px' }, l), h('div', { style: 'display:flex;flex-wrap:wrap;gap:6px;min-height:30px' }, ...(d.length ? d.map(cell) : [h('span', { style: 'color:var(--sub)' }, t('e'))])));
      const o = old(); view.replaceChildren(h('div', { role: 'group', 'aria-label': t('aria'), style: 'display:grid;gap:8px;margin:10px 0;min-height:230px;align-content:start' }, box(t('mem'), [...mem], hot === 'm', 1), ...files.map(f => box(t('f', { n: f.id }), f.d, hot === f.id))), h('div', { class: 'read' }, rd(t('n'), t('ko', { n: files.length })), rd(t('old'), t('ko', { n: o }), o ? 'ng' : 'ok')), msg(m));
    }
    reset();
  });

  /* 8個のファイル。新しいものほど、狭い範囲の番号が入る。ブルームフィルタは1件10ビット、7つのハッシュ */
  add('lsmread', (el, t, api) => {
    const R = rng(77), F = Array.from({ length: 8 }, (_, i) => { const a = [0, 320, 90, 500, 200, 640, 20, 380][i], S = new Set(); while (S.size < 60) S.add(a + Math.floor(R() * 340)); return [...S].sort((x, y) => x - y); }), M = 600, hs = (x, i) => { let v = (x * 2654435761 + i * 40503 * (x + 7)) >>> 0; v ^= v >>> 15; v = Math.imul(v, 2246822519) >>> 0; v ^= v >>> 13; return (v >>> 0) % M; }, B = F.map(f => { const b = new Uint8Array(M); f.forEach(x => { for (let i = 0; i < 7; i++) b[hs(x, i)] = 1; }); return b; }), maybe = (k, x) => { for (let i = 0; i < 7; i++) if (!B[k][hs(x, i)]) return false; return true; };
    let q = 250, u = [0, 0]; const view = h('div'), U = [0, 1].map(i => btn(t('u' + i), () => { u[i] = 1 - u[i]; draw(1); }, 'sm')); el.append(slider(t('q'), 0, 1000, 1, q, v => v, v => { q = +v; draw(1); }).el, row(t('u'), ...U), view);
    function draw(d) {
      U.forEach((b, i) => b.setAttribute('aria-pressed', String(!!u[i]))); let found = 0, op = 0, sk0 = 0, sk1 = 0; const st = F.map((f, k) => { if (found) return 4; if (u[0] && (q < f[0] || q > f[59])) { sk0++; return 0; } if (u[1] && !maybe(k, q)) { sk1++; return 1; } op++; if (f.includes(q)) { found = 1; return 3; } return 2; }), C = ['--rule', '--rule', '--ng', '--ok', '--rule'], X = v => 34 + v / 1000 * 270, g = svg(480, 246, { 'aria-label': t('aria') });
      F.forEach((f, k) => { const y = 18 + k * 27; g.append(txt(22, y + 5, k + 1, 'm s'), line(X(0), y, X(1000), y, 'lns'), s('rect', { x: X(f[0]), y: y - 8, width: X(f[59]) - X(f[0]), height: 16, rx: 5, style: `fill:var(${st[k] === 3 ? '--okbg' : st[k] === 2 ? '--ngbg' : '--soft'});stroke:var(${C[st[k]]});stroke-width:2` }), txt(318, y + 5, t('s' + st[k]), 's' + (st[k] === 2 || st[k] === 3 ? ' b' : ''))); }); g.append(line(X(q), 4, X(q), 224, 'ln lna'), txt(X(q), 240, q, 'm s b'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('n'), t('of', { n: op }), op > 4 ? 'ng' : op < 2 ? 'ok' : ''), rd(t('r'), t(found ? 'y' : 'x'))), msg(t(!op ? 'm3' : op === 1 && found ? 'm4' : sk1 ? 'm2' : sk0 ? 'm1' : 'm0'))); if (!d) return; if (!found && op === 8 && !u[0] && !u[1]) api.done(0); if (!found && !op && u[0] && u[1]) api.done(1);
    }
    draw();
  });

  add('lsmfan', (el, t, api) => {
    const T = [2, 3, 4, 6, 8, 16, 32, 999], N = 256, D = T.map(c => { const L = []; let w = 0, sum = 0; for (let i = 0; i < N; i++) { (L[0] = L[0] || []).push(1); w++; for (let k = 0; k < L.length; k++) if (L[k].length >= c) { const z = L[k].reduce((a, b) => a + b, 0); L[k] = []; (L[k + 1] = L[k + 1] || []).push(z); w += z; } sum += L.reduce((a, x) => a + x.length, 0); } return [w / N, sum / N]; }); let k = 2; const view = h('div'); el.append(slider(t('t'), 0, 7, 1, k, v => T[v] > 100 ? t('no') : t('ko', { n: T[v] }), v => { k = +v; draw(1); }).el, view);
    function draw(u) {
      const g = svg(480, 220, { 'aria-label': t('aria') }), X = i => 52 + i * 52, Y = (v, m) => 176 - Math.min(1, v / m) * 146; g.append(line(30, 176, 460, 176, 'ln')); T.forEach((c, i) => { const [w, f] = D[i]; g.append(s('rect', { x: X(i) - 17, y: Y(w, 10), width: 16, height: 176 - Y(w, 10), rx: 3, style: `fill:var(--acc);opacity:${i === k ? 1 : .35}` }), s('rect', { x: X(i) + 1, y: Y(f, 40), width: 16, height: 176 - Y(f, 40), rx: 3, style: `fill:var(--blue);opacity:${i === k ? 1 : .35}` }), txt(X(i), 194, c > 100 ? '∞' : c, 'm s' + (i === k ? ' b' : ''))); }); g.append(txt(245, 214, t('ax'), 'm s'));
      const [w, f] = D[k], key = (c, l) => h('span', { style: 'font-size:14px;margin-right:16px' }, h('i', { style: `display:inline-block;width:12px;height:12px;border-radius:3px;margin-right:6px;background:var(${c})` }), l);
      view.replaceChildren(g, h('div', {}, key('--acc', t('w')), key('--blue', t('r'))), h('div', { class: 'read' }, rd(t('w'), t('kai', { n: w.toFixed(1) }), w > 6 ? 'ng' : ''), rd(t('r'), t('fl', { n: f.toFixed(1) }), f > 12 ? 'ng' : '')), msg(t(k < 2 ? 'm0' : k < 5 ? 'm1' : 'm2'))); if (!u) return; if (w >= 9) api.done(0); if (w <= 4 && f <= 10) api.done(1);
    }
    draw();
  });
})();
