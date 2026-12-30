/* 技術の紹介「おすすめ」 */
(() => {
  const { add, h, s, svg, txt, box, line, arrow, btn, pick, slider, rng } = window.CS;
  const R = [[5, 4, 0, 1, 0, 2], [4, 5, 5, 0, 1, 0], [1, 0, 2, 5, 4, 0], [0, 1, 0, 5, 5, 4], [5, 0, 4, 2, 0, 1], [2, 0, 1, 0, 5, 5], [0, 4, 5, 1, 2, 0]], NM = 'ABCDEFG', K6 = [0, 1, 2, 3, 4, 5];
  add('near', (el, t, api) => {
    const me = [0, 0, 0, 0, 0, 0], view = h('div', { class: 'scroll' }), msg = h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.5em' }), seen = new Set(); el.append(view, h('p', { class: 'lbl' }, t('pred')), msg);
    const sim = r => { let a = 0, b = 0, c = 0; me.forEach((m, i) => { if (m && r[i]) { a += (m - 3) * (r[i] - 3); b += (m - 3) ** 2; c += (r[i] - 3) ** 2; } }); return b && c ? a / Math.sqrt(b * c) : null; };
    const sels = K6.map(i => h('select', { 'aria-label': `${t('you')} ${t('i' + i)}`, style: 'font:600 16px var(--mono);padding:6px 2px;border-radius:8px;border:2px solid var(--line);background:var(--card);color:var(--ink);min-width:52px;min-height:40px', onchange: e => { me[i] = +e.target.value; draw(true); } }, ...[0, 1, 2, 3, 4, 5].map(v => h('option', { value: v }, v || t('un')))));
    const td = (x, st) => h('td', { style: 'text-align:center;' + (st || '') }, x);
    function draw(u) {
      const S = R.map(sim), P = K6.map(i => { if (me[i]) return null; let a = 0, b = 0; R.forEach((r, k) => { if (S[k] > .2 && r[i]) { a += S[k] * (r[i] - 3); b += S[k]; } }); return b ? 3 + a / b : null; });
      const ord = R.map((_, k) => k).sort((a, b) => (S[b] ?? -9) - (S[a] ?? -9) || a - b);
      view.replaceChildren(h('table', { class: 't', 'aria-label': t('aria'), style: 'font-size:14px' }, h('tr', {}, h('th', {}, ''), ...K6.map(i => h('th', { style: 'text-align:center' }, t('i' + i))), h('th', { style: 'text-align:center;min-width:5.2em' }, t('sim'))),
        h('tr', { style: 'background:var(--accsoft)' }, h('td', { style: 'white-space:nowrap' }, h('b', {}, t('you'))), ...K6.map(i => { const c = td(sels[i]); if (P[i] !== null) c.append(h('div', { class: 'mono', style: 'color:var(--blue);font-weight:700' }, P[i].toFixed(1))); return c; }), td('')),
        ...ord.map(k => h('tr', { style: S[k] > .2 ? '' : 'color:var(--sub)' }, h('td', { style: 'white-space:nowrap' }, t('u', { n: NM[k] })), ...R[k].map(v => td(v || '・', v >= 4 ? 'font-weight:700' : '')), td(S[k] === null ? '－' : S[k].toFixed(2).replace('-', '−'), S[k] > .2 ? 'font-weight:700;color:var(--ok)' : '')))));
      const n = me.filter(Boolean).length, q = K6.filter(i => P[i] !== null).sort((a, b) => P[b] - P[a])[0]; msg.innerHTML = n < 2 ? t.html('none') : n === 6 ? t.html('all') : q === undefined ? t.html('few') : `<b class="ok">${t.html('rec', { m: t('i' + q), v: P[q].toFixed(1) })}</b>`;
      if (u && n >= 2 && n < 6 && q !== undefined) { api.done(0); seen.add(q < 3 ? 0 : 1); if (seen.size === 2) api.done(1); }
    }
    draw();
  });

  add('mf', (el, t, api) => {
    let P, Q, n, seed = 0, who = 0; const view = h('div'), read = h('div', { class: 'read' }), tb = h('div', { class: 'scroll' }), msg = h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.5em' }), looked = new Set();
    const pr = (u, i) => 3 + P[u][0] * Q[i][0] + P[u][1] * Q[i][1], rmse = () => { let a = 0, c = 0; R.forEach((r, u) => r.forEach((v, i) => { if (v) { a += Math.abs(v - pr(u, i)); c++; } })); return a / c; };
    const init = () => { const r = rng(++seed), z = () => [(r() - .5) * .8, (r() - .5) * .8]; P = R.map(z); Q = K6.map(z); n = 0; };
    const learn = k => { while (k-- > 0 && n < 200) { n++; R.forEach((row, u) => row.forEach((v, i) => { if (!v) return; const d = v - pr(u, i); for (const j of [0, 1]) { const p = P[u][j], q = Q[i][j]; P[u][j] += .05 * (d * q - .05 * p); Q[i][j] += .05 * (d * p - .05 * q); } })); } draw(true); };
    el.append(view, h('div', { class: 'row' }, btn(t('one'), () => learn(1), 'primary'), btn(t('ten'), () => learn(10)), btn(t('all'), () => learn(200)), btn(t('reset'), () => { init(); draw(); }, 'sm')), read, msg, h('p', { class: 'lbl' }, t('who')), pick(R.map((_, u) => [u, t('u', { n: NM[u] })]), 0, v => { who = v; draw(true); }).el, tb);
    function draw(u) {
      const g = svg(620, 380, { 'aria-label': t('aria') }), X = v => 310 + Math.max(-1.9, Math.min(1.9, v)) * 130, Y = v => 190 - Math.max(-1.75, Math.min(1.75, v)) * 100; g.append(line(20, 190, 600, 190, 'ln lns'), line(310, 10, 310, 370, 'ln lns'));
      Q.forEach((q, i) => { const a = t('i' + i), w = a.length * 13 + 14, x = Math.max(w / 2 + 2, Math.min(618 - w / 2, X(q[0]))), y = Y(q[1]); g.append(s('rect', { x: x - w / 2, y: y - 12, width: w, height: 24, rx: 5, class: 'bx bxa', style: 'fill-opacity:.85' }), txt(x, y + 5, a, 'm', { style: 'font-size:13px' })); });
      P.forEach((p, k) => { const on = k === who; if (on) g.append(line(310, 190, X(p[0]), Y(p[1]), 'ln lnb')); g.append(s('circle', { cx: X(p[0]), cy: Y(p[1]), r: 13, class: on ? 'fb' : 'bx bxb' }), txt(X(p[0]), Y(p[1]) + 5, NM[k], 'm mono b' + (on ? ' inv' : ''))); });
      view.replaceChildren(g); const e = rmse(); read.replaceChildren(h('span', {}, t('n') + ' ', h('b', {}, String(n))), h('span', {}, t('err') + ' ', h('b', { class: e < .5 ? 'ok' : '' }, e.toFixed(2)))); msg.innerHTML = t.html(n === 0 ? 'st' : e < .5 ? 'fin' : 'mid');
      const td = (x, st) => h('td', { style: 'text-align:center;' + (st || '') }, x), row = R[who];
      tb.replaceChildren(h('table', { class: 't', style: 'font-size:14px' }, h('tr', {}, h('th', {}, t('u', { n: NM[who] })), ...K6.map(i => h('th', { style: 'text-align:center' }, t('i' + i)))), h('tr', {}, h('td', {}, t('seen')), ...row.map(v => td(v || t('un'), v ? '' : 'color:var(--sub)'))), h('tr', {}, h('td', {}, t('guess')), ...row.map((v, i) => td(Math.max(1, Math.min(5, pr(who, i))).toFixed(1), v ? 'color:var(--sub)' : 'color:var(--blue);font-weight:700')))));
      if (u && e < .5) { api.done(0); looked.add(who); if (looked.size >= 3) api.done(1); }
    }
    init(); draw();
  });

  add('funnel', (el, t) => { const g = svg(700, 210, { 'aria-label': t('cap') }); [[20, 190, 24], [285, 130, 54], [530, 150, 74]].forEach(([x, w, y], i) => { g.append(box(x, y, w, 186 - 2 * (y - 12), ['bx bxs', 'bx bxb', 'bx bxa'][i]), txt(x + w / 2, 98, t('s' + i), 'm b'), txt(x + w / 2, 122, t('n' + i), 'm')); }); g.append(arrow(214, 105, 281, 105), arrow(419, 105, 526, 105), txt(20, 204, '① ' + t('a1'), 's'), txt(690, 204, '② ' + t('a2'), 's e'), txt(247, 94, '①', 'm b'), txt(472, 94, '②', 'm b')); el.append(g); });

  add('explore', (el, t, api) => {
    const TR = [.5, .35, .7, .2, .4], view = h('div'), read = h('div', { class: 'read' }), msg = h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.5em' }); let e = 5;
    const sim = eps => { let L = 0, miss = 0; const sh = [0, 0, 0, 0, 0], D = 300; for (let k = 0; k < 1000; k++) { const r = rng(1 + k * 77), n = [0, 0, 0, 0, 0], w = [0, 0, 0, 0, 0], show = g => { const y = r() < TR[g] ? 1 : 0; n[g]++; w[g] += y; L += y; }; show(0); for (let d = 1; d < D; d++) { let g = 0; if (r() < eps) g = Math.floor(r() * 5); else { let b = -1; for (let j = 0; j < 5; j++) { const x = n[j] ? w[j] / n[j] : .3; if (x > b) { b = x; g = j; } } } show(g); } n.forEach((v, j) => { sh[j] += v / 1000 / D; }); if (n[2] < D / 2) miss++; } return { sat: L / 1000 / D * 100, sh, miss: miss / 10 }; };
    const memo = {}, EP = [0, 2, 5, 10, 15, 20, 30, 40, 50, 70, 100]; el.append(slider(t('eps'), 0, EP.length - 1, 1, 2, v => EP[v] + '%', v => { e = EP[v]; draw(true); }).el, view, read, msg);
    function draw(u) {
      const r = memo[e] || (memo[e] = sim(e / 100)), g = svg(640, 250, { 'aria-label': t('aria') });
      TR.forEach((v, j) => { const y = 14 + j * 46, W = 420; g.append(txt(82, y + 22, t('g' + j), 'e b'), s('rect', { x: 94, y, width: v * W, height: 13, rx: 3, class: 'fx', style: 'fill:var(--rule)' }), txt(100 + v * W, y + 11, Math.round(v * 100) + '%', 's'), s('rect', { x: 94, y: y + 16, width: Math.max(1, r.sh[j] * W), height: 15, rx: 3, class: j === 2 ? 'fa' : 'fb' }), txt(100 + r.sh[j] * W, y + 28, Math.round(r.sh[j] * 100) + '%', 's b')); });
      view.replaceChildren(g, h('p', { class: 'lbl' }, h('span', { style: 'display:inline-block;width:14px;height:14px;border-radius:3px;background:var(--rule);vertical-align:-2px' }), ' ' + t('like') + '　', h('span', { style: 'display:inline-block;width:14px;height:14px;border-radius:3px;background:var(--blue);vertical-align:-2px' }), ' ' + t('show')));
      read.replaceChildren(h('span', {}, t('sat') + ' ', h('b', { class: r.sat >= 60.95 ? 'ok' : '' }, r.sat.toFixed(1) + '%')), h('span', {}, t('miss') + ' ', h('b', {}, Math.round(r.miss) + '%'))); msg.innerHTML = t.html(e < 5 ? 'r0' : e <= 30 ? 'r1' : 'r2'); if (!u) return; if (e === 0) api.done(0); if (r.sat >= 60.95) api.done(1); if (e === 100) api.done(2);
    }
    draw();
  });
})();
