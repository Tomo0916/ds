/* 技術の紹介「動画配信」 */
(() => {
  const { add, h, s, svg, txt, line, path, pick, slider, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x), LD = [.4, .73, 2, 4.5, 7.8];

  add('abrsim', (el, t, api) => {
    let tr = 0, m = 0; const view = h('div'), T = 120, R = rng(9), ns = Array.from({ length: 200 }, () => R()), BW = [x => x > 62 && x < 78 ? .25 : 3.2 + 2.6 * Math.sin(x / 9) + ns[x | 0] * 1.6, x => 9 + ns[(x / 2) | 0] * 2.5, x => ((x / 5) | 0) % 2 ? 1.1 + ns[x | 0] : 7.5 + ns[x | 0] * 2], seen = {};
    el.append(row(t('tr'), pick([0, 1, 2].map(i => [i, t('t' + i)]), 0, v => { tr = v; draw(); }).el), row(t('m'), pick([0, 1, 2, 3].map(i => [i, t('m' + i)]), 0, v => { m = v; draw(); }).el), view);
    function sim() {
      const f = BW[tr], dt = .1; let tm = 0, buf = 0, est = 1.5, on = false, q = -1, sw = 0, st = 0, sum = 0, n = 0; const Q = [], B = [], S = []; const choose = () => { if (m === 0) return 4; if (m === 1) return 0; const best = v => { let k = 0; LD.forEach((x, i) => { if (x <= v) k = i; }); return k; }; if (m === 2) return best(est * .85); if (!on || buf < 5) return best(Math.min(est * .5, .8)); const w = LD[0] + (LD[4] - LD[0]) * Math.min(1, (buf - 5) / 20); const up = best(w); return q >= 0 && up > q ? q + 1 : up; };
      while (tm < T) { while (buf > 26 && tm < T) { tm += dt; buf -= dt; B.push([tm, buf]); } if (tm >= T) break; const k = choose(); if (q >= 0 && k !== q) sw++; q = k; let need = LD[k] * 4; const t0 = tm; Q.push([tm, LD[k]]); while (need > 0 && tm < T) { need -= f(tm) * dt; tm += dt; if (on) { if (buf > 0) buf = Math.max(0, buf - dt); else { st += dt; S.push(tm); } } B.push([tm, buf]); } if (tm >= T) break; est = est * .3 + .7 * LD[k] * 4 / Math.max(.1, tm - t0); buf += 4; sum += LD[k]; n++; on = true; } return { Q, B, S, sw, st, avg: sum / n };
    }
    function draw() {
      const { Q, B, S: H, sw, st, avg } = sim(), S = svg(480, 300, { 'aria-label': t('aria') }), X = v => 34 + v * 3.67, Y = v => 150 - Math.min(12, v) * 11, Z = v => 272 - v * 3; let d = `M${X(0)},150`; for (let x = 0; x <= T; x++) d += `L${X(x)},${Y(BW[tr](x)).toFixed(1)}`; S.append(s('path', { d: d + `L${X(T)},150Z`, style: 'fill:var(--sub);opacity:.25' })); H.forEach((x, i) => { if (i % 3 === 0) S.append(s('rect', { x: X(x) - 1, y: 18, width: 2.4, height: 254, style: 'fill:var(--ng);opacity:.32' })); });
      const p = path(Q.map(([x, q], i) => `${i ? 'L' : 'M'}${X(x).toFixed(1)},${i ? Y(Q[i - 1][1]) : Y(q)}V${Y(q)}`).join('') + `H${X(T)}`, 'ln lna'); p.style.strokeWidth = 3; S.append(line(34, 150, 474, 150, 'ln'), p); [2, 4.5, 7.8].forEach(v => S.append(txt(29, Y(v) + 5, v, 'e s mono'))); S.append(txt(4, 12, t('ay'), 's'), txt(4, 180, t('by'), 's')); S.append(s('path', { d: `M${X(0)},272` + B.filter((_, i) => i % 5 === 0).map(([x, b]) => `L${X(x).toFixed(1)},${Z(b).toFixed(1)}`).join('') + `V272Z`, style: 'fill:var(--blue);opacity:.45' }), line(34, 272, 474, 272, 'ln')); [10, 20].forEach(v => S.append(txt(29, Z(v) + 5, v, 'e s mono'), line(34, Z(v), 474, Z(v), 'lns'))); S.append(txt(474, 292, t('ax'), 'e s'));
      if (tr === 0 && m === 0 && st > 3) api.done(0); if (tr === 0 && st <= 1 && avg > 1.5) api.done(1); if (tr === 2 && m > 1) { seen[m] = 1; if (seen[2] && seen[3]) api.done(2); }
      view.replaceChildren(h('div', { class: 'read' }, rd(t('q'), t('mb', { n: avg.toFixed(1) })), rd(t('st'), t('sc', { n: st.toFixed(1) }), st > 1 ? 'ng' : 'ok'), rd(t('sw'), t('tm', { n: sw }))), S, msg(t(m === 0 && st <= 1 ? 's4' : 's' + m)));
    }
    draw();
  });

  add('bitladder', (el, t, api) => {
    const D = [[.35, .7, 1.3], [.8, 1.8, 3.8], [1.9, 4.6, 10]], RS = [['416×234', 52], ['1280×720', 84], ['1920×1080', 97]], V = [.2, .35, .5, .75, 1, 1.5, 2, 3, 4, 5, 6, 8, 10, 14], CO = ['--ink', '--blue', '--acc']; let k = 0, i = 5; const view = h('div'), hit = {}, Q = (r, v) => RS[r][1] * (1 - Math.exp(-Math.pow(v / D[k][r], 1.15) * 1.7)) ;
    el.append(row(t('k'), pick([0, 1, 2].map(x => [x, t('k' + x)]), 0, v => { k = v; draw(); }).el), slider(t('r'), 0, 13, 1, i, v => t('mb', { n: V[v] }), v => { i = v; draw(); }).el, view);
    function draw() {
      const v = V[i], q = RS.map((_, r) => Q(r, v)), b = q.indexOf(Math.max(...q)), S = svg(480, 230, { 'aria-label': t('aria') }), X = a => 20 + Math.log(a / .2) / Math.log(70) * 440, Y = a => 196 - a * 1.75; S.append(line(20, 196, 466, 196, 'ln')); [.2, .5, 1, 2, 5, 10].forEach(a => S.append(txt(X(a), 214, a, 'm s mono'))); RS.forEach(([n], r) => { let d = ''; for (let j = 0; j <= 60; j++) { const a = .2 * Math.pow(70, j / 60); d += `${j ? 'L' : 'M'}${X(a).toFixed(1)},${Y(Q(r, a)).toFixed(1)}`; } const p = path(d, 'ln'); p.style.cssText = `stroke:var(${CO[r]});stroke-width:${r === b ? 4 : 2};opacity:${r === b ? 1 : .55}`; S.append(p, txt(464, Y(Q(r, 14)) + (r === 2 ? -6 : 16), n, 'e s b', { style: `fill:var(${CO[r]})` })); }); S.append(line(X(v), 12, X(v), 196, 'ln dash'), s('circle', { cx: X(v), cy: Y(q[b]), r: 6, style: `fill:var(${CO[b]})` }));
      const gain = Math.max(...RS.map((_, r) => Q(r, v * 1.4))) - q[b]; if (b === 2) hit[k] = 1; if (hit[0] && hit[2]) api.done(0); if (gain < 1.2) api.done(1); view.replaceChildren(h('div', { class: 'read' }, rd(t('b'), RS[b][0]), rd(t('sc'), q[b].toFixed(0))), S, msg(t(gain < 1.2 ? 's1' : b < 2 ? 's0' : 's2')));
    }
    draw();
  });

  add('livelag', (el, t, api) => {
    let L = 6, B = 3; const view = h('div'); el.append(slider(t('s'), 1, 10, 1, L, v => t('sc', { n: v }), v => { L = v; draw(); }).el, slider(t('b'), 1, 6, 1, B, v => t('k', { n: v }), v => { B = v; draw(); }).el, view);
    function draw() {
      const P = [L, 2, L * (B - 1) + Math.min(2, L)], d = P.reduce((a, b) => a + b), hold = L * (B - 1) + Math.min(2, L), S = svg(480, 150, { 'aria-label': t('aria') }), sc = 452 / 68; let x = 8; P.forEach((v, i) => { const w = v * sc; S.append(s('rect', { x, y: 14, width: w, height: 40, rx: 4, style: `fill:var(${['--accsoft', '--soft', '--bluesoft'][i]});stroke:var(${['--acc', '--sub', '--blue'][i]});stroke-width:1.5` })); if (i === 2) for (let j = 1; j < B; j++) S.append(line(x + j * L * sc, 14, x + j * L * sc, 54, 'lns')); S.append(s('rect', { x: 8, y: 74 + i * 24, width: 13, height: 13, rx: 3, style: `fill:var(${['--accsoft', '--soft', '--bluesoft'][i]});stroke:var(${['--acc', '--sub', '--blue'][i]})` }), txt(28, 85 + i * 24, `${t('a' + i)}：${t('sc', { n: v })}`, 's')); x += w; });
      if (d < 8) api.done(0); if (hold >= 20) api.done(1); view.replaceChildren(h('div', { class: 'read' }, rd(t('d'), t('sc', { n: d }), d < 10 ? 'ok' : ''), rd(t('o'), t('sc', { n: hold }), hold < 5 ? 'ng' : 'ok'), rd(t('i'), t('pc', { n: Math.round(60 / L) }))), S, msg(t(d < 10 ? 's1' : d > 25 ? 's0' : 's2')));
    }
    draw();
  });
})();
