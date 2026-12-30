/* 技術の紹介「音の圧縮」。MDCT と、聞こえ方のモデル（Painter & Spanias 2000 の式）で、本物と同じ流れの小さな圧縮器を動かす */
(() => {
  const { add, h, s, svg, txt, box, line, path, btn, pick, slider, rng } = window.CS;
  const SR = 32000, FS = 90; /* 振れ幅 1 の正弦波を 90dB とみなす */
  /* 聞こえ方のモデル */
  const bark = f => 13 * Math.atan(.00076 * f) + 3.5 * Math.atan((f / 7500) ** 2);
  const quiet = f => { const k = Math.max(f, 20) / 1000; return 3.64 * k ** -.8 - 6.5 * Math.exp(-.6 * (k - 3.3) ** 2) + .001 * k ** 4; };
  const spread = d => 15.81 + 7.5 * (d + .474) - 17.5 * Math.sqrt(1 + (d + .474) ** 2);
  const db = p => 10 * Math.log10(p + 1e-12), pw = d => 10 ** (d / 10);
  /* MDCT：1024個ずつ、半分重ねて切り出し、512個の「高さごとの強さ」にする */
  const mk = N => { const c = new Float32Array(N * 2 * N), w = new Float32Array(2 * N); for (let n = 0; n < 2 * N; n++) { w[n] = Math.sin(Math.PI * (n + .5) / (2 * N)); for (let k = 0; k < N; k++) c[k * 2 * N + n] = Math.cos(Math.PI / N * (n + .5 + N / 2) * (k + .5)); } return { N, c, w }; };
  const T = {}; const tab = N => T[N] || (T[N] = mk(N));
  function mdct(x, N) { const { c, w } = tab(N), F = Math.floor(x.length / N) - 1, o = []; const b = new Float32Array(2 * N); for (let f = 0; f < F; f++) { for (let n = 0; n < 2 * N; n++) b[n] = x[f * N + n] * w[n]; const X = new Float32Array(N); for (let k = 0, p = 0; k < N; k++) { let v = 0; for (let n = 0; n < 2 * N; n++) v += b[n] * c[p++]; X[k] = v * Math.sqrt(2 / N); } o.push(X); } return o; }
  function imdct(S, N, len) { const { c, w } = tab(N), y = new Float32Array(len), g = Math.sqrt(2 / N); S.forEach((X, f) => { const t = new Float32Array(2 * N); for (let k = 0; k < N; k++) { const v = X[k] * g; if (!v) continue; const p = k * 2 * N; for (let n = 0; n < 2 * N; n++) t[n] += v * c[p + n]; } for (let n = 0; n < 2 * N; n++) y[f * N + n] += t[n] * w[n]; }); return y; }
  const bands = N => { const B = [0]; let z = 1; for (let k = 1; k < N; k++) if (bark((k + .5) * SR / 2 / N) >= z) { B.push(k); z = bark((k + .5) * SR / 2 / N) + 1; } B.push(N); return B; };
  /* 振れ幅1の正弦波の係数のパワーの合計が N/2 くらいになるので、それを 90dB に合わせる */
  const spl = N => FS - db(N / 2);
  function mask(X, N, B, off = 12) { const E = [], z = []; for (let b = 0; b < B.length - 1; b++) { let e = 0; for (let k = B[b]; k < B[b + 1]; k++) e += X[k] * X[k]; E.push(e); z.push(bark((B[b] + B[b + 1]) / 2 * SR / 2 / N)); } const o = spl(N); return E.map((_, b) => { let m = 0; E.forEach((e, j) => { m += e * pw(spread(z[b] - z[j])); }); return Math.max(m * pw(-off), pw(quiet((B[b] + B[b + 1]) / 2 * SR / 2 / N) - o)); }); }
  /* 粗さ g で丸める。ear: 帯ごとに、聞こえない雑音の量に合わせて粗さを変える */
  function quant(S, M, B, g, ear) { let bits = 0; const Q = S.map((X, f) => { const Y = new Float32Array(X.length); for (let b = 0; b < B.length - 1; b++) { const w = B[b + 1] - B[b], st = Math.sqrt(12 * (ear ? M[f][b] / w : 1) * g); let a = 0; const q = []; for (let k = B[b]; k < B[b + 1]; k++) { const v = Math.sign(X[k]) * Math.floor(Math.abs(X[k]) / st + .4); q.push(v); a += Math.abs(v); Y[k] = v * st; }
      bits += 3; if (a) { const m = a / w, r = m / (1 + m); /* 絶対値の分布を幾何分布とみた、算術符号の長さ */ for (const v of q) bits += -Math.log2((1 - r) * r ** Math.abs(v)) + (v ? 1 : 0); } } return Y; }); return { Q, bits }; }
  function fit(S, M, B, target, ear) { let lo = -90, hi = 60, r; for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; r = quant(S, M, B, pw(m), ear); if (r.bits > target) lo = m; else hi = m; } return quant(S, M, B, pw(hi), ear); }
  /* 曲：はじいた弦のような音と、軽いシンバル */
  function song() { const L = 512 * 101, x = new Float32Array(L), r = rng(5), nt = [[0, 262], [0, 131], [.2, 330], [.4, 392], [.6, 523], [.8, 440], [.8, 175], [1, 349], [1.2, 262], [1.4, 392]]; for (const [t0, f] of nt) for (let i = Math.floor(t0 * SR); i < L; i++) { const t = i / SR - t0; let v = 0; for (let k = 1; k <= 8; k++) v += Math.sin(2 * Math.PI * f * k * t) * Math.exp(-t * (2 + 1.3 * k)) / k ** 1.1; x[i] += v * .16 * Math.min(1, t * 400); }
    for (let b = 0; b < 8; b++) { let p = 0; for (let i = Math.floor(b * .2 * SR); i < L && i < Math.floor(b * .2 * SR) + 3000; i++) { const n = r() * 2 - 1, t = i / SR - b * .2; x[i] += (n - p) * .05 * Math.exp(-t * 60); p = n; } } return x; }
  let ac; const can = () => !!(window.AudioContext || window.webkitAudioContext); let cur;
  function play(x, sr = SR) { if (!can()) return; ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); if (cur) try { cur.stop(); } catch (e) {} const b = ac.createBuffer(1, x.length, sr); b.getChannelData(0).set(x); cur = ac.createBufferSource(); cur.buffer = b; cur.connect(ac.destination); cur.start(); }
  const tone = (fs, sec = 1.2) => { const x = new Float32Array(Math.floor(SR * sec)); for (let i = 0; i < x.length; i++) { const t = i / SR, e = Math.min(1, t * 20, (sec - t) * 20); for (const [f, a] of fs) x[i] += a * e * Math.sin(2 * Math.PI * f * t); } return x; };
  window.CS.audio = { mdct, imdct, bands, mask, quant, fit, song, quiet, spread, bark, SR, spl };
  const pbtn = (t, k, f) => { const b = btn('▶ ' + t(k), () => play(f()), 'sm'); if (!can()) b.disabled = true; return b; };
  add('mix', (el, t, api) => {
    const F = [200, 600, 3000], a = [.8, .4, .2]; const view = h('div'), seen = { hi: 0 };
    const sl = F.map((f, i) => slider(t('f' + i), 0, 1, .1, a[i], v => v.toFixed(1), v => { a[i] = v; draw(true); }));
    el.append(...sl.map(x => x.el), view, h('div', { class: 'row' }, pbtn(t, 'play', () => tone(F.map((f, i) => [f, a[i] * .16])))));
    function draw(u) {
      const g = svg(480, 250, { 'aria-label': t('aria') }), n = 480; let d = '', d2 = ''; const S = a[0] + a[1] + a[2] || 1, y = v => 116 - v * 70 / Math.max(S, 1);
      for (let i = 0; i <= n; i++) { const tt = i / n * .01; d += `${i ? 'L' : 'M'}${(8 + i / n * 286).toFixed(1)},${y(F.reduce((q, f, k) => q + a[k] * Math.sin(2 * Math.PI * f * tt), 0)).toFixed(1)}`; }
      g.append(txt(8, 18, t('wave'), 'b s'), line(8, 116, 294, 116, 'ln dash'), path(d, 'ln lna', { style: 'stroke-width:2.5;fill:none' }), txt(8, 214, '0', 's'), txt(294, 214, t('ms'), 's e'));
      const f0 = 316, X = [28, 80, 132]; g.append(txt(f0, 18, t('spec'), 'b s'), line(f0, 190, 476, 190, 'ln')); F.forEach((f, i) => g.append(s('rect', { x: f0 + X[i] - 14, y: 190 - a[i] * 140, width: 28, height: a[i] * 140, class: ['fb', 'fg', 'fa'][i], rx: 3 }), txt(f0 + X[i], 214, f, 'm mono s'))); g.append(txt(f0 + 160, 236, t('hz'), 's e'));
      view.replaceChildren(g); if (u) { if (!a[2] && (a[0] || a[1])) api.done(0); if (!a[0] && !a[1] && a[2]) api.done(1); }
    }
    draw();
  });

  add('masking', (el, t, api) => {
    let on = true, f = 1300, l = 45; const F0 = 1000, L0 = 75, view = h('div'), msg = h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.5em' }), hz = v => Math.round(200 * 40 ** (v / 100) / 10) * 10, inv = x => Math.log(x / 200) / Math.log(40) * 100;
    const thr = x => Math.max(quiet(x), on ? L0 + spread(bark(x) - bark(F0)) - 12 : -99), amp = d => .22 * 10 ** ((d - L0) / 20), was = {};
    const sf = slider(t('freq'), 0, 100, 1, Math.round(inv(f)), v => `${hz(v)} Hz`, v => { f = hz(v); draw(true); }), sv = slider(t('lev'), 10, 75, 1, l, v => `${v} dB`, v => { l = v; draw(true); });
    el.append(pick([[true, t('m1')], [false, t('m0')]], true, v => { on = v; draw(true); }).el, sf.el, sv.el, view, h('div', { class: 'row' }, pbtn(t, 'both', () => tone([...(on ? [[F0, amp(L0)]] : []), [f, amp(l)]])), pbtn(t, 'only', () => tone(on ? [[F0, amp(L0)]] : [[f, amp(l)]]))), msg);
    function draw(u) {
      const g = svg(480, 300, { 'aria-label': t('aria') }), X = q => 40 + inv(q) / 100 * 430, Y = d => 258 - Math.max(-5, Math.min(90, d)) * 2.6; let d = '', fill = `M40,258`;
      for (let i = 0; i <= 130; i++) { const q = 200 * 40 ** (i / 130), p = `${X(q).toFixed(1)},${Y(thr(q)).toFixed(1)}`; d += (i ? 'L' : 'M') + p; fill += 'L' + p; } fill += 'L470,258Z';
      g.append(path(fill, '', { style: 'fill:var(--soft);stroke:none' }), path(d, 'ln', { style: 'fill:none;stroke-width:2' })); [0, 20, 40, 60, 80].forEach(v => g.append(txt(33, Y(v) + 4, v, 's e mono'))); [200, 500, 1000, 2000, 4000, 8000].forEach(v => g.append(txt(X(v), 280, v, (v > 7000 ? 's e' : 's m') + ' mono')));
      g.append(txt(8, 16, 'dB', 's'), txt(474, 296, 'Hz', 's e'), txt(X(5200), Y(quiet(5200)) - 60 > 200 ? 200 : 210, '', 's'));
      if (on) g.append(line(X(F0), 258, X(F0), Y(L0), 'ln'), s('circle', { cx: X(F0), cy: Y(L0), r: 7, class: 'fk' }), txt(X(F0), Y(L0) - 12, t('big'), 'm b s'));
      const ok = l > thr(f); g.append(line(X(f), 258, X(f), Y(l), 'ln ' + (ok ? 'lna' : 'dash')), s('circle', { cx: X(f), cy: Y(l), r: 8, class: ok ? 'fa' : 'bx' }), txt(X(f) + 13, Y(l) + 5, t('small'), 'b s')); g.append(txt(48, 250, t('under'), 's'));
      view.replaceChildren(g); const T0 = Math.round(thr(f)); msg.innerHTML = `<b class="${ok ? 'ok' : ''}">${t.html(ok ? 'yes' : 'no', { d: T0, l })}</b>` + (!ok && on && l > quiet(f) ? ' ' + t.html('why') : '');
      if (u && on && f > 1000) { if (!ok && l >= 30) { was[l] = 1; api.done(0); } if (ok && was[l] && f >= 2500) api.done(1); } if (u && on && f < 1000 && ok && l <= 45) api.done(2);
    }
    draw();
  });

  add('codec', (el, t, api) => {
    const N = 512; let kb = 48, ear = true, fr = 40, D; const view = h('div'), read = h('div', { class: 'read' }), msg = h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.5em' }), LV = [32, 48, 64, 96, 128, 192];
    const init = () => { const x = song(), S = mdct(x, N), B = bands(N); D = { x, S, B, M: S.map(X => mask(X, N, B)), sec: S.length * N / SR, m: {} }; };
    const run = () => { const k = kb + '.' + ear; if (!D.m[k]) { const r = fit(D.S, D.M, D.B, kb * 1000 * D.sec, ear); let over = 0, tot = 0, n = 0, g = 0; r.n = D.S.map((X, f) => D.B.slice(0, -1).map((b0, b) => { let e = 0; for (let j = b0; j < D.B[b + 1]; j++) { e += (X[j] - r.Q[f][j]) ** 2; g += X[j] ** 2; } n += e; tot++; if (e > D.M[f][b]) over++; return e; })); r.over = over / tot * 100; r.noise = n / g * 100; D.m[k] = r; } return D.m[k]; };
    const dec = () => { const r = run(); return r.y || (r.y = imdct(r.Q, N, D.x.length)); }, tried = {};
    el.append(pick([[true, t('ear')], [false, t('flat')]], true, v => { ear = v; draw(true); }).el, slider(t('kbps'), 0, LV.length - 1, 1, 1, v => t('kv', { k: LV[v], r: Math.round(512 / LV[v] * 10) / 10 }), v => { kb = LV[v]; draw(true); }).el, slider(t('frame'), 0, 99, 1, fr, v => (v * N / SR).toFixed(2) + ' ' + t('sec'), v => { fr = v; draw(); }).el, view,
      h('div', { class: 'row' }, pbtn(t, 'p0', () => D.x), pbtn(t, 'p1', dec), pbtn(t, 'p2', () => { const y = dec(); return D.x.map((v, i) => i < N || i >= D.x.length - N ? 0 : v - y[i]); })), read, msg);
    function draw(u) {
      if (!D) init(); const r = run(), nb = D.B.length - 1, g = svg(480, 270, { 'aria-label': t('aria') }), W = 430 / nb, X = b => 40 + b * W, o = window.CS.audio.spl(N), Y = d => 232 - Math.max(0, Math.min(90, d)) * 2.4;
      [0, 20, 40, 60, 80].forEach(v => g.append(txt(33, Y(v) + 4, v, 's e mono'), line(40, Y(v), 472, Y(v), 'ln lns')));
      for (let b = 0; b < nb; b++) { let e = 0; for (let j = D.B[b]; j < D.B[b + 1]; j++) e += D.S[fr][j] ** 2; const s0 = db(e) + o, m = db(D.M[fr][b]) + o, n = db(r.n[fr][b]) + o, bad = n > m && n > 0;
        g.append(s('rect', { x: X(b) + 2, y: Y(s0), width: W - 4, height: Math.max(0, 232 - Y(s0)), style: 'fill:var(--rule)' }), s('rect', { x: X(b) + 5, y: Y(n), width: W - 10, height: Math.max(0, 232 - Y(n)), class: bad ? 'fr' : 'fb' }), line(X(b), Y(m), X(b + 1), Y(m), 'ln')); }
      [100, 500, 1000, 2000, 5000, 10000].forEach(f => { const k = f / (SR / 2) * N; let b = 0; while (D.B[b + 1] <= k) b++; g.append(txt(X(b + (k - D.B[b]) / (D.B[b + 1] - D.B[b])), 250, f, 's m mono')); }); g.append(txt(8, 14, 'dB', 's'), txt(474, 266, 'Hz', 's e'));
      view.replaceChildren(g, h('p', { class: 'lbl' }, h('span', { style: 'display:inline-block;width:14px;height:14px;border-radius:3px;background:var(--rule);vertical-align:-2px' }), ' ' + t('l_s') + '　', h('b', {}, '━ '), t('l_m') + '　', h('span', { style: 'display:inline-block;width:14px;height:14px;border-radius:3px;background:var(--blue);vertical-align:-2px' }), ' ' + t('l_n') + '　', h('span', { style: 'display:inline-block;width:14px;height:14px;border-radius:3px;background:var(--ng);vertical-align:-2px' }), ' ' + t('l_b')));
      read.replaceChildren(h('span', {}, t('over') + ' ', h('b', { class: r.over < .5 ? 'ok' : '' }, r.over.toFixed(0) + '%')), h('span', {}, t('noise') + ' ', h('b', {}, r.noise < .1 ? r.noise.toFixed(3) + '%' : r.noise.toFixed(1) + '%')));
      msg.innerHTML = t.html(r.over < .5 ? 'good' : r.over < 10 ? 'mid' : 'bad'); if (!u) return; tried[kb + '.' + ear] = 1; if (tried[kb + '.true'] && tried[kb + '.false']) api.done(0); if (ear && r.over < .5 && kb <= 48) api.done(1); if (!ear && r.over < .5) api.done(2);
    }
    draw();
  });

  add('preecho', (el, t) => {
    const L = 4096, at = 2420, x = new Float32Array(L), r = rng(9); for (let i = at; i < L; i++) { const q = (i - at) / SR; x[i] = (Math.sin(2 * Math.PI * 1900 * q) * .5 + (r() - .5) * .9) * Math.exp(-q * 110); }
    const g = svg(480, 330, { 'aria-label': t('cap') }), rows = [['r0', x]]; for (const N of [512, 64]) { const S = mdct(x, N), B = bands(N), M = S.map(X => mask(X, N, B)); rows.push(['r' + N, imdct(fit(S, M, B, 40000 * L / SR, true).Q, N, L)]); }
    const a = 1700, b = 3100, X = i => 8 + (i - a) / (b - a) * 464;
    rows.forEach(([k, y], j) => { const y0 = 66 + j * 104; let d = ''; for (let i = a; i < b; i++) d += `${i > a ? 'L' : 'M'}${X(i).toFixed(1)},${(y0 - y[i] * 46).toFixed(1)}`; g.append(txt(8, y0 - 34, t(k), 'b s'), path(d, 'ln ' + (j === 1 ? 'lnr' : 'lnb'), { style: 'fill:none;stroke-width:1.3' })); }); g.append(line(X(at), 14, X(at), 318, 'ln dash'), txt(X(at) + 6, 24, t('hit'), 's'));
    const e = rows.map(([, y]) => { let v = 0; for (let i = at - 400; i < at - 130; i++) v += y[i] * y[i]; return db(v / 270) + FS + 3; }); window.CS.audio.pre = e; el.append(g);
  });
})();
