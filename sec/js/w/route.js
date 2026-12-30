(() => {
  const { add, h, s, svg, txt, line, say, btn } = window.CS;
  add('lpm', (el, t, api) => {
    const R = [['10.2.0.0/16', 1], ['10.2.8.0/24', 2], ['10.3.0.0/16', 3], [t('r0'), 0]], Q = [['10.2.40.7', 1], ['10.2.8.15', 2], ['10.3.1.200', 3], ['198.51.100.9', 0]]; let k = 0;
    const q = h('p', { class: 'sq' }), m = say(), c = h('div', { class: 'row' }), nx = h('div', { class: 'row' });
    el.append(h('div', { class: 'scroll' }, h('table', { class: 't' }, h('tr', {}, h('th', {}, t('net')), h('th', {}, t('next'))), ...R.map(r => h('tr', {}, h('td', { class: 'mono' }, r[0]), h('td', {}, t('n' + r[1])))))), q, c, m.el, nx); show();
    function show() { const [ip, a] = Q[k]; m.set(''); q.innerHTML = window.CS.inline(t('to', { ip: '`' + ip + '`' })); nx.replaceChildren(); c.replaceChildren(...[1, 2, 3, 0].map(i => btn(t('n' + i), () => { if (i !== a) { m.set(t('ng'), 'ng'); return; } m.set(t('ok') + ' ' + t('w' + k), 'ok'); if (k === 3) { api.done(0); return; } nx.replaceChildren(btn(window.CS.T('sortNext'), () => { k++; show(); }, 'primary')); }))); }
  });
  add('dijk', (el, t, api) => {
    const V = { A: [50, 130], B: [190, 50], C: [190, 210], D: [370, 50], E: [370, 210], F: [510, 130] }, E = [['A', 'B', 2], ['A', 'C', 4], ['B', 'C', 1], ['B', 'D', 6], ['C', 'E', 3], ['D', 'E', 1], ['D', 'F', 2], ['E', 'F', 6]], cut = new Set();
    const o = h('div'), m = say(); el.append(h('p', { class: 'cap' }, t('hint')), o, m.el); draw();
    function draw() {
      const d = { A: 0 }, pr = {}, q = new Set(Object.keys(V));
      while (q.size) { const u = [...q].filter(x => x in d).sort((a, b) => d[a] - d[b])[0]; if (!u) break; q.delete(u); E.forEach(([a, b, w], i) => { if (cut.has(i)) return; const v = a === u ? b : b === u ? a : 0; if (v && q.has(v) && !(d[v] <= d[u] + w)) { d[v] = d[u] + w; pr[v] = u; } }); }
      const P = ['F']; while (pr[P[0]]) P.unshift(pr[P[0]]); const ok = 'F' in d, on = (a, b) => ok && P.some((x, i) => i && ((P[i - 1] === a && x === b) || (P[i - 1] === b && x === a)));
      const v = svg(560, 260, { 'aria-label': P.join(' ') });
      E.forEach(([a, b, w], i) => { const [x1, y1] = V[a], [x2, y2] = V[b], c = cut.has(i), g = s('g', { class: 'hit', role: 'button', tabindex: 0, 'aria-label': `${a}-${b} ${w}`, style: 'cursor:pointer' }, line(x1, y1, x2, y2, c ? 'lns' : on(a, b) ? 'lna' : 'ln'), s('line', { x1, y1, x2, y2, stroke: 'transparent', 'stroke-width': 26 }), s('circle', { cx: (x1 + x2) / 2, cy: (y1 + y2) / 2, r: 14, class: c ? 'bxr' : 'bx' }), txt((x1 + x2) / 2, (y1 + y2) / 2 + 5, c ? '×' : w, 'm b')); const f = () => { cut.has(i) ? cut.delete(i) : cut.add(i); draw(); }; g.addEventListener('click', f); g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } }); v.append(g); });
      Object.keys(V).forEach(k => v.append(s('circle', { cx: V[k][0], cy: V[k][1], r: 21, class: 'bxk' }), txt(V[k][0], V[k][1] + 6, k, 'm b inv')));
      o.replaceChildren(v); m.set(ok ? t('path', { p: P.join(' → '), c: d.F }) : t('none'), ok ? '' : 'ng'); if (cut.size && ok && P.join('') !== 'ABCEDF') api.done(0); if (!ok) api.done(1);
    }
  });
})();
