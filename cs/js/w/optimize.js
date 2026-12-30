/* 講座「コンパイラは、書いたとおりに動かさない」 */
(() => {
  const { add, h, svg, txt, line, s, slider, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x), sm = x => h('p', { class: 'lbl', style: 'margin:.4em 0 0' }, x);

  /* 小さなプログラム。1行＝[入れる変数, しるし, 左, 右]。しるしは '='（値そのもの） '×' '＋' 'call' */
  add('optpass', (el, t, api) => {
    const N = 1000, S = 's', num = x => typeof x === 'number', init = () => ({ pre: [['w', '=', 3], ['h', '=', 4]], loop: [['ar', 'call', 'w', 'h'], ['g', '×', 'ar', 2], ['u', '×', 'i', 'i'], [S, '＋', S, 'g']] });
    const P = [
      p => ({ pre: p.pre.map(x => x[1] === 'call' ? [x[0], '×', x[2], x[3]] : x), loop: p.loop.map(x => x[1] === 'call' ? [x[0], '×', x[2], x[3]] : x) }),
      p => { const E = {}, go = x => { const y = [x[0], x[1], ...x.slice(2).map(v => E[v] !== undefined ? E[v] : v)]; if (y[1] !== '=' && y[1] !== 'call' && num(y[2]) && num(y[3])) y.splice(1, 3, '=', y[1] === '×' ? y[2] * y[3] : y[2] + y[3]); if (y[1] === '=' && num(y[2])) E[y[0]] = y[2]; return y; }; return { pre: p.pre.map(go), loop: p.loop.map(go) }; },
      p => { let q = p, ch = 1; while (ch) { const use = new Set([S]); [...q.pre, ...q.loop].forEach(x => x.slice(2).forEach(v => use.add(v))); const f = x => use.has(x[0]), n = { pre: q.pre.filter(f), loop: q.loop.filter(f) }; ch = n.pre.length + n.loop.length < q.pre.length + q.loop.length; q = n; } return q; },
      p => { const q = { pre: [...p.pre], loop: [...p.loop] }; for (;;) { const D = new Set([...q.loop.map(x => x[0]), 'i']), i = q.loop.findIndex(x => x.slice(2).every(v => !D.has(v))); if (i < 0) return q; q.pre.push(q.loop.splice(i, 1)[0]); } }
    ];
    const w1 = x => x[1] === 'call' ? 6 : x[1] === '=' ? 0 : 1, cost = p => p.pre.reduce((a, x) => a + w1(x), 0) + N * (1 + p.loop.reduce((a, x) => a + w1(x), 0)), nm = v => num(v) ? String(v) : v === 'i' ? 'i' : t(v), show = x => nm(x[0]) + ' ＝ ' + (x[1] === '=' ? nm(x[2]) : x[1] === 'call' ? `${t('f')}(${nm(x[2])}, ${nm(x[3])})` : `${nm(x[2])} ${x[1]} ${nm(x[3])}`);
    let prog, old, m, dud; const view = h('div'), first = cost(init()), reset = () => { prog = init(); old = null; m = t('m0'); dud = new Set(); draw(); };
    const go = i => { const q = P[i](prog), same = JSON.stringify(q) === JSON.stringify(prog), a = cost(prog), b = cost(q); if (same) { dud.add(i); m = t('m3'); old = null; } else { if (dud.has(i)) api.done(1); old = prog; prog = q; m = q.loop.length === 1 ? t('m4') : a === b ? t('m2') : t('m1', { a: a.toLocaleString('en'), b: b.toLocaleString('en') }); if (b < 2100) api.done(0); } draw(); };
    el.append(sm(t('def')), h('div', { class: 'row' }, ...P.map((_, i) => btn(t('p' + i), () => go(i), 'sm'))), view, h('div', { class: 'row' }, btn(t('re'), reset, 'sm')));
    function draw() {
      const O = old ? new Set([...old.pre.map(x => 'p' + show(x)), ...old.loop.map(x => 'l' + show(x))]) : null, ln = (x, k) => h('div', { style: `padding:2px 10px;border-radius:6px;${k === 'l' ? 'margin-left:28px;' : ''}${O && !O.has(k + show(x)) ? 'background:var(--okbg);font-weight:700' : ''}` }, show(x)), c = cost(prog);
      view.replaceChildren(h('div', { role: 'group', 'aria-label': t('aria'), style: 'font-family:var(--mono);border:2px solid var(--line);border-radius:10px;padding:10px 8px;margin:10px 0;line-height:1.8;min-height:250px' }, ...prog.pre.map(x => ln(x, 'p')), h('div', { style: 'padding:2px 10px' }, `${t('s')} ＝ 0`), h('div', { style: 'padding:2px 10px;color:var(--acctext);font-weight:700' }, t('rep')), ...prog.loop.map(x => ln(x, 'l')), h('div', { style: 'padding:2px 10px' }, `${t('ret')} ${t('s')}`)), h('div', { class: 'read' }, rd(t('c'), t('ko', { n: c.toLocaleString('en') }), c < 2100 ? 'ok' : ''), c < first ? rd(t('r'), t('bai', { n: (first / c).toFixed(1) })) : ''), msg(m), sm(t('note')));
    }
    reset();
  });

  add('fpsum', (el, t, api) => {
    const D = [[3, 1, 4, 1, 5, 9, 2, 6], Array(8).fill(.1), [1e16, 1, 1, 1, -1e16, 1, 1, 1]]; let k = 0; const view = h('div'); el.append(row(t('k'), pick([0, 1, 2].map(i => [i, t('k' + i)]), 0, v => { k = +v; draw(); api.done(k ? 1 : 0); }).el), view);
    const f = x => Math.abs(x) >= 1e15 ? (x < 0 ? '−' : '') + '10¹⁶' : String(x), cell = (x, c) => h('span', { style: `border:2px solid var(${c});border-radius:7px;padding:3px 0;text-align:center;font-family:var(--mono);font-size:15px` }, f(x)), C = ['--blue', '--acc', '--ok', '--ng'];
    function draw() {
      const a = D[k], p = a.reduce((x, y) => x + y, 0), L = [0, 1, 2, 3].map(i => a[i] + a[i + 4]), q = L.reduce((x, y) => x + y, 0);
      view.replaceChildren(h('div', { role: 'group', 'aria-label': t('aria') }, sm(t('a')), h('div', { style: 'display:grid;grid-template-columns:repeat(8,1fr);gap:4px;margin:4px 0' }, ...a.map(x => cell(x, '--line'))), h('p', { class: 'mono', style: 'font-size:20px;font-weight:700;margin:4px 0 14px' }, '＝ ' + p), sm(t('b')), h('div', { style: 'display:grid;grid-template-columns:repeat(4,1fr);gap:4px 10px;margin:4px 0' }, ...a.slice(0, 4).map((x, i) => cell(x, C[i])), ...a.slice(4).map((x, i) => cell(x, C[i])), ...L.map((x, i) => h('b', { class: 'mono', style: `text-align:center;color:var(${C[i]})` }, '＝ ' + f(x)))), h('p', { class: 'mono', style: 'font-size:20px;font-weight:700;margin:4px 0' }, '＝ ' + q)), h('div', { class: 'read' }, rd(t('r'), t(p === q ? 'sm' : 'df'), p === q ? 'ok' : 'ng')), msg(t('m' + k)));
    }
    draw();
  });

  add('overflowcheck', (el, t, api) => {
    const MAX = 2147483647; let x = MAX - 300, a = 0, seen = 0; const view = h('div'), f = n => n.toLocaleString('en'); el.append(slider(t('x'), MAX - 400, MAX, 1, x, f, v => { x = +v; draw(1); }).el, row(t('a'), pick([[0, t('k0')], [1, t('k1')]], 0, v => { a = +v; draw(1); }).el), view);
    function draw(u) {
      const w = (x + 100) | 0, over = x + 100 > MAX, err = a === 1 && over, X = v => 30 + (v - (MAX - 420)) / 560 * 420, g = svg(480, 96, { 'aria-label': t('aria') }); g.append(line(30, 56, 450, 56, 'ln'), s('rect', { x: X(MAX), y: 44, width: 450 - X(MAX), height: 24, style: 'fill:var(--ngbg)' }), line(X(MAX), 34, X(MAX), 78, 'ln lnr'), txt(X(MAX), 92, f(MAX), 'm s'), s('circle', { cx: X(x), cy: 56, r: 8, class: 'fb' }), txt(X(x), 38, 'x', 'm b'), s('circle', { cx: X(x + 100), cy: 56, r: 7, class: over ? 'fr' : 'fg' }), txt(X(x + 100), 26, 'x + 100', 'm b'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('s'), f(w), over ? 'ng' : ''), rd(t('j'), t(over ? 'e' : 'n')), rd(t('c'), t(err ? 'e' : 'n'), over === err ? 'ok' : 'ng')), msg(t(!over ? 'm0' : a ? 'm2' : 'm1'))); if (!u) return; if (over && !a) { seen = 1; api.done(0); } if (over && a) api.done(1);
    }
    draw();
  });
})();
