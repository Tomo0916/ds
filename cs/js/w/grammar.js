/* 講座「文法：無限の文を、数行の規則で書く」 */
(() => {
  const { add, h, s, svg, txt, line, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = (m, c) => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, c ? h('b', { class: c }, m) : m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x);

  add('gramgen', (el, t, api) => {
    let A, sel, n, emb; const W = { N: t('w0').split(','), V: t('w1').split(','), A: t('w2').split(',') }, view = h('div'); el.append(view);
    const R = { S: [['P', 'ga', 'V']], P: [['N'], ['A', 'P'], ['S', 'N']] }, reset = () => { A = [{ k: 'S' }]; sel = 0; n = 0; emb = 0; draw(); }, nt = x => x.k !== 'w', first = () => { const i = A.findIndex(nt); return i < 0 ? -1 : i; };
    const opts = k => R[k] ? R[k].map(r => ({ l: r.map(x => t(x)).join(' '), o: r.map(x => x === 'ga' ? { k: 'w', s: t('ga') } : { k: x }), e: r[0] === 'S' })) : W[k].map(w => ({ l: w, o: [{ k: 'w', s: w, a: k === 'A' }] }));
    const use = o => { A.splice(sel, 1, ...o.o.map(x => ({ ...x }))); n++; if (o.e) emb = 1; sel = nt(A[sel]) ? sel : first(); };
    const run = () => { let m = 0, c = 0; A.forEach(x => { c = x.a ? c + 1 : 0; m = Math.max(m, c); }); return m; }, check = () => { if (first() < 0) { if (run() >= 3) api.done(0); if (emb) api.done(1); } };
    let sd = 7; const rnd = m => (sd = sd * 1103515245 + 12345 & 0x7fffffff, (sd >> 8) % m);
    function draw() {
      const fin = first() < 0, line1 = h('div', { 'aria-label': t('aria'), role: 'group', style: 'display:flex;flex-wrap:wrap;gap:5px;align-items:center;min-height:92px;padding:12px;background:var(--soft);border-radius:12px;margin-bottom:12px' }, ...A.map((x, i) => nt(x) ? h('button', { type: 'button', 'aria-pressed': i === sel ? 'true' : 'false', onclick: () => { sel = i; draw(); }, style: `margin:0;padding:4px 10px;min-height:38px;border-radius:8px;font-weight:700;color:var(--ink);border:2px solid var(${i === sel ? '--acc' : '--blue'});background:var(${i === sel ? '--accsoft' : '--bluesoft'})` }, t(x.k)) : h('b', { style: 'font-size:19px' }, x.s)));
      view.replaceChildren(line1, fin ? '' : h('p', { class: 'lbl' }, t('rw', { n: t(A[sel].k) })), fin ? '' : h('div', { class: 'row' }, ...opts(A[sel].k).map(o => btn(o.l, () => { use(o); draw(); check(); }))), h('div', { class: 'row' }, (() => { const b = btn(t('rnd'), () => { while (first() >= 0) { sel = first(); const o = opts(A[sel].k); use(A[sel].k === 'P' || A[sel].k === 'S' ? o[0] : o[rnd(o.length)]); } draw(); check(); }, 'sm'); b.disabled = fin; return b; })(), btn(t('re'), reset, 'sm')), h('div', { class: 'read' }, rd(t('used'), t('kai', { n }))), msg(t(fin ? emb ? 's3' : 's2' : n ? 's1' : 's0'), fin ? 'ok' : ''));
    }
    reset();
  });

  add('ambigtree', (el, t, api) => {
    const E = ['8−3−2', '2+3+4', '2+3×4', '8−3−2−1', '9−2×3−1']; let e = 0, g = 0; const view = h('div'), f = { '+': (a, b) => a + b, '−': (a, b) => a - b, '×': (a, b) => a * b }, sg = v => String(v).replace('-', '−');
    el.append(row(t('e'), pick(E.map((x, i) => [i, x]), e, v => { e = +v; draw(1); }).el), row(t('g'), pick([0, 1].map(i => [i, t('g' + i)]), g, v => { g = +v; draw(1); }).el), view);
    const all = (T, a, b) => { if (a === b) return [{ i: a, v: +T[a], l: T[a] }]; const R = []; for (let k = a + 1; k < b; k += 2) for (const x of all(T, a, k - 1)) for (const y of all(T, k + 1, b)) R.push({ i: k, l: T[k], v: f[T[k]](x.v, y.v), x, y }); return R; };
    const one = (T, a, b) => { if (a === b) return { i: a, v: +T[a], l: T[a] }; let k = -1; for (let j = a + 1; j < b; j += 2) if (T[j] !== '×') k = j; if (k < 0) k = b - 1; const x = one(T, a, k - 1), y = one(T, k + 1, b); return { i: k, l: T[k], v: f[T[k]](x.v, y.v), x, y }; };
    function tree(r, n) { const dp = q => q.x ? 1 + Math.max(dp(q.x), dp(q.y)) : 0, H = 44 + dp(r) * 40, S = svg(n * 24 + 8, H, { 'aria-label': t('aria') }); (function go(q, d) { const x = 16 + q.i * 24, y = 22 + d * 40; [q.x, q.y].forEach(c => { if (c) { S.append(line(x, y, 16 + c.i * 24, y + 40, 'ln')); go(c, d + 1); } }); S.append(s('circle', { cx: x, cy: y, r: 13, class: q.x ? 'bxa' : 'bxb' }), txt(x, y + 5, q.l, 'm b mono')); })(r, 0); S.style.maxWidth = n * 24 + 8 + 'px'; return S; }
    function draw(u) {
      const T = E[e].match(/\d+|[−+×]/g), L = g ? [one(T, 0, T.length - 1)] : all(T, 0, T.length - 1), V = new Set(L.map(r => r.v));
      view.replaceChildren(g ? h('p', { class: 'lbl' }, t('gr')) : '', h('div', { style: 'display:flex;flex-wrap:wrap;gap:10px;margin:12px 0' }, ...L.map(r => h('div', { style: 'flex:0 1 auto;border:1px solid var(--rule);border-radius:10px;padding:8px;text-align:center;width:' + (T.length * 24 + 26) + 'px' }, tree(r, T.length), h('b', { class: V.size > 1 ? 'ng' : 'ok' }, `${t('val')} ${sg(r.v)}`)))), h('div', { class: 'read' }, rd(t('n'), t('ways', { n: L.length }), L.length > 1 ? 'ng' : 'ok')), msg(t(g ? 's2' : V.size > 1 ? 's0' : 's1'))); if (!u) return; if (!g && L.length === 5) api.done(0); if (g) api.done(1);
    }
    draw();
  });

  add('jsonmask', (el, t, api) => {
    const K = ['12', '"ねこ"', '[', ']', ',', 'はい、どうぞ。']; let m = 0, L = []; const view = h('div'); el.append(row(t('m'), pick([0, 1].map(i => [i, t('m' + i)]), m, v => { m = +v; L = []; draw(); }).el), view);
    const parse = A => { let d = 0, w = 'v', mx = 0, bad = -1; A.forEach((k, i) => { if (bad >= 0) return; const val = k === '12' || k === '"ねこ"'; if (w === 'v' && val) w = 'a'; else if (w === 'v' && k === '[') { d++; mx = Math.max(mx, d); } else if (w === 'a' && d && k === ',') w = 'v'; else if (w === 'a' && d && k === ']') d--; else bad = i; }); return { d, mx, bad, end: bad < 0 && w === 'a' && !d }; };
    function draw(u) {
      const P = parse(L), ok = K.filter(k => parse([...L, k]).bad < 0), out = h('div', { style: 'min-height:64px;padding:12px;background:var(--soft);border-radius:12px;font-family:var(--mono);font-size:19px;font-weight:700;overflow-wrap:anywhere;margin:12px 0' }, ...L.map((k, i) => h('span', { class: P.bad >= 0 && i >= P.bad ? 'ng' : '', style: P.bad === i ? 'text-decoration:underline wavy' : '' }, k + (k === ',' ? ' ' : ''))), h('span', { style: 'color:var(--acc)' }, '▏'));
      view.replaceChildren(h('p', { class: 'lbl' }, t('out')), out, h('div', { class: 'row' }, ...K.map(k => { const b = btn(k, () => { L.push(k); draw(1); }); b.disabled = !!m && !ok.includes(k) || L.length > 17; return b; })), h('div', { class: 'row' }, btn(t('back'), () => { L.pop(); draw(); }, 'sm'), btn(t('re'), () => { L = []; draw(); }, 'sm')), h('p', {}, h('span', { class: 'lbl' }, t('nx') + '：'), P.bad >= 0 ? '—' : ok.join('　') + (P.end ? t('end') : '')), h('div', { class: 'read' }, rd(t('st'), t('ko', { n: P.d }))), msg(t(P.bad >= 0 ? 's3' : P.end ? 's2' : L.length ? 's1' : 's0'), P.bad >= 0 ? 'ng' : P.end ? 'ok' : '')); if (!u) return; if (!m && P.bad >= 0) api.done(0); if (m && P.end && P.mx >= 2) api.done(1);
    }
    draw();
  });
})();
