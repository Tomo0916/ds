/* 単元「時計と順番」：時計合わせ、送る前に届く？、論理時計、後の書きこみが消える */
(() => {
  const { add, h, s, svg, txt, line, arrow, btn, pick, slider } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, m), sg = v => (v > 0 ? '＋' : v < 0 ? '−' : '±') + Math.abs(v);

  add('ntpsync', (el, t, api) => {
    let o = 80, f = 20, b = 20, u = false; const view = h('div'), ms = v => t('ms', { n: v }), ch = g => v => { g(v); u = true; draw(); };
    el.append(slider(t('o'), -100, 100, 10, o, v => ms(sg(v)), ch(v => o = v)).el, slider(t('f'), 10, 100, 10, f, ms, ch(v => f = v)).el, slider(t('b'), 10, 100, 10, b, ms, ch(v => b = v)).el, view);
    function draw() {
      const T1 = 500, W = 10, T2 = T1 + f + o, T3 = T2 + W, T4 = T1 + f + W + b, est = ((T2 - T1) + (T3 - T4)) / 2, err = est - o, S = svg(480, 268, { 'aria-label': t('aria') }), Y = v => 44 + (v - T1) * .92; S.append(line(130, 26, 130, 262, 'ln'), line(350, 26, 350, 262, 'ln'), txt(130, 16, t('me'), 'm s b'), txt(350, 16, t('sv'), 'm s b'));
      S.append(arrow(130, Y(T1), 348, Y(T1 + f), 'ln lna'), arrow(350, Y(T1 + f + W), 132, Y(T4), 'ln lnb')); [[120, T1, T1, 'e', 'T1'], [360, T1 + f, T2, '', 'T2'], [360, T1 + f + W, T3, '', 'T3'], [120, T4, T4, 'e', 'T4']].forEach(([x, y, v, a, n], i) => S.append(txt(x, Y(y) + (i === 2 ? 15 : 2), `${n} = ${v}`, a + ' s mono')));
      if (u && o && f === b) api.done(0); if (Math.abs(err) >= 20) api.done(1);
      view.replaceChildren(S, h('p', { class: 'mono', style: 'font-size:13.5px' }, `((${T2} − ${T1}) + (${T3} − ${T4})) ÷ 2 = ${est}`), h('div', { class: 'read' }, rd(t('est'), ms(sg(est)), err ? 'ng' : 'ok'), rd(t('err'), ms(Math.abs(err)), err ? 'ng' : 'ok'), rd(t('rtt'), ms(f + b))), msg(t(err ? 's1' : 's0', { n: (f + b) / 2 })));
    }
    draw();
  });

  add('orderlab', (el, t, api) => {
    const OFF = [0, -40, 25], NM = 'ABC'; let E, sel = [], m = 0; const view = h('div'), bad = () => E.some(e => e.from !== undefined && wall(e) <= wall(E[e.from])), wall = e => 100 + e.at * 12 + OFF[e.p];
    const calc = () => { const L = [0, 0, 0], V = [0, 1, 2].map(() => [0, 0, 0]); E.forEach(e => { if (e.from !== undefined) { L[e.p] = Math.max(L[e.p], E[e.from].L); V[e.p] = V[e.p].map((x, i) => Math.max(x, E[e.from].V[i])); } L[e.p]++; V[e.p] = V[e.p].slice(); V[e.p][e.p]++; e.L = L[e.p]; e.V = V[e.p].slice(); }); }, ev = p => { if (E.length < 14) E.push({ p, at: (E.length ? E[E.length - 1].at : 0) + 1 }); sel = []; draw(); }, send = (a, b) => { if (E.length > 12) return; const k = E.length, at = (k ? E[k - 1].at : 0) + 1; E.push({ p: a, at }, { p: b, at: at + 2, from: k }); sel = []; draw(); }, reset = () => { E = []; sel = []; ev(0); send(0, 1); ev(2); }, le = (a, b) => a.every((x, i) => x <= b[i]);
    el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('show')), pick([0, 1, 2].map(i => [i, t('m' + i)]), 0, v => { m = v; draw(); }).el), h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('ev')), ...[0, 1, 2].map(p => btn(NM[p], () => ev(p), 'sm')), h('span', { class: 'lbl' }, t('send')), ...[[0, 1], [1, 2], [2, 0], [1, 0]].map(([a, b]) => btn(`${NM[a]}→${NM[b]}`, () => send(a, b), 'sm')), btn(t('zero'), reset, 'sm')), view);
    function draw() {
      calc(); const S = svg(480, 230, { 'aria-label': t('aria') }), mx = Math.max(12, E[E.length - 1].at), X = a => 34 + a / (mx + .6) * 440, Y = p => 40 + p * 74; [0, 1, 2].forEach(p => S.append(line(28, Y(p), 474, Y(p), 'ln'), txt(14, Y(p) + 5, NM[p], 'm b'))); E.forEach(e => { if (e.from !== undefined) { const a = E[e.from], rev = !m && wall(e) <= wall(a), dy = Y(e.p) > Y(a.p) ? 10 : -10; S.append(arrow(X(a.at), Y(a.p) + dy, X(e.at), Y(e.p) - dy, 'ln ' + (rev ? 'lnr' : 'lnb'))); } });
      E.forEach((e, i) => { const on = sel.includes(i), g = s('g', { style: m === 2 ? 'cursor:pointer' : '', ...(m === 2 ? { tabindex: 0, role: 'button', 'aria-label': `${NM[e.p]} ${e.V.join(',')}` } : {}) }, s('circle', { cx: X(e.at), cy: Y(e.p), r: 9, style: `fill:var(${on ? '--acc' : '--ink'})` }), txt(X(e.at), Y(e.p) + 27, m === 2 ? e.V.join(',') : m ? e.L : wall(e), 'm s mono b' + (!m && e.from !== undefined && wall(e) <= wall(E[e.from]) ? ' r' : ''))); if (m === 2) { const f = () => { sel = sel.includes(i) ? sel.filter(x => x !== i) : [...sel, i].slice(-2); draw(); }; g.addEventListener('click', f); g.addEventListener('keydown', q => { if (q.key === 'Enter' || q.key === ' ') { q.preventDefault(); f(); } }); } S.append(g); });
      let M = 's' + m; if (!m && bad()) { M = 's0b'; api.done(0); } if (m === 1 && bad()) api.done(1); if (m === 2 && sel.length === 2) { const [a, b] = sel.map(i => E[i].V); M = le(a, b) || le(b, a) ? 'dep' : 'con'; if (M === 'con') api.done(2); }
      view.replaceChildren(S, msg(t(M)));
    }
    reset();
  });

  add('lastwrite', (el, t, api) => {
    let k = -5, g = 2, m = 0; const seen = {}, view = h('div'), sec = v => t('sec', { n: v });
    el.append(slider(t('k'), -10, 10, 1, k, v => t('sec', { n: sg(v) }), v => { k = v; draw(); }).el, slider(t('g'), 1, 10, 1, g, sec, v => { g = v; draw(); }).el, h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('how')), pick([[0, t('h0')], [1, t('h1')]], 0, v => { m = v; draw(); }).el), view);
    function draw() {
      const a = m ? t('ver', { n: 1 }) : t('clk', { n: 30 }), bt = g + k, b = m ? t('ver', { n: 2 }) : t('clk', { n: 30 + bt }), win = m || bt > 0, S = svg(480, 176, { 'aria-label': t('aria') }); [[t('w1'), t('v1'), a, !win], [t('w2'), t('v2'), b, win]].forEach(([w, v, x, ok], i) => { const y = 8 + i * 82; S.append(s('rect', { x: 2, y, width: 476, height: 70, rx: 9, style: `fill:var(${ok ? '--okbg' : '--card'});stroke:var(${ok ? '--ok' : '--line'});stroke-width:${ok ? 3 : 1.5}` }), txt(16, y + 27, w, 's'), txt(16, y + 53, v, 'b'), txt(464, y + 27, x, 'e s mono'), txt(464, y + 53, t(ok ? 'keep' : 'gone'), 'e b ' + (ok ? 'g' : 'r'))); });
      if (!win) { seen.b = 1; api.done(0); } if (m && seen.b && bt <= 0) api.done(1);
      view.replaceChildren(S, h('div', { class: 'read' }, rd(t('left'), t(win ? 'v2' : 'v1'), win ? 'ok' : 'ng')), msg(t(m ? 's2' : win ? 's0' : 's1')));
    }
    draw();
  });
})();
