/* 講座：しかると伸びる？ 平均への回帰 */
(() => {
  const { h, s, svg, txt, line, btn, slider, pick, rng } = window.CS;
  const read = (a, b) => h('div', { class: 'read' }, h('span', {}, a), h('b', {}, b));
  const gauss = r => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.2832 * r()), avg = a => a.reduce((x, y) => x + y, 0) / a.length, sg = (v, d = 0) => (v > 0 ? '+' : '') + (Math.abs(v) < .5 * 10 ** -d ? 0 : v).toFixed(d);

  /* 1. ほめる、しかる */
  window.CS.add('bmcoach', (el, t, api) => {
    const R = rng(5), N = 30, S = Array.from({ length: N }, () => 60 + gauss(R) * 7); let lk = 12, A, B, log = [], u = false; const view = h('div'), one = () => S.map(v => Math.max(5, Math.min(100, v + gauss(R) * lk))); const reset = () => { A = one(); B = null; log = []; }; reset();
    function draw() {
      const o = A.map((v, i) => [v, i]).sort((a, b) => a[0] - b[0]).map(x => x[1]), low = new Set(o.slice(0, 6)), hi = new Set(o.slice(-6)), g = svg(480, 236, { 'data-fit': 1, 'aria-label': t('aria') }), Y = v => 210 - (v - 10) / 90 * 180, dif = q => avg([...q].map(i => B[i] - A[i]));
      for (const v of [20, 40, 60, 80, 100]) g.append(line(60, Y(v), 440, Y(v), 'ln dash'), txt(52, Y(v) + 4, v, 'e s')); g.append(txt(130, 228, t('mae'), 'm s'), txt(370, 228, t('ato'), 'm s'));
      A.forEach((v, i) => { const c = low.has(i) ? 'r' : hi.has(i) ? 'b' : ''; if (B) g.append(line(130, Y(v), 370, Y(B[i]), c ? 'ln' + c : 'ln', c ? { 'stroke-width': 2 } : { opacity: .25 }), s('circle', { cx: 370, cy: Y(B[i]), r: 4, class: 'f' + (c || 's') })); g.append(s('circle', { cx: 130, cy: Y(v), r: 4, class: 'f' + (c || 's') })); });
      const L = B ? dif(low) : 0, H = B ? dif(hi) : 0; view.replaceChildren(g, h('div', { class: 'reads' }, read(t('shikaru'), B ? t('ten', { n: sg(L) }) : '-'), read(t('homeru'), B ? t('ten', { n: sg(H) }) : '-'), read(t('kaisu'), t('kai', { n: log.length }))), h('p', { class: 'msg' }, t(!B ? 's0' : lk === 0 ? 's_nashi' : log.length >= 5 ? 's_itsumo' : L > 3 && H < -3 ? 's_modoru' : 's_tama', { n: log.filter(Boolean).length, m: log.length })));
      if (u && log.length >= 5 && lk >= 8) api.done(0); if (u && B && lk === 0) api.done(1);
    }
    el.append(slider(t('un'), 0, 20, 1, lk, v => t('ten2', { n: v }), v => { u = true; lk = v; reset(); draw(); }).el, h('div', { class: 'row' }, btn(t('tesuto'), () => { u = true; if (B) A = one(); B = one(); const o = A.map((v, i) => [v, i]).sort((a, b) => a[0] - b[0]).map(x => x[1]), d = q => avg(q.map(i => B[i] - A[i])); log.push(d(o.slice(0, 6)) > 0 && d(o.slice(-6)) < 0); draw(); }, 'pri')), view); draw();
  });

  /* 2. 相関と、もどる量 */
  window.CS.add('bmline', (el, t, api) => {
    const R = rng(17), Q = Array.from({ length: 220 }, () => [gauss(R), gauss(R)]); let r = .5, u = false; const view = h('div');
    function draw() {
      const D = Q.map(([a, b]) => [a, r * a + Math.sqrt(1 - r * r) * b]), g = svg(480, 300, { 'data-fit': 1, 'aria-label': t('aria') }), X = v => 240 + v * 44, Y = v => 146 - v * 44, top = D.filter(p => p[0] >= 1.28), m = [avg(top.map(p => p[0])), avg(top.map(p => p[1]))]; g.append(line(110, 146, 370, 146, 'ln dash'), line(240, 16, 240, 276, 'ln dash'));
      for (const p of D) if (Math.abs(p[0]) < 2.9 && Math.abs(p[1]) < 2.9) g.append(s('circle', { cx: X(p[0]), cy: Y(p[1]), r: 3, class: p[0] >= 1.28 ? 'fr' : 'fs' }));
      g.append(line(X(-2.8), Y(-2.8), X(2.8), Y(2.8), 'ln', { 'stroke-width': 1.5 }), line(X(-2.8), Y(-2.8 * r), X(2.8), Y(2.8 * r), 'lna', { 'stroke-width': 3 }), txt(376, 150, t('yoko'), 's'), txt(240, 296, t('tate'), 'm s')); g.append(line(X(m[0]), Y(m[0]), X(m[0]), Y(m[1]), 'lnb', { 'stroke-width': 3 }));
      view.replaceChildren(g, h('div', { class: 'reads' }, read(t('ikkai'), t('ten', { n: (60 + m[0] * 10).toFixed(0) })), read(t('nikai'), t('ten', { n: (60 + m[1] * 10).toFixed(0) })), read(t('modori'), t('pc', { n: Math.round((1 - r) * 100) }))), h('p', { class: 'msg' }, t(r >= .99 ? 's_1' : r <= .02 ? 's_0' : r >= .7 ? 's_tsuyoi' : 's_mid')));
      if (u && r >= .99) api.done(0); if (u && r <= .02) api.done(1);
    }
    el.append(slider(t('sokan'), 0, 1, .05, r, v => v.toFixed(2), v => { u = true; r = v; draw(); }).el, view); draw();
  });

  /* 3. カメラは、効いたのか */
  window.CS.add('bmtrial', (el, t, api) => {
    let e = 0, z = 'ab', seed = 3, res = null, u = false; const view = h('div'), pois = (r, l) => { let k = 0, p = Math.exp(-l), q = r(); while (q > p) { k++; q *= r(); } return k; };
    function run() { const R = rng(seed * 7 + 1), L = Array.from({ length: 3000 }, () => 1.5 * (-Math.log(1 - R()) - Math.log(1 - R())) / 1), A = L.map(l => pois(R, l)), id = A.map((a, i) => [a + R() * .5, i]).sort((x, y) => y[0] - x[0]).slice(0, 400).map(x => x[1]), T = [], C = []; id.forEach(i => (z === 'ab' || R() < .5 ? T : C).push(i)); const f = (q, k) => [avg(q.map(i => A[i])), avg(q.map(i => pois(R, L[i] * k)))]; res = { T: f(T, 1 - e / 100), C: C.length ? f(C, 1) : null }; }
    function draw() {
      const g = svg(480, res && res.C ? 176 : 100, { 'data-fit': 1, 'aria-label': t('aria') }); let miru = 0;
      if (res) { const row = (y, lab, [a, b], c) => { g.append(txt(10, y, lab, 's b')); [[t('mae'), a, 'fs'], [t('ato'), b, c]].forEach(([n, v, k], i) => g.append(txt(66, y + 20 + i * 24, n, 'e s'), s('rect', { x: 74, y: y + 7 + i * 24, width: v * 42, height: 17, rx: 3, class: k }), txt(80 + v * 42, y + 20 + i * 24, t('ken', { n: v.toFixed(1) }), 's'))); }; row(20, t('ari'), res.T, 'fa'); if (res.C) row(98, t('nasi'), res.C, 'fb'); miru = z === 'ab' ? 1 - res.T[1] / res.T[0] : 1 - res.T[1] / res.C[1]; } else g.append(txt(240, 54, t('mada'), 'm s'));
      view.replaceChildren(g, h('div', { class: 'reads' }, read(t('mieru'), res ? t('pc', { n: Math.round(miru * 100) || 0 }) : '-'), read(t('hontou'), t('pc', { n: e }))), h('p', { class: 'msg' }, t(!res ? 's0' : z === 'ab' ? (e === 0 ? 's_uso' : 's_ookii') : Math.abs(miru * 100 - e) <= 8 ? 's_ok' : 's_yure')));
      if (u && res && z === 'ab' && e === 0) api.done(0); if (u && res && z === 'ku' && e >= 10 && Math.abs(miru * 100 - e) <= 8) api.done(1);
    }
    el.append(slider(t('kouka'), 0, 50, 5, e, v => t('pc', { n: v }), v => { u = true; e = v; res = null; draw(); }).el, pick([['ab', t('ab')], ['ku', t('ku')]], z, v => { u = true; z = v; res = null; draw(); }).el, h('div', { class: 'row' }, btn(t('tsukeru'), () => { u = true; seed++; run(); draw(); }, 'pri')), view); draw();
  });
})();
