/* 単元「割り当てとマッチング」 */
(() => {
  const { add, h, s, svg, txt, line, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x);
  const PN = 'ABCDE', DY = '月火水木金', sum = a => a.reduce((x, y) => x + y, 0);

  add('matchaug', (el, t, api) => {
    let v = 0, at = [-1, -1, -1, -1, -1], path = null, note = ''; const view = h('div');
    const can = () => [[0, 1], [0], [1, 2], v ? [2, 3] : [2, 3, 4], [2, 3]], who = d => at.indexOf(d), cnt = () => at.filter(x => x >= 0).length;
    const btns = h('div', { class: 'row' }, btn(t('g'), () => { at = [-1, -1, -1, -1, -1]; path = null; can().forEach((c, p) => { const d = c.find(x => who(x) < 0); if (d !== undefined) at[p] = d; }); note = ''; draw(); }), btn(t('f'), find, 'primary'), btn(t('c'), () => { at = [-1, -1, -1, -1, -1]; path = null; note = ''; draw(); }, 'sm'));
    el.append(row(t('v'), pick([0, 1].map(i => [i, t('v' + i)]), 0, x => { v = x; at = [-1, -1, -1, -1, -1]; path = null; note = ''; draw(); }).el), btns, view);
    function find() {
      const C = can(), free = at.findIndex(x => x < 0); if (free < 0) { note = t('out'); return draw(); }
      let best = null; const allP = new Set(), allD = new Set();
      for (let p0 = 0; p0 < 5 && !best; p0++) { if (at[p0] >= 0) continue; const from = {}, Q = [p0], seen = new Set(), sp = new Set([p0]); let end = -1; while (Q.length && end < 0) { const p = Q.shift(); for (const d of C[p]) { if (seen.has(d)) continue; seen.add(d); from[d] = p; const w = who(d); if (w < 0) { end = d; break; } sp.add(w); Q.push(w); } } if (end >= 0) { best = []; let d = end; while (true) { const p = from[d]; best.unshift([p, d]); if (p === p0) break; d = at[p]; } } else if (!allP.size) { sp.forEach(x => allP.add(x)); seen.forEach(x => allD.add(x)); } }
      path = best; if (best) note = t('p', { x: PN[best[0][0]], y: best.map(([p, d]) => t('to', { a: PN[p], b: DY[d] })).join('、') }); else { const P = [...allP].sort(), D = [...allD].sort(); note = t('no', { x: PN[P.find(p => at[p] < 0)], p: P.map(p => PN[p]).join(''), n: P.length, d: D.map(d => DY[d]).join(''), m: D.length }); if (v === 1 && cnt() === 4) api.done(1); }
      draw();
    }
    function draw() {
      const C = can(), g = svg(480, 236, { 'aria-label': t('aria') }), X = i => 60 + i * 90, on = (p, d) => path && path.some(([a, b]) => a === p && b === d);
      C.forEach((c, p) => c.forEach(d => { const m = at[p] === d, o = on(p, d); g.append(s('line', { x1: X(p), y1: 52, x2: X(d), y2: 184, style: `stroke:var(${o ? '--blue' : m ? '--acc' : '--sub'});stroke-width:${o || m ? 5 : 1.4};${o ? 'stroke-dasharray:9 5' : ''};opacity:${o || m ? 1 : .55}` })); }));
      [...PN].forEach((n, p) => g.append(s('circle', { cx: X(p), cy: 32, r: 21, style: `fill:var(${at[p] < 0 ? '--card' : '--accsoft'});stroke:var(${at[p] < 0 ? '--ng' : '--acc'});stroke-width:2.2` }), txt(X(p), 38, n, 'm b l'))); [...DY].forEach((n, d) => g.append(s('rect', { x: X(d) - 22, y: 184, width: 44, height: 40, rx: 8, style: `fill:var(${who(d) < 0 ? '--card' : '--accsoft'});stroke:var(${who(d) < 0 ? '--sub' : '--acc'});stroke-width:2` }), txt(X(d), 210, n, 'm b l')));
      const cell = (p, d) => C[p].includes(d) ? h('button', { type: 'button', 'aria-pressed': String(at[p] === d), 'aria-label': PN[p] + ' ' + DY[d], style: `width:100%;min-height:38px;border-radius:7px;border:1.5px solid var(${at[p] === d ? '--acc' : '--line'});background:var(${at[p] === d ? '--acc' : '--card'});color:${at[p] === d ? '#16181d' : 'var(--ink)'};font-weight:700;cursor:pointer`, onclick: () => { path = null; note = ''; if (at[p] === d) at[p] = -1; else { const w = who(d); if (w >= 0) at[w] = -1; at[p] = d; } draw(); } }, at[p] === d ? '●' : '○') : '';
      const tb = h('table', { class: 't', style: 'text-align:center;table-layout:fixed;width:100%' }, h('tr', {}, h('th', {}, ''), ...[...DY].map(d => h('th', { style: 'text-align:center' }, d))), ...[...PN].map((n, p) => h('tr', {}, h('td', {}, h('b', {}, n)), ...[0, 1, 2, 3, 4].map(d => h('td', { style: 'padding:4px;text-align:center' }, cell(p, d))))));
      const n = cnt(); view.replaceChildren(h('div', { class: 'read' }, rd(t('n'), t('nn', { n }), n === 5 ? 'ok' : '')), g, ...(path ? [h('div', { class: 'row' }, btn(t('d'), () => { path.forEach(([p]) => { at[p] = -1; }); path.forEach(([p, d]) => { at[p] = d; }); path = null; note = t('ok') + (cnt() === 5 ? t('all') : ''); if (cnt() === 5) api.done(0); draw(); }, 'primary'))] : []), msg(note || (n === 5 ? t('all') : n ? t('ov', { x: at.flatMap((d, p) => d < 0 ? [PN[p]] : []).join('') }) : t('s'))), h('div', { class: 'scroll' }, tb));
    }
    draw();
  });

  /* 学生 A〜D と、学校 東西南北 */
  const SN = 'ABCD', KN = '東西南北', SP = [[3, 0, 1, 2], [2, 3, 0, 1], [0, 3, 1, 2], [0, 3, 1, 2]], KP = [[1, 2, 3, 0], [2, 3, 1, 0], [2, 3, 0, 1], [2, 3, 0, 1]];
  const block = m => { const o = []; for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) if (SP[a].indexOf(b) < SP[a].indexOf(m[a]) && KP[b].indexOf(a) < KP[b].indexOf(m.indexOf(b))) o.push([a, b]); return o; };
  const prefs = (L, N, cur, off) => h('span', { style: 'font-family:monospace;white-space:nowrap' }, ...L.flatMap((x, i) => [h('span', { style: `display:inline-block;min-width:1.7em;text-align:center;padding:1px 2px;border-radius:5px;${x === cur ? 'background:var(--acc);color:#16181d;font-weight:700' : off && off.has(x) ? 'text-decoration:line-through;color:var(--sub);opacity:.7' : ''}` }, N[x]), i < 3 ? ' ' : '']));

  add('matchblk', (el, t, api) => {
    let m = [0, 3, 2, 1], sel = -1; const view = h('div'); el.append(view);
    function draw(u) {
      const B = block(m), tb = h('table', { class: 't' }, h('tr', {}, h('th', {}, t('st')), h('th', {}, t('sc')), h('th', {}, t('li'))), ...[0, 1, 2, 3].map(a => h('tr', {}, h('td', { style: 'padding:4px' }, btn(SN[a], () => { if (sel < 0) sel = a; else { if (sel !== a) { [m[a], m[sel]] = [m[sel], m[a]]; } sel = -1; } draw(1); }, sel === a ? 'primary' : '')), h('td', { style: 'white-space:nowrap' }, h('b', {}, KN[m[a]]), ' ', h('span', { class: 'lbl' }, t('nth', { n: SP[a].indexOf(m[a]) + 1 }))), h('td', {}, prefs(SP[a], KN, m[a])))));
      const tk = h('table', { class: 't' }, h('tr', {}, h('th', {}, ''), h('th', {}, t('hs'))), ...[0, 1, 2, 3].map(b => h('tr', {}, h('td', {}, h('b', {}, KN[b])), h('td', {}, prefs(KP[b], SN, m.indexOf(b))))));
      if (u && !B.length) api.done(0);
      view.replaceChildren(h('div', { class: 'read' }, rd(t('x'), t('xn', { n: B.length }), B.length ? 'ng' : 'ok')), msg(sel >= 0 ? t('s1', { a: SN[sel] }) : B.length ? t('r', { l: B.map(([a, b]) => t('pair', { a: SN[a], b: KN[b] })).join('、') }) + (u ? '' : t('s0')) : t('ok')), h('div', { style: 'display:flex;flex-wrap:wrap;gap:0 24px' }, h('div', { class: 'scroll' }, tb), h('div', { class: 'scroll' }, tk)));
    }
    draw();
  });

  add('matchgs', (el, t, api) => {
    let w = 0, n, Q, nx, hold, off, note; const view = h('div'), P = () => w ? KP : SP, R = () => w ? SP : KP, NP = () => w ? KN : SN, NR = () => w ? SN : KN;
    const reset = () => { n = 0; Q = [0, 1, 2, 3]; nx = [0, 0, 0, 0]; hold = [-1, -1, -1, -1]; off = [0, 1, 2, 3].map(() => new Set()); note = t('s'); };
    const step = () => { if (!Q.length) return; const a = Q.shift(), b = P()[a][nx[a]++], c = hold[b]; n++; const nm = { a: NP()[a], b: NR()[b], c: c < 0 ? '' : NP()[c] }; if (c < 0) { hold[b] = a; note = t('m0', nm); } else if (R()[b].indexOf(a) < R()[b].indexOf(c)) { hold[b] = a; off[c].add(b); Q.push(c); note = t('m1', nm); } else { off[a].add(b); Q.push(a); note = t('m2', nm); } if (!Q.length) { note += t('fin'); api.done(w); } };
    el.append(row(t('w'), pick([0, 1].map(i => [i, t('w' + i)]), 0, v => { w = v; reset(); draw(); }).el), h('div', { class: 'row' }, btn(t('nx'), () => { step(); draw(); }, 'primary'), btn(t('en'), () => { while (Q.length) step(); draw(); }), btn(t('re'), () => { reset(); draw(); }, 'sm')), view); reset();
    function draw() {
      const cur = a => hold.indexOf(a), side = (nm, L, N, c, o) => h('tr', {}, h('td', {}, h('b', {}, nm)), h('td', {}, c < 0 ? h('span', { class: 'lbl' }, t('none')) : h('b', {}, N[c])), h('td', {}, prefs(L, N, c, o)));
      const head = l => h('tr', {}, h('th', {}, l), h('th', {}, t('h')), h('th', {}, t('li')));
      const A = h('table', { class: 't' }, head(t('w' + w)), ...[0, 1, 2, 3].map(a => side(NP()[a], P()[a], NR(), cur(a), off[a]))), B = h('table', { class: 't' }, head(t('w' + (1 - w))), ...[0, 1, 2, 3].map(b => side(NR()[b], R()[b], NP(), hold[b])));
      const f = !Q.length, pa = f ? sum([0, 1, 2, 3].map(a => P()[a].indexOf(cur(a)) + 1)) / 4 : 0, ra = f ? sum([0, 1, 2, 3].map(b => R()[b].indexOf(hold[b]) + 1)) / 4 : 0, [sa, sb] = w ? [ra, pa] : [pa, ra];
      view.replaceChildren(h('div', { class: 'read' }, rd(t('n'), t('nn', { n })), ...(f ? [rd(t('a'), t('nth', { n: sa.toFixed(1) })), rd(t('b'), t('nth', { n: sb.toFixed(1) }))] : [])), msg(note), h('div', { style: 'display:flex;flex-wrap:wrap;gap:0 24px' }, h('div', { class: 'scroll' }, A), h('div', { class: 'scroll' }, B)));
    }
    draw();
  });
})();
