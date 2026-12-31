/* 技術の紹介「雨雲レーダー」 */
(() => {
  const { add, h, s, svg, txt, line, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = (m, c) => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, c ? h('b', { class: c }, m) : m);
  const gs = r => { let x = 0; for (let i = 0; i < 12; i++) x += r(); return x - 6; };

  add('chirpecho', (el, t, api) => {
    /* 1点＝0.5km。雨は60kmと65km。返ってくる強さは、送る強さ一定 */
    let L = 4, ch = false; const N = 240, D = [120, 130], view = h('div'); el.append(slider(t('len'), 2, 60, 2, L, v => t('km', { n: v / 2 }), v => { L = +v; draw(1); }).el, h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('kind')), pick([['0', t('k0')], ['1', t('k1')]], '0', v => { ch = v === '1'; draw(1); }).el), view);
    function draw(u) {
      const f = i => ch ? Math.cos(Math.PI * (.08 * i + .42 * i * i / L)) : 1, S = [...Array(L)].map((_, i) => f(i)), r = rng(12), R = [...Array(N)].map((_, i) => gs(r) * .75 + D.reduce((a, d) => a + (i >= d && i < d + L ? S[i - d] : 0), 0)), en = Math.sqrt(S.reduce((a, x) => a + x * x, 0)), C = [...Array(N - L)].map((_, i) => Math.max(0, S.reduce((a, x, k) => a + x * R[i + k], 0) / en));
      const mx = Math.max(...C), pk = C.map((v, i) => [v, i]).filter(([v, i]) => v > .55 * mx && C.slice(Math.max(0, i - 3), i + 4).every(q => q <= v)).map(x => x[1]), near = d => pk.some(p => Math.abs(p - d) <= 1), hit = near(D[0]) && near(D[1]), fa = pk.filter(p => D.every(d => Math.abs(p - d) > 1)).length, ok = hit && !fa;
      const g = svg(480, 236, { 'data-fit': 1, 'aria-label': t('aria', { n: pk.length }) }), X = i => 14 + i * 1.9, wave = (A, y, m, c) => s('path', { d: 'M' + A.map((v, i) => `${X(i).toFixed(1)} ${(y - v * m).toFixed(1)}`).join('L'), class: 'ln ' + c, style: 'fill:none;stroke-width:1.6' }); g.append(txt(4, 14, t('w0'), 's'), wave([0, ...S.map(v => v), 0], 46, 16, 'lna'), txt(4, 82, t('w1'), 's'), wave(R, 124, 12, 'ln'), txt(4, 160, t('w2'), 's'), wave(C, 214, 44 / mx, ok ? 'lng' : 'lnb')); D.forEach(d => g.append(s('line', { x1: X(d), y1: 166, x2: X(d), y2: 216, class: 'ln lnr dash' }))); [0, 30, 60, 90].forEach(k => g.append(txt(X(k * 2), 231, k + ' km', (k ? 'm' : '') + ' s')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('found'), t('n', { n: pk.length }), ok ? 'ok' : 'ng')), msg(t(ok ? 's3' : ch ? 's4' : L <= 8 ? 's0' : 's1'), ok ? 'ok' : 'ng')); if (!u) return; if (!ch && L >= 20 && !ok) api.done(0); if (ch && ok) api.done(1);
    }
    draw();
  });

  add('prfdilemma', (el, t, api) => {
    /* 波長5.6cm。雲は200km先、風は毎秒40m */
    const LAM = .056, C = 3e8, V = 40, DS = 210; let f = 600, two = false; const view = h('div'), sl = slider(t('prf'), 300, 3000, 50, f, v => t('per', { n: v }), v => { f = +v; draw(1); }); el.append(sl.el, h('div', { class: 'row' }, pick([['0', t('m0')], ['1', t('m1')]], '0', v => { two = v === '1'; draw(1); }).el), view);
    function draw(u) {
      const R = C / (2 * f) / 1000, vm = LAM * f / 4, fold = (v, m) => ((v + m) % (2 * m) + 2 * m) % (2 * m) - m, mv = fold(V, vm), md = DS % R, okD = R > DS, okV = vm > V, f2 = f * 5 / 6, vm2 = LAM * f2 / 4, mv2 = fold(V, vm2), R2 = C / (2 * f2) / 1000; const g = svg(480, 172, { 'data-fit': 1, 'aria-label': t('aria') });
      if (!two) { const X = k => 100 + k / 520 * 370, Y = v => 100 + v / 90 * 370; g.append(txt(92, 40, t('ds'), 'e s'), s('rect', { x: 100, y: 22, width: X(Math.min(R, 520)) - 100, height: 28, class: okD ? 'bxg' : 'bxr' }), s('circle', { cx: X(DS), cy: 36, r: 7, class: 'fb' }), txt(X(DS), 14, DS + ' km', 'm s'), txt(92, 114, t('ve'), 'e s'), s('rect', { x: 100, y: 96, width: Y(Math.min(vm, 90)) - 100, height: 28, class: okV ? 'bxg' : 'bxr' }), s('circle', { cx: Y(V), cy: 110, r: 7, class: 'fa' }), txt(Y(V), 88, '40 m/s', 'm s'), txt(100, 156, t('cap'), 's')); }
      else { const X = v => 240 + v * 3.3, row = (y, m, v, c, lab) => { g.append(txt(4, y - 14, lab, 's'), line(20, y, 460, y, 'ln')); for (let k = -6; k <= 6; k++) { const q = v + 2 * m * k; if (Math.abs(q) < Math.min(66, 5 * vm)) g.append(s('circle', { cx: X(q), cy: y, r: Math.abs(q - V) < .01 ? 9 : 5, class: Math.abs(q - V) < .01 ? 'fg' : c })); } }; row(44, vm, mv, 'fa', t('r1', { n: f })); row(104, vm2, mv2, 'fb', t('r2', { n: Math.round(f2) })); g.append(s('line', { x1: X(V), y1: 30, x2: X(V), y2: 128, class: 'ln lng dash' })); [-60, -40, -20, 0, 20, 40, 60].forEach(v => g.append(txt(X(v), 146, v, 'm s'))); g.append(txt(240, 166, t('ax'), 'm s')); }
      const uniq = two ? 5 * 2 * vm / 2 : vm, good2 = two && okD && uniq > V; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('md'), Math.round(okD ? DS : md) + ' km', okD ? 'ok' : 'ng'), rd(t('mv'), (good2 || okV ? V : mv).toFixed(0) + ' m/s', good2 || okV ? 'ok' : 'ng')), msg(t(two ? (good2 ? 's4' : 's5') : okD && !okV ? 's0' : okV && !okD ? 's1' : 's2'), good2 ? 'ok' : '')); if (!u) return; if (!two && okD) seen.a = 1; if (!two && okV) seen.b = 1; if (seen.a && seen.b) api.done(0); if (good2) api.done(1);
    }
    const seen = {}; draw();
  });

  add('nowflow', (el, t, api) => {
    /* 40×22マス。5分で(2,-0.4)動く。新しい雲が生まれ、古い雲が弱る */
    const W = 40, H = 22, B = (() => { const r = rng(23); return [...Array(13)].map((_, i) => ({ x: i < 6 ? 3 + r() * 16 : 14 + r() * 22, y: 4 + r() * 14, w: 1.6 + r() * 1.6, a: .7 + r() * .6, b: i < 6 ? -99 : 8 + r() * 34, d: i < 6 ? 14 + r() * 40 : 200 })); })(), rain = (T, g) => [...Array(W * H)].map((_, i) => { const x = i % W, y = i / W | 0; let v = 0; for (const c of B) { if (T < c.b) continue; const age = c.b < 0 ? 1 : Math.min(1, (T - c.b) / 15), k = T > c.d ? Math.max(0, 1 - (T - c.d) / 25) : 1, tt = Math.max(0, c.b), cx = c.x + (T - tt) * .4, cy = c.y - (T - tt) * .08; v += c.a * age * k * Math.exp(-((x - cx) ** 2 + (y - cy) ** 2) / 2 / c.w ** 2); } return v; }); let T = 5, flow = false, seen = {}; const base = rain(0), view = h('div');
    el.append(slider(t('mins'), 5, 60, 5, T, v => t('min', { n: v }), v => { T = +v; draw(1); }).el, h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('how')), pick([['0', t('h0')], ['1', t('h1')]], '0', v => { flow = v === '1'; draw(1); }).el), view);
    const at = (F, x, y) => { const a = Math.round(x), b = Math.round(y); return a < 0 || b < 0 || a >= W || b >= H ? 0 : F[b * W + a]; }, sc = (P, R) => { let a = 0, o = 0; P.forEach((p, i) => { const q = p > .3, z = R[i] > .3; a += q && z; o += q || z; }); return o ? a / o : 0; };
    function draw(u) {
      const mk = fl => base.map((_, i) => at(base, i % W - (fl ? T * .4 : 0), (i / W | 0) + (fl ? T * .08 : 0))), P = mk(flow), R = rain(T), q = sc(P, R), o = sc(mk(!flow), R), g = svg(480, 164, { 'data-fit': 1, 'aria-label': t('aria', { n: Math.round(q * 100) }), 'shape-rendering': 'crispEdges' }); [[P, 4, t('pr')], [R, 246, t('re')]].forEach(([F, x0, n]) => { g.append(txt(x0, 14, n, 's'), s('rect', { x: x0, y: 22, width: 230, height: 127, class: 'bx' })); F.forEach((v, i) => { if (v > .3) g.append(s('rect', { x: x0 + (i % W) * 5.75, y: 22 + (i / W | 0) * 5.75, width: 5.75, height: 5.75, class: v > .8 ? 'fa' : 'fb', opacity: v > .8 ? 1 : v > .5 ? 1 : .55 })); }); });
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('sc'), Math.round(q * 100) + '%', q > .5 ? 'ok' : 'ng')), msg(t(flow ? (q > .5 ? 's1' : 's2') : 's0'))); if (!u) return; seen[(flow ? 'f' : 'p') + T] = 1; if (seen['f' + T] && seen['p' + T] && T >= 15 && T <= 30) api.done(0); if (flow && q < .4) api.done(1);
    }
    draw();
  });
})();
