/* 単元「変数とメモリ」 */
(() => {
  const { add, h, s, svg, txt, box, line, arrow, btn, pick } = window.CS;
  add('names', (el, t, api) => {
    /* o: ものの一覧 { 番号: 中身 }。中身の {r:番号} は、ほかのものへの矢印。n: 名札 */
    const P = [
      { c: ['a = [1, 2]', 'b = a', 'b.append(3)', 'a = [9]'], m: ['s_new', 's_bind', 's_app', 's_re'], s: [{ n: { a: 1 }, o: { 1: [1, 2] }, w: ['a', 1] }, { n: { a: 1, b: 1 }, o: { 1: [1, 2] }, w: ['b'] }, { n: { a: 1, b: 1 }, o: { 1: [1, 2, 3] }, w: [1] }, { n: { a: 2, b: 1 }, o: { 1: [1, 2, 3], 2: [9] }, w: ['a', 2] }] },
      { c: ['a = [1, 2]', 'b = a.copy()', 'b.append(3)'], m: ['s_new', 's_cp', 's_app2'], s: [{ n: { a: 1 }, o: { 1: [1, 2] }, w: ['a', 1] }, { n: { a: 1, b: 2 }, o: { 1: [1, 2], 2: [1, 2] }, w: ['b', 2] }, { n: { a: 1, b: 2 }, o: { 1: [1, 2], 2: [1, 2, 3] }, w: [2] }] },
      { c: ['a = 5', 'b = a', 'b = b + 1'], m: ['s_num', 's_bind', 's_inc'], s: [{ n: { a: 1 }, o: { 1: 5 }, w: ['a', 1] }, { n: { a: 1, b: 1 }, o: { 1: 5 }, w: ['b'] }, { n: { a: 1, b: 2 }, o: { 1: 5, 2: 6 }, w: ['b', 2] }] },
      { c: ['a = [[0, 0], [0, 0]]', 'b = a.copy()', 'b[0][0] = 9'], m: ['s_nest', 's_shal', 's_deep'], s: [{ n: { a: 1 }, o: { 1: [{ r: 3 }, { r: 4 }], 3: [0, 0], 4: [0, 0] }, w: ['a', 1, 3, 4] }, { n: { a: 1, b: 2 }, o: { 1: [{ r: 3 }, { r: 4 }], 2: [{ r: 3 }, { r: 4 }], 3: [0, 0], 4: [0, 0] }, w: ['b', 2] }, { n: { a: 1, b: 2 }, o: { 1: [{ r: 3 }, { r: 4 }], 2: [{ r: 3 }, { r: 4 }], 3: [9, 0], 4: [0, 0] }, w: [3] }] }
    ];
    let p = 0, k = 0; const code = h('div', { style: 'font-family:var(--mono);line-height:1.9;border-left:3px solid var(--rule);padding-left:10px;margin:12px 0' }), view = h('div'), msg = h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }), bn = btn(t('next'), () => { if (k < P[p].c.length) k++; if (k === P[p].c.length) { if (p < 2) api.done(p); if (p === 3) api.done(2); } draw(); }, 'primary');
    function draw() {
      const Q = P[p], S = k ? Q.s[k - 1] : null, g = svg(720, 230, { 'aria-label': t('aria', { k }) }); code.replaceChildren(...Q.c.map((c, i) => h('div', { style: 'padding:0 10px;border-radius:6px;' + (i === k - 1 ? 'background:var(--accsoft);color:var(--acctext);font-weight:700' : i >= k ? 'opacity:.45' : '') }, c)));
      g.append(txt(60, 18, t('name'), 'm s'), txt(270, 18, t('obj'), 's'));
      if (S) {
        const Y = { 1: 40, 2: 140, 3: 40, 4: 140 }, X = { 1: 250, 2: 250, 3: 520, 4: 520 }, W = 48, hot = x => S.w.includes(x);
        Object.entries(S.n).forEach(([n, r]) => { const y = n === 'a' ? 62 : 162; g.append(arrow(92, y, X[r] - 4, Y[r] + 24 + (Y[r] + 24 === y ? 0 : n === 'a' ? -8 : 8), hot(n) ? 'lna' : 'ln', hot(n) ? 'fa' : 'fk')); });
        Object.entries(S.o).forEach(([r, v]) => { r = +r; const A = Array.isArray(v) ? v : [v]; A.forEach((x, i) => { const bx = X[r] + i * W; g.append(box(bx, Y[r], W, 48, hot(r) ? 'bxa' : 'bxb', Array.isArray(v) ? 0 : 24)); if (x && x.r) g.append(s('circle', { cx: bx + W / 2, cy: Y[r] + 24, r: 5, class: 'fk' })); else g.append(txt(bx + W / 2, Y[r] + 31, x, 'm b mono', { style: 'font-size:18px' })); }); });
        Object.entries(S.o).forEach(([r, v]) => { if (Array.isArray(v)) v.forEach((x, i) => { if (x && x.r) g.append(arrow(X[r] + i * W + W / 2, Y[r] + 24, X[x.r] - 4, Y[x.r] + 24 + (r === '1' ? -9 : 9), 'ln')); }); });
        Object.keys(S.n).forEach(n => { const y = n === 'a' ? 62 : 162; g.append(box(28, y - 20, 64, 40, hot(n) ? 'bxa' : 'bx', 6), txt(60, y + 7, n, 'm b mono', { style: 'font-size:20px' })); });
      }
      view.replaceChildren(g); msg.textContent = k ? t(Q.m[k - 1]) : t('start'); bn.disabled = k === Q.c.length;
    }
    el.append(pick([0, 1, 2, 3].map(i => [i, t('p' + i)]), p, v => { p = v; k = 0; draw(); }).el, code, h('div', { class: 'row' }, bn, btn(t('reset'), () => { k = 0; draw(); }, 'sm')), view, msg); draw();
  });
  add('stk', (el, t, api) => {
    const V = n => t('var', { n }), A = n => t('arg', { n }), R = t('ret'), U = t('unk'), F = t('free');
    /* 1段 = [役割, 中身, どの関数, いま変わったか]。sp = 使っている段の数 */
    const S = [
      { m: 'start', sp: 1, r: [[V('r'), U, 'main']] },
      { m: 'c1', sp: 5, r: [[V('r'), U, 'main'], [A('w'), 3, 'area', 1], [A('h'), 4, 'area', 1], [R, 'main', 'area', 1], [V('s'), U, 'area', 1]] },
      { m: 'c2', sp: 5, r: [[V('r'), U, 'main'], [A('w'), 3, 'area'], [A('h'), 4, 'area'], [R, 'main', 'area'], [V('s'), 12, 'area', 1]] },
      { m: 'c3', sp: 1, r: [[V('r'), 12, 'main', 1], [F, 3], [F, 4], [F, 'main'], [F, 12]] },
      { m: 'c4', sp: 5, r: [[V('r'), 12, 'main'], [R, 'main', 'hello', 1], [V('i'), 4, 'hello'], [V('j'), 'main', 'hello'], [V('k'), 12, 'hello']] },
      { m: 'c5', sp: 5, r: [[V('r'), 12, 'main'], [R, 'main', 'hello'], [V('i'), 4, 'hello'], [V('j'), 'main', 'hello'], [V('k'), 7, 'hello', 1]] },
      { m: 'c6', sp: 1, r: [[V('r'), 12, 'main'], [F, 'main'], [F, 4], [F, 'main'], [F, 7]] }
    ];
    let k = 0; const view = h('div'), msg = h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:5.1em' }), bn = btn(t('next'), () => { if (k < S.length - 1) k++; if (k === 3) api.done(0); if (k === 4) api.done(1); draw(); }, 'primary');
    function draw() {
      const Q = S[k], a0 = 1000, g = svg(720, 270, { 'aria-label': t('aria', { a: a0 - Q.sp * 8 + 8 }) });
      for (let i = 0; i < 6; i++) { const y = 16 + i * 40, r = Q.r[i], on = i < Q.sp; g.append(txt(150, y + 26, a0 - i * 8, 'e mono s')); g.append(box(160, y, 230, 40, r && r[3] ? 'bxa' : on ? r[2] === 'main' ? 'bxg' : 'bxb' : 'bxs', 0)); if (r) { g.append(txt(174, y + 26, r[0], on ? '' : 's', on ? {} : { opacity: .55 })); g.append(txt(376, y + 26, r[1], 'e mono b', on ? {} : { opacity: .45 })); } else g.append(txt(174, y + 26, F, 's', { opacity: .55 })); }
      const y = 16 + Q.sp * 40; g.append(line(152, y, 398, y, 'lna', { }), arrow(470, y, 402, y, 'lna', 'fa'), txt(478, y + 6, t('sp'), 'b ac'));
      const grp = []; Q.r.slice(0, Q.sp).forEach((r, i) => { const l = grp[grp.length - 1]; if (l && l[0] === r[2]) l[2] = i; else grp.push([r[2], i, i]); }); grp.forEach(([f, i, j]) => { const y0 = 20 + i * 40, y1 = 12 + (j + 1) * 40, ym = i === j ? y0 + 16 : (y0 + y1) / 2; g.append(line(560, y0, 560, y1, f === 'main' ? 'lng' : 'lnb'), txt(572, ym + 5, t('fr', { f }), 's')); });
      view.replaceChildren(g); msg.textContent = t(Q.m); bn.disabled = k === S.length - 1;
    }
    el.append(h('div', { class: 'row' }, bn, btn(t('reset'), () => { k = 0; draw(); }, 'sm')), view, msg); draw();
  });
})();
