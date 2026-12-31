/* 講座「全部の道を、1回ずつ：一筆書き」 */
(() => {
  const { add, h, s, svg, txt, path, slider, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = (m, c) => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, c ? h('b', { class: c }, m) : m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x);
  const PAL = ['var(--acc)', 'var(--blue)', 'var(--ok)', '#b48cf2', '#d9a514', '#e88', '#7bb'], ink = 'fill:#101114;font-weight:700';
  const mid = (P, [a, b, c = 0]) => { const [x, y] = P[a], [u, v] = P[b], L = Math.hypot(u - x, v - y); return [(x + u) / 2 - (v - y) / L * c, (y + v) / 2 + (u - x) / L * c]; };
  const cur = (P, e) => { const [x, y] = P[e[0]], [u, v] = P[e[1]], [m, n] = mid(P, e); return `M${x} ${y}Q${2 * m - (x + u) / 2} ${2 * n - (y + v) / 2} ${u} ${v}`; };
  const edge = (P, e, col, w) => { const p = path(cur(P, e), 'lns'); p.setAttribute('style', `fill:none;stroke-linecap:round;${`stroke:${col || 'var(--sub)'};`}stroke-width:${w || 2.5}`); return p; };
  const deg = (n, E) => { const D = Array(n).fill(0); E.forEach(([a, b]) => { D[a]++; D[b]++; }); return D; };
  const press = (q, f) => { q.addEventListener('click', f); q.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } }); };
  const node = (x, y, r, fill, str) => s('circle', { cx: x, cy: y, r, style: `fill:${fill};stroke:${str};stroke-width:2.5` });

  const ring = (n, cx, cy, rx, ry) => [...Array(n)].map((_, i) => { const a = i / n * 2 * Math.PI - Math.PI / 2; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; }), full = n => { const E = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) E.push([i, j]); return E; };
  const TA = [], TE = []; for (let i = 0; i < 9; i++) { TA.push([110 + (i % 3) * 130, 40 + Math.floor(i / 3) * 105]); if (i % 3 < 2) TE.push([i, i + 1]); if (i < 6) TE.push([i, i + 3]); }
  const FIG = [
    { P: [[240, 34], [150, 112], [330, 112], [150, 250], [330, 250]], E: [[0, 1], [0, 2], [1, 2], [1, 3], [2, 4], [3, 4], [1, 4], [2, 3]] },
    { P: ring(5, 240, 150, 140, 118), E: full(5) },
    { P: TA, E: TE },
    { P: [[190, 40], [190, 150], [190, 260], [400, 150]], E: [[0, 1, 34], [0, 1, -34], [1, 2, 34], [1, 2, -34], [1, 3], [0, 3, -14], [2, 3, 14]] }];

  add('onestroke', (el, t, api) => {
    let f = 0, st = null, at = null, W = [], show = false; const view = h('div'), re = () => { st = at = null; W = []; draw(); };
    el.append(row(t('f'), pick([0, 1, 2, 3].map(i => [i, t('f' + i)]), f, v => { f = +v; re(); }).el), view);
    function draw(u, foc, miss) {
      const { P, E } = FIG[f], D = deg(P.length, E), g = svg(480, 296, { 'aria-label': t('aria') }), left = E.length - W.length, can = at === null ? -1 : E.filter((e, i) => !W.includes(i) && (e[0] === at || e[1] === at)).length; let F;
      E.forEach((e, i) => { if (!W.includes(i)) g.append(edge(P, e)); }); W.forEach((i, k) => { const e = E[i], [x, y] = mid(P, e), q = f === 1 || (f === 0 && i > 5) ? [x + (P[e[0]][0] - x) * .3, y + (P[e[0]][1] - y) * .3] : [x, y], z = txt(q[0], q[1] + 5, k + 1, 'm s'); z.setAttribute('style', ink + ';font-size:12px'); g.append(edge(P, e, 'var(--acc)', 5), s('circle', { cx: q[0], cy: q[1], r: 10, style: 'fill:var(--acc)' }), z); });
      P.forEach(([x, y], i) => { const on = i === at, odd = show && D[i] % 2, go = () => { if (at === null) { st = at = i; return draw(1, i); } if (i === at) return; const k = E.findIndex((e, j) => !W.includes(j) && ((e[0] === at && e[1] === i) || (e[1] === at && e[0] === i))); if (k < 0) return draw(0, i, 1); W.push(k); at = i; draw(1, i); }; const q = s('g', { role: 'button', tabindex: 0, 'aria-label': t('ten', { n: i + 1, d: D[i] }), style: 'cursor:pointer' }, s('circle', { cx: x, cy: y, r: 30, style: 'fill:transparent' }), node(x, y, 17, on ? 'var(--blue)' : 'var(--card)', odd ? 'var(--ng)' : 'var(--ink)')); if (show) { const z = txt(x, y + 6, D[i], 'm b'); z.setAttribute('style', on ? ink : `fill:var(--${odd ? 'ng' : 'ink'});font-weight:700`); q.append(z); } press(q, go); g.append(q); if (i === foc) F = q; });
      const ok = !left, k = ok ? (at === st ? 's4' : 's3') : miss ? 's5' : at === null ? 's0' : can ? 's1' : 's2'; const b = btn(t('back'), () => { if (W.length) { const e = E[W.pop()]; at = e[0] === at ? e[1] : e[0]; } else st = at = null; draw(); }, 'sm'); b.disabled = at === null;
      view.replaceChildren(g, h('div', { class: 'row' }, b, btn(t('re'), re, 'sm'), btn(t('deg'), () => { show = !show; draw(); }, 'sm' + (show ? ' on' : ''))), h('div', { class: 'read' }, rd(t('left'), t('hon', { n: left }), ok ? 'ok' : k === 's2' ? 'ng' : '')), msg(t(k), ok ? 'ok' : k === 's2' ? 'ng' : '')); if (F && F.focus) F.focus(); if (!u) return; if (ok && f < 2) api.done(f); if (f === 3 && left === 1 && !can) api.done(2);
    }
    draw();
  });

  add('loopjoin', (el, t, api) => {
    const G = [{ P: [[60, 60], [60, 220], [170, 140], [240, 40], [310, 140], [420, 60], [420, 220], [240, 240]], E: [[0, 1], [1, 2], [0, 2], [2, 3], [3, 4], [2, 7], [4, 7], [4, 5], [5, 6], [4, 6]] }, { P: ring(7, 240, 145, 190, 122), E: full(7) }], N = 'ABCDEFGH'; let f = 0, S = [], O = []; const view = h('div'), re = () => { S = []; O = []; draw(); };
    el.append(row(t('f'), pick([0, 1].map(i => [i, t('f' + i)]), f, v => { f = +v; re(); }).el), view);
    /* S は [点, その点へ来た線, 輪の番号]。O は使った線と輪の番号 */
    const find = () => { const { E } = G[f], un = v => E.findIndex((e, i) => O[i] === undefined && (e[0] === v || e[1] === v)); if (!S.length) S = [[0, -1, 0]]; const i = S.findIndex(([v]) => un(v) >= 0); if (i < 0) return; const k = Math.max(-1, ...O.filter(x => x !== undefined)) + 1, L = [], s0 = S[i][0]; let v = s0; for (let e = un(v); e >= 0; e = un(v)) { const back = E.findIndex((q, j) => O[j] === undefined && ((q[0] === v && q[1] === s0) || (q[1] === v && q[0] === s0))); if (L.length > 1 && back >= 0) e = back; O[e] = k; v = E[e][0] === v ? E[e][1] : E[e][0]; L.push([v, e, k]); if (v === s0) break; } S.splice(i + 1, 0, ...L); };
    function draw(u) {
      const { P, E } = G[f], g = svg(480, 290, { 'aria-label': t('aria') }), used = S.length ? S.length - 1 : 0, end = used === E.length, K = new Set(O.filter(x => x !== undefined)).size; E.forEach((e, i) => { g.append(edge(P, e, O[i] === undefined ? '' : PAL[O[i] % 7], O[i] === undefined ? 2 : 5)); });
      const rest = i => E.some((e, j) => O[j] === undefined && (e[0] === i || e[1] === i)); P.forEach(([x, y], i) => { const w = used && rest(i) && S.some(q => q[0] === i); g.append(node(x, y, 17, w ? 'var(--ink)' : 'var(--card)', 'var(--ink)')); const z = txt(x, y + 6, N[i], 'm b'); if (w) z.setAttribute('style', 'fill:var(--card);font-weight:700'); g.append(z); });
      const chips = h('div', { style: 'display:flex;flex-wrap:wrap;gap:.3em;margin:.6em 0;min-height:2.2em;font-family:var(--mono)' }, ...S.map(([v, , k], i) => h('b', { style: i ? `border-bottom:4px solid ${PAL[k % 7]};padding:0 .3em` : 'padding:0 .3em' }, N[v]))), a = btn(t('go'), () => { find(); draw(1); }, 'primary'); a.disabled = end;
      view.replaceChildren(g, h('div', { class: 'row' }, a, btn(t('re'), re, 'sm')), h('p', { class: 'lbl', style: 'margin:.5em 0 0' }, t('seq')), chips, h('div', { class: 'read' }, rd(t('wa'), t('ko', { n: K })), rd(t('left'), t('hon', { n: E.length - used }), end ? 'ok' : '')), msg(t(!used ? 's0' : end ? 's2' : 's1'), end ? 'ok' : '')); if (u && end) api.done(f);
    }
    draw();
  });

  /* k 種類の数字、n けたを、全部ふくむ並び（一筆書きで作る） */
  const over = (k, n) => { const m = n - 1, go = {}, st = ['0'.repeat(m)], out = []; while (st.length) { const v = st[st.length - 1], i = go[v] || 0; if (i < k) { go[v] = i + 1; st.push((v + (k - 1 - i)).slice(1)); } else { out.push(st.pop()); } } out.reverse(); return out[0] + out.slice(1).map(x => x[x.length - 1]).join(''); };
  add('overlock', (el, t, api) => {
    const T = [[2, 3], [3, 3], [10, 2]]; let q = 0, m = 0, n = 0; const seen = new Set(), view = h('div'), ctl = h('div'); el.append(row(t('q'), pick([0, 1, 2].map(i => [i, t('q' + i)]), q, v => { q = +v; n = 0; mk(); draw(); }).el), row(t('m'), pick([0, 1].map(i => [i, t('m' + i)]), m, v => { m = +v; n = 0; mk(); draw(); }).el), ctl, view);
    const all = () => { const [k, L] = T[q], A = []; for (let i = 0; i < k ** L; i++) A.push(i.toString(k).padStart(L, '0')); return A; }, str = () => m ? over(...T[q]) : all().join('');
    const mk = () => ctl.replaceChildren(slider(t('n'), 0, str().length, 1, n, v => t('kai', { n: v }), v => { n = +v; draw(1); }).el);
    function draw(u) {
      const [k, L] = T[q], A = all(), S = str(), w = S.slice(0, n), hit = new Set(); for (let i = 0; i + L <= n; i++) hit.add(w.slice(i, i + L)); const last = n >= L ? w.slice(-L) : '', c = q === 0 ? 4 : q === 1 ? 9 : 10, cw = 460 / c, ch = q === 0 ? 38 : q === 1 ? 34 : 21, R = Math.ceil(A.length / c), g = svg(480, 66 + R * (ch + 3), { 'aria-label': t('aria') });
      const V = 26, from = Math.max(0, n - V + 2), vis = S.slice(from, from + V); [...vis].forEach((d, i) => { const j = from + i, on = j < n, now = on && j >= n - L; if (now) g.append(s('rect', { x: 8 + i * 18, y: 8, width: 18, height: 30, style: 'fill:var(--acc)' })); const z = txt(17 + i * 18, 30, on ? d : '·', 'm b mono'); if (now) z.setAttribute('style', ink); g.append(z); });
      A.forEach((a, i) => { const x = 10 + (i % c) * cw, y = 56 + Math.floor(i / c) * (ch + 3), on = hit.has(a), now = a === last; g.append(s('rect', { x, y, width: cw - 3, height: ch, rx: 4, style: `fill:${now ? 'var(--acc)' : on ? 'var(--accsoft)' : 'var(--soft)'};stroke:${on ? 'var(--acc)' : 'var(--line)'}` })); const z = txt(x + cw / 2 - 1.5, y + ch / 2 + 5, a, 'm mono'); z.setAttribute('style', now ? ink : on ? 'fill:var(--ink)' : 'fill:var(--sub)'); g.append(z); });
      const end = hit.size === A.length; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('hit'), `${hit.size}／${A.length}`, end ? 'ok' : ''), rd(t('tot'), t('kai', { n: S.length }))), msg(t(end ? (m ? 's2' : 's1') : 's0'), end ? 'ok' : '')); if (!u || !end) return; if (m) api.done(0); seen.add(q + '-' + m); if (seen.has('2-0') && seen.has('2-1')) api.done(1);
    }
    mk(); draw();
  });

  add('postman', (el, t, api) => {
    const LEN = { '01': 2, '12': 5, '34': 4, '45': 3, '67': 4, '78': 2, '03': 3, '36': 2, '14': 4, '47': 3, '25': 3, '58': 4 }, E = TE, len = e => LEN[e.join('')], sum = E.reduce((a, e) => a + len(e), 0), odd = M => { const D = deg(9, E); E.forEach((e, i) => { if (M >> i & 1) { D[e[0]]++; D[e[1]]++; } }); return D; }, ex = M => E.reduce((a, e, i) => a + (M >> i & 1 ? len(e) : 0), 0); let best = 1e9; for (let M = 0; M < 4096; M++) if (odd(M).every(d => d % 2 === 0)) best = Math.min(best, ex(M));
    let M = 0; const view = h('div'); el.append(view);
    function draw(u, foc) {
      const D = odd(M), g = svg(480, 296, { 'aria-label': t('aria') }), bad = D.filter(d => d % 2).length, x = ex(M); let F; E.forEach((e, i) => { const on = M >> i & 1, [a, b] = mid(TA, e), q = s('g', { role: 'button', tabindex: 0, 'aria-pressed': String(!!on), 'aria-label': t('michi', { n: len(e) }), style: 'cursor:pointer' }, (() => { const p = path(cur(TA, e), ''); p.setAttribute('style', 'stroke:transparent;stroke-width:44;fill:none'); return p; })()); if (on) q.append(edge(TA, [...e, 5], 'var(--acc)', 4), edge(TA, [...e, -5], 'var(--acc)', 4)); else q.append(edge(TA, e, '', 4)); q.append(s('rect', { x: a - 15, y: b - 13, width: 30, height: 26, rx: 6, style: `fill:var(--card);stroke:var(--${on ? 'acc' : 'line'})` }), txt(a, b + 6, len(e), 'm b')); press(q, () => { M ^= 1 << i; draw(1, i); }); g.append(q); if (i === foc) F = q; });
      TA.forEach(([a, b], i) => { const o = D[i] % 2, z = txt(a, b + 6, D[i], 'm b'); if (o) z.setAttribute('style', ink); g.append(node(a, b, 16, o ? 'var(--ng)' : 'var(--card)', o ? 'var(--ng)' : 'var(--ok)'), z); });
      view.replaceChildren(g, h('div', { class: 'row' }, btn(t('re'), () => { M = 0; draw(); }, 'sm')), h('div', { class: 'read' }, rd(t('bad'), t('ko', { n: bad }), bad ? 'ng' : 'ok'), rd(t('ex'), t('m', { n: (x * 100).toLocaleString('en-US') })), rd(t('tot'), bad ? '—' : t('m', { n: ((sum + x) * 100).toLocaleString('en-US') }), !bad && x === best ? 'ok' : '')), msg(t(bad ? (M ? 's1' : 's0') : x === best ? 's3' : 's2'), bad ? '' : 'ok')); if (F && F.focus) F.focus(); if (!u || bad) return; api.done(0); if (x === best) api.done(1);
    }
    draw();
  });
})();
