/* 講座「並べ替えると縮む：BWT」 */
(() => {
  const { add, h, s, svg, txt, line, slider, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = (m, c) => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, c ? h('b', { class: c }, m) : m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x), ink = 'fill:#101114;font-weight:700';
  const SA = t => { const T = t + '$', n = T.length; return { T, A: [...Array(n).keys()].sort((a, b) => { for (let i = 0; i < n; i++) { const x = T.charCodeAt((a + i) % n), y = T.charCodeAt((b + i) % n); if (x !== y) return x - y; } return 0; }) }; }, runs = w => { let r = 1; for (let i = 1; i < w.length; i++) if (w[i] !== w[i - 1]) r++; return r; };
  const cell = (g, x, y, w, c, o = {}) => { g.append(s('rect', { x, y, width: w - 2, height: 24, rx: 4, style: `fill:${o.f || 'var(--soft)'};stroke:${o.k || 'none'};stroke-width:2` })); const z = txt(x + w / 2 - 1, y + 17, c, 'm mono'); if (o.i) z.setAttribute('style', ink); g.append(z); };

  add('bwtmake', (el, t, api) => {
    const WD = ['banana', 'abracadabra', 'tomatoes']; let w = WD[0], st = 0; const view = h('div'), inp = h('input', { type: 'text', value: w, maxlength: 12, 'aria-label': t('in'), style: 'font:inherit;font-family:var(--mono);color:var(--ink);background:var(--card);border:1px solid var(--line);border-radius:8px;padding:.45em .7em;width:100%' }); inp.addEventListener('input', () => { const v = inp.value.toLowerCase().replace(/[^a-z]/g, '').slice(0, 12); if (v !== inp.value) inp.value = v; w = v || 'a'; st = 0; draw(); }); el.append(row(t('ex'), ...WD.map(x => btn(x, () => { w = x; inp.value = x; st = 0; draw(); }, 'sm'))), h('label', { class: 'lbl' }, t('in')), inp, view);
    function draw(u) {
      const { T, A } = SA(w), n = T.length, O = st ? A : [...Array(n).keys()], cw = Math.min(30, 440 / n), g = svg(480, 14 + n * 27, { 'aria-label': t('aria') }), x0 = 22; O.forEach((a, i) => { const y = 6 + i * 27; for (let j = 0; j < n; j++) { const c = T[(a + j) % n], l = j === n - 1 && st > 1; cell(g, x0 + j * cw, y, cw, c, l ? { f: 'var(--acc)', i: 1 } : j ? { f: 'transparent' } : {}); } });
      const L = A.map(a => T[(a + n - 1) % n]).join(''); view.replaceChildren(h('div', { class: 'row' }, ...[0, 1, 2].map(i => btn(t('b' + i), () => { st = i; draw(1); }, 'sm' + (st === i ? ' on' : '')))), g, h('div', { class: 'read' }, rd(t('out'), st > 1 ? L : '？')), h('div', { class: 'read' }, rd(t('r0'), t('kai', { n: runs(T) })), rd(t('r1'), st > 1 ? t('kai', { n: runs(L) }) : '？', st > 1 && runs(L) < runs(T) ? 'ok' : '')), msg(t('s' + st))); if (!u || st < 2) return; api.done(0); if (runs(L) <= runs(T) - 4) api.done(1);
    }
    draw();
  });

  add('bwtback', (el, t, api) => {
    const w = 'banana', { T, A } = SA(w), n = T.length, L = A.map(a => T[(a + n - 1) % n]), F = [...L].sort(), rk = (S, i) => S.slice(0, i + 1).filter(c => c === S[i]).length; let k = 0, i = 0, out = ''; const view = h('div'), re = () => { k = 0; i = 0; out = ''; draw(); }, go = () => { if (k >= n - 1) return; out = L[i] + out; i = F.findIndex((c, j) => c === L[i] && rk(F, j) === rk(L, i)); k++; }; el.append(view);
    function draw(u) {
      const g = svg(480, 26 + n * 34, { 'aria-label': t('aria') }), end = k >= n - 1; g.append(txt(150, 16, t('f'), 'm s b'), txt(330, 16, t('l'), 'm s b')); L.forEach((c, j) => { const y = 24 + j * 34, on = j === i && !end; g.append(s('rect', { x: 110, y, width: 80, height: 28, rx: 5, style: `fill:${on ? 'var(--accsoft)' : 'var(--soft)'};stroke:${on ? 'var(--acc)' : 'none'};stroke-width:2.5` }), s('rect', { x: 290, y, width: 80, height: 28, rx: 5, style: `fill:${on ? 'var(--acc)' : 'var(--soft)'}` })); const a = txt(150, y + 20, F[j] + rk(F, j), 'm mono'), b = txt(330, y + 20, c + rk(L, j), 'm mono'); if (on) b.setAttribute('style', ink); g.append(a, b); if (on) { const q = F.findIndex((d, z) => d === c && rk(F, z) === rk(L, j)); const l = line(288, y + 14, 192, 24 + q * 34 + 14, 'lna'); l.style.strokeWidth = 3; g.append(l); } });
      const a = btn(t('go'), () => { go(); draw(1); }, 'primary'), b = btn(t('all'), () => { while (k < n - 1) go(); draw(1); }, ''); a.disabled = b.disabled = end; view.replaceChildren(g, h('div', { class: 'row' }, a, b, btn(t('re'), re, 'sm')), h('div', { class: 'read' }, rd(t('out'), out.padStart(n - 1, '·'), end ? 'ok' : '')), msg(t(end ? 's2' : k ? 's1' : 's0'), end ? 'ok' : '')); if (u && end) api.done(0);
    }
    draw();
  });

  add('bwtfind', (el, t, api) => {
    const w = 'gatgccatgctatgcaatgc'.toUpperCase(), { T, A } = SA(w), n = T.length, L = A.map(a => T[(a + n - 1) % n]), F = [...L].sort(); let p = 'ATGC', k = 0, lo = 0, hi = n; const view = h('div'), re = () => { k = 0; lo = 0; hi = n; draw(); }, seen = new Set(), PS = ['ATGC', 'GCA', 'TTG']; el.append(row(t('p'), pick(PS.map(x => [x, x]), p, v => { p = v; re(); }).el), view);
    const occ = (c, i) => L.slice(0, i).filter(x => x === c).length, C = c => F.findIndex(x => x === c), step = () => { const c = p[p.length - 1 - k], b = C(c); if (b < 0) { lo = hi = 0; } else { lo = b + occ(c, lo); hi = b + occ(c, hi); } k++; };
    function draw(u) {
      const g = svg(480, 26 + n * 19, { 'aria-label': t('aria') }), end = k >= p.length || lo >= hi; g.append(txt(60, 14, t('l'), 'm s b'), txt(190, 14, t('f'), 's b')); A.forEach((a, i) => { const y = 34 + i * 19, on = i >= lo && i < hi && k; if (on) g.append(s('rect', { x: 180, y: y - 14, width: 290, height: 18, style: 'fill:var(--accsoft)' })); g.append(txt(60, y, L[i], 'm mono')); const r = (T.slice(a) + '').slice(0, 24); g.append(txt(190, y, r, 'mono' + (on ? ' b' : ''))); });
      const nx = btn(t('go'), () => { step(); draw(1); }, 'primary'); nx.disabled = end; view.replaceChildren(h('div', { class: 'row' }, nx, btn(t('re'), re, 'sm')), h('div', { class: 'read' }, rd(t('now'), k ? p.slice(p.length - k) : '—'), rd(t('n'), k ? t('ko', { n: Math.max(0, hi - lo) }) : '—', end ? (hi > lo ? 'ok' : 'ng') : '')), msg(t(!k ? 's0' : !end ? 's1' : hi > lo ? 's2' : 's3', { n: hi - lo }), end ? (hi > lo ? 'ok' : '') : ''), g); if (!u || !end) return; if (hi > lo) { if (p === 'ATGC') api.done(0); } else api.done(1); seen.add(p);
    }
    draw();
  });
})();
