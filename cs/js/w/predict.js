/* 単元「分岐予測」：予測する表、並べると速くなる足し算、待たずに先へ進む命令 */
(() => {
  const { add, h, s, svg, txt, line, box, btn, pick, slider, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, m);
  const mk = k => { if (!k) { let b = 0; return { st: () => b * 3, g: () => b, up: v => { b = v; } }; } if (k === 1) { let c = 1; return { st: () => c, g: () => c > 1 ? 1 : 0, up: v => { c = Math.max(0, Math.min(3, c + (v ? 1 : -1))); } }; } const T = Array(16).fill(1); let H = 0; return { st: () => T[H], hist: () => H, g: () => T[H] > 1 ? 1 : 0, up: v => { T[H] = Math.max(0, Math.min(3, T[H] + (v ? 1 : -1))); H = (H << 1 | v) & 15; } }; };
  const PAT = [() => 1, i => i % 5 < 4 ? 1 : 0, i => i % 2, (() => { const r = rng(7), a = Array.from({ length: 1000 }, () => r() < .5 ? 1 : 0); return i => a[i % 1000]; })()];

  add('predictor', (el, t, api) => {
    let k = 1, q = 1, P, L, n, ok; const view = h('div'), res = {}, reset = () => { P = mk(k); L = []; n = 0; ok = 0; draw(); };
    const feed = v => { const g = P.g(); P.up(v); L.push([v, g]); n++; if (g === v) ok++; }, run = c => { for (let i = 0; i < c; i++) feed(PAT[q](n)); if (n >= 1000) { (res[q] = res[q] || {})[k] = ok / n; if (q === 1 && res[1][0] && res[1][1]) api.done(0); if (q === 2 && k === 2) api.done(1); if (q === 3 && k === 2) api.done(2); } draw(); };
    el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('pat')), pick([0, 1, 2, 3].map(i => [i, t('p' + i)]), q, v => { q = v; reset(); }).el), h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('how')), pick([0, 1, 2].map(i => [i, t('h' + i)]), k, v => { k = v; reset(); }).el), h('div', { class: 'row' }, btn(t('one'), () => run(1), 'primary'), btn(t('all'), () => { reset(); run(1000); }), btn(t('zero'), reset, 'sm')), view);
    function draw() {
      const S = svg(480, 196, { 'aria-label': t('aria') }), R = L.slice(-20), st = P.st(); [t('act'), t('gue'), t('res')].forEach((l, i) => S.append(txt(2, 24 + i * 30, l, 's'))); R.forEach(([v, g], i) => { const x = 62 + i * 20.8; [[v, 0], [g, 1]].forEach(([b, r]) => S.append(s('rect', { x, y: 8 + r * 30, width: 18, height: 23, rx: 3, style: `fill:var(${b ? '--blue' : '--soft'});stroke:var(--line)` }), txt(x + 9, 24 + r * 30, b ? '↑' : '→', 'm s b', { style: `fill:var(${b ? '--card' : '--ink'})` }))); S.append(txt(x + 9, 86, v === g ? '○' : '×', 'm b ' + (v === g ? 'g' : 'r'))); });
      S.append(txt(2, 122, k === 2 ? t('hs', { h: P.hist().toString(2).padStart(4, '0').replace(/1/g, '↑').replace(/0/g, '→') }) : t('mem'), 's')); [0, 1, 2, 3].forEach(i => { if (!k && (i === 1 || i === 2)) return; const x = 2 + i * 119; S.append(s('rect', { x, y: 134, width: 112, height: 46, rx: 8, style: `fill:var(${i === st ? '--accsoft' : '--card'});stroke:var(${i === st ? '--acc' : '--line'});stroke-width:${i === st ? 3 : 1}` }), txt(x + 56, 153, t(k ? 'c' + i : i ? 'b1' : 'b0'), 'm s' + (i === st ? ' b' : '')), txt(x + 56, 171, t(i > 1 ? 'g1' : 'g0'), 'm s')); });
      view.replaceChildren(h('div', { class: 'read' }, rd(t('cnt'), t('times', { n })), rd(t('hit'), n ? t('pc', { n: (ok / n * 100).toFixed(1) }) : '–', n >= 20 ? ok / n > .85 ? 'ok' : 'ng' : '')), S, msg(t(!n ? 's0' : n < 1000 ? 's1' : 'r' + q + (q === 0 ? '' : k))));
    }
    reset();
  });

  const A = (() => { const r = rng(31); return Array.from({ length: 256 }, () => r() * 256 | 0); })(), B = A.slice().sort((a, b) => a - b);
  add('sortsum', (el, t, api) => {
    let o = 0, m = 0, p = 15; const seen = {}, view = h('div');
    el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('ord')), pick([[0, t('o0')], [1, t('o1')]], 0, v => { o = v; draw(); }).el), h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('way')), pick([[0, t('w0')], [1, t('w1')]], 0, v => { m = v; draw(); }).el), slider(t('pen'), 5, 25, 5, p, v => t('cy', { n: v }), v => { p = v; draw(); }).el, view);
    function draw() {
      const D = o ? B : A, P = mk(1), miss = D.map(v => { const x = v >= 128 ? 1 : 0, g = P.g(); P.up(x); return g !== x; }), n = m ? 0 : miss.filter(Boolean).length, T = m ? 256 * 3 : 256 * 2 + n * p, S = svg(720, 190, { 'aria-label': t('aria') }); D.forEach((v, i) => S.append(s('rect', { x: 8 + i * 2.75, y: 128 - v / 2.2, width: 2.3, height: v / 2.2 + 1, style: v >= 128 ? 'fill:var(--blue)' : 'fill:var(--sub);opacity:.5' }), !m && miss[i] ? s('rect', { x: 8 + i * 2.75, y: 134, width: 2.3, height: 14, style: 'fill:var(--ng)' }) : '')); S.append(line(8, 128 - 128 / 2.2, 712, 128 - 128 / 2.2, 'ln dash'), txt(8, 176, t('mark'), 's'));
      seen[o + '' + m] = T; if (seen['00'] && seen['10']) api.done(0); if (m && !o) api.done(1);
      view.replaceChildren(h('div', { class: 'read' }, rd(t('miss'), t('times', { n }), n > 40 ? 'ng' : 'ok'), rd(t('time'), t('cy', { n: T.toLocaleString() }))), S, msg(t(m ? 's2' : o ? 's1' : 's0', { a: Math.round(n * p / T * 100) })));
    }
    draw();
  });

  const I = [[[], 12], [[0], 1], [[], 1], [[2], 1], [[2], 1], [[3, 4], 1], [[], 1], [[6], 1], [[5, 7], 1], [[1, 8], 1]];
  add('ooo', (el, t, api) => {
    let w = 2, o = 0, hit = 0; const seen = {}, view = h('div');
    el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('ord')), pick([[0, t('o0')], [1, t('o1')]], 0, v => { o = v; draw(); }).el), h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('mem')), pick([[0, t('m0')], [1, t('m1')]], 0, v => { hit = v; draw(); }).el), slider(t('w'), 1, 4, 1, 2, v => t('wn', { n: v }), v => { w = v; draw(); }).el, view);
    function sched() { const st = Array(10).fill(-1), en = Array(10).fill(99); let c = 0, left = 10; while (left && c < 60) { let k = 0; for (let i = 0; i < 10 && k < w; i++) { if (st[i] >= 0) continue; const ok = I[i][0].every(d => st[d] >= 0 && en[d] <= c); if (ok) { st[i] = c; en[i] = c + (i ? I[i][1] : hit ? 2 : 12); k++; left--; } else if (!o) break; } c++; } return [st, en]; }
    function draw() {
      const [st, en] = sched(), T = Math.max(...en), S = svg(720, 330, { 'aria-label': t('aria') }), X = c => 232 + c * 20.5; for (let c = 0; c <= 23; c++) { S.append(line(X(c), 22, X(c), 326, 'lns')); if (c % 2 === 0) S.append(txt(X(c) + 10, 15, c + 1, 'm s mono')); }
      I.forEach(([d, l], i) => { const y = 26 + i * 30; S.append(txt(6, y + 18, `${i + 1}. ${t('i' + i)}`, 's mono'), s('rect', { x: X(st[i]) + 1, y: y + 2, width: (en[i] - st[i]) * 20.5 - 2, height: 24, rx: 4, style: `fill:var(${i ? '--blue' : '--acc'})` })); const b = Math.max(0, ...d.map(q => en[q])); if (st[i] > b) S.append(line(X(b) + 2, y + 14, X(st[i]) - 1, y + 14, 'ln lnr dash')); });
      seen[o + '' + hit + w] = T; if (o && !hit && seen['00' + w]) api.done(0); if (hit) api.done(1); if (o && w === 4 && seen['102']) api.done(2);
      view.replaceChildren(h('div', { class: 'read' }, rd(t('time'), t('cy', { n: T }), o ? 'ok' : '')), S, msg(t(hit ? 's3' : o ? w === 4 ? 's2' : 's1' : 's0')));
    }
    draw();
  });
})();
