/* 技術の紹介「携帯電話の電波：電車で動いても、切れないわけ」 */
(() => {
  const { add, h, s, svg, txt, line, path, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x), nf = n => n.toLocaleString('en-US');

  add('cellreuse', (el, t, api) => {
    let z = 0, n = 1, w = 0, best = {}; const view = h('div');
    el.append(row(t('way'), pick([0, 1].map(i => [i, t('w' + i)]), w, v => { w = +v; draw(1); }).el), row(t('z'), pick([0, 1, 2].map(i => [i, t('z' + i)]), z, v => { z = +v; draw(1); }).el), row(t('n'), pick([1, 3, 4, 7].map(i => [i, t('nk', { n: i })]), n, v => { n = +v; draw(1); }).el), view);
    /* 六角の座標 (q, r) → 組の番号。同じ番号が、同じ電波 */
    const grp = (q, r) => { const m = (a, b) => ((a % b) + b) % b; return n === 1 ? 0 : n === 3 ? m(q - r, 3) : n === 4 ? m(q, 2) + 2 * m(r, 2) : m(q + 5 * r, 7); };
    function draw(u) {
      const R = [60, 30, 15][z], g = svg(480, 280, { 'aria-label': t('aria') }), k = 9 * 4 ** z, per = Math.floor(84 / n), db = 10 * Math.log10((3 * n) ** 2 / 6), H = Math.sqrt(3) * R;
      for (let q = -14; q <= 14; q++) for (let r = -14; r <= 14; r++) { const x = 240 + 1.5 * R * q, y = 140 + H * (r + q / 2); if (x < -R || x > 480 + R || y < -R || y > 280 + R) continue; const a = grp(q, r), on = a === 0; g.append(s('polygon', { points: Array.from({ length: 6 }, (_, i) => `${(x + (R - 1) * Math.cos(i * Math.PI / 3)).toFixed(1)},${(y + (R - 1) * Math.sin(i * Math.PI / 3)).toFixed(1)}`).join(' '), style: `fill:var(${on ? '--acc' : '--soft'});fill-opacity:${on ? .75 : 1};stroke:var(--line);stroke-width:${z === 2 ? .7 : 1.4}` })); if (z < 2 && x > 6 && x < 474 && y > 8 && y < 272) g.append(txt(x, y + 5, 'ABCDEFG'[a], 'm b' + (z ? ' s' : ''))); }
      const ok = db > 18; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('cells'), t('kyoku', { n: k })), rd(t('per'), t('hon', { n: per })), rd(t('tot'), t('hito', { n: nf(per * k) }), !w && !ok ? 'ng' : 'ok'), rd(t('sir'), t('db', { n: db.toFixed(0) }), w ? '' : ok ? 'ok' : 'ng')), msg(t(w ? (n === 1 ? 's2' : 's3') : ok ? 's1' : 's0'))); if (!u) return; if (!w && ok) { api.done(0); if (z === 2) api.done(1); }
    }
    draw();
  });

  add('pagesize', (el, t, api) => {
    const W = 24, H = 14, S = 20, r = rng(12); let k = 1, c = 4; const P = [[4, 10]]; let dx = 1, dy = 0; while (P.length < 121) { const [x, y] = P[P.length - 1]; if (r() < .3) { const d = [[1, 0], [0, 1], [-1, 0], [0, -1]][Math.floor(r() * 4)]; dx = d[0]; dy = d[1]; } if (x + dx < 0 || x + dx >= W || y + dy < 0 || y + dy >= H) { dx = -dx; dy = -dy; } P.push([x + dx, y + dy]); }
    const A = (p, k) => Math.floor(p[0] / k) + ',' + Math.floor(p[1] / k), reg = k => P.filter((p, i) => i && A(p, k) !== A(P[i - 1], k)), cost = k => reg(k).length * 10 + c * k * k, view = h('div'), KS = [1, 2, 3, 4, 5, 6, 7, 8];
    el.append(slider(t('k'), 1, 8, 1, k, v => t('kk', { n: v }), v => { k = +v; draw(1); }).el, slider(t('c'), 1, 30, 1, c, v => t('kai', { n: v }), v => { c = +v; draw(1); }).el, view);
    function draw(u) {
      const g = svg(480, 280, { 'aria-label': t('aria') }), R = reg(k), X = p => p[0] * S + S / 2, Y = p => p[1] * S + S / 2, last = P[P.length - 1], ax = Math.floor(last[0] / k) * k, ay = Math.floor(last[1] / k) * k; g.append(s('rect', { x: ax * S, y: ay * S, width: Math.min(k, W - ax) * S, height: Math.min(k, H - ay) * S, style: 'fill:var(--accsoft)' }));
      for (let i = 0; i <= W; i++) g.append(line(i * S, 0, i * S, 280, i % k ? 'lns' : 'ln')); for (let i = 0; i <= H; i++) g.append(line(0, i * S, 480, i * S, i % k ? 'lns' : 'ln'));
      const p = path('M' + P.map(p => X(p) + ' ' + Y(p)).join('L'), 'ln lnb'); p.style.cssText = 'fill:none;stroke-width:3'; g.append(p); R.forEach(p => g.append(s('circle', { cx: X(p), cy: Y(p), r: 4.5, class: 'fa' }))); g.append(s('circle', { cx: X(last), cy: Y(last), r: 7, class: 'fb' }));
      const T = cost(k), mx = Math.max(...KS.map(cost)), best = KS.reduce((a, b) => cost(b) < cost(a) ? b : a), g2 = svg(480, 124, { 'aria-label': t('sum') }); KS.forEach((q, i) => { const a = reg(q).length * 10 / mx * 84, b = c * q * q / mx * 84, x = 14 + i * 58; g2.append(s('rect', { x, y: 100 - a, width: 40, height: a, style: `fill:var(--blue);opacity:${q === k ? 1 : .4}` }), s('rect', { x, y: 100 - a - b, width: 40, height: b, style: `fill:var(--acc);opacity:${q === k ? 1 : .4}` }), txt(x + 20, 118, q, 'm s mono' + (q === k ? ' b' : ''))); });
      const key = (c, l) => h('span', { style: 'display:inline-flex;align-items:center;gap:6px;margin-right:14px' }, h('i', { style: `width:14px;height:12px;border-radius:3px;background:var(${c})` }), t(l));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('reg'), t('kai', { n: R.length })), rd(t('pag'), t('ko', { n: k * k })), rd(t('sum'), t('kai', { n: nf(T) }), k === best ? 'ok' : '')), g2, h('p', { class: 'lbl' }, key('--blue', 'a'), key('--acc', 'b'), t('note')), msg(t(k === best ? 's2' : k < best ? 's0' : 's1'))); if (!u) return; if (k === best && c === 4) api.done(0); if (k === best && c === 20) api.done(1);
    }
    draw();
  });

  add('handcell', (el, t, api) => {
    const N = 601, DT = .1, TW = [100, 750, 1400], CUT = -97, COL = ['--ng', '--blue', '--ok']; let g0 = 12, w = 5, seed = 4, Q; const view = h('div');
    const make = () => { const r = rng(seed), G = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r()); Q = TW.map(p => { let z = G() * 3; return Array.from({ length: N }, (_, i) => { z = z * .94 + G() * 3 * Math.sqrt(1 - .94 * .94); const d = Math.max(40, Math.abs(i * DT * 25 - p)); return -70 - 35 * Math.log10(d / 100) + z; }); }); };
    const run = () => { let c = 0, run = 0, cand = -1, cut = 0; const S = [], sw = []; for (let i = 0; i < N; i++) { let b = 0; for (let j = 1; j < 3; j++) if (Q[j][i] > Q[b][i]) b = j; if (b !== c && Q[b][i] > Q[c][i] + g0) { if (cand !== b) { cand = b; run = 0; } if (run * DT >= w - 1e-9) { sw.push([i, c, b]); c = b; cand = -1; } else run++; } else { cand = -1; run = 0; } if (Q[c][i] < CUT) cut++; S.push(c); } return { S, sw, cut: cut * DT, back: sw.filter((x, k) => k && x[2] === sw[k - 1][1] && (x[0] - sw[k - 1][0]) * DT < 5).length }; };
    make(); el.append(slider(t('g'), 0, 12, 1, g0, v => t('gv', { n: v }), v => { g0 = +v; draw(1); }).el, slider(t('w'), 0, 5, .5, w, v => t('wv', { n: (+v).toFixed(1) }), v => { w = +v; draw(1); }).el, h('div', { class: 'row' }, btn(t('again'), () => { seed++; make(); draw(1); }, 'sm')), view);
    function draw(u) {
      const o = run(), g = svg(480, 250, { 'aria-label': t('aria') }), X = i => 8 + i / (N - 1) * 464, Y = v => 14 + (-52 - Math.max(-116, Math.min(-52, v))) / 64 * 200; g.append(line(8, Y(CUT), 472, Y(CUT), 'ln dash'));
      Q.forEach((q, j) => { const f = path('M' + q.filter((_, i) => i % 3 === 0).map((v, i) => X(i * 3).toFixed(1) + ' ' + Y(v).toFixed(1)).join('L'), 'ln'); f.style.cssText = `fill:none;stroke:var(${COL[j]});stroke-width:1.2;opacity:.75`; g.append(f); }); let a = 0; for (let i = 1; i <= N; i++) if (i === N || o.S[i] !== o.S[a]) { const j = o.S[a], e = Math.min(N - 1, i), f = path('M' + Array.from({ length: e - a + 1 }, (_, k) => X(a + k).toFixed(1) + ' ' + Y(Q[j][a + k]).toFixed(1)).join('L'), 'ln'); f.style.cssText = `fill:none;stroke:var(${COL[j]});stroke-width:4.5`; g.append(f); a = i; }
      o.sw.forEach(([i]) => g.append(line(X(i), 218, X(i), 230, 'ln lna'))); g.append(txt(472, 246, t('ax'), 'e s'));
      const M = o.cut > 0 ? (o.back ? 's0' : 's2') : o.back ? (o.back > 2 ? 's0' : 's3') : 's1'; view.replaceChildren(h('div', { class: 'read' }, rd(t('cnt'), t('kai', { n: o.sw.length })), rd(t('back'), t('kai', { n: o.back }), o.back ? 'ng' : 'ok'), rd(t('cut'), t('sec', { n: o.cut.toFixed(1) }), o.cut ? 'ng' : 'ok')), g, msg(t(M))); if (!u) return; if (!g0 && !w && o.back) api.done(0); if (o.sw.length === 2 && !o.cut) api.done(1); if (o.cut > 0 && !o.back && (g0 >= 6 || w >= 3)) api.done(2);
    }
    draw();
  });
})();
