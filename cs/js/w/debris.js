/* 技術の紹介「宇宙ごみを、よける」 */
(() => {
  const { add, h, s, svg, txt, line, path, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, m);

  // 半径 R の円に入る確率。中心のずれ d、広がり sg（どの向きも同じ）
  const pc = (d, sg, R) => { let S = 0; const n = 60, m = 48; for (let i = 0; i < n; i++) { const r = R * (i + .5) / n; for (let j = 0; j < m; j++) { const a = 6.28318 * (j + .5) / m, x = d + r * Math.cos(a), y = r * Math.sin(a); S += Math.exp(-(x * x + y * y) / (2 * sg * sg)) * r; } } return S * (R / n) * (6.28318 / m) / (2 * Math.PI * sg * sg); };
  const LS = [20, 30, 50, 70, 100, 150, 200, 300, 500, 700, 1000, 1500, 2000, 3000, 5000];
  const one = p => p < 1e-9 ? 0 : 1 / p, big = v => v >= 1e8 ? [Math.round(v / 1e8).toLocaleString('en-US'), 'oku'] : v >= 1e4 ? [Math.round(v / 1e4).toLocaleString('en-US'), 'man'] : [Math.round(v).toLocaleString('en-US'), 'nn'];
  add('dbprob', (el, t, api) => {
    let i = 8, d = 200, u = 0; const view = h('div'), R = 10, se = {}; el.append(slider(t('hazure'), 0, 1000, 50, d, v => t('m', { n: v }), v => { d = +v; u = 1; draw(); }).el, slider(t('ayafuya'), 0, 14, 1, i, v => t('m', { n: LS[v].toLocaleString('en-US') }), v => { i = +v; u = 1; draw(); }).el, view);
    function draw() {
      const sg = LS[i], p = pc(d, sg, R), ps = LS.map(q => pc(d, q, R)), bi = ps.indexOf(Math.max(...ps)), g = svg(480, 316, { 'data-fit': 1, 'aria-label': t('aria') }), k = .1, cx = 170, cy = 84; [3, 2, 1].forEach(q => { const r = Math.min(400, sg * q * k); g.append(s('circle', { cx, cy, r, class: 'fb', opacity: .1 + .06 * (3 - q) })); }); g.append(s('rect', { x: 0, y: 168, width: 480, height: 148, style: 'fill:var(--card)' })); g.append(s('circle', { cx, cy, r: 3.5, class: 'fb' }), txt(cx - 8, cy - 8, t('gomi'), 'e s'), s('circle', { cx: cx + d * k, cy, r: 4.5, class: 'fa' }), txt(cx + d * k + 9, cy + 4, t('jibun'), 's'), line(370, 154, 470, 154, 'ln'), txt(420, 148, t('m', { n: '1,000' }), 'm s'));
      const X = q => 74 + q * 27.8, Y = v => 286 - (Math.log10(Math.max(v, 1e-8)) + 8) / 8 * 104; [-2, -4, -6, -8].forEach(e => g.append(line(74, Y(10 ** e), 466, Y(10 ** e), e === -4 ? 'dash' : 'ln', { opacity: e === -4 ? 1 : .22 }), txt(68, Y(10 ** e) + 4, t('bun' + -e), 'e s'))); g.append(path('M' + ps.map((v, q) => X(q) + ' ' + Y(v).toFixed(1)).join('L'), 'lnk', { style: 'fill:none;stroke-width:2.2' }), s('circle', { cx: X(i), cy: Y(p), r: 6, class: p >= 1e-4 ? 'fr' : 'fa' }), txt(74, 306, t('jiku1'), 's'), txt(466, 306, t('jiku2'), 'e s'));
      const [a, w] = big(one(p)), st = !one(p) ? 's_nai' : p >= 1e-4 ? (d ? 's_yokeru' : 's_atari') : i > bi ? 's_usumari' : 's_anzen'; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kakuritsu'), one(p) ? t(w, { n: a }) : t('zero'), p >= 1e-4 ? 'bad' : '')), msg(t(st, { n: p > .001 ? (p * 100).toFixed(1) : (p * 100).toFixed(3) }))); view.dataset.v = [d, sg, p.toExponential(2), st].join(); if (!u) return; if (d >= 200 && p >= 1e-4) api.done(0); if (d === 0 && p < .001) api.done(1);
    }
    draw();
  });

  // しらみつぶしと、高さでのふるい
  const SAT = (() => { const r = rng(17); return Array.from({ length: 60 }, () => { const c = 420 + r() * 800, e = r() < .75 ? r() * 14 : 40 + r() * 180; return [c - e, c + e]; }); })();
  add('dbpairs', (el, t, api) => {
    let n = 30, b = 0, u = 0; const view = h('div'), se = {}; el.append(slider(t('kosuu'), 10, 60, 5, n, v => t('ko', { n: v }), v => { n = +v; u = 1; draw(); }).el, h('div', { class: 'row' }, pick([['a', t('zenbu')], ['b', t('takasa')]], 'a', v => { b = v === 'b' ? 1 : 0; u = 1; draw(); }).el), view);
    function draw() {
      const all = n * (n - 1) / 2, L = []; for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) { const A = SAT[i], B = SAT[j]; if (!b || (A[0] - 5 <= B[1] && B[0] - 5 <= A[1])) L.push([i, j]); } const g = svg(480, 300, { 'data-fit': 1, 'aria-label': t('aria') }), cl = 232 / n, Y = v => 266 - (v - 300) / 1000 * 240, bw = 176 / n; for (let i = 0; i < n; i++) g.append(s('rect', { x: 44 + i * bw, y: Y(SAT[i][1]) - 1, width: Math.max(1, bw - 1), height: Math.max(2.4, Y(SAT[i][0]) - Y(SAT[i][1]) + 2), class: 'fb', opacity: .85 })); [400, 800, 1200].forEach(v => g.append(txt(38, Y(v) + 4, String(v), 'e s'), line(42, Y(v), 222, Y(v), 'ln', { opacity: .25 }))); g.append(txt(4, 14, t('km'), 's'), txt(132, 290, t('hidari'), 'm s'), txt(352, 290, t('migi'), 'm s')); for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) g.append(s('rect', { x: 238 + j * cl, y: 30 + i * cl, width: cl - .6, height: cl - .6, class: 'fs', opacity: .14 })); L.forEach(([i, j]) => g.append(s('rect', { x: 238 + j * cl, y: 30 + i * cl, width: cl - .6, height: cl - .6, class: 'fa', opacity: .85 })));
      const big = 40000 * 39999 / 2 * L.length / all / 1e8; se[b + '' + n] = 1; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kumi'), t('tori', { n: L.length })), rd(t('yonman'), t('oku', { n: big.toFixed(1) }))), msg(t(b ? 's_b' : 's_a', { n, k: Math.round(L.length / all * 100) }))); view.dataset.v = [n, b, L.length, all].join(); if (!u) return; if (se['030'] && se['060']) api.done(0); if (b) api.done(1);
    }
    draw();
  });

  // 早くよけるか、待つか
  const EV = (() => { const r = rng(23), g = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.2832 * r()); return Array.from({ length: 200 }, () => { const a = r() * 6.2832, D = 120 + 1500 * Math.sqrt(r()); return { D, x: D * Math.cos(a), y: D * Math.sin(a), z: Array.from({ length: 8 }, () => [g(), g()]) }; }).map((e, i) => i === 60 || i === 141 ? { ...e, D: 6, x: 4, y: 4 } : e); })(), SG = [40, 70, 130, 230, 380, 600, 850, 1100];
  add('dbwait', (el, t, api) => {
    let day = 5, lv = 4, u = 0; const view = h('div'), se = {}; el.append(slider(t('nannichi'), 0, 7, 1, day, v => +v ? t('nichi', { n: v }) : t('tojitsu'), v => { day = +v; u = 1; draw(); }).el, slider(t('sen'), 3, 5, .5, lv, v => t('bunno', { n: { 3: '1,000', 3.5: '3,000', 4: '1万', 4.5: '3万', 5: '10万' }[v] }), v => { lv = +v; u = 1; draw(); }).el, view);
    function draw() {
      const sg = SG[day], th = 10 ** -lv, g = svg(480, 230, { 'data-fit': 1, 'aria-label': t('aria') }); let mv = 0, sv = 0, ms = 0; const Q = EV.map(e => { const d = Math.hypot(e.x + e.z[day][0] * sg, e.y + e.z[day][1] * sg), p = pc(Math.max(0, d), Math.sqrt(sg * sg), 10) >= th, dan = e.D < 10; if (p) mv++; if (dan) p ? sv++ : ms++; return [p, dan]; }); Q.forEach(([p, dan], i) => { const x = 14 + i % 25 * 18.6, y = 10 + Math.floor(i / 25) * 26; g.append(s('rect', { x, y, width: 15, height: 20, rx: 3, class: p ? 'fa' : 'fs', opacity: p ? .9 : .22 })); if (dan) g.append(s('rect', { x: x - 1.5, y: y - 1.5, width: 18, height: 23, rx: 4, class: 'lnr', style: 'fill:none;stroke-width:3' })); });
      const fuel = mv * [16, 8, 4, 2.7, 2, 1.6, 1.3, 1.1][day]; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('yoketa'), t('kai', { n: mv })), rd(t('minogashi'), t('kai', { n: ms }), ms ? 'bad' : 'ok')), h('div', { class: 'read' }, rd(t('nenryou'), Math.round(fuel)), rd(t('gosa'), t('m', { n: sg.toLocaleString('en-US') }))), msg(t(ms ? 's_ms' : day === 0 ? 's_maniawanai' : mv > 40 ? 's_oosugi' : 's_yoi'))); view.dataset.v = [day, lv, mv, ms, Math.round(fuel)].join(); if (!u) return; if (ms === 0 && mv <= 15 && day >= 1) api.done(0); if (ms) api.done(1);
    }
    draw();
  });
})();
