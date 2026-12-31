/* 技術の紹介「重力波」 */
(() => {
  const { add, h, s, svg, txt, line, path, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, m);
  const gau = r => Math.sqrt(-2 * Math.log(r() + 1e-12)) * Math.cos(6.2832 * r()), F = n => n.toLocaleString('en-US');
  // 2つの同じ重さ m（太陽の何倍か）の天体が近づくときの、ゆれの速さ。最後は 10000/合計 Hz あたりで合体
  const SUN = 4.925e-6, MC = m => m * 2 ** -.2 * SUN, freq = (m, tau) => Math.pow(5 / (256 * tau), .375) * Math.pow(MC(m), -.625) / Math.PI, tauOf = (m, f) => 5 / 256 * Math.pow(Math.PI * f, -8 / 3) * Math.pow(MC(m), -5 / 3);
  // 秒 → 波。tc で合体し、そのあと急に静まる
  const wave = (m, tc, dt, n) => { const fe = 10000 / (2 * m), te = tauOf(m, fe), W = new Float32Array(n), phc = tau => -2 * Math.pow(tau / (5 * MC(m)), .625); for (let i = 0; i < n; i++) { const x = i * dt, tau = tc - x; if (tau > te) { const f = freq(m, tau); W[i] = f < 30 ? 0 : Math.pow(f / fe, 2 / 3) * Math.cos(phc(tau)); } else { const a = te - tau; W[i] = Math.exp(-a * fe * 1.6) * Math.cos(phc(te) + 6.2832 * fe * 1.35 * a); } } return W; };
  let ac = null, cur = null; const sound = m => { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ac = ac || new A(); if (ac.state === 'suspended') ac.resume(); if (cur) try { cur.stop(); } catch (e) { /* もう止まっている */ } const sr = 16000, n = Math.floor(sr * 1.7), W = wave(m, 1.5, 1 / sr, n), b = ac.createBuffer(1, n, sr), D = b.getChannelData(0); for (let i = 0; i < n; i++) D[i] = W[i] * .5 * Math.min(1, i / 800); cur = ac.createBufferSource(); cur.buffer = b; cur.playbackRate.value = 1; cur.connect(ac.destination); cur.start(); };
  const poly = (W, X, Y, st, w) => { let d = ''; for (let i = 0; i < W.length; i++) d += (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(W[i]).toFixed(1); return path(d, st, { style: `fill:none;stroke-width:${w || 1.6}` }); };

  add('gwchirp', (el, t, api) => {
    let m = 33, u = 0; const view = h('div'), se = {}; el.append(slider(t('omosa'), 5, 60, 1, m, v => t('bai', { n: v }), v => { m = +v; u = 1; draw(); }).el, view);
    function draw() {
      const n = 900, W = wave(m, .86, 1 / 900, n), g = svg(480, 170, { 'data-fit': 1, 'aria-label': t('aria') }), X = i => 12 + i / n * 456; g.append(line(12, 80, 468, 80, 'ln'), poly(W, X, v => 80 - v * 58, 'lna', 1.8)); [0, .25, .5, .75, 1].forEach(q => g.append(line(12 + q * 456, 146, 12 + q * 456, 151, 'ln'), txt(12 + q * 456, 165, t('byo', { n: q }), q === 0 ? 's' : q === 1 ? 'e s' : 'm s'))); g.append(line(12, 146, 468, 146, 'ln')); const T = tauOf(m, 35), fe = 10000 / (2 * m);
      view.replaceChildren(g, h('div', { class: 'row' }, btn(t('kiku'), () => sound(m), 'pri')), h('div', { class: 'read' }, rd(t('nagasa'), t('byo', { n: T.toFixed(2) })), rd(t('saigo'), t('hz', { n: Math.round(fe) }))), msg(t(m <= 12 ? 's_karui' : m >= 45 ? 's_omoi' : 's_naka'))); view.dataset.v = [m, T.toFixed(2), Math.round(fe)].join(); if (!u) return; if (m <= 12) api.done(0); if (m >= 45) api.done(1);
    }
    draw();
  });

  const MS = [8, 12, 17, 24, 33, 45, 60], DT = 1 / 800, NN = 1600, TL = MS.map(m => { const L = 480, W = wave(m, .52, DT, L); let q = 0; W.forEach(v => { q += v * v; }); q = Math.sqrt(q); return W.map(v => v / q); });
  add('gwfit', (el, t, api) => {
    let k = 1, amp = 1, u = 0; const view = h('div'), r = rng(14), no = Float32Array.from({ length: NN }, () => gau(r)), at = 930, true_ = 4; el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('naka')), pick([[1, t('aru')], [0, t('nai')]], amp, v => { amp = +v; u = 1; draw(); }).el), slider(t('mihon'), 0, 6, 1, k, v => t('bai', { n: MS[v] }), v => { k = +v; u = 1; draw(); }).el, view);
    function draw() {
      const D = no.map((v, i) => v + (amp && i >= at - 415 && i < at + 65 ? TL[true_][i - at + 415] * 10.5 : 0)), Q = []; for (let c = 420; c < NN - 66; c += 2) { let q = 0; for (let i = 0; i < 480; i++) q += D[c - 415 + i] * TL[k][i]; Q.push([c, q]); } let b = Q[0]; Q.forEach(q => { if (Math.abs(q[1]) > Math.abs(b[1])) b = q; }); const pk = Math.abs(b[1]), g = svg(480, 236, { 'data-fit': 1, 'aria-label': t('aria') }), X = i => 10 + i / NN * 460; g.append(txt(10, 14, t('nama'), 's'), poly(D, X, v => 56 - v * 9, 'lnb', .9)); const M = TL[k], x0 = Math.max(0, b[0] - 415); g.append(txt(10, 112, t('kasane'), 's'), poly(M, i => X(x0 + i), v => 134 - v * 52, 'lna', 1.6)); g.append(txt(10, 172, t('ai'), 's'), line(10, 224, 470, 224, 'ln'), line(10, 224 - 6 * 4.6, 470, 224 - 6 * 4.6, 'dash')); let d = ''; Q.forEach(([c, q], i) => { d += (i ? 'L' : 'M') + X(c).toFixed(1) + ' ' + (224 - Math.abs(q) * 4.6).toFixed(1); }); g.append(path(d, 'lng', { style: 'fill:none;stroke-width:1.8' }));
      const hit = pk > 6; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('saidai'), pk.toFixed(1), hit ? 'ok' : ''), rd(t('itsu'), hit ? t('byo', { n: (b[0] * DT).toFixed(2) }) : '—')), msg(t(!amp ? 's_nai' : k === true_ ? 's_ari' : hit ? 's_sukoshi' : 's_hazure'))); view.dataset.v = [amp, k, pk.toFixed(1), b[0]].join(); if (!u) return; if (amp && k === true_) api.done(0); if (!amp && k === true_) api.done(1);
    }
    draw();
  });

  add('gwtwo', (el, t, api) => {
    const r = rng(5), T = 60000, mk = n => Array.from({ length: n }, () => [Math.floor(r() * T), 4 - Math.log(1 - r()) * .62]), A = mk(1500), B = mk(1500), G = 31407; A.push([G, 8.6]); B.push([G + 7, 7.9]); A.sort((a, b) => a[0] - b[0]); B.sort((a, b) => a[0] - b[0]);
    let th = 40, z = 0, u = 0, tot = 0, nsh = 0; const view = h('div'); el.append(slider(t('sen'), 40, 75, 1, th, v => (v / 10).toFixed(1), v => { th = +v; tot = nsh = 0; u = 1; draw(); }).el, view);
    const co = (sh, w) => { const o = [], P = A.filter(a => a[1] >= w), Q = B.filter(b => b[1] >= w).map(b => (b[0] + sh) % T).sort((a, b) => a - b); let j = 0; for (const p of P) { while (j < Q.length && Q[j] < p[0] - 15) j++; if (j < Q.length && Q[j] <= p[0] + 15) o.push(p[0]); } return o; };
    function draw() {
      const w = th / 10, na = A.filter(a => a[1] >= w), nb = B.filter(b => b[1] >= w), C = co(z, w), g = svg(480, 178, { 'data-fit': 1, 'aria-label': t('aria') }), X = x => 14 + x / T * 452; [[na, 58, 'lnb', 0], [nb, 122, 'lng', z]].forEach(([L, y, c, q], i) => { g.append(line(14, y, 466, y, 'ln'), txt(14, y - 42, t(i ? 'k2' : 'k1'), 's')); L.forEach(([x, v]) => { const xx = X((x + q) % T); g.append(line(xx, y, xx, y - (v - 3.6) * 7.5, c, { 'stroke-width': 1.2, opacity: .7 })); }); }); C.forEach(x => g.append(path(`M${X(x)} 128l-5 10h10z`, 'fr'))); g.append(txt(14, 152, t('doji'), 's'), txt(14, 172, t('hito'), 's'), txt(466, 172, z ? t('zure', { n: (z / 1000).toFixed(1) }) : '', 'e s'));
      const sc = z ? 's_zurasu' : w < 4.6 ? 's_ooi' : C.length === 1 && C[0] === G ? 's_hitotsu' : C.length === 0 ? 's_nashi' : 's_sukunai'; view.replaceChildren(g, h('div', { class: 'row' }, btn(t('zurasub'), () => { z = 0; let q = 0; for (let i = 1; i <= 100; i++) q += co(((nsh + i) * 367 + 101) % (T - 400) + 200, w).filter(x => 1).length; nsh += 100; tot += q; z = (nsh * 367 + 101) % (T - 400) + 200; u = 1; draw(); }, 'pri'), btn(t('modosu'), () => { z = 0; draw(); })), h('div', { class: 'read' }, rd(t('k1'), t('kai', { n: na.length })), rd(t('k2'), t('kai', { n: nb.length })), rd(t('doji'), t('kai', { n: C.length }))), nsh ? h('p', { class: 'msg' }, t('kekka', { a: F(nsh), b: F(tot), c: (tot / nsh).toFixed(2) })) : null || h('p', { class: 'msg' }, t('mada')), msg(t(sc))); view.dataset.v = [th, z, na.length, nb.length, C.length, nsh, tot].join(); if (!u) return; if (!z && C.length === 1 && C[0] === G) api.done(0); if (nsh >= 300 && tot / nsh < .1 && w <= 7.9) api.done(1);
    }
    draw();
  });
})();
