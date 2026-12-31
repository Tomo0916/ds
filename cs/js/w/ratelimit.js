/* 講座「1分に、何回まで」：窓、バケツ、だれを数えるか */
(() => {
  const { add, h, s, svg, txt, line, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = (m, c) => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, c ? h('b', { class: c }, m) : m), pa = P => P.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('');

  add('winlimit', (el, t, api) => {
    /* 1分に10回まで。2回のかたまり（10回ずつ）を、いつ送るか */
    const LIM = 10; let a = 20, b = 40, m = 'fix', bad = 0; const view = h('div'); el.append(h('div', { class: 'row' }, pick([['fix', t('mf')], ['log', t('ml')], ['ap', t('ma')]], 'fix', v => { m = v; draw(1); }).el), slider(t('a'), 0, 57, 1, a, v => t('sec', { n: v }), v => { a = +v; draw(1); }).el, slider(t('b'), 0, 57, 1, b, v => t('sec', { n: v }), v => { b = +v; draw(1); }).el, view);
    function draw(u) {
      const R = []; for (let i = 0; i < 10; i++) R.push(a + i * .2); for (let i = 0; i < 10; i++) R.push(60 + b + i * .2); const ok = [], C = [0, 0];
      const J = R.map(x => { const w = x < 60 ? 0 : 1; let y; if (m === 'fix') y = C[w] < LIM; else if (m === 'log') y = ok.filter(o => o > x - 60).length < LIM; else y = (w ? C[0] * (1 - (x - 60) / 60) : 0) + C[w] < LIM; if (y) { ok.push(x); C[w]++; } return y; });
      const mx = Math.max(0, ...ok.map(x => ok.filter(o => o > x - 60 && o <= x).length)), g = svg(480, 170, { 'data-fit': 1, 'aria-label': t('aria', { n: ok.length, m: mx }) }), X = v => 12 + v * 3.8; g.append(s('rect', { x: X(0), y: 26, width: 228, height: 104, class: 'fb', style: 'opacity:.12' }), txt(X(30), 18, t('w1', { n: C[0] }), 'm s b'), txt(X(90), 18, t('w2', { n: C[1] }), 'm s b'), line(X(60), 6, X(60), 134, 'ln dash'), line(X(0), 130, X(120), 130, 'ln')); [0, 30, 60, 90, 120].forEach(v => g.append(txt(X(v), 150, v, (v === 120 ? 'e' : v ? 'm' : '') + ' s')));
      R.forEach((x, i) => { const k = i % 10; g.append(s('circle', { cx: X(x), cy: 122 - k * 9.6, r: 4, class: J[i] ? 'fg' : 'fr' })); }); view.replaceChildren(g, h('div', { class: 'read' }, rd(t('ok'), t('kai', { n: ok.length })), rd(t('mx'), t('kai', { n: mx }), mx > LIM ? 'bad' : 'good')), msg(t(mx >= 15 ? 'm_bad' : mx > LIM ? 'm_bit' : ok.length === 20 ? 'm_all' : 60 + b - a > 61.8 ? 'm_over' : 'm_cut'))); if (!u) return; if (m === 'fix' && mx === 20) { bad = 1; api.done(0); } if (bad && m !== 'fix' && 60 + b - a < 10) api.done(1);
    }
    draw();
  });

  add('tokbucket', (el, t, api) => {
    const PT = { even: [...Array(30)].map((_, i) => i * 2), rush: [5, 5.2, 5.4, 5.6, 5.8, 6, 6.2, 6.4, 40, 40.2, 40.4, 40.6, 40.8, 41, 41.2, 41.4], flood: [...Array(100)].map((_, i) => i * .6) }; let c = 3, r = 5, k = 'rush'; const view = h('div'); el.append(h('div', { class: 'row' }, pick([['rush', t('pr')], ['even', t('pe')], ['flood', t('pf')]], 'rush', v => { k = v; draw(1); }).el), slider(t('c'), 1, 20, 1, c, v => t('mai', { n: v }), v => { c = +v; draw(1); }).el, slider(t('r'), 1, 20, 1, r, v => t('per', { n: v }), v => { r = +v; draw(1); }).el, view);
    function draw(u) {
      let lv = c, last = 0, ok = 0; const X = v => 40 + v * 7.1, Y = v => 130 - v * 108 / Math.max(c, 6), P = [[X(0), Y(c)]], D = []; PT[k].forEach(x => { const full = last + (c - lv) * 10 / r; if (full < x) P.push([X(full), Y(c)]); lv = Math.min(c, lv + (x - last) * r / 10); last = x; P.push([X(x), Y(lv)]); const y = lv >= 1 - 1e-9; if (y) { lv -= 1; ok++; } P.push([X(x), Y(lv)]); D.push([x, y]); }); const full = last + (c - lv) * 10 / r; if (full < 60) P.push([X(full), Y(c)], [X(60), Y(c)]); else P.push([X(60), Y(Math.min(c, lv + (60 - last) * r / 10))]);
      const g = svg(480, 190, { 'data-fit': 1, 'aria-label': t('aria', { n: ok, a: PT[k].length }) }); g.append(line(40, Y(c), 466, Y(c), 'ln dash'), line(40, 130, 466, 130, 'ln'), txt(34, Y(c) + 4, c, 'e s'), txt(34, 134, 0, 'e s'), s('path', { d: pa(P), class: 'lnb', style: 'fill:none;stroke-width:2.4' })); D.forEach(d => g.append(s('rect', { x: X(d[0]) - 1.2, y: d[1] ? 142 : 156, width: 2.4, height: 12, class: d[1] ? 'fg' : 'fr' }))); [0, 20, 40, 60].forEach(v => g.append(txt(X(v), 186, t('sec', { n: v }), (v === 60 ? 'e' : v ? 'm' : '') + ' s')));
      const n = PT[k].length; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('ok'), ok + ' / ' + n, ok === n ? 'good' : ''), rd(t('max'), t('kai', { n: Math.floor(c + 6 * r) }))), msg(t(k + (ok === n ? '_a' : ok > n / 2 ? '_b' : '_c')))); if (!u) return; if (k === 'rush' && ok === n && r <= 5) api.done(0); if (k === 'flood' && ok <= 30) api.done(1);
    }
    draw();
  });

  add('whocount', (el, t, api) => {
    /* [人数, 1人の回数, 使う住所の数, ログインしているか, まともか]。1つの目印につき、1分100回まで */
    const A = [['gakko', 40, 5, 1, 1, 1], ['ie', 1, 20, 1, 0, 1], ['bot1', 1, 5000, 1, 1, 0], ['botn', 1, 5000, 100, 0, 0]], LIM = 100; let m = 'ip', best = 0; const view = h('div'); el.append(h('div', { class: 'row' }, pick([['ip', t('ki')], ['id', t('kl')], ['both', t('kb')]], 'ip', v => { m = v; draw(1); }).el), view); const seen = {};
    function draw(u) {
      const g = svg(480, 262, { 'data-fit': 1, 'aria-label': t('aria') }); let hurt = 0, thru = 0; g.append(txt(300, 14, t('hp'), 'm s'), txt(424, 14, t('hb'), 'm s')); A.forEach((x, i) => { const tot = x[1] * x[2], ip = Math.min(tot, x[3] * LIM), id = x[4] ? Math.min(tot, x[1] * LIM) : null; let p; if (m === 'ip') p = ip; else if (m === 'id') p = x[4] ? id : 0; else p = x[4] ? id : Math.min(tot, x[3] * 20); const y = 22 + i * 60; g.append(s('rect', { x: 4, y, width: 472, height: 54, rx: 9, class: 'bx' }), txt(16, y + 22, t('n_' + x[0]), 'b'), txt(16, y + 42, t('d_' + x[0]), 's'), txt(300, y + 33, t('kai', { n: p.toLocaleString() }), 'm b ' + (x[5] ? '' : '')), txt(424, y + 33, t('kai', { n: (tot - p).toLocaleString() }), 'm b')); if (x[5]) hurt += tot - p; else thru += p; });
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('hu'), t('kai', { n: hurt }), hurt ? 'bad' : 'good'), rd(t('th'), t('kai', { n: thru.toLocaleString() }))), msg(t('s_' + m))); if (!u) return; seen[m] = 1; if (m === 'both') api.done(0); if (seen.ip && seen.id && seen.both) api.done(1);
    }
    draw();
  });
})();
