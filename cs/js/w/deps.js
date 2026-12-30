/* 講座「部品を借りる：ライブラリと、依存のつながり」 */
(() => {
  const { add, h, s, svg, txt, line, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x);

  add('deptree', (el, t, api) => {
    /* 段ごとの部品と、借りている相手 */
    const N = t('names').split('/'), R = [[0, 1, 2, 3], [4, 5, 6, 8, 9], [7, 10, 11, 15], [12, 13, 14]], E = { 0: [4, 5], 1: [5, 6], 2: [8, 15], 3: [9], 4: [7, 11], 5: [10, 14], 6: [11, 10], 7: [12, 13], 8: [11, 14], 9: [7, 15], 10: [13], 11: [12, 14], 15: [13] }, Y = [92, 158, 224, 290], pos = {}; R.forEach((r, i) => r.forEach((k, j) => { pos[k] = [480 * (j + .5) / r.length, Y[i]]; }));
    let sel, gone, m; const view = h('div'), re = () => { sel = new Set(); gone = null; m = 'm0'; draw(); };
    const need = () => { const S = new Set(), go = k => { if (S.has(k)) return; S.add(k); (E[k] || []).forEach(go); }; sel.forEach(go); return S; }, dead = S => { const B = new Set(); if (gone === null) return B; if (S.has(gone)) B.add(gone); for (let c = 1; c;) { c = 0; S.forEach(k => { if (!B.has(k) && (E[k] || []).some(x => B.has(x))) { B.add(k); c = 1; } }); } return B; };
    function hit(k) { const S = need(); if (R[0].includes(k) && gone === null) { if (sel.has(k)) sel.delete(k); else sel.add(k); m = sel.size ? 'm1' : 'm0'; } else if (gone === k) { gone = null; m = sel.size ? 'm1' : 'm0'; } else { gone = k; m = S.has(k) ? 'm2' : 'm3'; if (S.has(k) && !sel.has(k)) api.done(1); } const A = need(); if (sel.size >= 2 && A.size >= sel.size * 3) api.done(0); draw(); }
    function draw() {
      const S = need(), B = dead(S), g = svg(480, 316, { 'aria-label': t('aria') }), ab = [...sel].some(k => B.has(k)), at = [240, 24]; sel.forEach(k => g.append(line(at[0], at[1] + 14, pos[k][0], pos[k][1] - 15, B.has(k) ? 'ln lnr' : 'ln lna'))); S.forEach(k => (E[k] || []).forEach(x => g.append(line(pos[k][0], pos[k][1] + 15, pos[x][0], pos[x][1] - 15, B.has(k) && B.has(x) ? 'ln lnr' : 'ln'))));
      g.append(s('rect', { x: 170, y: 6, width: 140, height: 32, rx: 9, style: `fill:var(${ab ? '--ngbg' : '--accsoft'});stroke:var(${ab ? '--ng' : '--acc'});stroke-width:2` }), txt(240, 27, t('app'), 'm b s'));
      N.forEach((n, k) => { const [x, y] = pos[k], on = S.has(k), b = B.has(k), w = 82, G = s('g', { role: 'button', tabindex: 0, 'aria-label': n, style: `cursor:pointer;opacity:${on || k < 4 || gone === k ? 1 : .35}`, onclick: () => hit(k), onkeydown: e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); hit(k); } } }, s('rect', { x: x - w / 2, y: y - 15, width: w, height: 30, rx: 8, style: `fill:var(${b || gone === k ? '--ngbg' : on ? (sel.has(k) ? '--accsoft' : '--bluesoft') : '--card'});stroke:var(${b || gone === k ? '--ng' : on ? (sel.has(k) ? '--acc' : '--blue') : '--line'});stroke-width:${on ? 2 : 1.3};${gone === k ? 'stroke-dasharray:4 4' : ''}` }), txt(x, y + 5, n, 'm s' + (on ? ' b' : ''), gone === k ? { style: 'text-decoration:line-through' } : {})); g.append(G); });
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('di'), t('ko', { n: sel.size })), rd(t('al'), t('ko', { n: S.size })), ...(B.size ? [rd(t('br'), t('ko', { n: B.size }), 'ng')] : [])), msg(t(m, { d: sel.size, a: S.size, x: gone === null ? '' : N[gone] })));
    }
    el.append(view, h('div', { class: 'row' }, btn(t('re'), re, 'sm'))); re();
  });

  add('semver', (el, t, api) => {
    const V = [[1, 3, 9], [1, 4, 1], [1, 4, 2], [1, 4, 3], [1, 4, 8], [1, 5, 0], [1, 9, 4], [2, 0, 0], [2, 1, 3]], ge = (a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2], B = [1, 4, 2], F = [v => !ge(v, B), v => v[0] === 1 && v[1] === 4 && v[2] >= 2, v => v[0] === 1 && ge(v, B) >= 0, v => ge(v, B) >= 0]; let k = 2; const view = h('div'); el.append(row(t('k'), pick([0, 1, 2, 3].map(i => [i, t('s' + i)]), k, v => { k = +v; draw(1); }).el), view);
    function draw(u) {
      const ok = V.filter(F[k]), top = ok[ok.length - 1]; view.replaceChildren(h('div', { role: 'group', 'aria-label': t('aria'), style: 'display:flex;flex-wrap:wrap;gap:8px;margin:12px 0' }, ...V.map(v => { const o = F[k](v), T = v === top; return h('span', { style: `font-family:var(--mono);font-weight:700;padding:8px 12px;border-radius:9px;border:2.5px solid var(${T ? '--acc' : o ? '--blue' : '--line'});background:var(${T ? '--accsoft' : o ? '--bluesoft' : '--card'});${o ? '' : 'opacity:.45'}` }, v.join('.')); })), h('div', { class: 'read' }, rd(t('got'), top.join('.'), k === 3 ? 'ng' : '')), msg(t('m' + k))); if (!u) return; if (k === 3) api.done(0); if (k === 1) api.done(1);
    }
    draw();
  });

  add('depsolve', (el, t, api) => {
    const M = [3, 3, 4], C = [[0, 3, 2, [4], 'v4'], [0, 2, 2, [3, 4], 'v34'], [0, 1, 2, [2], 'v2'], [1, 3, 2, [3], 'v3'], [1, 2, 2, [2, 3], 'v23'], [1, 1, 2, [1], 'v1']]; let v = [1, 1, 1], m = 'm0', K = 0; const view = h('div'), P = [];
    const act = x => C.filter(c => x[c[0]] === c[1]), bad = x => act(x).filter(c => !c[3].includes(x[c[2]])), set = x => { v = x; x.forEach((a, i) => P[i].set(a)); };
    M.forEach((n, i) => { const p = pick(Array.from({ length: n }, (_, j) => [j + 1, String(j + 1)]), 1, x => { v = [...v]; v[i] = +x; const o = !bad(v).length; m = o ? (v[0] === 3 ? 'm0' : 'm2') : v.every((a, j) => a === M[j]) ? 'm1' : 'm0'; if (o) api.done(1); if (m === 'm1') api.done(0); draw(); }); P.push(p); el.append(row(t('p' + i) + ' ' + t('ver'), p.el)); });
    el.append(h('div', { class: 'row' }, btn(t('new'), () => { set([...M]); m = 'm1'; api.done(0); draw(); }, ''), btn(t('auto'), () => { const A = []; for (let a = 3; a; a--) for (let b = 3; b; b--) for (let c = 4; c; c--) if (!bad([a, b, c]).length) A.push([a, b, c]); K = A.length; set(A[0]); m = 'm3'; draw(); }, '')), view);
    function draw() {
      const A = act(v), B = bad(v), g = svg(480, 190, { 'aria-label': t('aria') }), Q = [[90, 40], [390, 40], [240, 150]]; A.forEach(c => { const o = !B.includes(c), [x, y] = Q[c[0]], [a, b] = Q[c[2]]; g.append(line(x, y + 20, a + (x < a ? -34 : 34), b - 20, o ? 'ln lng' : 'ln lnr'), txt(x < a ? 128 : 352, 104, t(c[4]), (x < a ? 'e' : '') + ' b s', { style: `fill:var(${o ? '--ok' : '--ng'})` })); });
      Q.forEach(([x, y], i) => g.append(s('rect', { x: x - 62, y: y - 21, width: 124, height: 42, rx: 10, style: 'fill:var(--card);stroke:var(--ink);stroke-width:2' }), txt(x, y + 6, `${t('p' + i)} ${v[i]}`, 'm b')));
      view.replaceChildren(g, h('div', { style: 'display:grid;gap:6px;margin:8px 0' }, ...A.map(c => { const o = !B.includes(c); return h('div', { style: `border-left:5px solid var(${o ? '--ok' : '--ng'});background:var(${o ? '--okbg' : '--ngbg'});padding:6px 10px;border-radius:0 8px 8px 0` }, t('rule', { a: `${t('p' + c[0])} ${c[1]}`, b: t('p' + c[2]), v: t(c[4]) })); })), h('div', { class: 'read' }, rd(t('ng'), t('ko', { n: B.length }), B.length ? 'ng' : 'ok')), msg(B.length ? t(m) : `${t('ok')}。${m === 'm0' ? '' : t(m, { k: K })}`));
    }
    draw();
  });
})();
