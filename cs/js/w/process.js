/* 単元「プロセス」 */
(() => {
  const { add, h, s, svg, txt, box, line, path, arrow, btn, pick, slider } = window.CS;
  add('ctx', (el, t, api) => {
    const P = [{ n: 'a', src: ['A = 0', 'A = A + 1', '1番へもどる'], f: [() => 0, a => a + 1] }, { n: 'b', src: ['A = 100', 'A = A - 10', '1番へもどる'], f: [() => 100, a => a - 10] }];
    let cur, reg, sav, exp, keep = true, sw, msg, broke; const view = h('div'), m = h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' });
    const ck = h('input', { type: 'checkbox', checked: true, onchange: () => { keep = ck.checked; init(); } });
    el.append(h('label', { class: 'sl', style: 'grid-template-columns:auto 1fr' }, ck, t('save')), h('div', { class: 'row' }, btn(t('step'), step, 'primary'), btn(t('sw'), change), btn(t('reset'), init, 'sm')), m, view);
    function init() { cur = 0; reg = { pc: 0, a: 0 }; sav = [null, null]; exp = [{ pc: 0, a: 0 }, { pc: 0, a: 0 }]; sw = 0; msg = 'm0'; broke = false; draw(); }
    const run = (k, r) => { if (r.pc === 2) r.pc = 1; else { r.a = P[k].f[r.pc](r.a); r.pc++; } };
    function step() { run(cur, reg); run(cur, exp[cur]); msg = ''; if (reg.a !== exp[cur].a || reg.pc !== exp[cur].pc) { broke = true; if (!keep) api.done(1); } draw(); }
    function change() { const nx = 1 - cur; if (keep) { sav[cur] = { ...reg }; reg = sav[nx] ? { ...sav[nx] } : { pc: 0, a: 0 }; msg = cur ? 'm2' : 'm1'; } else { reg = { ...reg }; msg = 'mx'; broke = true; api.done(1); } cur = nx; sw++; draw(); if (keep && sw >= 4 && exp[0].a > 0 && exp[1].a > 0) api.done(0); }
    function draw() {
      const g = svg(480, 312, { 'aria-label': `${t('cpu')} PC ${reg.pc}, A ${reg.a}` });
      P.forEach((p, k) => { const x = k * 248, on = cur === k; g.append(box(x + 1, 26, 230, 122, on ? 'bxa' : 'bxs', 10), txt(x, 16, t(p.n), on ? 'b' : 's')); p.src.forEach((c, i) => { const hi = on && reg.pc === i; if (hi) g.append(box(x + 8, 36 + i * 36, 216, 30, 'fa', 6)); g.append(txt(x + 20, 56 + i * 36, i + ': ' + c, 'mono ' + (hi ? 'b' : ''), hi ? { style: 'fill:#111214' } : {})); }); });
      g.append(box(80, 164, 320, 56, 'bx', 10), txt(98, 198, t('cpu'), 'b'), txt(170, 198, 'PC', 'b'), txt(258, 201, reg.pc, 'e b mono xl'), txt(290, 198, 'A', 'b'), txt(384, 201, reg.a, 'e b mono xl'));
      g.append(txt(2, 246, t('mem'), 's'));
      [0, 1].forEach(k => { const v = sav[k], x = k * 248; g.append(box(x + 1, 256, 230, 50, v && cur !== k ? 'bxb' : 'bxs', 8), txt(x + 116, 287, v ? `PC ${v.pc}   A ${v.a}` : t('none'), 'm ' + (v ? 'mono b' : 's'))); });
      view.replaceChildren(g); const bad = reg.a !== exp[cur].a || reg.pc !== exp[cur].pc;
      m.innerHTML = (msg ? t.html(msg) + '<br>' : '') + (bad || (broke && !keep) ? `<b class="ng">${t('ng')}</b>　A：${t('exp', { v: exp[cur].a })}` : sw ? `<b class="ok">${t('ok')}</b>` : '');
    }
    init();
  });
  add('timer', (el, t) => {
    const g = svg(480, 190, { 'aria-label': `${t('p1')} / ${t('os')} / ${t('p2')}` }), rows = [['p1', 40], ['os', 90], ['p2', 140]];
    rows.forEach(([k, y]) => g.append(txt(0, y + 5, t(k), 'b'), line(58, y + 16, 478, y + 16, 'lns')));
    [0, 1, 2, 3].forEach(i => { const x = 62 + i * 104; g.append(box(x, i % 2 ? 122 : 22, 80, 32, i % 2 ? 'bxb' : 'bxa', 6)); if (i < 4) { g.append(box(x + 84, 72, 16, 32, 'bxk', 5), line(x + 82, 10, x + 82, 158, 'lnr dash')); } });
    g.append(txt(144, 178, t('tick'), 'm r b'), txt(478, 178, t('time'), 'e s')); el.append(g);
  });
  add('states', (el, t) => {
    const g = svg(480, 270, { 'aria-label': ['run', 'ready', 'wait'].map(k => t(k)).join(' / ') });
    const N = (x, y, k, d, c) => g.append(box(x, y, 152, 62, c, 12), txt(x + 76, y + 27, t(k), 'm b l'), txt(x + 76, y + 48, t(d), 'm s'));
    N(2, 30, 'ready', 'd2', 'bxb'); N(326, 30, 'run', 'd1', 'bxa'); N(164, 190, 'wait', 'd3', 'bxs');
    g.append(arrow(160, 48, 320, 48, 'ln'), txt(240, 38, t('e1'), 'm b'), arrow(320, 76, 160, 76, 'ln'), txt(240, 96, t('e2'), 'm b'), arrow(386, 98, 300, 184, 'ln'), txt(352, 152, t('e3'), 'b', { style: 'font-size:12px' }), arrow(180, 184, 94, 98, 'ln'), txt(126, 152, t('e4'), 'e b')); el.append(g);
  });
  add('sched', (el, t, api) => {
    const J = [20, 2, 6, 2], C = ['bxa', 'bxb', 'bxg', 'bxr']; let mode = 'fcfs', q = 4, c = 0; const view = h('div');
    const sq = slider(t('q'), 1, 10, 1, q, v => v + ' ms', v => { q = v; draw(true); }), sc = slider(t('c'), 0, 1, .1, c, v => v.toFixed(1) + ' ms', v => { c = v; draw(true); });
    el.append(pick([['fcfs', t('fcfs')], ['rr', t('rr')]], mode, v => { mode = v; draw(true); }).el, sq.el, sc.el, view);
    function draw(u) {
      sq.el.hidden = mode === 'fcfs'; const left = J.slice(), Q = [0, 1, 2, 3], seg = [], first = [], fin = []; let T = 0, prev = -1, w = 0;
      while (Q.length) { const j = Q.shift(); if (prev >= 0 && prev !== j) { if (c) seg.push([-1, T, T + c]); T += c; w += c; } const d = mode === 'fcfs' ? left[j] : Math.min(q, left[j]); if (first[j] === undefined) first[j] = T; const l = seg[seg.length - 1]; if (prev === j && l) l[2] = T + d; else seg.push([j, T, T + d]); T += d; left[j] -= d; if (left[j] > 1e-9) Q.push(j); else fin[j] = T; prev = j; }
      const X = v => 122 + v / Math.max(32, T) * 350, g = svg(480, 236, { 'aria-label': J.map((_, i) => `${t('j' + (i + 1))} ${t('end')} ${fin[i].toFixed(1)}`).join(' / ') }), f1 = v => v.toFixed(1).replace(/\.0$/, '');
      for (let v = 0; v <= Math.max(32, T); v += T > 60 ? 10 : 5) g.append(line(X(v), 8, X(v), 206, 'lns'), txt(X(v), 224, v, 'm s'));
      J.forEach((_, i) => g.append(txt(0, 34 + i * 50, t('j' + (i + 1)), 'b', { style: 'font-size:13px' })));
      seg.forEach(([j, a, b]) => { if (j < 0) g.append(s('rect', { x: X(a), y: 8, width: Math.max(1, X(b) - X(a)), height: 198, class: 'fk', opacity: .5 })); else g.append(box(X(a), 14 + j * 50, Math.max(2, X(b) - X(a) - .5), 30, C[j], 3)); });
      fin.forEach((v, i) => { const e = X(v) > 410; g.append(txt(X(v) + (e ? 0 : 6), e ? 58 + i * 50 : 34 + i * 50, `${t('end')} ${f1(v)}`, 'b' + (e ? ' e' : ''), { style: 'font-size:12px' })); });
      const av = a => f1(a.reduce((x, y) => x + y, 0) / 4), wp = w / T;
      view.replaceChildren(g, h('p', { class: 'read' }, h('span', {}, t('first'), h('b', {}, av(first) + ' ms')), h('span', {}, t('fin'), h('b', {}, av(fin) + ' ms')), h('span', {}, t('waste'), h('b', {}, Math.round(wp * 100) + '%'))));
      if (!u) { return; } if (mode === 'fcfs') api.done(0); else { if (fin[1] <= 6) api.done(1); if (c > .95 && wp > 1 / 3) api.done(2); }
    }
    draw();
  });
})();
