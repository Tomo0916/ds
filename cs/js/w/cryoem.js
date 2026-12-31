/* 技術の紹介「10万枚の、ぼやけた写真」 */
(() => {
  const { add, h, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, m);
  const N = 28, K = 5, Z = N * N, gs = seed => { const r = rng(seed); return () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.28319 * r()); };
  const nrm = a => { let m = 0, q = 0; for (const v of a) m += v; m /= Z; for (const v of a) q += (v - m) ** 2; q = Math.sqrt(q / Z) + 1e-12; return Float32Array.from(a, v => (v - m) / q); }, mk = f => { const a = new Float32Array(Z); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) a[y * N + x] = f(x - 13.5, y - 13.5); return nrm(a); }, cor = (a, b) => { const p = nrm(a), q = nrm(b); let c = 0; for (let i = 0; i < Z; i++) c += p[i] * q[i]; return c / Z; };
  const MOL = mk((x, y) => { const d = Math.hypot(x, y), a = Math.atan2(y, x); let v = Math.exp(-(((d - 6) / 1.6) ** 2)) * (.75 + .45 * Math.cos(4 * a)); [[7, -7, 1], [-8, 5, .7]].forEach(([p, q, k]) => { v += k * Math.exp(-((x - p) ** 2 + (y - q) ** 2) / 3.4); }); return v; });
  const FACE = mk((x, y) => { const d = Math.hypot(x, y); return (d < 10.6 && d > 8.6) || Math.hypot(x + 3.6, y + 3) < 1.8 || Math.hypot(x - 3.6, y + 3) < 1.8 || (y > 1.5 && Math.hypot(x, y + .5) > 4 && Math.hypot(x, y + .5) < 5.9) ? 1 : 0; });
  const shift = (a, dx, dy) => { const o = new Float32Array(Z); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) o[y * N + x] = a[((y + dy + N) % N) * N + (x + dx + N) % N]; return o; };
  // 見本 R に、いちばん似るまでずらす
  const fit = (I, R) => { let b = -1e9, bx = 0, by = 0; for (let dy = -K; dy <= K; dy++) for (let dx = -K; dx <= K; dx++) { let c = 0; for (let y = 0; y < N; y++) { const q = ((y + dy + N) % N) * N, p = y * N; for (let x = 0; x < N; x++) c += R[p + x] * I[q + (x + dx + N) % N]; } if (c > b) { b = c; bx = dx; by = dy; } } return [bx, by]; };
  const show = (a, l, al) => { const c = h('canvas', { width: N, height: N, role: 'img', 'aria-label': al, style: 'width:100%;aspect-ratio:1;image-rendering:pixelated;border-radius:8px;display:block' }), x = c.getContext && c.getContext('2d'); if (x && x.createImageData) { const z = nrm(a), d = x.createImageData(N, N); for (let i = 0; i < Z; i++) { const v = Math.max(0, Math.min(255, 118 + z[i] * 46)); d.data[4 * i] = d.data[4 * i + 1] = d.data[4 * i + 2] = v; d.data[4 * i + 3] = 255; } x.putImageData(d, 0, 0); } return h('div', { style: 'flex:1 1 0;min-width:0' }, c, h('div', { style: 'font-size:12.5px;color:var(--sub);margin-top:4px;text-align:center' }, l)); }, duo = (...a) => h('div', { style: 'display:flex;gap:12px;max-width:440px;margin:4px auto 8px' }, ...a);
  const NS = [1, 4, 16, 64, 256, 1024];

  add('ceavg', (el, t, api) => {
    let i = 0, u = 0; const view = h('div'), se = {}, sd = 4; el.append(slider(t('maisu'), 0, 5, 1, i, v => t('mai', { n: NS[v].toLocaleString('en-US') }), v => { i = +v; u = 1; draw(); }).el, view);
    function draw() {
      const n = NS[i], g = gs(7), S = new Float64Array(Z); let one = null; for (let k = 0; k < n; k++) { const I = Float32Array.from(MOL, v => v + sd * g()); if (!k) one = I; for (let q = 0; q < Z; q++) S[q] += I[q] / n; } const c = cor(S, MOL), ns = sd / Math.sqrt(n); se[i] = 1; view.replaceChildren(duo(show(one, t('ichi'), t('ichi')), show(S, t('heikin', { n: n.toLocaleString('en-US') }), t('aria'))), h('div', { class: 'read' }, rd(t('zatu'), ns.toFixed(ns < 1 ? 2 : 1), ns < .5 ? 'ok' : ''), rd(t('niteru'), Math.round(c * 100) + '%')), msg(t(n === 1 ? 's_1' : c < .8 ? 's_mada' : 's_mieta', { n }))); view.dataset.v = [n, ns.toFixed(3), c.toFixed(2)].join(); if (!u) return; if (c >= .9) api.done(0); if (se[1] && se[2]) api.done(1);
    }
    draw();
  });

  add('cealign', (el, t, api) => {
    let r = 0, u = 0, IM = null, T = null, A = null; const view = h('div'), M = 260, init = () => { const g = gs(21), q = rng(5); T = []; IM = Array.from({ length: M }, () => { const dx = Math.floor(q() * 9) - 4, dy = Math.floor(q() * 9) - 4; T.push([dx, dy]); const s = shift(MOL, dx, dy); return s.map(v => v + 4 * g()); }); A = avg(IM.map(() => [0, 0])); r = 0; }, avg = D => { const S = new Float32Array(Z); IM.forEach((I, k) => { const J = shift(I, ...D[k]); for (let i = 0; i < Z; i++) S[i] += J[i] / M; }); return S; }; el.append(view);
    const best = a => { let b = -1; for (let dy = -K; dy <= K; dy++) for (let dx = -K; dx <= K; dx++) b = Math.max(b, cor(shift(a, dx, dy), MOL)); return b; };
    function draw() {
      const c = best(A); view.replaceChildren(duo(show(IM[r % M], t('ichi'), t('ichi')), show(A, r ? t('mawari', { n: r }) : t('sonomama'), t('aria'))), h('div', { class: 'row' }, btn(t('awaseru'), () => { u = 1; if (r < 12) { const R = nrm(A); A = avg(IM.map(I => fit(I, R))); r++; } draw(); }, 'pri'), btn(t('modosu'), () => { u = 1; init(); draw(); })), h('div', { class: 'read' }, rd(t('kai'), t('nkai', { n: r })), rd(t('niteru'), Math.round(c * 100) + '%', c > .9 ? 'ok' : '')), msg(t(!r ? 's0' : c > .9 ? 's_dekita' : 's_tochu', { n: r }))); view.dataset.v = [r, c.toFixed(3)].join(); if (!u) return; if (r === 1) api.done(0); if (c > .9) api.done(1);
    }
    init(); draw();
  });

  add('cenoise', (el, t, api) => {
    let md = 'a', n = 0, S, g, u = 0; const view = h('div'), init = () => { n = 0; g = gs(99); S = [new Float32Array(Z), new Float32Array(Z)]; }; el.append(pick([['a', t('awase')], ['b', t('nashi')], ['c', t('betsu')]], 'a', v => { md = v; u = 1; init(); draw(); }).el, view);
    const more = () => { for (let k = 0; k < 100; k++) { const I = Float32Array.from({ length: Z }, g), s = S[k & 1]; if (md === 'b' || (md === 'c' && n < 2)) { for (let i = 0; i < Z; i++) s[i] += I[i]; } else { const J = shift(I, ...fit(I, md === 'a' ? FACE : s)); for (let i = 0; i < Z; i++) s[i] += J[i]; } n++; } };
    function draw() {
      const A = S[0].map((v, i) => v + S[1][i]), c = n ? cor(A, FACE) : 0, hh = n ? cor(S[0], S[1]) : 0; view.replaceChildren(duo(show(n ? S[0] : new Float32Array(Z), t('kumi1'), t('kumi1')), show(n ? S[1] : new Float32Array(Z), t('kumi2'), t('kumi2')), show(FACE, t('mihon'), t('mihon'))), h('div', { class: 'row' }, btn(t('tasu'), () => { u = 1; if (n < 1000) more(); draw(); }, 'pri'), btn(t('modosu'), () => { u = 1; init(); draw(); })), h('div', { class: 'read' }, rd(t('tukatta'), t('mai', { n: n.toLocaleString('en-US') })), rd(t('kao'), Math.round(c * 100) + '%', c > .6 ? 'bad' : ''), rd(t('kumidou'), Math.round(hh * 100) + '%')), msg(t(!n ? 's0' : md === 'a' ? (c > .6 ? 's_kao' : 's_deteru') : md === 'b' ? 's_nashi' : 's_betsu'))); view.dataset.v = [md, n, c.toFixed(2), hh.toFixed(2)].join(); if (!u) return; if (md === 'a' && c > .7) api.done(0); if (md === 'c' && n >= 300) api.done(1);
    }
    init(); draw();
  });
})();
