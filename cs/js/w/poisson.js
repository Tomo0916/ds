/* ポアソン分布：でたらめの見た目、ロンドンの地図、バスの待ち時間、窓口の数 */
(() => {
  const { h, s, svg, txt, box, line, btn, slider, pick, rng } = window.CS;
  const read = (l, v) => h('span', { class: 'read' }, l, h('b', { class: 'mono' }, v));
  const pois = (m, n) => { let p = Math.exp(-m), a = [p]; for (let i = 1; i < n; i++) a.push(p = p * m / i); return a; };
  const dot = (x, y, r, c) => s('circle', { cx: x.toFixed(1), cy: y.toFixed(1), r, class: c });
  const gauss = R => Math.sqrt(-2 * Math.log(1 - R())) * Math.cos(6.2832 * R());

  /* 1. どれが、でたらめ？ */
  window.CS.add('dotrandom', (el, t, api) => {
    const N = 100, L = 140; let round = 0, ans = null, ok = 0; const view = h('div');
    const make = (kind, R) => {
      const p = []; if (kind === 0) for (let i = 0; i < N; i++) p.push([(i % 10 + .5 + (R() - .5) * .78) * L / 10, (Math.floor(i / 10) + .5 + (R() - .5) * .78) * L / 10]);
      else if (kind === 1) for (let i = 0; i < N; i++) p.push([R() * L, R() * L]);
      else { const c = [...Array(7)].map(() => [20 + R() * 100, 20 + R() * 100]); while (p.length < N) { const q = c[Math.floor(R() * 7)], x = q[0] + gauss(R) * 11, y = q[1] + gauss(R) * 11; if (x > 2 && x < L - 2 && y > 2 && y < L - 2) p.push([x, y]); } }
      return p;
    };
    const ord = [[0, 1, 2], [1, 0, 2], [2, 0, 1]];
    function draw() {
      const R = rng(41 + round * 7), v = svg(480, 176, { 'aria-label': t('aria'), 'data-fit': 1 }), o = ord[round];
      o.forEach((k, i) => { const x = 10 + i * 160; v.append(box(x, 6, L, L, ans !== null && k === 1 ? 'bx bxg' : ans === i ? 'bx bxr' : 'bx', 4)); make(k, R).forEach(p => v.append(dot(x + p[0], 6 + p[1], 2.2, 'fk'))); v.append(txt(x + L / 2, 168, ans === null ? 'ABC'[i] : t('k' + k), 'm s')); });
      const row = h('div', { class: 'row' }, ...(ans === null ? [0, 1, 2].map(i => btn('ABC'[i], () => { ans = i; if (o[i] === 1) ok++; api.done(0); if (round === 2) api.done(1); draw(); }, 'sm')) : round < 2 ? [btn(t('tsugi'), () => { round++; ans = null; draw(); })] : []));
      view.replaceChildren(v, row, h('div', { class: 'reads' }, read(t('ro'), `${round + 1} / 3`), read(t('ok'), ok)), h('p', { class: 'msg' }, ans === null ? t('s_q') : o[ans] === 1 ? t('s_ok') : t('s_no')));
    }
    el.append(view); draw();
  });

  /* 2. 576のますに、537個 */
  window.CS.add('londonhits', (el, t, api) => {
    const G = 24, N = 537, REAL = [229, 211, 93, 35, 7, 1], P = pois(N / 576, 5); P.push(1 - P.reduce((a, b) => a + b, 0));
    let mode = 'r', seed = 5, c = 0, u = false; const seen = new Set(), view = h('div');
    function draw() {
      const R = rng(seed), pts = [], cnt = Array(576).fill(0);
      while (pts.length < N) { let x = R() * G, y = R() * G; if (mode === 'k' && pts.length % 10 < 4) { const a = pts.length % 3; x = [6, 15, 18][a] + gauss(R) * 1.6; y = [15, 6, 18][a] + gauss(R) * 1.6; } if (x < 0 || y < 0 || x >= G || y >= G) continue; pts.push([x, y]); cnt[Math.floor(y) * G + Math.floor(x)]++; }
      const hist = [0, 0, 0, 0, 0, 0]; cnt.forEach(k => hist[Math.min(5, k)]++);
      const mean = N / 576, va = cnt.reduce((a, k) => a + (k - mean) ** 2, 0) / 576;
      const v = svg(480, 470, { 'aria-label': t('aria'), 'data-fit': 1 }), q = 10, x0 = 120;
      v.append(s('rect', { x: x0, y: 4, width: 240, height: 240, class: 'bx' }));
      for (let i = 1; i < G; i++) v.append(s('line', { x1: x0 + i * q, y1: 4, x2: x0 + i * q, y2: 244, class: 'lns', opacity: .35 }), s('line', { x1: x0, y1: 4 + i * q, x2: x0 + 240, y2: 4 + i * q, class: 'lns', opacity: .35 }));
      pts.forEach(p => v.append(dot(x0 + p[0] * q, 4 + p[1] * q, 2, 'fa')));
      const Y = 440, m = 300, hh = k => k / m * 150;
      hist.forEach((k, i) => { const x = 34 + i * 72; [[k, 'fa'], [P[i] * 576, 'fs'], [REAL[i], 'fb']].forEach(([w, cl], j) => { v.append(s('rect', { x: x + j * 18, y: Y - hh(w), width: 16, height: Math.max(1, hh(w)), class: cl })); }); v.append(txt(x + 26, Y - hh(Math.max(k, P[i] * 576, REAL[i])) - 6, k, 'm s mono'), txt(x + 26, Y + 20, t(i === 5 ? 'over' : 'ko', { n: i }), 'm s')); });
      v.append(line(24, Y, 470, Y, 'ln')); [['fa', 'g_a'], ['fs', 'g_p'], ['fb', 'g_r']].forEach(([cl, k], i) => v.append(s('rect', { x: 190 + 0 * i, y: 268 + i * 20, width: 12, height: 12, class: cl }), txt(208, 279 + i * 20, t(k), 's')));
      view.replaceChildren(v, h('div', { class: 'reads' }, read(t('hei'), mean.toFixed(2)), read(t('bun'), va.toFixed(2))), h('p', { class: 'msg' }, mode === 'r' ? t('s_r', { n: hist[3] + hist[4] + hist[5] }) : t('s_k')));
      if (u) { if (mode === 'r') { c++; if (c >= 3) api.done(0); } else api.done(1); }
    }
    el.append(pick([['r', t('m_r')], ['k', t('m_k')]], mode, v => { mode = v; u = true; draw(); }).el, h('div', { class: 'row' }, btn(t('mo'), () => { seed += 13; u = true; draw(); })), view); draw();
  });

  /* 3. 平均10分おきのバス */
  window.CS.add('gapbus', (el, t, api) => {
    let mode = 'd', R = rng(9), n = 0, sw = 0, sg = 0, last = null; const did = new Set(), view = h('div');
    const gap = () => mode === 'd' ? 10 : -10 * Math.log(1 - R());
    let bus = [];
    const lay = () => { bus = [0]; while (bus[bus.length - 1] < 4000) bus.push(bus[bus.length - 1] + gap()); };
    const reset = () => { R = rng(9); n = sw = sg = 0; last = null; lay(); };
    function go(k) { for (let i = 0; i < k; i++) { const x = 60 + R() * 3800, j = bus.findIndex(b => b > x); last = { x, a: bus[j - 1], b: bus[j] }; n++; sw += bus[j] - x; sg += bus[j] - bus[j - 1]; } if (n >= 300) { did.add(mode); api.done(0); if (did.size === 2) api.done(1); } draw(); }
    function draw() {
      const v = svg(480, 120, { 'aria-label': t('aria'), 'data-fit': 1 }), c = last ? (last.a + last.b) / 2 : 330, x = m => 240 + (m - c) * 6;
      v.append(line(10, 70, 470, 70, 'ln'));
      if (last) v.append(s('rect', { x: Math.max(10, x(last.a)), y: 62, width: Math.min(470, x(last.b)) - Math.max(10, x(last.a)), height: 16, class: 'fs', opacity: .5 }));
      bus.forEach(b => { const X = x(b); if (X > 10 && X < 470) v.append(s('rect', { x: X - 8, y: 60, width: 16, height: 20, rx: 4, class: 'fb' })); });
      if (last) { const X = x(last.x); v.append(dot(X, 40, 6, 'fa'), line(X, 46, X, 62, 'lna'), txt(X, 26, t('kita'), 'm s'), txt(240, 106, t('kan', { n: (last.b - last.a).toFixed(1) }), 'm s')); }
      view.replaceChildren(v, h('div', { class: 'reads' }, read(t('nn'), n), read(t('wa'), n ? t('fun', { n: (sw / n).toFixed(1) }) : '-'), read(t('ga'), n ? t('fun', { n: (sg / n).toFixed(1) }) : '-')), h('p', { class: 'msg' }, n < 300 ? t('s0') : mode === 'd' ? t('s_d') : t('s_r')));
    }
    lay(); el.append(pick([['d', t('m_d')], ['r', t('m_r')]], mode, v => { mode = v; reset(); draw(); }).el, h('div', { class: 'row' }, btn(t('one'), () => go(1)), btn(t('many'), () => go(500))), view); draw();
  });

  /* 4. 窓口を、いくつ用意するか */
  window.CS.add('capslots', (el, t, api) => {
    let m = 4, c = 4; const view = h('div'), good = new Set();
    function draw(u) {
      const p = pois(m, 90), over = 1 - p.slice(0, c + 1).reduce((a, b) => a + b, 0), top = Math.max(...p), X = m <= 10 ? 24 : 80, w = 440 / X;
      const v = svg(480, 200, { 'aria-label': t('aria'), 'data-fit': 1 });
      p.slice(0, X).forEach((q, i) => v.append(s('rect', { x: 24 + i * w, y: 160 - q / top * 130, width: Math.max(1, w - 1.5), height: Math.max(.5, q / top * 130), class: i > c ? 'fr' : 'fb' })));
      const cx = 24 + (c + 1) * w; v.append(line(20, 160, 468, 160, 'ln'), line(cx, 14, cx, 166, 'lna dash'));
      for (let i = 0; i < X; i += m <= 10 ? 4 : 20) v.append(txt(24 + i * w + w / 2, 182, i, 'm s'));
      view.replaceChildren(v, h('div', { class: 'reads' }, read(t('ov'), (Math.max(0, over) * 100).toFixed(1) + '%'), read(t('ra'), t('bai', { n: (c / m).toFixed(1) }))), h('p', { class: 'msg' }, over > .3 ? t('s_h') : over > .01 ? t('s_m') : c > 1 && (over + p[c]) > .01 ? t('s_j') : t('s_o')));
      const just = over <= .01 && over + p[c] > .01;
      if (u && just) { if (m === 4) good.add(4); if (m === 40) good.add(40); if (good.has(4)) api.done(0); if (good.has(40)) api.done(1); }
    }
    const cs = slider(t('mado'), 1, 70, 1, c, v => t('ko', { n: v }), v => { c = v; draw(1); });
    el.append(pick([[4, t('m4')], [40, t('m40')]], m, v => { m = v; draw(1); }).el, cs.el, view); draw();
  });
})();
