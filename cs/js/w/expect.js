/* 講座「平均すると、いくら：期待値」 */
(() => {
  const { add, h, s, svg, txt, line, path, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, m), yen = (t, x) => t('en', { n: Math.round(x).toLocaleString() });

  add('exkuji', (el, t, api) => {
    /* 1000本: 1等1本、2等20本、3等200本。1枚200円 */
    const P = [[1, 50000], [20, 1000], [200, 100]], N = 1000; let a = 50, seed = 7, n = 0, sum = 0, H = [], hit = [0, 0, 0]; let r = rng(seed); const view = h('div'); const E = () => (a * 1000 + 20 * 1000 + 200 * 100) / N;
    el.append(slider(t('itto'), 10, 200, 10, a, x => t('man', { n: x / 10 }), x => { a = +x; reset(); draw(1); }).el, h('div', { class: 'row' }, btn(t('b1'), () => go(1)), btn(t('b100'), () => go(100)), btn(t('b1000'), () => go(1000)), btn(t('hajime'), () => { reset(); draw(); })), view);
    function reset() { n = 0; sum = 0; H = []; hit = [0, 0, 0]; r = rng(++seed); }
    function go(k) { for (let i = 0; i < k && n < 1e5; i++) { const x = r() * N; let w = 0; if (x < 1) { w = a * 1000; hit[0]++; } else if (x < 21) { w = 1000; hit[1]++; } else if (x < 221) { w = 100; hit[2]++; } n++; sum += w; const lg = Math.log10(n); if (!H.length || lg - H[H.length - 1][0] > .015 || i === k - 1) H.push([lg, sum / n]); } draw(1); }
    function draw(u) {
      const e = E(), mx = Math.max(300, e * 2.2), g = svg(480, 190, { 'data-fit': 1, 'aria-label': t('aria') }), X = l => 50 + l / 5 * 418, Y = v => 152 - Math.min(mx, v) / mx * 134; g.append(line(50, 152, 470, 152, 'ln'), line(50, Y(e), 470, Y(e), 'lna dash'), txt(470, Y(e) - 6, t('kitai') + ' ' + yen(t, e), 'e s'), line(50, Y(200), 470, Y(200), 'ln dash'), txt(54, Y(200) + (e > 200 ? 14 : -6), t('nedan'), 's')); [0, 1, 2, 3, 4, 5].forEach(l => g.append(txt(X(l), 168, (10 ** l).toLocaleString(), l === 5 ? 'e s' : 'm s'))); g.append(txt(470, 186, t('mai'), 'e s')); if (H.length) { let d = ''; H.forEach(([l, v], i) => { d += (i ? 'L' : 'M') + X(l).toFixed(1) + ' ' + Y(v).toFixed(1); }); const q = H[H.length - 1]; g.append(path(d, 'lnb', { 'stroke-width': 2 }), s('circle', { cx: X(q[0]), cy: Y(q[1]), r: 5, class: 'fb' })); }
      const av = n ? sum / n : 0, soto = n ? sum - n * 200 : 0; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('katta'), t('maiu', { n: n.toLocaleString() })), rd(t('heikin'), n ? yen(t, av) : '—'), rd(t('saki'), n ? (soto > 0 ? '+' : '') + yen(t, soto) : '—', soto < 0 ? 'bad' : 'ok')), msg(t(!n ? 's_mada' : n < 1000 ? 's_yure' : Math.abs(e - 200) < 1e-9 ? 's_tonton' : e > 200 ? 's_toku' : 's_son'))); view.dataset.v = [a, n, Math.round(av), e].join(); if (!u) return; if (n >= 5000) api.done(0); if (Math.abs(e - 200) < 1e-9) api.done(1);
    }
    draw();
  });

  add('exhat', (el, t, api) => {
    let n = 6, r = rng(42), P = null, tot = 0, k = 0; const view = h('div'), seen = {}; el.append(slider(t('nin'), 3, 40, 1, n, x => t('hito', { n: x }), x => { n = +x; P = null; tot = 0; k = 0; draw(); }).el, h('div', { class: 'row' }, btn(t('ichi'), () => go(1)), btn(t('sen'), () => go(1000))), view); const sh = () => { const a = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { const j = r() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
    function go(m) { for (let i = 0; i < m; i++) { P = sh(); tot += P.filter((x, j) => x === j).length; k++; } if (k >= 1000) { seen[n] = 1; const S = Object.keys(seen).map(Number); if (S.some(x => x <= 8) && S.some(x => x >= 25)) api.done(1); api.done(0); } draw(); }
    function draw() {
      const c = Math.min(10, n), R = Math.ceil(n / 10), g = svg(480, 18 + R * 44, { 'data-fit': 1, 'aria-label': t('aria') }); for (let i = 0; i < n; i++) { const x = 6 + (i % c) * 47, y = 6 + (i / 10 | 0) * 44, ok = P && P[i] === i; g.append(s('rect', { x, y, width: 42, height: 36, rx: 7, class: ok ? 'bxg' : 'bx' }), txt(x + 21, y + 15, t('hn', { n: i + 1 }), 'm s'), txt(x + 21, y + 30, P ? String(P[i] + 1) : '—', 'm b')); } const hit = P ? P.filter((x, j) => x === j).length : 0;
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('konkai'), P ? t('hito', { n: hit }) : '—'), rd(t('kai'), t('kaisu', { n: k.toLocaleString() })), rd(t('heikin'), k ? t('hito', { n: (tot / k).toFixed(2) }) : '—', k >= 1000 ? 'ok' : '')), msg(t(k >= 1000 ? 's_ichi' : k ? 's_yure' : 's_mada'))); view.dataset.v = [n, k, (tot / (k || 1)).toFixed(3)].join();
    }
    draw();
  });

  add('exgacha', (el, t, api) => {
    let n = 10, r = rng(5), T = null, all = []; const view = h('div'); el.append(slider(t('syu'), 2, 30, 1, n, x => t('syurui', { n: x }), x => { n = +x; T = null; all = []; draw(); }).el, h('div', { class: 'row' }, btn(t('ichi'), () => { T = run(); all.push(T[n - 1]); draw(1); }), btn(t('sen'), () => { for (let i = 0; i < 1000; i++) { T = run(); all.push(T[n - 1]); } draw(1); })), view);
    const run = () => { const got = Array(n).fill(0), W = []; let c = 0, k = 0; while (c < n) { k++; const x = r() * n | 0; if (!got[x]) { got[x] = 1; c++; W.push(k); } } return W; };
    function draw(u) {
      const e = [...Array(n)].reduce((q, _, i) => q + n / (i + 1), 0), av = all.length ? all.reduce((a, b) => a + b, 0) / all.length : 0, g = svg(480, 176, { 'data-fit': 1, 'aria-label': t('aria') }), w = 436 / n, W = T ? T.map((x, i) => x - (i ? T[i - 1] : 0)) : [], mx = Math.max(n * 1.1, ...W), Y = v => 142 - v / mx * 122; g.append(line(40, 142, 476, 142, 'ln'), txt(40, 14, t('tate'), 's'), txt(40, 160, t('s1'), 's'), txt(476, 160, t('sn', { n }), 'e s')); for (let i = 0; i < n; i++) { if (T) g.append(s('rect', { x: 40 + i * w + 1, y: Y(W[i]), width: Math.max(2, w - 2), height: 142 - Y(W[i]), class: 'fb' })); const ex = n / (n - i); g.append(line(40 + i * w, Y(ex), 40 + i * w + w, Y(ex), 'lna', { 'stroke-width': 3 })); }
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('konkai'), T ? t('kaisu', { n: T[n - 1] }) : '—'), rd(t('heikin'), all.length ? t('kaisu', { n: av.toFixed(1) }) : '—'), rd(t('keisan'), t('kaisu', { n: e.toFixed(1) }))), msg(all.length >= 1000 ? t('s_atta', { p: Math.round(all.filter(x => x > e * 1.5).length / all.length * 100) }) : t(T ? 's_ichi' : 's_mada'))); view.dataset.v = [n, all.length, av.toFixed(2), e.toFixed(2)].join(); if (!u) return; if (T && W[n - 1] >= n && n >= 5) api.done(0); if (all.length >= 1000 && n >= 20) api.done(1);
    }
    draw();
  });

  add('exgrow', (el, t, api) => {
    /* 表で1.5倍、裏で0.6倍。1000人が50回。かける割合fなら 1+0.5f / 1-0.4f */
    let f = 100, k = 0, seed = 11, M, HA, HM; const view = h('div'); el.append(slider(t('wari'), 10, 100, 5, f, x => x + '%', x => { f = +x; reset(); draw(); }).el, h('div', { class: 'row' }, btn(t('iti'), () => go(1)), btn(t('juu'), () => go(10)), btn(t('hajime'), () => { reset(); draw(); })), view); let r;
    function reset() { r = rng(++seed); M = Array(1000).fill(1e4); HA = [1e4]; HM = [1e4]; k = 0; }
    function go(m) { for (let i = 0; i < m && k < 50; i++) { M = M.map(x => x * (r() < .5 ? 1 + .5 * f / 100 : 1 - .4 * f / 100)); k++; HA.push(M.reduce((a, b) => a + b, 0) / 1000); HM.push([...M].sort((a, b) => a - b)[500]); } draw(1); }
    function draw(u) {
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria') }), X = i => 74 + i / 50 * 396, Y = v => 100 - Math.max(-2.2, Math.min(2.2, Math.log10(v / 1e4))) * 36; [100, 1000, 10000, 100000, 1000000].forEach(v => g.append(line(74, Y(v), 470, Y(v), v === 1e4 ? 'ln' : 'ln dash'), txt(70, Y(v) + 4, t(v < 1e4 ? 'en' : 'manen', { n: v < 1e4 ? v.toLocaleString() : v / 1e4 }), 'e s'))); [[HM, 'lnb'], [HA, 'lna']].forEach(([L, c]) => { if (L.length > 1) g.append(path(L.map((v, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1)).join(''), c, { 'stroke-width': 3 })); }); g.append(txt(470, 196, t('yoko'), 'e s'));
      const lose = M.filter(x => x < 1e4 - 1e-6).length, md = HM[k]; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kai'), t('kaisu', { n: k })), rd(t('heikin'), yen(t, HA[k])), rd(t('mannaka'), yen(t, md), md < 1e4 ? 'bad' : ''), rd(t('hetta'), t('hito', { n: lose }))), msg(t(k < 30 ? 's_mada' : md < 9000 ? 's_son' : 's_fueta'))); view.dataset.v = [f, k, Math.round(HA[k]), Math.round(md), lose].join(); if (!u) return; if (f === 100 && k >= 50) api.done(0); if (k >= 50 && f <= 40 && md > 1e4) api.done(1);
    }
    reset(); draw();
  });
})();
