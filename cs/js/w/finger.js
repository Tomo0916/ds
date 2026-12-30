/* 技術の紹介「指紋認証」 */
(() => {
  const { add, h, s, svg, txt, line, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x);
  /* 1ミリ＝10。指は横16ミリ、縦20ミリのだ円。特徴点は [x, y, 向き, 符号] */
  const flow = (x, y) => Math.atan2(-x, y * .7 + 1e-9), inF = (x, y) => (x / 76) ** 2 + (y / 96) ** 2 < 1;
  const finger = (sd, n = 32) => { const r = rng(sd), P = []; let g = 0; while (P.length < n && g++ < 5000) { const x = (r() - .5) * 152, y = (r() - .5) * 192; if (!inF(x, y) || P.some(p => Math.hypot(p[0] - x, p[1] - y) < 13)) continue; P.push([x, y, flow(x, y) + (r() < .5 ? Math.PI : 0) + (r() - .5) * .5, P.length % 2 ? 1 : -1]); } return P; };
  /* 読みとり機に置いたときの点。中心 (cx, cy)、半径 R の中だけが写り、少しずれ、いくつか落ち、よけいな点もまじる */
  const scan = (P, sd, R, o = {}) => { const r = rng(sd), th = o.th ?? (r() - .5) * .9, cx = o.cx ?? (r() - .5) * 40, cy = o.cy ?? (r() - .5) * 60, c = Math.cos(th), k = Math.sin(th), Q = []; P.forEach(p => { const x = p[0] - cx, y = p[1] - cy; if (Math.hypot(x, y) > R || r() < .1) return; const u = x + (r() - .5) * 5, v = y + (r() - .5) * 5; Q.push([u * c - v * k, u * k + v * c, p[2] + th + (r() - .5) * .25]); }); const ex = Math.round(R * R / 2600); for (let i = 0; i < ex; i++) { const a = r() * 6.283, q = Math.sqrt(r()) * R; Q.push([q * Math.cos(a), q * Math.sin(a), r() * 6.283]); } return Q; };
  const ang = a => Math.abs(((a % 6.28319) + 9.42478) % 6.28319 - Math.PI), move = (Q, th, dx, dy) => { const c = Math.cos(th), k = Math.sin(th); return Q.map(q => [q[0] * c - q[1] * k + dx, q[0] * k + q[1] * c + dy, q[2] + th]); };
  const hits = (P, Q) => { const used = new Set(), H = []; Q.forEach((q, j) => { let b = -1, bd = 6; P.forEach((p, i) => { if (used.has(i)) return; const d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d < bd && ang(p[2] - q[2]) < .4) { bd = d; b = i; } }); if (b >= 0) { used.add(b); H.push([b, j]); } }); return H; };
  /* 点を1組ずつ重ねてみて、いちばん多く合う置き方を探す */
  const best = (P, Q) => { let B = [0, 0, 0, 0]; P.forEach(p => Q.forEach(q => { const th = p[2] - q[2], c = Math.cos(th), k = Math.sin(th), dx = p[0] - (q[0] * c - q[1] * k), dy = p[1] - (q[0] * k + q[1] * c); if (Math.hypot(dx, dy) > 90) return; const n = hits(P, move(Q, th, dx, dy)).length; if (n > B[0]) B = [n, th, dx, dy]; })); return B; };

  const paint = (c, P, on) => { const W = c.width, H = c.height, x = c.getContext('2d'); if (!x) return; const I = x.createImageData(W, H), k = 200 / H; for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const u = (i - W / 2) * k, v = (j - H / 2) * k, o = (j * W + i) * 4; let g = 250; if (on && inF(u, v)) { let f = Math.sqrt(u * u * 1.45 + (v + 6) * (v + 6) * .85 + 30) * 1.12; for (const p of P) f += p[3] * Math.atan2(v - p[1], u - p[0]); const e = 1 - (u / 76) ** 2 - (v / 96) ** 2; g = 250 - 200 * Math.min(1, e * 6) / (1 + Math.exp(-6 * Math.cos(f))); } I.data[o] = I.data[o + 1] = I.data[o + 2] = g; I.data[o + 3] = 255; } x.putImageData(I, 0, 0); };

  add('fpsee', (el, t, api) => {
    let sd = 3, P, F, all = 0, ridge = 1; const W = 300, H = 370, c = h('canvas', { width: W, height: H, role: 'img', 'aria-label': t('aria'), style: 'width:100%;max-width:340px;border-radius:12px;display:block;touch-action:manipulation;cursor:crosshair' }), view = h('div'), B = btn(t('all'), () => { all = 1 - all; draw(1); }, 'sm'), R = btn(t('ridge'), () => { ridge = 1 - ridge; draw(1); }, 'sm');
    const init = () => { P = finger(sd, 14).filter(p => (p[0] / 76) ** 2 + (p[1] / 96) ** 2 < .8); F = new Set(); all = 0; ridge = 1; draw(); }; let last = 'm0';
    c.addEventListener('click', e => { const b = c.getBoundingClientRect(), k = 200 / H, u = ((e.clientX - b.left) / b.width * W - W / 2) * k, v = ((e.clientY - b.top) / b.height * H - H / 2) * k; let j = -1, d = 9; P.forEach((p, i) => { const q = Math.hypot(p[0] - u, p[1] - v); if (q < d) { d = q; j = i; } }); last = j < 0 ? 'm2' : 'm1'; if (j >= 0) F.add(j); draw(1); });
    el.append(c, h('div', { class: 'row' }, B, R, btn(t('next'), () => { sd++; last = 'm0'; init(); }, 'sm')), view);
    function draw(d) {
      B.setAttribute('aria-pressed', String(!!all)); R.setAttribute('aria-pressed', String(!ridge)); paint(c, P, ridge); const x = c.getContext('2d'), k = H / 200; if (x) P.forEach((p, i) => { if (!all && !F.has(i)) return; const u = p[0] * k + W / 2, v = p[1] * k + H / 2; x.strokeStyle = F.has(i) ? '#e24a00' : '#1f5fd0'; x.lineWidth = 3; x.beginPath(); x.arc(u, v, 10, 0, 7); x.moveTo(u + 10 * Math.cos(p[2]), v + 10 * Math.sin(p[2])); x.lineTo(u + 21 * Math.cos(p[2]), v + 21 * Math.sin(p[2])); x.stroke(); });
      view.replaceChildren(h('div', { class: 'read' }, rd(t('got'), `${F.size} / ${P.length}`)), msg(t(!ridge ? 'm3' : all ? 'm4' : last))); if (!d) return; if (F.size >= 5) api.done(0); if (all && !ridge) api.done(1);
    }
    init();
  });

  add('fpmatch', (el, t, api) => {
    const A = finger(21), S = [scan(A, 5, 62, { th: .42, cx: 12, cy: -14 }), scan(finger(58), 6, 62, { th: -.2, cx: 0, cy: 10 })]; let w = 0, th = 0, dx = 0, dy = 0; const view = h('div'), f = v => (v > 0 ? '+' : '') + v; const a = slider(t('th'), -45, 45, 1, 0, v => f(+v) + '°', v => { th = +v; draw(1); }), b = slider(t('dx'), -40, 40, 1, 0, f, v => { dx = +v; draw(1); }), c = slider(t('dy'), -40, 40, 1, 0, f, v => { dy = +v; draw(1); });
    const set = (x, y, z) => { th = x; dx = y; dy = z; a.set(x); b.set(y); c.set(z); }; el.append(row(t('w'), pick([[0, t('w0')], [1, t('w1')]], w, v => { w = +v; set(0, 0, 0); draw(1); }).el), a.el, b.el, c.el, h('div', { class: 'row' }, btn(t('auto'), () => { const [, q, x, y] = best(A, S[w]); set(Math.round((((q * 57.2958) % 360) + 540) % 360 - 180), Math.round(x), Math.round(y)); draw(1, 1); }, 'primary')), view);
    function draw(u, au) {
      const Q = move(S[w], th / 57.2958, dx, dy), H = hits(A, Q), n = H.length, ha = new Set(H.map(e => e[0])), hb = new Set(H.map(e => e[1])), g = svg(480, 330, { 'aria-label': t('aria') }), X = x => 240 + x * 1.55, Y = y => 165 + y * 1.55, tick = (p, col, r) => line(X(p[0]) + r * Math.cos(p[2]), Y(p[1]) + r * Math.sin(p[2]), X(p[0]) + (r + 9) * Math.cos(p[2]), Y(p[1]) + (r + 9) * Math.sin(p[2]), col);
      g.append(s('ellipse', { cx: 240, cy: 165, rx: 76 * 1.55, ry: 96 * 1.55, style: 'fill:none;stroke:var(--line);stroke-width:1.5' })); A.forEach((p, i) => { const o = ha.has(i); g.append(s('circle', { cx: X(p[0]), cy: Y(p[1]), r: 7, style: `fill:none;stroke:var(${o ? '--ok' : '--blue'});stroke-width:${o ? 3 : 2}` }), tick(p, o ? 'ln lng' : 'ln lnb', 7)); }); Q.forEach((p, i) => { const o = hb.has(i); g.append(s('circle', { cx: X(p[0]), cy: Y(p[1]), r: 3.5, style: `fill:var(${o ? '--ok' : '--acc'})` }), tick(p, o ? 'ln lng' : 'ln lna', 4)); });
      const key = (st, l) => h('span', { style: 'font-size:14px;margin-right:16px' }, h('i', { style: `display:inline-block;width:11px;height:11px;border-radius:50%;margin-right:6px;${st}` }), l); view.replaceChildren(g, h('div', {}, key('border:2.5px solid var(--blue)', t('ka')), key('background:var(--acc)', t('kb')), key('background:var(--ok)', t('kc'))), h('div', { class: 'read' }, rd(t('n'), `${n} / ${Q.length}`, n >= 12 ? 'ok' : '')), msg(t(n >= 12 ? 'm1' : w && au ? 'm2' : 'm0', { n }))); if (!u) return; if (!w && n >= 12) api.done(0); if (w && au) api.done(1);
    }
    draw();
  });

  /* 本人どうし40組、別人どうし120組を、上の scan と best で照合した点数の分布（その場で計算すると、スマホでは数秒かかるので、前もって計算した値） */
  add('fppart', (el, t, api) => {
    const D = { 30: [[1,5,11,9,12,1,1], [9,93,17,1]], 35: [[0,2,4,9,15,7,2,1], [0,74,41,5]], 40: [[0,0,2,5,7,11,5,7,2,1], [0,21,85,13,1]], 45: [[0,0,1,2,4,4,5,11,4,5,3,1], [0,4,74,39,3]], 50: [[0,0,0,0,5,3,1,7,10,5,4,3,0,2], [0,1,62,45,11,1]], 55: [[0,0,0,0,1,3,1,4,6,0,13,5,3,3,1], [0,0,27,70,21,1,1]], 60: [[0,0,0,0,0,0,1,1,1,3,9,4,5,6,5,5], [0,0,9,61,38,12]], 65: [[0,0,0,0,0,0,0,0,1,2,2,3,9,3,8,3,5,2,1,1], [0,0,2,40,59,18,1]], 70: [[0,0,0,0,0,0,0,0,1,0,0,2,1,2,4,3,11,7,6,0,2,0,1], [0,0,0,12,70,27,10,1]], 75: [[0,0,0,0,0,0,0,0,0,0,1,1,0,0,1,2,5,4,7,10,4,1,2,2], [0,0,0,8,53,48,11]], 80: [[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,5,3,4,6,11,5,2,3], [0,0,0,1,38,66,13,2]] }, tot = A => A.reduce((a, b) => a + b, 0);
    let R = 70, T = 9; const view = h('div'); el.append(slider(t('r'), 30, 80, 5, R, v => t('mm', { n: (v / 5).toFixed(0) }), v => { R = +v; draw(1); }).el, slider(t('t'), 2, 20, 1, T, v => t('ten', { n: v }), v => { T = +v; draw(1); }).el, view);
    function draw(u) {
      const [G, I] = D[R], cnt = (A, k) => (A[k] || 0) / tot(A), from = (A, a, b) => tot(A.slice(a, b)) / tot(A), g = svg(480, 250, { 'aria-label': t('aria') }), X = k => 24 + k * 19.5; [[I, 112, '--acc', 0], [G, 226, '--blue', 1]].forEach(([A, y0, col, me]) => { let mx = 0; for (let k = 0; k <= 22; k++) mx = Math.max(mx, cnt(A, k)); for (let k = 0; k <= 22; k++) { const v = cnt(A, k); if (v) { const bad = me ? k < T : k >= T; g.append(s('rect', { x: X(k) - 8, y: y0 - v / mx * 82, width: 16, height: v / mx * 82, rx: 2, style: `fill:var(${bad ? '--ng' : col})` })); } } g.append(line(14, y0, 466, y0, 'ln'), txt(466, y0 - 90, t('g' + me), 'e s b')); });
      for (let k = 0; k <= 22; k += 5) g.append(txt(X(k), 242, k, 'm s')); g.append(line(X(T) - 10, 14, X(T) - 10, 226, 'ln dash')); const fa = from(I, T), fr = from(G, 0, T), pc = v => (v * 100).toFixed(v && v < .1 ? 1 : 0) + '%';
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('fa'), pc(fa), fa ? 'ng' : 'ok'), rd(t('fr'), pc(fr), fr > .1 ? 'ng' : 'ok')), msg(t(R <= 45 ? 'm2' : fa ? 'm1' : fr > .05 ? 'm3' : 'm0'))); if (!u) return; if (!fa && fr <= .05) api.done(0); if (R <= 40 && fr <= .25 && fa > 0) api.done(1); view.dataset.v = Math.round(fa * 1000) / 10 + '/' + Math.round(fr * 1000) / 10;
    }
    draw();
  });
})();
