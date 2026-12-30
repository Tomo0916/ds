/* 技術の紹介「GPS」 */
(() => {
  const { add, h, s, svg, txt, box, line, path, arrow, btn, pick, slider, rng } = window.CS;

  /* 図：衛星4つから電波が届く */
  add('gpsfig', (el, t) => {
    const g = svg(720, 330, { 'aria-label': t('title') });
    const S = [[90, 70, 'A'], [260, 38, 'B'], [450, 40, 'C'], [630, 78, 'D']];
    g.append(path('M0 300 Q360 235 720 300 L720 330 L0 330 Z', 'bxs'), txt(360, 318, t('earth'), 'm s'));
    S.forEach(([x, y, n], i) => {
      g.append(line(x, y + 16, 360, 252, 'lna dash'));
      g.append(s('rect', { x: x - 42, y: y - 7, width: 26, height: 14, class: 'bxb' }), s('rect', { x: x + 16, y: y - 7, width: 26, height: 14, class: 'bxb' }), box(x - 14, y - 14, 28, 28, 'bxk', 4), txt(x, y + 5, n, 'm b inv'));
    });
    g.append(box(349, 246, 22, 34, 'bxa', 5));
    g.append(box(14, 130, 200, 62, 'bx', 8), txt(114, 155, t('say1'), 'm s'), txt(114, 177, t('say2'), 'm s b'));
    g.append(box(506, 130, 200, 62, 'bx', 8), txt(606, 155, t('rcv1'), 'm s'), txt(606, 177, t('rcv2'), 'm s b'));
    el.append(g);
  });

  /* 2つの円の交点 */
  function cross(a, r, b, q) {
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (d * d + r * r - q * q) / (2 * d), k = r * r - x * x; if (k < 0) return [];
    const y = Math.sqrt(k), ux = (b[0] - a[0]) / d, uy = (b[1] - a[1]) / d;
    return [[a[0] + ux * x - uy * y, a[1] + uy * x + ux * y], [a[0] + ux * x + uy * y, a[1] + uy * x - ux * y]];
  }
  add('tri', (el, t, api) => {
    const S = [[120, 60], [610, 90], [330, 400]], C = 0.3; // 1ピクセル = 1km、光は 1マイクロ秒に 0.3km
    const PL = [[300, 210], [420, 250], [250, 280], [430, 170]]; let k = 0, err = 130, fix = 0, on = [true, false, false], met = false;
    const out = h('div'), msg = h('p', { class: 'msg', 'aria-live': 'polite' });
    const row = h('div', { class: 'row' });
    const sl = slider(t('fix'), -200, 200, 10, 0, v => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v) + t('us'), v => { fix = v; draw(); });
    function draw() {
      const p = PL[k], R = S.map(q => Math.hypot(p[0] - q[0], p[1] - q[1]) + (err - fix) * C), n = on.filter(Boolean).length;
      row.replaceChildren(...S.map((_, i) => h('button', { type: 'button', class: 'btn sm' + (on[i] ? ' on' : ''), 'aria-pressed': String(on[i]), onclick: () => { on[i] = !on[i]; draw(); } }, t('sat', { n: 'ABC'[i] }))));
      const id = 'c' + Math.random().toString(36).slice(2), g = svg(720, 460, { 'data-fit': 1, 'aria-label': t('aria', { n }) }), z = s('g', { 'clip-path': `url(#${id})` });
      g.append(s('clipPath', { id }, s('rect', { x: 0, y: 0, width: 720, height: 460, rx: 12 })), s('rect', { x: 0, y: 0, width: 720, height: 460, rx: 12, class: 'bxs' }), z);
      S.forEach((q, i) => { if (on[i]) z.append(s('circle', { cx: q[0], cy: q[1], r: Math.max(1, R[i]), class: ['lnb', 'lna', 'lng'][i], fill: 'none' })); });
      const pts = []; for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) if (on[i] && on[j]) pts.push(cross(S[i], R[i], S[j], R[j]));
      met = n === 3 && err === fix;
      if (n === 2) (pts[0] || []).forEach(q => { if (q[0] > 0 && q[0] < 720 && q[1] > 0 && q[1] < 460) z.append(s('circle', { cx: q[0], cy: q[1], r: 8, class: 'fk' })); });
      if (n === 3 && !met && pts.every(q => q.length)) { const near = pts.map((q, i) => { const o = pts.filter((_, j) => j !== i).flat(), f = x => Math.min(...o.map(y => Math.hypot(x[0] - y[0], x[1] - y[1]))); return f(q[0]) < f(q[1]) ? q[0] : q[1]; }); z.append(s('polygon', { points: near.map(x => x.map(v => v.toFixed(1)).join()).join(' '), class: 'bxr' })); near.forEach(q => z.append(s('circle', { cx: q[0], cy: q[1], r: 5, class: 'fr' }))); }
      if (met) z.append(s('circle', { cx: p[0], cy: p[1], r: 13, class: 'bxa' }), s('circle', { cx: p[0], cy: p[1], r: 5, class: 'fa' }), txt(p[0] + 20, p[1] + 5, t('here'), 'b'));
      S.forEach((q, i) => g.append(box(q[0] - 15, q[1] - 15, 30, 30, on[i] ? 'bxk' : 'bx', 5), txt(q[0], q[1] + 5, 'ABC'[i], 'm b' + (on[i] ? ' inv' : ''))));
      out.replaceChildren(g);
      msg.className = 'msg' + (met ? ' ok' : ''); msg.textContent = met ? t('met', { v: Math.abs(err), w: t(err > 0 ? 'slow' : 'fast') }) : t(['n0', 'n1', 'n2', 'n3'][n]);
      if (n === 2) api.done(0); if (met) api.done(k ? 2 : 1);
    }
    el.append(row, out, sl.el, msg, h('div', { class: 'row' }, btn(t('again'), () => { k = (k + 1) % PL.length; err = [130, -90, 170, -150][k]; fix = 0; sl.set(0); }, 'sm')));
    draw();
  });

  /* C/A コード（IS-GPS-200 の G1・G2 の作り方）。tap は衛星ごとの組み合わせ */
  const TAP = { 1: [2, 6], 2: [3, 7], 3: [4, 8] };
  function ca(prn) {
    const a = Array(10).fill(1), b = Array(10).fill(1), [p, q] = TAP[prn], o = [];
    for (let i = 0; i < 1023; i++) {
      o.push((a[9] ^ b[p - 1] ^ b[q - 1]) ? 1 : -1);
      const x = a[2] ^ a[9], y = b[1] ^ b[2] ^ b[5] ^ b[7] ^ b[8] ^ b[9]; a.pop(); a.unshift(x); b.pop(); b.unshift(y);
    }
    return o;
  }
  window.CS.gpsCode = ca;
  add('corr', (el, t, api) => {
    const N = 1023, code = ca(1); let prn = 1, noise = 0, sh = 0, delay = 357, seed = 7, all = false, rx, res, me;
    const out = h('div'), msg = h('p', { class: 'msg', 'aria-live': 'polite' });
    function recv() { const r = rng(seed); rx = code.map((_, i) => code[(i - delay + N) % N] + noise * Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r())); calc(); }
    function calc() { me = ca(prn); res = Array.from({ length: N }, (_, d) => { let v = 0; for (let i = 0; i < N; i++) v += rx[i] * me[(i - d + N) % N]; return v / N; }); draw(); }
    const sls = slider(t('shift'), 0, N - 1, 1, 0, v => String(v), v => { sh = v; draw(); });
    const sln = slider(t('noise'), 0, 4, 1, 0, v => v ? t('nx', { n: v }) : t('n0'), v => { noise = v; all = false; recv(); });
    function draw() {
      const g = svg(720, 380, { 'aria-label': t('aria') }), W = 640, X = 70, M = 56, w = W / M;
      const sq = (f, y, a, c) => { let d = ''; for (let i = 0; i < M; i++) { const v = y - f(i) * a; d += (i ? `L` : `M`) + (X + i * w).toFixed(1) + ' ' + v.toFixed(1) + `L${(X + (i + 1) * w).toFixed(1)} ${v.toFixed(1)}`; } return path(d, c, { fill: 'none' }); };
      const amp = 24 / Math.max(1, noise * 1.8);
      g.append(txt(8, 22, t('rx'), 's b'), sq(i => Math.max(-1.6 / amp * 16, Math.min(1.6 / amp * 16, rx[i])), 56, amp, 'lnb'), txt(8, 112, t('me', { n: prn }), 's b'), sq(i => me[(i - sh + N) % N], 146, 20, 'lna'));
      g.append(txt(8, 206, t('match'), 's b'), line(X, 320, X + W, 320, 'lns'), txt(X - 8, 325, '0', 'e s'), txt(X - 8, 235, '1', 'e s'));
      const y = v => 320 - v * 90, x = d => X + d / (N - 1) * W;
      if (all) g.append(path(res.map((v, d) => (d ? 'L' : 'M') + x(d).toFixed(1) + ' ' + y(v).toFixed(1)).join(''), 'ln', { fill: 'none' }));
      g.append(line(x(sh), 222, x(sh), 330, 'lna dash'), s('circle', { cx: x(sh), cy: y(res[sh]), r: 6, class: 'fa' }), txt(X, 360, t('d0'), 's'), txt(X + W, 360, t('d1'), 'e s'));
      out.replaceChildren(g);
      const top = res.indexOf(Math.max(...res)), hit = res[top] > .6;
      msg.className = 'msg' + (all && hit ? ' ok' : ''); msg.textContent = all ? (hit ? t('peak', { d: top, v: res[top].toFixed(2), us: (top / 1.023).toFixed(0), km: (top / 1.023 * .299792458).toFixed(0) }) : t('none', { v: Math.max(...res).toFixed(2) })) : t('now', { d: sh, v: (Math.round(res[sh] * 100) / 100 + 0).toFixed(2).replace('-', '−') });
    }
    el.append(pick([1, 2, 3].map(n => [n, t('prn', { n })]), prn, v => { prn = v; all = false; calc(); }).el, out, sls.el, sln.el,
      h('div', { class: 'row' }, btn(t('scan'), () => { all = true; const top = res.indexOf(Math.max(...res)); if (res[top] > .6) { sls.set(top); if (prn === 1) api.done(noise >= 4 ? 1 : 0); } else api.done(2); draw(); }, 'primary')), msg);
    recv();
  });
})();
