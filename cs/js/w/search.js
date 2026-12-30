/* 技術の紹介「検索エンジン」 */
(() => {
  const { add, h, s, svg, txt, box, path, btn } = window.CS;
  add('inv', (el, t, api) => {
    const P = Array.from({ length: 8 }, (_, i) => t('p' + (i + 1)).split(' ')), stop = new Set(['の', 'は', 'が', 'と', '']), I = new Map(); P.forEach((ws, i) => ws.forEach(w => { if (stop.has(w)) return; if (!I.has(w)) I.set(w, []); const l = I.get(w); if (l[l.length - 1] !== i + 1) l.push(i + 1); }));
    const W = [...I.keys()].sort((a, b) => I.get(b).length - I.get(a).length).filter(w => I.get(w).length > 1 || W0.has(w)); let Q = []; const view = h('div'), bs = W.map(w => btn(w, () => { Q = Q.includes(w) ? Q.filter(x => x !== w) : [...Q, w].slice(-2); draw(); }, 'sm'));
    el.append(h('p', { class: 'lbl' }, t('q')), h('div', { class: 'row' }, ...bs), view);
    function draw() {
      bs.forEach((b, i) => { b.classList.toggle('on', Q.includes(W[i])); b.setAttribute('aria-pressed', String(Q.includes(W[i]))); });
      let hit = Q.length ? I.get(Q[0]).slice() : [], cmp = 0; if (Q.length === 2) { const a = I.get(Q[0]), b = I.get(Q[1]); hit = []; let i = 0, j = 0; while (i < a.length && j < b.length) { cmp++; if (a[i] === b[j]) { hit.push(a[i]); i++; j++; } else if (a[i] < b[j]) i++; else j++; } }
      const sc = hit.map(p => [p, Q.reduce((x, w) => x + P[p - 1].filter(y => y === w).length * Math.log(8 / I.get(w).length), 0)]).sort((a, b) => b[1] - a[1] || a[0] - b[0]);
      const row = (w, on) => h('div', { style: `display:flex;gap:10px;align-items:center;padding:3px 8px;border-radius:8px;${on ? 'background:var(--accsoft)' : ''}` }, h('b', { style: 'min-width:4.6em' }, w), h('span', { class: 'mono' }, I.get(w).join(', ')));
      view.replaceChildren(h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:6px 20px;margin-top:8px' }, h('div', {}, h('p', { class: 'lbl' }, t('pages')), ...P.map((ws, i) => h('div', { style: `padding:4px 8px;border-radius:8px;font-size:15px;${hit.includes(i + 1) ? 'background:var(--okbg);font-weight:700' : ''}` }, h('span', { class: 'mono' }, i + 1 + '　'), ...ws.map(w => Q.includes(w) ? h('span', { style: 'color:var(--acctext);text-decoration:underline' }, w) : w)))), h('div', {}, h('p', { class: 'lbl' }, t('idx')), ...W.map(w => row(w, Q.includes(w))))),
        h('p', { class: 'msg', 'aria-live': 'polite' }, !Q.length ? t('none') : h('span', {}, h('b', {}, hit.length ? t('hit', { l: hit.join(', ') }) : t('zero')), Q.length === 2 ? h('span', {}, h('br'), t('step', { n: cmp })) : null, hit.length ? h('span', {}, h('br'), t('score', { l: sc.map(([p, v]) => `${p}（${v.toFixed(2)}）`).join('、') })) : null)));
      const has = (a, b) => Q.includes(a) && Q.includes(b); if (Q.length === 2) { if (has(P[0][0], P[0][2])) api.done(0); if (has(P[1][2], P[1][4])) api.done(1); }
    }
    draw();
  });
  const W0 = new Set();
  add('rank', (el, t, api) => {
    const N = ['A', 'B', 'C', 'D', 'E', 'F'], XY = [[130, 80], [330, 60], [560, 90], [150, 260], [360, 240], [580, 270]], L0 = ['AB', 'BC', 'CB', 'DA', 'DB', 'EB', 'ED', 'EF', 'FB', 'FE']; let L, R, it, sel, msg; const view = h('div'), m = h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' });
    el.append(h('div', { class: 'row' }, btn(t('step'), () => { calc(); draw(); }, 'primary'), btn(t('many'), () => { let d = 1, g = 0; while (d > 1e-5 && g++ < 200) d = calc(); msg = t('conv'); draw(); api.done(0); if (order()[0] === 4) api.done(1); }), btn(t('reset'), init, 'sm')), view, m);
    const order = () => [0, 1, 2, 3, 4, 5].sort((a, b) => R[b] - R[a] || a - b);
    function init() { L = new Set(L0); R = Array(6).fill(1 / 6); it = 0; sel = -1; msg = t('start'); draw(); }
    function calc() { const n = Array(6).fill(.15 / 6); R.forEach((r, i) => { const o = N.map((x, j) => j).filter(j => L.has(N[i] + N[j])); if (!o.length) n.forEach((_, j) => { n[j] += .85 * r / 6; }); else o.forEach(j => { n[j] += .85 * r / o.length; }); }); const d = n.reduce((a, v, i) => a + Math.abs(v - R[i]), 0); R = n; it++; msg = ''; return d; }
    function tap(i) { if (sel < 0) { sel = i; msg = t('from', { p: N[i] }); } else if (sel === i) { sel = -1; msg = ''; } else { const k = N[sel] + N[i]; L.has(k) ? L.delete(k) : L.add(k); sel = -1; R = Array(6).fill(1 / 6); it = 0; msg = t('start'); } draw(); }
    function draw() {
      const g = svg(720, 340, { 'aria-label': t('sorted', { l: order().map(i => N[i]).join(' ') }) }), rad = i => 16 + Math.sqrt(R[i]) * 62;
      L.forEach(k => { const a = N.indexOf(k[0]), b = N.indexOf(k[1]), [x, y] = XY[a], [p, q] = XY[b], d = Math.hypot(p - x, q - y), ux = (p - x) / d, uy = (q - y) / d, ox = -uy * 9, oy = ux * 9, x1 = x + ux * rad(a) + ox, y1 = y + uy * rad(a) + oy, x2 = p - ux * (rad(b) + 4) + ox, y2 = q - uy * (rad(b) + 4) + oy, c = a === sel ? 'lna' : 'ln'; g.append(path(`M${x1.toFixed(1)} ${y1.toFixed(1)}L${(x2 - ux * 7).toFixed(1)} ${(y2 - uy * 7).toFixed(1)}`, c), s('polygon', { class: a === sel ? 'fa' : 'fk', points: `${x2.toFixed(1)},${y2.toFixed(1)} ${(x2 - ux * 11 + uy * 5).toFixed(1)},${(y2 - uy * 11 - ux * 5).toFixed(1)} ${(x2 - ux * 11 - uy * 5).toFixed(1)},${(y2 - uy * 11 + ux * 5).toFixed(1)}` })); });
      const top = order()[0]; XY.forEach(([x, y], i) => { const e = s('g', { 'data-hit': 1, role: 'button', tabindex: 0, 'aria-label': `${N[i]} ${(R[i] * 100).toFixed(1)}%`, style: 'cursor:pointer' }, s('circle', { cx: x, cy: y, r: rad(i), class: i === sel ? 'bxa' : i === top && it ? 'bxg' : 'bxb' }), txt(x, y - 1, N[i], 'm b l'), txt(x, y + 16, (R[i] * 100).toFixed(1) + '%', 'm mono', { style: 'font-size:12px' })); e.addEventListener('click', () => tap(i)); e.addEventListener('keydown', k => { if (k.key === 'Enter' || k.key === ' ') { k.preventDefault(); tap(i); } }); g.append(e); });
      view.replaceChildren(g); m.replaceChildren(h('b', {}, t('it', { n: it })), '　' + msg, h('br'), it ? t('sorted', { l: order().map(i => N[i]).join(' → ') }) : '');
    }
    init();
  });
})();
