/* 講座「となりどうしを、囲む」 */
(() => {
  const { add, h, s, svg, txt, line, path, slider, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, m);
  const GR = [0, 1, 3, 2], VN = ['A', 'B', 'C', 'D'];
  // 項: [どの変数を見るか(4ビット), その値]
  const hit = (p, x) => (x & p[0]) === p[1], cover = p => { const o = []; for (let x = 0; x < 16; x++) if (hit(p, x)) o.push(x); return o; }, lits = p => [8, 4, 2, 1].filter(b => p[0] & b).length, name = (t, p) => p[0] ? [8, 4, 2, 1].map((b, i) => p[0] & b ? VN[i] + '=' + (p[1] & b ? 1 : 0) : '').filter(Boolean).join(t('katsu')) : t('itsumo');
  const minimize = (ON, DC) => { const ok = x => ON.includes(x) || DC.includes(x), P = []; for (let m = 0; m < 16; m++) for (let v = 0; v < 16; v++) if ((v & ~m) === 0 && cover([m, v]).every(ok)) P.push([m, v]); const PI = P.filter(p => !P.some(q => q !== p && (q[0] & p[0]) === q[0] && q[0] !== p[0] && (p[1] & q[0]) === q[1])).filter(p => cover(p).some(x => ON.includes(x))); let best = null; const go = (i, S, cov, c) => { if (best && c >= best[1]) return; const un = ON.find(x => !cov.has(x)); if (un === undefined) { best = [S, c]; return; } PI.filter(p => hit(p, un)).forEach(p => go(0, [...S, p], new Set([...cov, ...cover(p)]), c + 10 + lits(p))); }; go(0, [], new Set(), 0); return best ? best[0] : []; };
  const cost = L => L.reduce((q, p) => q + Math.max(0, lits(p) - 1), 0) + Math.max(0, L.length - 1);
  const FN = { sosu: [[2, 3, 5, 7, 11, 13], []], tasu: [[7, 11, 13, 14, 15], []], keta: [[0, 2, 6, 8], [10, 11, 12, 13, 14, 15]] };
  const map = (g, x0, y0, S, f) => { VN.forEach(() => 0); g.append(txt(x0 - 10, y0 - 8, 'AB', 'e s'), txt(x0 - 2, y0 - 22, 'CD →', 's')); GR.forEach((c, j) => g.append(txt(x0 + (j + .5) * S, y0 - 7, c.toString(2).padStart(2, '0'), 'm s mono'), txt(x0 - 8, y0 + (j + .5) * S + 4, c.toString(2).padStart(2, '0'), 'e s mono'))); GR.forEach((r, i) => GR.forEach((c, j) => { const x = r * 4 + c, [cl, tx, w] = f(x); g.append(s('rect', { x: x0 + j * S + 1, y: y0 + i * S + 1, width: S - 2, height: S - 2, rx: 4, class: cl }), txt(x0 + (j + .5) * S, y0 + (i + .5) * S + 5, tx, 'm b mono', w ? { style: w } : {})); })); };

  add('kmcover', (el, t, api) => {
    let f = 'tasu', T = [1, 1, 1, 1], L = [], u = 0; const view = h('div'), dn = {}; el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('hyou')), pick(['tasu', 'sosu', 'keta'].map(k => [k, t(k)]), f, v => { f = v; L = []; u = 1; draw(); }).el), view);
    const cur = () => { let m = 0, v = 0; T.forEach((q, i) => { const b = 8 >> i; if (q < 2) { m |= b; if (q) v |= b; } }); return [m, v]; };
    function draw() {
      const [ON, DC] = FN[f], p = cur(), C = new Set(cover(p)), cov = new Set(L.flatMap(cover)), g = svg(480, 226, { 'data-fit': 1, 'aria-label': t('aria') }); map(g, 150, 34, 46, x => { const v = ON.includes(x) ? '1' : DC.includes(x) ? '–' : '0', sel = C.has(x), done = cov.has(x); return [sel ? (v === '0' ? 'bxr' : 'bxa') : done ? 'bxg' : 'bx', v, v === '1' ? '' : 'opacity:.55']; }); const bad = cover(p).some(x => !ON.includes(x) && !DC.includes(x)), full = ON.every(x => cov.has(x)), best = minimize(ON, DC), bc = cost(best), c = cost(L);
      const row = h('div', { class: 'row' }, ...VN.map((n, i) => btn(n + ': ' + (T[i] === 2 ? t('dochira') : T[i]), () => { T[i] = [1, 2, 0][T[i]]; u = 1; draw(); })));
      view.replaceChildren(g, row, h('div', { class: 'row' }, btn(t('kakomu'), () => { u = 1; if (!bad && !L.some(q => q[0] === p[0] && q[1] === p[1])) L.push(p); draw(); }, 'pri'), btn(t('modosu'), () => { L.pop(); draw(); })), h('p', { style: 'margin:6px 0' }, t('shiki') + ' ' + (L.length ? L.map(q => '(' + name(t, q) + ')').join(t('mata')) : '—')), h('div', { class: 'read' }, rd(t('buhin'), t('ko', { n: L.length ? c : 0 }), full && c === bc ? 'ok' : ''), rd(t('nokori'), t('ko', { n: ON.filter(x => !cov.has(x)).length }))), msg(t(full ? (c === bc ? 's_best' : 's_mada') : bad ? 's_zero' : C.size === 1 ? 's_hitotsu' : 's_ok', { n: bc, k: C.size }))); view.dataset.v = [f, T.join(''), L.length, c, bc, full, bad].join(); if (!u) return; if (full && c === bc) { dn[f] = 1; api.done(0); if (dn.keta) api.done(1); }
    }
    draw();
  });

  const SG = ['abcdef', 'bc', 'abdeg', 'abcdg', 'bcfg', 'acdfg', 'acdefg', 'abc', 'abcdefg', 'abcdfg'], SN = [...'abcdefg'], SP = { a: [6, 0, 20, 5], b: [25, 4, 5, 22], c: [25, 30, 5, 22], d: [6, 51, 20, 5], e: [2, 30, 5, 22], f: [2, 4, 5, 22], g: [6, 25.5, 20, 5] };
  const RES = {}; const seg = (q, dc) => { const k = q + dc; if (RES[k]) return RES[k]; const ON = SG.map((z, i) => z.includes(q) ? i : -1).filter(i => i >= 0); return (RES[k] = minimize(ON, dc ? [10, 11, 12, 13, 14, 15] : [])); };
  add('kmseg', (el, t, api) => {
    let dc = 0, q = 'a', u = 0; const view = h('div'), se = {}; el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('nokori')), pick([[0, t('kesu')], [1, t('yoi')]], dc, v => { dc = +v; u = 1; draw(); }).el), h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('bou')), pick(SN.map(k => [k, k]), q, v => { q = v; u = 1; draw(); }).el), view);
    function draw() {
      const g = svg(480, 176, { 'data-fit': 1, 'aria-label': t('aria') }), all = SN.map(k => seg(k, dc)); for (let x = 0; x < 16; x++) { const X = 12 + (x % 8) * 58, Y = 4 + (x >> 3) * 88; g.append(s('g', { transform: `translate(${X + 6} ${Y})` }, ...SN.map((k, i) => { const on = all[i].some(p => hit(p, x)), [a, b, w, H] = SP[k]; return s('rect', { x: a, y: b, width: w, height: H, rx: 2, class: on ? (k === q ? 'fa' : 'fk') : 'fs', opacity: on ? 1 : .16 }); })), txt(X + 22, Y + 72, x, x > 9 ? 'm s ac' : 'm s')); }
      const L = seg(q, dc), c = cost(L), tot = all.reduce((z, y) => z + cost(y), 0); se[dc] = tot; view.replaceChildren(g, h('p', { style: 'margin:6px 0' }, t('shiki', { q }) + ' ' + L.map(p => '(' + name(t, p) + ')').join(t('mata'))), h('div', { class: 'read' }, rd(t('kono'), t('ko', { n: c })), rd(t('zenbu'), t('ko', { n: tot }), dc ? 'ok' : '')), msg(t(dc ? 's_yoi' : 's_kesu'))); view.dataset.v = [dc, q, c, tot].join(); if (!u) return; if (se[0] && se[1]) api.done(0); if (dc && c <= 2) api.done(1);
    }
    draw();
  });

  add('kmglitch', (el, t, api) => {
    let ex = 0, dl = 3, u = 0; const view = h('div'); el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('kairo')), pick([[0, t('saisho')], [1, t('tashita')]], ex, v => { ex = +v; u = 1; draw(); }).el), slider(t('okure'), 0, 8, 1, dl, v => t('mmr', { n: v }), v => { dl = +v; u = 1; draw(); }).el, view);
    function draw() {
      const N = 60, C = i => i < 24 ? 1 : 0, NC = i => 1 - C(i - dl), P = i => C(i), Q = i => NC(i), R = () => ex, O = i => P(i) | Q(i) | R(i), rows = [['C', C], [t('hantai'), NC], ['A=1 ' + t('to') + ' C=1', P], ['B=1 ' + t('to') + ' C=0', Q], ...(ex ? [['A=1 ' + t('to') + ' B=1', R]] : []), [t('deguchi'), O]], g = svg(480, 20 + rows.length * 34, { 'data-fit': 1, 'aria-label': t('aria') }), X = i => 128 + i * 5.7; let gl = 0; for (let i = 0; i < N; i++) if (!O(i)) gl++;
      rows.forEach(([n, f], k) => { const y = 10 + k * 34, Y = v => y + (v ? 2 : 22); let d = `M${X(0)} ${Y(f(0))}`; for (let i = 1; i <= N; i++) { const v = f(Math.min(i, N - 1)); if (v !== f(i - 1)) d += `H${X(i)}V${Y(v)}`; } d += `H${X(N)}`; g.append(txt(120, y + 17, n, k === rows.length - 1 ? 'e s b' : 'e s'), path(d, k === rows.length - 1 ? 'lna' : 'lnb', { style: 'fill:none;stroke-width:2.4' })); }); g.append(line(X(24), 6, X(24), 14 + rows.length * 34, 'dash')); if (gl) g.append(s('circle', { cx: X(24 + dl / 2), cy: 10 + (rows.length - 1) * 34 + 20, r: 12, style: 'fill:none;stroke:var(--ng);stroke-width:2.5' }));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('hige'), gl ? t('mmr', { n: gl }) : t('nashi'), gl ? 'bad' : 'ok'), rd(t('buhin'), t('ko', { n: ex ? 5 : 3 }))), msg(t(ex ? 's_naoru' : gl ? 's_hige' : 's_zero'))); view.dataset.v = [ex, dl, gl].join(); if (!u) return; if (gl >= 5) api.done(0); if (ex && dl >= 5) api.done(1);
    }
    draw();
  });
})();
