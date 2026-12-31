/* 技術：雷の場所を当てる */
(() => {
  const { h, s, svg, txt, line, path, btn, slider, pick, rng } = window.CS;
  const read = (a, b) => h('div', { class: 'read' }, h('span', {}, a), h('b', {}, b));
  const gs = R => Math.sqrt(-2 * Math.log(1 - R())) * Math.cos(6.2832 * R());

  /* 電気の強さで、のびる先を選ぶ（絶縁破壊のモデル） */
  const W = 48, H = 34;
  function bolt(eta, seed, rod) {
    const R = rng(seed), V = new Float64Array(W * H), on = [], fix = new Uint8Array(W * H), is = new Uint8Array(W * H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) V[y * W + x] = y / (H - 1);
    const gnd = (x, y) => y >= H - 1 || (rod && x === rod[0] && y >= H - 1 - rod[1]); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { if (y === 0) fix[x] = 1; else if (gnd(x, y)) { fix[y * W + x] = 1; V[y * W + x] = 1; } }
    const relax = n => { for (let k = 0; k < n; k++) for (let y = 1; y < H - 1; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (fix[i]) continue; V[i] += 1.6 * ((V[y * W + (x ? x - 1 : 1)] + V[y * W + (x < W - 1 ? x + 1 : W - 2)] + V[i - W] + V[i + W]) / 4 - V[i]); } };
    const add = (i, p) => { on.push([i, p]); is[i] = 1; fix[i] = 1; V[i] = 0; }; relax(rod ? 60 : 4); add(W + (W >> 1), W >> 1); let hit = -1;
    for (let n = 0; n < 700 && hit < 0; n++) {
      relax(10); const C = [], P = []; let S = 0; for (const [i] of on) { const x = i % W, y = i / W | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const u = x + dx, v = y + dy, j = v * W + u; if (u < 0 || u >= W || v < 1 || v >= H || is[j]) continue; const p = Math.max(1e-9, V[j]) ** eta; C.push([j, i]); P.push(p); S += p; } }
      let r = R() * S, k = 0; while (k < C.length - 1 && (r -= P[k]) > 0) k++; const [j, i] = C[k]; if (gnd(j % W, j / W | 0)) { on.push([j, i]); hit = j; } else add(j, i);
    }
    const par = new Map(on), main = new Set(); for (let j = hit; j >= W && !main.has(j); j = par.get(j)) main.add(j); return { on, hit, main };
  }
  const drawBolt = (v, b, n, X, Y) => { let a = '', m = ''; b.on.slice(1, n).forEach(([i, p]) => { const q = `M${X(p % W)} ${Y(p / W | 0)}L${X(i % W)} ${Y(i / W | 0)}`; if (b.main.has(i) && n >= b.on.length) m += q; else a += q; }); v.append(path(a || 'M0 0', 'lnb')); if (m) v.append(path(m, 'lna', { style: 'stroke-width:4' })); };

  window.CS.add('ltgpath', (el, t, api) => {
    let eta = 1.5, rodh = 0, seed = 4, n = 999, cnt = 0, all = 0, few = false; const view = h('div'), sl = slider(t('susumi'), 0, 100, 1, 100, v => v + '%', v => { n = v; draw(); });
    let b; const make = () => { b = bolt(eta, seed, rodh ? [32, rodh] : null); };
    function draw() {
      const v = svg(480, 350, { 'aria-label': t('aria'), 'data-fit': 1 }), X = x => 9 + x * 9.8, Y = y => 12 + y * 9.8; v.append(s('rect', { x: 0, y: 0, width: 480, height: 14, class: 'fs', opacity: .6 }), s('rect', { x: 0, y: Y(H - 1), width: 480, height: 10, class: 'fg', opacity: .6 })); if (rodh) v.append(line(X(32), Y(H - 1), X(32), Y(H - 1 - rodh), 'lnr'));
      drawBolt(v, b, Math.max(2, Math.round(b.on.length * n / 100)), X, Y);
      const tip = b.on.length, onRod = rodh && b.hit % W === 32;
      view.replaceChildren(v, h('div', { class: 'reads' }, read(t('eda'), tip - b.main.size), read(t('rodo'), all ? t('kai', { a: cnt, n: all }) : '-')), h('p', { class: 'msg' }, n < 100 ? t('s_mid') : onRod ? t('s_rod') : t('s_end')));
    }
    const shoot = k => { for (let i = 0; i < k; i++) { seed++; make(); if (rodh) { all++; if (b.hit % W === 32) cnt++; } } n = 100; sl.set(100); const e = b.on.length - b.main.size; if (eta <= 1 && e >= 60) few = true; if (few && eta >= 3 && e < 40) api.done(0); if (rodh && all >= 10 && cnt / all >= .7) api.done(1); draw(); };
    const reset = () => { cnt = 0; all = 0; make(); draw(); };
    el.append(slider(t('katayori'), .5, 4, .5, eta, v => v.toFixed(1), v => { eta = v; reset(); }).el, slider(t('hari'), 0, 14, 2, 0, v => v ? t('takasa', { n: v }) : t('nashi'), v => { rodh = v; reset(); }).el, sl.el, h('div', { class: 'row' }, btn(t('ikkai'), () => shoot(1), 'main'), btn(t('jukkai'), () => shoot(10))), view); reset();
  });

  /* 2. 届いた時刻の差から、場所を決める（1ます 10km、電波は1マイクロ秒に0.3km） */
  window.CS.add('ltgtdoa', (el, t, api) => {
    const ST = [[120, 90], [330, 70], [250, 240], [90, 230], [400, 190]]; let n = 2, er = 0, L = [170, 200], one = false; const view = h('div'), D = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
    function draw(u) {
      const R = rng(7), tm = ST.slice(0, n).map(q => D(q, L) / .3 + gs(R) * er), v = svg(480, 300, { 'aria-label': t('aria'), 'data-fit': 1 }), cost = p => { let e = 0, c = 0; for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) { const q = (D(ST[i], p) - D(ST[j], p)) / .3 - (tm[i] - tm[j]); e += q * q; c++; } return Math.sqrt(e / c); };
      const g = s('g', { 'shape-rendering': 'crispEdges' }); let best = null, bc = 1e9, area = 0; for (let y = 0; y < 300; y += 6) for (let x = 0; x < 480; x += 6) { const c = cost([x + 3, y + 3]); if (c < bc) { bc = c; best = [x + 3, y + 3]; } const k = c / 22; if (k < 1) { area++; g.append(s('rect', { x, y, width: 6, height: 6, class: 'fa', opacity: (.75 * (1 - k) + .08).toFixed(2) })); } }
      const SEED = [[best[0], best[1]], [60, 40], [420, 40], [60, 260], [420, 260], [240, 150], [460, 150], [20, 150]], sol = []; if (n > 2) for (const q0 of SEED) { let [x, y] = q0; for (let k = 0; k < 40; k++) { let a = 1e-6, b = 0, d = 1e-6, e = 0, f = 0; for (let i = 0; i < n; i++) for (let m = 0; m < i; m++) { const P = [x, y], di = D(ST[i], P) + 1e-6, dm = D(ST[m], P) + 1e-6, r = (di - dm) - (tm[i] - tm[m]) * .3, gx = (x - ST[i][0]) / di - (x - ST[m][0]) / dm, gy = (y - ST[i][1]) / di - (y - ST[m][1]) / dm; a += gx * gx; b += gx * gy; d += gy * gy; e += gx * r; f += gy * r; } const z = a * d - b * b + 1e-9; let ux = (d * e - b * f) / z, uy = (a * f - b * e) / z; const s1 = Math.min(1, 40 / (Math.hypot(ux, uy) + 1e-9)); x -= ux * s1; y -= uy * s1; } if (x > 0 && x < 480 && y > 0 && y < 300) { const c = cost([x, y]); if (!sol.some(q => D(q, [x, y]) < 6)) sol.push([x, y, c]); } } sol.sort((a, b) => a[2] - b[2]); if (sol.length && sol[0][2] <= bc + .01) best = sol[0]; const amb = sol.filter(q => q[2] < (sol[0][2] + .01 + er * .5)).length > 1;
      v.append(g); ST.forEach((q, i) => v.append(s('circle', { cx: q[0], cy: q[1], r: 8, class: i < n ? 'fb' : 'fs', opacity: i < n ? 1 : .4 }), i < n ? txt(q[0], q[1] + 24, t('ms', { n: (tm[i] - Math.min(...tm)).toFixed(0) }), 'm s') : ''));
      v.append(s('path', { d: `M${L[0] + 3} ${L[1] - 14}L${L[0] - 6} ${L[1] + 2}L${L[0] + 1} ${L[1] + 2}L${L[0] - 3} ${L[1] + 14}L${L[0] + 8} ${L[1] - 4}L${L[0] + 1} ${L[1] - 4}Z`, class: 'fg' })); if (n > 2) (amb ? sol.slice(0, 2) : [best]).forEach(best => v.append(s('circle', { cx: best[0], cy: best[1], r: 11, fill: 'none', class: 'lnr' })));
      v.addEventListener('click', e => { const r = v.getBoundingClientRect(); if (!r.width) return; L = [(e.clientX - r.left) / r.width * 480, (e.clientY - r.top) / r.width * 480].map(Math.round); L[1] = Math.min(296, L[1]); draw(1); });
      const miss = D(best, L), out = L[0] < 60 || L[0] > 420 || L[1] < 40 || L[1] > 260;
      view.replaceChildren(v, h('div', { class: 'reads' }, read(t('zure'), n > 2 && !amb ? t('km', { n: miss < 10 ? miss.toFixed(1) : Math.round(miss) }) : '-')), h('p', { class: 'msg' }, n === 2 ? t('s_two') : amb ? t('s_amb') : miss > 8 ? (out ? t('s_out') : t('s_bad')) : er ? t('s_err') : t('s_ok')));
      if (u) { if (n === 2) one = true; if (one && n >= 3 && miss < 3) api.done(0); if (er >= 5 && miss > 12) api.done(1); if (n === 3 && amb) api.done(2); }
    }
    el.append(slider(t('kyoku'), 2, 5, 1, n, v => t('ka', { n: v }), v => { if (n === 2) one = true; n = v; draw(1); }).el, slider(t('gosa'), 0, 20, 1, 0, v => t('micro', { n: v }), v => { er = v; draw(1); }).el, slider(t('yoko'), 0, 480, 10, L[0], v => t('km', { n: v }), v => { L = [v, L[1]]; draw(1); }).el, slider(t('tate'), 0, 290, 10, L[1], v => t('km', { n: v }), v => { L = [L[0], v]; draw(1); }).el, view); draw();
  });

  /* 3. 光ってから、鳴り終わるまで */
  window.CS.add('ltgsound', (el, t, api) => {
    let km = 3, ac, cur; const view = h('div'), b = bolt(1.5, 9, null), pts = b.on.map(([i]) => [(i % W - 24) * .15, (H - 1 - (i / W | 0)) * .15]), foot = pts[pts.length - 1][0];
    const arr = () => pts.map(([x, y]) => Math.hypot(km + x - foot, y) / .34);
    function draw(u) {
      const A = arr(), a0 = Math.min(...A), a1 = Math.max(...A), v = svg(480, 268, { 'aria-label': t('aria'), 'data-fit': 1 }), K = 27, x0 = 440 - km * K; v.append(line(8, 158, 472, 158, 'ln'));
      let p = ''; b.on.slice(1).forEach(([i, q]) => { const c = j => `${(x0 - ((j % W - 24) * .15 - foot) * K).toFixed(1)} ${(158 - (H - 1 - (j / W | 0)) * .15 * K).toFixed(1)}`; p += `M${c(q)}L${c(i)}`; }); v.append(path(p, 'lnb'), s('circle', { cx: 440, cy: 151, r: 6, class: 'fg' }), txt(440, 176, t('anata'), 'm s'));
      const T = q => 20 + q / 45 * 440, bin = {}; A.forEach(q => { const k = Math.floor(q / .4); bin[k] = (bin[k] || 0) + 1 / (.5 + km * .25); }); v.append(line(20, 240, 460, 240, 'ln')); Object.entries(bin).forEach(([k, n]) => { const z = Math.min(44, n * 1.6); v.append(s('rect', { x: T(k * .4), y: 240 - z, width: 3.4, height: z, class: 'fa' })); }); [0, 10, 20, 30, 40].forEach(q => v.append(txt(T(q), 256, t('byo', { n: q }), 'm s')));
      view.replaceChildren(v, h('div', { class: 'reads' }, read(t('saisho'), t('byo', { n: a0.toFixed(1) })), read(t('nagasa'), t('byo', { n: (a1 - a0).toFixed(1) }))), h('p', { class: 'msg' }, km <= 1 ? t('s_near') : km >= 9 ? t('s_far') : t('s_mid')));
      if (u) { if (Math.abs(a0 - 10) <= 1) api.done(0); if (km >= 9) api.done(1); }
    }
    const play = () => { const Q = window.AudioContext || window.webkitAudioContext; if (!Q) return; ac = ac || new Q(); if (ac.state === 'suspended') ac.resume(); stop(); const A = arr(), a0 = Math.min(...A), F = 22050, N = Math.round(F * (Math.max(...A) - a0 + 1.5)), bf = ac.createBuffer(1, N, F), x = bf.getChannelData(0), R = rng(3); A.forEach(a => { const k = Math.round((a - a0) * F) + 200, g = .5 + R(); for (let i = 0; i < 900 && k + i < N; i++) x[k + i] += g * (i < 30 ? i / 30 : Math.exp(-(i - 30) / 160)) * (R() * 2 - 1); }); let m = 0, l = 0; const c = Math.min(1, 1.1 / (1 + km * .9)); for (let i = 0; i < N; i++) { l += c * (x[i] - l); x[i] = l; m = Math.max(m, Math.abs(l)); } const lv = .7 / (1 + km * .12); for (let i = 0; i < N; i++) x[i] *= lv / m; cur = ac.createBufferSource(); cur.buffer = bf; cur.connect(ac.destination); cur.start(); };
    const stop = () => { if (cur) try { cur.stop(); } catch (e) {} cur = null; };
    el.append(slider(t('kyori'), .5, 12, .5, km, v => t('km', { n: v }), v => { km = v; stop(); draw(1); }).el, h('div', { class: 'row' }, btn(t('narasu'), play, 'main'), btn(t('tomeru'), stop)), view); draw();
  });
})();
