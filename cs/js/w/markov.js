/* 講座「マルコフ連鎖」 */
(() => {
  const { add, h, s, svg, txt, line, slider, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, m), yen = n => Math.round(n).toLocaleString('en-US');

  add('weatherwalk', (el, t, api) => {
    let a = 20, b = 50; const view = h('div'), pc = n => t('pc', { n }); el.append(slider(t('a'), 0, 100, 5, a, pc, v => { a = +v; draw(1); }).el, slider(t('b'), 0, 100, 5, b, pc, v => { b = +v; draw(1); }).el, view);
    function draw(u) {
      const N = 20, run = x => { const o = [x]; for (let i = 0; i < 400; i++) o.push(x = x * (1 - a / 100) + (1 - x) * b / 100); return o; }, S = run(1), R = run(0), d = S.findIndex((x, i) => Math.abs(x - R[i]) < .01), g = svg(480, 230, { 'aria-label': t('aria') }), X = i => 44 + i * 21, Y = v => 190 - v * 170; for (let i = 0; i <= 4; i++) g.append(s('line', { x1: 44, y1: Y(i / 4), x2: 464, y2: Y(i / 4), style: 'stroke:var(--line);stroke-width:1' }), txt(38, Y(i / 4) + 4, i * 25 + '%', 'e s mono')); for (let i = 0; i <= N; i += 5) g.append(txt(X(i), 207, String(i), 'm s mono')); g.append(txt(464, 225, t('x') + ' →', 'e s')); [[S, 'a'], [R, 'b']].forEach(([V, c]) => { g.append(s('polyline', { points: V.slice(0, N + 1).map((v, i) => X(i) + ',' + Y(v).toFixed(1)).join(' '), class: 'ln ln' + c })); V.slice(0, N + 1).forEach((v, i) => g.append(s('circle', { cx: X(i), cy: Y(v), r: 3.4, class: 'f' + c }))); });
      const st = !a && !b ? 3 : a === 100 && b === 100 ? 2 : d > 12 ? (a + b > 100 ? 4 : 1) : 0; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('s'), st === 2 || st === 3 ? '—' : pc(Math.round(b / (a + b) * 100))), rd(t('d'), d < 0 ? t('no') : t('day', { n: d }))), msg(t('m' + st))); if (!u) return; if (!st && d >= 0) api.done(0); if ((st < 2 || st === 4) && b / (a + b) >= .9) api.done(1); if (st === 2) api.done(2);
    }
    draw();
  });

  add('streakgame', (el, t, api) => {
    let p = 50, k = 3, at = 0, n = 0, last = 0, av = 0, seed = 5; const r = rng(11), view = h('div'); el.append(slider(t('p'), 50, 95, 5, p, v => t('pc', { n: v }), v => { p = +v; zero(); draw(); }).el, slider(t('k'), 1, 10, 1, k, v => t('ko', { n: v }), v => { k = +v; zero(); draw(); }).el, view); const zero = () => { at = n = last = av = 0; }, ex = () => { let e = 0; for (let i = 0; i < k; i++) e = (e + 1) / (p / 100); return e; };
    const many = () => { const q = rng(seed++), P = p / 100; let T = 0; for (let i = 0; i < 1000; i++) { let c = 0, m = 0; while (c < k && m < 200000) { m++; c = q() < P ? c + 1 : 0; } T += m; } return T / 1000; };
    function draw() {
      const g = svg(480, 120, { 'aria-label': t('aria') }), w = Math.min(90, 424 / k), x0 = 240 - w * k / 2, X = i => x0 + i * w; for (let i = 0; i < k; i++) g.append(line(X(i) + 17, 62, X(i + 1) - 17, 62, 'ln lng')); if (k > 1) g.append(s('path', { d: `M ${X(k - 1)} 44 C ${X(k - 1)} 4, ${X(0)} 4, ${X(0)} 42`, class: 'ln lnr dash', style: 'fill:none' })); for (let i = 0; i <= k; i++) { const on = i === at; g.append(s('circle', { cx: X(i), cy: 62, r: 16, style: `fill:var(${on ? '--acc' : i === k ? '--okbg' : '--soft'});stroke:var(${i === k ? '--ok' : '--sub'});stroke-width:1.8` }), txt(X(i), 67, String(i), 'm b mono', on ? { style: 'fill:#fff' } : {})); } g.append(txt(X(k), 98, t('st'), 'm s b'));
      const end = at === k; view.replaceChildren(g, h('div', { class: 'row' }, btn(t('one'), () => { if (at === k) { at = n = 0; } n++; last = r() < p / 100 ? 1 : 2; at = last === 1 ? at + 1 : 0; av = 0; draw(); }, 'pri'), btn(t('many'), () => { av = many(); if (p === 50 && k === 3) api.done(0); if (p === 90 && k === 10) api.done(1); draw(); }), btn(t('re'), () => { zero(); draw(); }, 'sm')), h('div', { class: 'read' }, rd(t('now'), t('ti', { n })), rd(t('av'), av ? t('ti', { n: av < 1000 ? av.toFixed(1) : yen(av) }) : '—'), rd(t('ex'), av ? t('ti', { n: ex() < 1000 ? ex().toFixed(1) : yen(ex()) }) : '？')), msg(av ? t('m4') : end ? t('m3', { n }) : t('m' + last)));
    }
    draw();
  });

  add('churnflow', (el, t, api) => {
    let n = 100, c = 10; const view = h('div'); el.append(slider(t('n'), 50, 300, 10, n, v => t('ko', { n: v }), v => { n = +v; draw(1); }).el, slider(t('c'), 2, 40, 1, c, v => t('pc', { n: v }), v => { c = +v; draw(1); }).el, view);
    function draw(u) {
      const M = 48, S = n / (c / 100), top = Math.max(1000, S) * 1.12, V = []; let x = 0; for (let i = 0; i < M; i++) V.push(x = x * (1 - c / 100) + n); const g = svg(480, 220, { 'aria-label': t('aria') }), Y = v => 186 - v / top * 170, st = [50, 100, 200, 500, 1000, 2000, 5000].find(q => top / q <= 5); for (let q = 0; q <= top; q += st) g.append(s('line', { x1: 48, y1: Y(q), x2: 468, y2: Y(q), style: 'stroke:var(--line);stroke-width:1' }), txt(42, Y(q) + 4, yen(q), 'e s mono')); V.forEach((v, i) => g.append(s('rect', { x: 50 + i * 8.7, y: Y(v), width: 6.6, height: 186 - Y(v), class: 'fb' }))); g.append(line(48, Y(S), 468, Y(S), 'ln lna dash')); [1, 12, 24, 36, 48].forEach(i => g.append(txt(53 + (i - 1) * 8.7, 203, String(i), 'm s mono'))); g.append(txt(468, 218, t('x') + ' →', 'e s'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('s'), t('ko', { n: yen(S) })), rd(t('l'), t('mo', { n: +(100 / c).toFixed(1) })), rd(t('r'), t('mo', { n: Math.ceil(Math.log(.1) / Math.log(1 - c / 100)) }))), msg(t(c <= 5 ? 'm1' : c >= 25 ? 'm2' : 'm0'))); if (!u) return; if (n === 200 && c === 10) api.done(0); if (n === 100 && c === 5) api.done(1);
    }
    draw();
  });

  add('kanachain', (el, t, api) => {
    const ta = h('textarea', { class: 'in', rows: 5, 'aria-label': t('in'), style: 'width:100%;font-size:15px;line-height:1.6;resize:vertical' }), view = h('div'); ta.value = t('s0'); ta.addEventListener('input', () => draw(1)); el.append(ta, view);
    function draw(u) {
      const A = [...ta.value].slice(0, 3000).filter(c => /[\p{L}\p{N}ー]/u.test(c)).map(c => /[\u3041-\u309f]/.test(c) ? 1 : 0), c = [[0, 0], [0, 0]]; for (let i = 1; i < A.length; i++) c[A[i - 1]][A[i]]++; const f = (a, b) => a + b ? b / (a + b) : 0, hh = f(...c[1]), oh = f(...c[0]), sh = A.filter(x => x).length / (A.length || 1); if (A.length < 20) { view.replaceChildren(msg(t('few'))); return; }
      const r = rng(9), N = 60, B = Array.from({ length: N }, () => r() < sh ? 1 : 0), D = [r() < sh ? 1 : 0]; while (D.length < N) D.push(r() < (D[D.length - 1] ? hh : oh) ? 1 : 0); const g = svg(480, 132, { 'aria-label': t('aria') }); [A.slice(0, N), B, D].forEach((L, i) => { g.append(txt(2, 25 + i * 42, t('r' + i), 's b')); L.forEach((x, j) => g.append(s('rect', { x: 62 + j * 6.9, y: 8 + i * 42, width: 6.2, height: 26, style: `fill:var(${x ? '--blue' : '--line'})` }))); });
      const P = v => t('pc', { n: Math.round(v * 100) }); view.replaceChildren(g, h('div', { class: 'read' }, rd(t('hh'), P(hh)), rd(t('oh'), P(oh)), rd(t('sh'), P(sh))), msg(t(Math.abs(hh - oh) < .08 ? 'm1' : 'm0'))); if (u && A.length >= 40 && ta.value !== t('s0')) api.done(0);
    }
    draw();
  });
})();
