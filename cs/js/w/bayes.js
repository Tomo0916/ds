/* 単元「ベイズの定理」 */
(() => {
  const { add, h, s, svg, txt, line, path, pick, slider, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x);

  add('bayesgrid', (el, t, api) => {
    const PV = [1, 2, 5, 10, 20, 30, 50, 70], FV = [.5, 1, 2, 5, 10, 20]; let p = 0, se = 99, f = 3; const view = h('div');
    el.append(slider(t('p'), 0, 7, 1, p, v => PV[v] + '%', v => { p = v; draw(); }).el, slider(t('s'), 50, 100, 1, se, v => v + '%', v => { se = v; draw(); }).el, slider(t('f'), 0, 5, 1, f, v => FV[v] + '%', v => { f = v; draw(); }).el, view);
    function draw() {
      const sick = PV[p] * 10, tp = Math.round(sick * se / 100), fp = Math.round((1000 - sick) * FV[f] / 100), r = tp / (tp + fp || 1), S = svg(480, 252, { 'aria-label': t('aria') }); let d = ['', '', '', '']; for (let i = 0; i < 1000; i++) { const x = 5 + (i % 40) * 12, y = 6 + ((i / 40) | 0) * 10, k = i < tp ? 0 : i < sick ? 1 : i < sick + fp ? 2 : 3; d[k] += `M${x},${y}h.01`; } [['--ng', 8.5], ['--blue', 8.5], ['--acc', 8.5], ['--sub', 4]].forEach(([c, w], k) => { if (!d[k]) return; const l = path(d[k], 'ln'); l.style.cssText = `stroke:var(${c});stroke-width:${w};stroke-linecap:round;opacity:${k === 3 ? .35 : 1}`; S.append(l); });
      if (r >= .9 && se === 99 && f === 3) api.done(0); if (p === 0 && f === 0) api.done(1); view.replaceChildren(S, h('div', { class: 'read' }, rd(t('tp'), t('n', { n: tp })), rd(t('fp'), t('n', { n: fp })), rd(t('r'), Math.round(r * 100) + '%', r > .6 ? 'ok' : 'ng')), msg(t(r < .4 ? 's0' : r > .6 ? 's1' : 's2')));
    }
    draw();
  });

  add('coinupd', (el, t, api) => {
    let seed = 5, pr = 0, a = 0, n = 0, R, q; const view = h('div'), hist = new Set(), N = 100, X = p => 24 + p * 440; const init = () => { R = rng(seed * 31 + 7); q = [.7, .35, .62, .8, .5][seed % 5]; a = n = 0; }; init();
    const flip = k => { for (let i = 0; i < k && n < 1000; i++) { n++; if (R() < q) a++; } draw(); };
    el.append(row(t('pr'), pick([[0, t('p0')], [1, t('p1')], [2, t('p2')]], 0, v => { pr = v; draw(); }).el), h('div', { class: 'row' }, btn(t('t1'), () => flip(1)), btn(t('t10'), () => flip(10), 'primary'), btn(t('t100'), () => flip(100)), btn(t('rs'), () => { seed++; init(); draw(); }, 'sm')), view);
    function draw() {
      const L = Array.from({ length: N + 1 }, (_, i) => { const p = Math.min(.999, Math.max(.001, i / N)), [u, v] = [[0, 0], [14, 14], [2, 10]][pr]; return (a + u) * Math.log(p) + (n - a + v) * Math.log(1 - p); }), mx = Math.max(...L), W = L.map(v => Math.exp(v - mx)), sm = W.reduce((x, y) => x + y, 0), P = W.map(v => v / sm), bi = P.indexOf(Math.max(...P)); let c = 0, lo = 0, hi = N; P.forEach((v, i) => { const o = c; c += v; if (o < .05 && c >= .05) lo = i; if (o < .95 && c >= .95) hi = i; }); if (n === 0 && pr === 0) { lo = 5; hi = 95; }
      const S = svg(480, 214, { 'aria-label': t('aria') }), Y = v => 182 - v * 150 / Math.max(.045, P[bi]); S.append(line(24, 182, 464, 182, 'ln')); [0, 25, 50, 75, 100].forEach(v => S.append(txt(X(v / 100), 202, v + '%', 'm s mono'))); S.append(s('path', { d: `M${X(0)},182` + P.map((v, i) => `L${X(i / N).toFixed(1)},${Y(v).toFixed(1)}`).join('') + `L${X(1)},182Z`, style: 'fill:var(--acc);fill-opacity:.35;stroke:var(--acc);stroke-width:2' }), line(X(q), 16, X(q), 182, 'ln'));
      if (n >= 100) { api.done(0); hist.add(seed + '' + pr); if (new Set([...hist].filter(x => x.slice(0, -1) === String(seed))).size > 1) api.done(1); } view.replaceChildren(h('div', { class: 'read' }, h('div', {}, h('b', {}, t('cnt', { a, n }))), rd(t('best'), n || pr ? bi + '%' : '—'), rd(t('w'), `${lo}〜${hi}%`)), S, msg(t(!n ? 's0' : n < 60 ? 's1' : 's2')));
    }
    draw();
  });

  add('spam', (el, t, api) => {
    const W = [['無料', 10], ['当選', 25], ['今すぐ', 6], ['登録', 2], ['確認', 1], ['明日', .4], ['会議', .1], ['資料', .125], ['田中先生', .02]], on = new Set(), PR = [10, 30, 50, 80]; let pr = 2, was = false; const view = h('div'), f1 = v => +v.toFixed(v < 10 ? 1 : 0); const B = W.map(([w, k], i) => { const b = btn('', () => { on.has(i) ? on.delete(i) : on.add(i); draw(); }, 'sm'); b.append(w, ' ', h('small', { style: 'opacity:.7;font-weight:400' }, k === 1 ? '1倍' : k > 1 ? t('up', { n: k }) : t('dn', { n: f1(1 / k) }))); return b; });
    el.append(h('p', { class: 'lbl' }, t('w')), h('div', { class: 'row' }, ...B), slider(t('pr'), 0, 3, 1, pr, v => PR[v] + '%', v => { pr = v; draw(); }).el, view);
    function draw() {
      B.forEach((b, i) => { b.setAttribute('aria-pressed', on.has(i)); b.style.background = on.has(i) ? `var(${W[i][1] > 1 ? '--ngbg' : W[i][1] < 1 ? '--okbg' : '--soft'})` : ''; b.style.borderColor = on.has(i) ? `var(${W[i][1] > 1 ? '--ng' : W[i][1] < 1 ? '--ok' : '--line'})` : ''; });
      let o = PR[pr] / (100 - PR[pr]); const P = [o / (1 + o)], S = svg(480, 200, { 'aria-label': t('aria') }), L = [...on]; L.forEach(i => { o *= W[i][1]; P.push(o / (1 + o)); }); const st = 440 / Math.max(5, L.length), X = i => 30 + i * st, Y = p => 160 - p * 140; S.append(line(26, 160, 476, 160, 'ln'), line(26, Y(.9), 476, Y(.9), 'ln dash'), txt(476, Y(.9) - 5, '90%', 'e s mono')); if (P.length > 1) S.append(path('M' + P.map((p, i) => `${X(i).toFixed(0)},${Y(p).toFixed(0)}`).join('L'), 'ln lna')); P.forEach((p, i) => { S.append(s('circle', { cx: X(i), cy: Y(p), r: 5.5, style: `fill:var(${p >= .9 ? '--ng' : '--ok'})` })); if (i) S.append(txt(Math.min(X(i), 448), 180, W[L[i - 1]][0], 'm s')); });
      const p = P[P.length - 1], sp = p >= .9; if (sp && L.length) { api.done(0); was = true; } if (!sp && was && L.some(i => W[i][1] < 1)) api.done(1); view.replaceChildren(h('div', { class: 'read' }, rd(t('r'), (p > .999 ? '99.9' : p < .001 ? '0.1' : (p * 100).toFixed(1)) + '%', sp ? 'ng' : 'ok'), rd(t('mk'), t(sp ? 'm1' : 'm0'), sp ? 'ng' : 'ok')), S, msg(t(!L.length ? 's0' : sp ? 's1' : 's2')));
    }
    draw();
  });
})();
