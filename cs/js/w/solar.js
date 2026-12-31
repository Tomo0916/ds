/* 技術の紹介「太陽光パネルの頭脳」 */
(() => {
  const { add, h, s, svg, txt, line, path, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, m);
  /* 60枚のセルを、20枚ずつ3つの区画に。単純化したダイオードの式。迂回路は -0.5V */
  const n = 1.1, I0 = 5e-10, kq = 1.380649e-23 / 1.602e-19;
  const seg = (I, sun, T = 25) => { const V = kq * (T + 273.15), L = 10 * sun * (1 + .0005 * (T - 25)), i0 = I0 * ((T + 273.15) / 298.15) ** 3 * Math.exp(1.12 / kq / n * (1 / 298.15 - 1 / (T + 273.15))); return I >= L ? -.5 : Math.max(-.5, 20 * n * V * Math.log((L - I) / i0 + 1) - I * .1); };
  const curve = (S, T) => { const P = []; for (let k = 0; k <= 1010; k++) { const I = k / 100, V = S.reduce((q, x) => q + seg(I, x, T), 0); if (V > 0) P.push([V, I, V * I]); else break; } return P.reverse(); };
  const at = (P, V) => { if (V <= P[0][0]) return [V, P[0][1], V * P[0][1]]; if (V >= P[P.length - 1][0]) return [V, 0, 0]; let i = P.findIndex(p => p[0] >= V); const a = P[i - 1], b = P[i], f = (V - a[0]) / (b[0] - a[0] || 1), I = a[1] + (b[1] - a[1]) * f; return [V, I, V * I]; };
  const top = P => P.reduce((a, b) => b[2] > a[2] ? b : a);
  const X = V => 44 + V / 45 * 424;
  const axes = (t, hh, mx, un) => { const g = svg(480, hh, { 'data-fit': 1, 'aria-label': t('aria') }); g.append(line(44, hh - 34, 470, hh - 34, 'ln'), line(44, 18, 44, hh - 34, 'ln')); [0, 10, 20, 30, 40].forEach(v => g.append(txt(X(v), hh - 18, String(v), 'm s'))); g.append(txt(470, hh - 3, t('den'), 'e s'), txt(4, 12, un, 's')); return g; };
  const PY = p => 176 - p / 340 * 150, draw2 = (P, k = 2, f = PY) => { let d = `M${X(0)} ${f(k === 2 ? 0 : P[0][1])}`; P.forEach((p, i) => { if (i % 6 === 0 || i === P.length - 1) d += 'L' + X(p[0]).toFixed(1) + ' ' + f(p[k]).toFixed(1); }); return d; };

  add('solvi', (el, t, api) => {
    let V = 15, sun = 100, T = 25; const view = h('div'), hit = {}; el.append(slider(t('v'), 0, 42, 1, V, v => t('volt', { n: v }), v => { V = +v; draw(1); }).el, slider(t('hi'), 20, 100, 10, sun, v => v + '%', v => { sun = +v; draw(1); }).el, slider(t('ondo'), 0, 75, 5, T, v => v + '℃', v => { T = +v; draw(1); }).el, view);
    function draw(u) {
      const P = curve([1, 1, 1].map(x => x * sun / 100), T), a = at(P, V), b = top(P), g = axes(t, 210, 340, t('w')); [100, 200, 300].forEach(w => g.append(line(44, PY(w), 470, PY(w), 'ln dash'), txt(40, PY(w) + 4, String(w), 'e s'))); g.append(path(draw2(P), 'lnb', { 'stroke-width': 2.5 }), line(X(V), PY(a[2]), X(V), 176, 'lna'), s('circle', { cx: X(V), cy: PY(a[2]), r: 7, class: 'fa' })); const r = a[2] / b[2]; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('denryu'), t('amp', { n: a[1].toFixed(1) })), rd(t('denryoku'), t('wat', { n: Math.round(a[2]) }), r > .985 ? 'ok' : ''), rd(t('ritu'), Math.round(r * 100) + '%', r > .985 ? 'ok' : r < .8 ? 'bad' : '')), msg(t(r > .985 ? 's_top' : V < b[0] ? 's_hidari' : 's_migi'))); view.dataset.v = [Math.round(a[2]), b[0].toFixed(1), Math.round(b[2])].join(); if (!u) return; if (r > .985) { if (sun === 100 && T === 25) api.done(0); hit[sun + '/' + T] = 1; if (T >= 60) api.done(1); }
    }
    draw();
  });

  const SH = { nasi: [1, 1, 1], usui: [1, 1, .6], koi: [1, 1, .3], dan: [1, .6, .3] };
  add('solclimb', (el, t, api) => {
    /* 山登り法：少し動かして、増えたら同じ向き、減ったら逆 */
    let sh = 'nasi', step = 2, V, dir, last, H, tm = 0; const view = h('div'); el.append(h('div', { class: 'row' }, pick(Object.keys(SH).map(k => [k, t(k)]), sh, v => { sh = v; reset(); }).el), h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('haba')), pick([[.5, '0.5V'], [2, '2V'], [5, '5V']], step, v => { step = +v; reset(); }).el), h('div', { class: 'row' }, btn(t('iti'), () => go(1)), btn(t('juu'), () => go(10)), btn(t('hajime'), reset), btn(t('zenbu'), scan)), view);
    let P, sc; function reset() { P = curve(SH[sh], 25); V = 39; dir = -1; last = at(P, V)[2]; H = [last]; sc = 0; draw(); }
    function go(k) { for (let i = 0; i < k; i++) { V = Math.max(1, Math.min(43, V + dir * step)); const p = at(P, V)[2]; if (p < last) dir = -dir; last = p; H.push(p); } draw(1); }
    function scan() { let b = 1; for (let v = 1; v <= 42; v++) if (at(P, v)[2] > at(P, b)[2]) b = v; H = [...Array(42)].map((_, i) => at(P, 42 - i)[2]); V = b; last = at(P, b)[2]; H.push(last); dir = 1; sc = 1; draw(1); }
    function draw(u) {
      const b = top(P), g = axes(t, 210, 340, t('w')); [100, 200, 300].forEach(w => g.append(line(44, PY(w), 470, PY(w), 'ln dash'), txt(40, PY(w) + 4, String(w), 'e s'))); g.append(path(draw2(P), 'lnb', { 'stroke-width': 2.5 }), line(X(b[0]), 24, X(b[0]), 176, 'lng dash'), txt(X(b[0]), 14, t('ichi'), 'm s'), s('circle', { cx: X(V), cy: PY(last), r: 8, class: 'fa' }));
      const m = H.slice(-10).reduce((a, x) => a + x, 0) / Math.min(10, H.length), r = (sc ? last : m) / b[2], N = H.length - 1, fk = r < .9 && Math.abs(V - b[0]) > 8; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kaisu'), t('kai', { n: N })), rd(t('ima'), t('wat', { n: Math.round(last) })), rd(t(sc ? 'wari' : 'heikin'), Math.round(r * 100) + '%', N >= 10 ? r > .97 ? 'ok' : r < .85 ? 'bad' : '' : '')), msg(t(sc ? 's_scan' : N < 10 ? 's_mada' : fk ? 's_nise' : r > .985 ? 's_ok' : 's_yure'))); view.dataset.v = [sh, step, N, V.toFixed(1), Math.round(last), r.toFixed(3)].join(); if (!u) return; if (sh === 'nasi' && N >= 20 && r > .97) api.done(0); if (N >= 20 && !sc && fk) api.done(1); if (sc && sh !== 'nasi') api.done(2);
    }
    reset();
  });

  add('solbypass', (el, t, api) => {
    /* 1つの区画に影。迂回路あり・なし */
    let ks = 100, by = 1; const view = h('div'), seen = {}; el.append(slider(t('kage'), 0, 90, 10, 0, v => v + '%', v => { ks = 100 - v; draw(1); }).el, h('div', { class: 'row' }, pick([[1, t('ari')], [0, t('nai')]], 1, v => { by = +v; draw(1); }).el), view); ks = 100;
    function draw(u) {
      const S = [1, 1, ks / 100], P = curve(S, 25); let b = top(P); if (!by) { b = [0, 0, 0]; for (let I = 0; I < 10 * ks / 100; I += .01) { const v = seg(I, 1) * 2 + seg(I, ks / 100); if (v * I > b[2]) b = [v, I, v * I]; } } const pass = by && b[1] >= 10 * ks / 100 - .001, g = svg(480, 172, { 'data-fit': 1, 'aria-label': t('aria') }); [0, 1, 2].forEach(i => { const x = 24 + i * 150, dark = i === 2; g.append(s('rect', { x, y: 60, width: 132, height: 84, rx: 6, class: 'bxb' })); for (let c = 1; c < 5; c++) g.append(line(x + c * 26.4, 60, x + c * 26.4, 144, 'ln')); for (let r = 1; r < 4; r++) g.append(line(x, 60 + r * 21, x + 132, 60 + r * 21, 'ln')); if (dark && ks < 100) g.append(s('rect', { x, y: 60, width: 132, height: 84, rx: 6, class: 'fk', style: `opacity:${(.75 * (100 - ks) / 100).toFixed(2)}` })); g.append(txt(x + 66, 164, t('ku') + 'ABC'[i], 'm s')); if (by) { const on = dark && pass; g.append(path(`M${x + 8} 60V34H${x + 124}V60`, on ? 'lna' : 'ln', { fill: 'none', 'stroke-width': on ? 4 : 1.5 })); if (dark && pass) g.append(txt(x + 66, 24, t('ukai'), 'm b')); } });
      const full = 307, w = Math.round(b[2]); view.replaceChildren(g, h('div', { class: 'read' }, rd(t('nagare'), t('amp', { n: b[1].toFixed(1) })), rd(t('denryoku'), t('wat', { n: w }), w < 160 ? 'bad' : 'ok'), rd(t('heru'), Math.round(100 - b[2] / full * 100) + '%')), msg(t(ks === 100 ? 's_hare' : pass ? 's_ukai' : by ? 's_osoi' : 's_nai'))); view.dataset.v = [ks, by, w, pass].join(); if (!u) return; if (!by && ks <= 30) api.done(0); if (pass) api.done(1);
    }
    draw();
  });
})();
