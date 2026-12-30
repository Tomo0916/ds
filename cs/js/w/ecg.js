/* 技術の紹介「心電図とAED」 */
(() => {
  const { add, h, s, svg, txt, line, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x);
  const FS = 200, B = [[.15, -.19, .024], [-.12, -.036, .009], [1.1, 0, .011], [-.26, .034, .01], [.3, .27, .055]];
  /* 心臓の1回分を、つりがね形の足し算で作る。t は秒、R は拍の時刻 */
  const beatWave = (n, R, g = 1) => { const y = new Float64Array(n); R.forEach(r => { const a = Math.max(0, Math.floor((r - .4) * FS)), b = Math.min(n, Math.ceil((r + .55) * FS)); for (let i = a; i < b; i++) B.forEach(([A, m, w], j) => { const d = (i / FS - r - m * (j === 4 ? g : 1)) / w; if (d * d < 40) y[i] += A * Math.exp(-d * d / 2); }); }); return y; };
  const beats = (bpm, T, r) => { const R = []; let t = .75; while (t < T - .15) { R.push(t); t += 60 / bpm * (1 + (r() - .5) * .08); } return R; };
  const plot = (g, y, x0, x1, top, hh, lo, hi, cls, a = 0, b = y.length) => { let d = ''; for (let i = a; i < b; i++) d += `${i > a ? 'L' : 'M'}${(x0 + (i - a) / (b - a) * (x1 - x0)).toFixed(1)} ${(top + hh - (Math.max(lo, Math.min(hi, y[i])) - lo) / (hi - lo) * hh).toFixed(1)}`; g.append(s('path', { d, fill: 'none', style: `stroke:var(${cls});stroke-width:1.7;stroke-linejoin:round` })); };

  /* パンとトンプキンスの4段（200回/秒のときの、もとの論文と同じ係数） */
  const steps = x => { const n = x.length, X = (a, i) => (i < 0 ? 0 : a[i]), lp = new Float64Array(n), hp = new Float64Array(n), dv = new Float64Array(n), sq = new Float64Array(n), mw = new Float64Array(n); let c = 0; for (let i = 0; i < n; i++) { lp[i] = 2 * X(lp, i - 1) - X(lp, i - 2) + X(x, i) - 2 * X(x, i - 6) + X(x, i - 12); hp[i] = X(hp, i - 1) - lp[i] / 32 + X(lp, i - 16) - X(lp, i - 17) + X(lp, i - 32) / 32; dv[i] = (2 * hp[i] + X(hp, i - 1) - X(hp, i - 3) - 2 * X(hp, i - 4)) / 8; sq[i] = dv[i] * dv[i]; c += sq[i] - X(sq, i - 30); mw[i] = c / 30; } return [x, hp, dv, sq, mw]; };
  const count = (y, th, from) => { const D = []; let last = -1e9; for (let i = from; i < y.length; i++) if (y[i] >= th && y[i - 1] < th && i - last > .25 * FS) { D.push(i / FS); last = i; } return D; };

  add('ecgpan', (el, t, api) => {
    const T = 8, N = T * FS, r0 = rng(12), R = beats(78, T, r0), clean = beatWave(N, R), nz = Array.from({ length: N }, () => r0() + r0() + r0() - 1.5); let k = 0, w = .3, hum = .1; const view = h('div'), f = v => (+v).toFixed(1);
    el.append(slider(t('w'), 0, 1.5, .1, w, f, v => { w = +v; draw(1); }).el, slider(t('hum'), 0, .5, .05, hum, v => (+v).toFixed(2), v => { hum = +v; draw(1); }).el, row(t('k')), h('div', { class: 'row' }, pick([0, 1, 2, 3, 4].map(i => [i, t('k' + i)]), k, v => { k = +v; draw(1); }).el), view);
    function draw(u) {
      const x = clean.map((v, i) => v + w * Math.sin(i / FS * 2 * Math.PI * .28 + 1) + hum * Math.sin(i / FS * 2 * Math.PI * 50 + .4) + hum * .5 * nz[i]), S = steps(x), y = S[k], from = k ? 100 : 1; let lo = 1e9, hi = -1e9; for (let i = from; i < N; i++) { lo = Math.min(lo, y[i]); hi = Math.max(hi, y[i]); } if (k > 2) lo = 0; const th = lo + (hi - lo) * (k ? (k === 4 ? .32 : .45) : .6), D = count(y, th, from), use = R, hit = new Set(); let extra = 0; D.forEach(d => { const j = use.findIndex((q, i) => !hit.has(i) && d > q - .12 && d < q + .34); if (j >= 0) hit.add(j); else extra++; }); const miss = use.length - hit.size;
      const pad = (hi - lo) * .06, g = svg(480, 210, { 'aria-label': t('aria') }), Yt = 14 + 170 - (th - lo + pad) / (hi - lo + 2 * pad) * 170; for (let i = 0; i <= T; i++) g.append(line(10 + i * 57.5, 14, 10 + i * 57.5, 184, 'lns'), txt(10 + i * 57.5, 202, i, 'm s')); plot(g, y, 10, 470, 14, 170, lo - pad, hi + pad, '--acc'); g.append(line(10, Yt, 470, Yt, 'ln dash')); D.forEach(d => g.append(s('circle', { cx: 10 + d * 57.5, cy: Yt, r: 5, style: 'fill:var(--blue)' })));
      const good = !miss && !extra; view.replaceChildren(g, h('p', { class: 'lbl', style: 'margin:.2em 0' }, t('ax')), h('div', { class: 'read' }, rd(t('n'), `${D.length} / ${use.length}`, good ? 'ok' : 'ng'), rd(t('miss'), miss, miss ? 'ng' : ''), rd(t('ex'), extra, extra ? 'ng' : '')), msg(t('m' + k) + ' ' + t(good ? 'g1' : 'g0'))); if (!u) return; if (!k && !good) api.done(0); if (k === 4 && good && w >= 1 && hum >= .3) api.done(1);
    }
    draw();
  });

  add('aedjudge', (el, t, api) => {
    const T = 6, N = T * FS, r = rng(31), mk = [() => beatWave(N, beats(72, T, r)), () => beatWave(N, beats(150, T, r), .75), () => { const P = Array.from({ length: 9 }, () => [3 + r() * 4, r() * 6.28, .5 + r(), .1 + r() * .5, r() * 6.28]); return Float64Array.from({ length: N }, (_, i) => { const x = i / FS; return .13 * P.reduce((a, [f, p, A, m, q]) => a + A * Math.sin(6.283 * f * x + p + 2.2 * Math.sin(6.283 * m * x + q)), 0); }); }, () => Float64Array.from({ length: N }, (_, i) => .02 * Math.sin(i / 90) + .012 * (r() - .5)), () => Float64Array.from({ length: N }, (_, i) => { const x = i / FS, a = 6.283 * 1.85 * x; return .55 * Math.sin(a) + .24 * Math.sin(2 * a + 1) + .1 * Math.sin(3 * a + 2) + .03 * (r() - .5); })], W = mk.map(f => f()); let k = 0, cut = 0; const seen = new Set(), view = h('div'); el.append(row(t('k')), h('div', { class: 'row' }, pick([0, 1, 2, 3, 4].map(i => [i, t('k' + i)]), k, v => { k = +v; draw(1); }).el), view);
    const feat = y => { let lo = 1e9, hi = -1e9, m = 0; y.forEach(v => { lo = Math.min(lo, v); hi = Math.max(hi, v); }); const A = Array.from(y).sort((a, b) => a - b); m = A[N >> 1]; let fl = 0; for (let i = 6; i < N; i++) if (Math.abs(y[i] - y[i - 6]) < .06 * Math.max(.2, hi - lo) && Math.abs(y[i] - m) < .12 * Math.max(.2, hi - lo)) fl++; return [hi - lo, fl / N, count(y.map(v => v - m), (hi - m) * .45, 1).length / T * 60]; };
    function draw(u) {
      const y = W[k], [amp, fl, bpm] = feat(y), big = amp >= .2, wild = fl < .25, move = k === 4, shock = big && wild && !move, g = svg(480, 170, { 'aria-label': t('aria') }); for (let i = 0; i <= 12; i++) g.append(line(10 + i * 38.33, 8, 10 + i * 38.33, 160, 'lns')); for (let i = 0; i <= 4; i++) g.append(line(10, 8 + i * 38, 470, 8 + i * 38, 'lns')); plot(g, y, 10, 470, 8, 152, -.85, 1.3, '--acc');
      const q = (l, v, o) => h('div', { style: `border-left:5px solid var(${o ? '--ng' : '--ok'});background:var(--soft);padding:6px 10px;border-radius:0 8px 8px 0` }, l + '：', h('b', {}, v)); view.replaceChildren(g, h('div', { style: 'display:grid;gap:6px;margin:8px 0' }, q(t('a'), `${amp.toFixed(2)} mV`, big), q(t('f'), `${Math.round(fl * 100)}%`, wild), q(t('mv'), t(move ? 'mv1' : 'mv0'), move)), h('div', { class: 'read' }, rd(t('r'), t(move ? 'wait' : shock ? 'yes' : 'no'), shock ? 'ng' : move ? '' : 'ok')), msg(t('m' + k))); if (!u) return; seen.add(k); if (k === 2) api.done(0); if (k === 3) api.done(1); view.dataset.v = [amp, fl, bpm].map(x => x.toFixed(2)).join(' ');
    }
    draw();
  });

  add('aedbars', (el, t) => {
    const g = svg(480, 190, { 'aria-label': t('aria') }), D = [3.7, 10.4, 44.4]; D.forEach((v, i) => { const y = 14 + i * 58; g.append(txt(12, y + 12, t('b' + i), 's'), s('rect', { x: 12, y: y + 19, width: v * 7.8, height: 24, rx: 4, style: `fill:var(${['--sub', '--blue', '--acc'][i]})` }), txt(20 + v * 7.8, y + 37, v.toFixed(1) + '%', 'b')); }); el.append(g);
  });
})();
