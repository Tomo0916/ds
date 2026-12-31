/* 講座「関数だけで、全部作る」（ラムダ計算） */
(() => {
  const { add, h, s, svg, txt, slider, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = (m, c) => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, c ? h('b', { class: c }, m) : m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x);
  /* 式：変数 {v}、関数 {x,b}、わたす {f,a}。同じ文字がぶつかるときは ' をつけて名前を変える */
  const parse = src => { const T = src.match(/λ|\.|\(|\)|[^\sλ.()]+/g); let i = 0; const atom = () => { const c = T[i++]; if (c === '(') { const e = expr(); i++; return e; } if (c === 'λ') { const x = T[i++]; i++; return { x, b: expr() }; } return { v: c }; }, expr = () => { let e = atom(); while (i < T.length && T[i] !== ')') e = { f: e, a: atom() }; return e; }; return expr(); };
  const free = e => e.v !== undefined ? new Set([e.v]) : e.x ? new Set([...free(e.b)].filter(v => v !== e.x)) : new Set([...free(e.f), ...free(e.a)]), sub = (e, x, a) => { if (e.v !== undefined) return e.v === x ? a : e; if (e.f) return { f: sub(e.f, x, a), a: sub(e.a, x, a) }; if (e.x === x) return e; const fa = free(a); if (fa.has(e.x) && free(e.b).has(x)) { let n = e.x; const fb = free(e.b); while (fa.has(n) || fb.has(n)) n += "'"; return { x: n, b: sub(sub(e.b, e.x, { v: n }), x, a) }; } return { x: e.x, b: sub(e.b, x, a) }; };
  const find = (e, inner) => { if (e.v !== undefined) return null; if (e.x) return find(e.b, inner); if (!inner && e.f.x) return e; return find(e.f, inner) || find(e.a, inner) || (e.f.x ? e : null); }, rep = (e, t, n) => e === t ? n : e.v !== undefined ? e : e.x ? { x: e.x, b: rep(e.b, t, n) } : { f: rep(e.f, t, n), a: rep(e.a, t, n) };
  const step = (e, inner) => { const r = find(e, inner); return r ? rep(e, r, sub(r.f.b, r.f.x, r.a)) : null; }, show = (e, hot, side) => { const c = (x, k) => h('span', { style: `background:var(--${k});border-radius:3px;padding:0 1px` }, ...x), go = (e, p) => { if (e.v !== undefined) return [e.v]; if (e.x) { const b = [`λ${e.x}.`, ...go(e.b, 0)]; return p ? ['(', ...b, ')'] : b; } const L = go(e.f, 1), R = go(e.a, 2), q = e === hot ? [c(L, 'accsoft'), ' ', c(R, 'bluesoft')] : [...L, ' ', ...R]; return p === 2 ? ['(', ...q, ')'] : q; }; return go(e, 0); }, str = e => e.v !== undefined ? e.v : e.x ? `λ${e.x}.${str(e.b)}` : `(${str(e.f)})(${str(e.a)})`, norm = e => { for (let i = 0; i < 200; i++) { const n = step(e, false); if (!n) return e; e = n; } return e; };
  const TR = '(λx.λy.x)', FA = '(λx.λy.y)';

  add('betastep', (el, t, api) => {
    const E = [`(λx.x) ${t('apple')}`, `(λx.λy.x) ${t('apple')} ${t('orange')}`, `(λp.p ${FA} ${TR}) ${TR}`, '(λm.λn.λf.λx.m f (n f x)) (λf.λx.f x) (λf.λx.f (f x))', `(λx.${t('apple')}) ((λx.x x) (λx.x x))`]; let q = 0, inner = false, H; const view = h('div'), ctl = h('div', { class: 'row' }), ends = new Set(); el.append(row(t('q'), pick(E.map((_, i) => [i, t('q' + i)]), 0, v => { q = v; init(); draw(); }).el), row(t('ord'), pick([[0, t('o0')], [1, t('o1')]], 0, v => { inner = !!v; init(); draw(); }).el), view, ctl); const init = () => { H = [parse(E[q])]; }; init();
    function draw(u) {
      const cur = H[H.length - 1], r = find(cur, inner), from = Math.max(0, H.length - 5); view.replaceChildren(h('div', { style: 'min-height:11em;overflow-wrap:anywhere' }, ...H.slice(from).map((e, i, a) => h('p', { style: `font-family:var(--mono);margin:.35em 0;line-height:1.7;${i < a.length - 1 ? 'color:var(--sub);font-size:.88em' : ''}` }, h('span', { style: 'color:var(--sub);font-size:.8em' }, `${from + i} `), ...show(e, i === a.length - 1 ? r : null)))), msg(!r ? t('fin' + q, { n: H.length - 1 }) : H.length > 7 && q === 4 ? t('loop', { n: H.length - 1 }) : t('s0'), !r ? 'ok' : H.length > 7 && q === 4 ? 'ng' : '')); const B = [btn(t('go'), () => { const n = step(H[H.length - 1], inner); if (n) H.push(n); draw(1); ctl.children[ctl.children[0].disabled ? 1 : 0].focus(); }), btn(t('re'), () => { init(); draw(); }, 'sm')]; B[0].disabled = !r || H.length > 40; ctl.replaceChildren(...B); if (!u) return; if (!r && q === 2) api.done(0); if (!r && q === 3) api.done(1); if (q === 4) { if (!r) ends.add('o'); if (r && H.length > 7) ends.add('i'); if (ends.size === 2) api.done(2); }
    }
    draw();
  });

  add('churchnum', (el, t, api) => {
    let a = 2, b = 3, op = 0; const view = h('div'); el.append(slider(t('a'), 0, 4, 1, a, v => v, v => { a = +v; draw(1); }).el, slider(t('b'), 0, 4, 1, b, v => v, v => { b = +v; draw(1); }).el, row(t('op'), pick([0, 1, 2].map(i => [i, t('op' + i)]), 0, v => { op = v; draw(1); }).el), view);
    const num = n => 'λf.λx.' + (n ? 'f ('.repeat(n - 1) + 'f x' + ')'.repeat(n - 1) : 'x');
    function draw(u) {
      const v = [a + b, a * b, a ** b][op], g = svg(480, 190, { 'data-fit': 1, 'aria-label': t('aria', { n: v }) }), k = op === 1 ? Math.max(1, b) : op === 2 ? Math.max(1, v > 64 ? 32 : v > 16 ? 16 : v > 4 ? 8 : 4) : 8, sz = Math.min(34, 440 / k, 180 / Math.ceil(Math.max(1, v) / k)); for (let i = 0; i < v; i++) g.append(s('rect', { x: 8 + i % k * sz, y: 6 + Math.floor(i / k) * sz, width: sz - 2, height: sz - 2, rx: 3, class: op === 0 ? i < a ? 'fa' : 'fb' : Math.floor(i / k) % 2 ? 'fb' : 'fa' })); if (!v) g.append(txt(12, 30, t('zero')));
      view.replaceChildren(h('p', { class: 'mono', style: 'overflow-wrap:anywhere' }, `${a} = ${num(a)}`, h('br'), `${b} = ${num(b)}`, h('br'), h('b', {}, `${t('f' + op)}`)), g, h('div', { class: 'read' }, rd(t('v'), t('kai', { n: v })), rd(t('num'), String(v))), msg(t('s' + op, { a, b }))); if (!u) return; if (op === 1 && v === 12) api.done(0); if (op === 2 && v === 81) api.done(1);
    }
    draw();
  });

  add('boolfn', (el, t, api) => {
    const C = ['p q p', 'p p q', `p (q ${FA} ${TR}) q`, 'q p p', `p ${FA} ${TR}`, 'q'], W = [(p, q) => p && q, (p, q) => p || q, (p, q) => p !== q]; let want = 0, c = 5; const view = h('div'); el.append(row(t('w'), pick([0, 1, 2].map(i => [i, t('w' + i)]), 0, v => { want = v; draw(1); }).el), row(t('c'), pick(C.map((x, i) => [i, x.replace(FA, t('F')).replace(TR, t('T'))]), c, v => { c = v; draw(1); }).el), view); const isT = e => { const z = norm(e); return str(z).replace(/'/g, '') === 'λx.λy.x'; };
    function draw(u) {
      const f = parse(`λp.λq.${C[c]}`), g = svg(480, 176, { 'data-fit': 1, 'aria-label': t('aria') }); ['p', 'q', t('want'), t('got')].forEach((x, i) => g.append(txt([50, 140, 260, 400][i], 18, x, 'm s b'))); let ok = 0; [[1, 1], [1, 0], [0, 1], [0, 0]].forEach(([p, q], i) => { const y = 28 + i * 36, r = isT({ f: { f, a: parse(p ? TR : FA) }, a: parse(q ? TR : FA) }), w = W[want](!!p, !!q); ok += r === w; g.append(s('rect', { x: 4, y, width: 472, height: 32, rx: 6, class: r === w ? 'bxg' : 'bxr' }), ...[p, q, w, r].map((v, j) => txt([50, 140, 260, 400][j], y + 21, t(v ? 'T' : 'F'), 'm s' + (j > 1 ? ' b' : '')))); });
      view.replaceChildren(g, msg(t(ok === 4 ? 'ok' + want : 'ng', { n: 4 - ok }), ok === 4 ? 'ok' : 'ng')); if (!u || ok < 4) return; api.done(want);
    }
    draw();
  });
})();
