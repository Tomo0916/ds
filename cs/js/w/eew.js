/* 技術の紹介「緊急地震速報」：波と知らせの競争、震源さがし、点の予想とまわりからの予想 */
(() => {
  const { add, h, s, svg, txt, line, btn, pick, slider, rng } = window.CS;
  /* 時間のつまみと ▶。画面から消えたら止まる */
  const clock = (t, max, step, set, get) => { let id = 0, b; const stop = () => { clearInterval(id); id = 0; b.textContent = t('play'); }, sl = slider(t('t'), 0, max, .5, get(), v => t('sv', { n: v }), v => set(v)); b = btn(t('play'), () => { if (id) return stop(); if (get() >= max) sl.set(0); b.textContent = t('stop'); id = setInterval(() => { if (!b.isConnected || get() >= max) return stop(); sl.set(Math.min(max, get() + step)); }, 60); }, 'primary'); return { el: h('div', {}, sl.el, h('div', { class: 'row' }, b)), sl }; };

  add('quake', (el, t, api) => {
    let d = 100, dep = 10, c = 4, now = 0; const view = h('div'), r = rng(7), K = 1.6, E = [140, 100], S = [];
    for (let i = -5; i < 14; i++) for (let j = -4; j < 5; j++) S.push([(i + .5 + r() * .7 - .35) * 18, (j + .5 + r() * .7 - .35) * 18]);
    const calc = () => { const p = S.map(q => Math.hypot(q[0], q[1], dep) / 7).sort((a, b) => a - b), a = p[1] + c, R = Math.hypot(d, dep); return { a, p: R / 7, s: R / 4, m: R / 4 - a }; };
    const C = clock(t, 60, .5, v => { now = v; draw(); }, () => now);
    el.append(slider(t('d'), 5, 200, 5, d, v => t('km', { n: v }), v => { d = v; draw(); }).el, slider(t('h'), 5, 60, 5, dep, v => t('km', { n: v }), v => { dep = v; draw(); }).el, slider(t('c'), 1, 8, .5, c, v => t('sv', { n: v }), v => { const o = calc().m; c = v; if (o < 0 && calc().m >= 0) api.done(2); draw(); }).el, C.el, view);
    function draw() {
      const q = calc(), g = svg(480, 290, { 'aria-label': t('aria') }), rad = v => { const x = (v * now) ** 2 - dep * dep; return x > 0 ? Math.sqrt(x) * K : 0; }, bl = (4 * q.a) ** 2 - dep * dep, tx = E[0] + d * K, late = q.m < 0;
      const clip = s('clipPath', { id: 'eew-map' }, s('rect', { x: 0, y: 0, width: 480, height: 200 })), G = s('g', { 'clip-path': 'url(#eew-map)' }); g.append(clip, s('rect', { x: 1, y: 1, width: 478, height: 198, rx: 8, style: 'fill:var(--soft);stroke:var(--rule)' }), G);
      if (bl > 0) G.append(s('circle', { cx: E[0], cy: E[1], r: Math.sqrt(bl) * K, style: 'fill:color-mix(in srgb,var(--ink) 16%,transparent)' }));
      S.forEach(o => { const hit = Math.hypot(o[0], o[1], dep) / 7 <= now; G.append(s('rect', { x: E[0] + o[0] * K - 3, y: E[1] + o[1] * K - 3, width: 6, height: 6, style: `fill:${hit ? 'var(--acc)' : 'color-mix(in srgb,var(--ink) 34%,var(--card))'}` })); });
      [[7, '--blue'], [4, '--ng']].forEach(([v, k]) => { const R = rad(v); if (R) G.append(s('circle', { cx: E[0], cy: E[1], r: R, style: `fill:none;stroke:var(${k});stroke-width:${v === 4 ? 5 : 3}` })); });
      G.append(txt(E[0], E[1] + 9, '✕', 'm xl b r'), txt(E[0], E[1] + 32, t('src'), 'm s b'), s('circle', { cx: tx, cy: E[1], r: 11, style: `fill:var(${now >= q.s ? '--ng' : now >= q.a ? '--ok' : '--card'});stroke:var(--line);stroke-width:2.5` }), txt(tx, E[1] - 20, t('town'), 'm b'));
      const X = v => 14 + v * 7.5; g.append(line(X(0), 250, X(60), 250, 'ln')); for (let v = 0; v <= 60; v += 10) g.append(line(X(v), 246, X(v), 254, 'ln'), txt(X(v), 274, v, 'm s mono'));
      g.append(line(X(now), 216, X(now), 254, 'ln dash')); [[q.p, '--blue', 6], [q.s, '--ng', 9], [q.a, '--ok', 9]].forEach(([v, k, z]) => { if (v <= 60) g.append(s('circle', { cx: X(v), cy: 250, r: z, style: `fill:var(${k});stroke:var(--card);stroke-width:2` })); });
      const lg = (k, n) => h('span', { style: 'display:inline-flex;align-items:center;gap:6px;margin-right:14px' }, h('i', { style: `width:14px;height:14px;border-radius:50%;background:var(${k})` }), t(n));
      if (q.m > 20) api.done(0); if (late) api.done(1);
      view.replaceChildren(h('div', { class: 'read' }, h('div', {}, h('span', {}, t('spare')), h('b', { class: late ? 'ng' : 'ok' }, late ? t('late') : t('sv', { n: q.m.toFixed(1) })))), g, h('p', { class: 'lbl' }, lg('--ok', 'tl0'), lg('--blue', 'tl1'), lg('--ng', 'tl2')), h('p', { class: 'msg', 'aria-live': 'off', style: 'min-height:3.4em' }, t(late ? 'ng' : 'ok', { a: q.a.toFixed(1), s: q.s.toFixed(1) })));
    }
    draw();
  });

  add('locate', (el, t, api) => {
    const P = [[22, 24], [96, 18], [70, 78], [18, 82], [112, 66]], Q = [[58, 44], [40, 62], [88, 46], [34, 34]], L = 'ABCDE'; let k = 0, g = [20, 50], use = 3, heat = false; const view = h('div'), bar = h('div', { class: 'row' }), V = 7;
    const ob = () => { const a = P.map(p => Math.hypot(p[0] - Q[k][0], p[1] - Q[k][1]) / V), m = Math.min(...a.slice(0, use)); return a.map(v => Math.round((v - m) * 10) / 10); }, dev = (x, y, o) => { const u = P.slice(0, use).map((p, i) => o[i] - Math.hypot(p[0] - x, p[1] - y) / V), m = u.reduce((a, b) => a + b, 0) / use; return u.map(v => v - m); };
    el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('use')), pick([2, 3, 5].map(v => [v, t('u' + v)]), 3, v => { use = v; draw(); }).el), bar, view);
    function draw() {
      const o = ob(), D = dev(g[0], g[1], o), e = Math.max(...D.map(Math.abs)), S = svg(480, 366, { 'aria-label': t('aria'), style: 'cursor:crosshair;touch-action:none' }), K = 3.6, X = v => 6 + v * K, Y = v => 6 + v * K;
      S.append(s('rect', { x: 6, y: 6, width: 468, height: 360, rx: 6, style: 'fill:var(--soft);stroke:var(--rule)' }));
      if (heat) for (let i = 0; i < 26; i++) for (let j = 0; j < 20; j++) { const q = Math.max(...dev(i * 5 + 2.5, j * 5 + 2.5, o).map(Math.abs)), a = Math.exp(-((q / .42) ** 2)); if (a > .02) S.append(s('rect', { x: X(i * 5), y: Y(j * 5), width: 18, height: 18, style: `fill:color-mix(in srgb,var(--acc) ${Math.round(a * 100)}%,transparent)` })); }
      P.slice(0, use).forEach((p, i) => { S.append(s('rect', { x: X(p[0]) - 13, y: Y(p[1]) - 13, width: 26, height: 26, rx: 5, style: 'fill:var(--card);stroke:var(--line);stroke-width:2' }), txt(X(p[0]), Y(p[1]) + 6, L[i], 'm b'), txt(X(p[0]), Y(p[1]) + 32, o[i] ? t('later', { n: o[i].toFixed(1) }) : t('first'), 'm s b')); });
      const ok = e <= .3 && use > 2; S.append(s('circle', { cx: X(g[0]), cy: Y(g[1]), r: 11, style: `fill:none;stroke:var(${ok ? '--ok' : '--ng'});stroke-width:4` }), s('circle', { cx: X(g[0]), cy: Y(g[1]), r: 3, style: `fill:var(${ok ? '--ok' : '--ng'})` }));
      const B = svg(480, 96, { 'aria-label': t('aria') }); D.forEach((v, i) => { const x = 48 + i * 96, w = Math.max(-42, Math.min(42, v * 9)); B.append(line(x, 26, x, 66, 'lns'), txt(x, 18, L[i], 'm b'), s('rect', { x: Math.min(x, x + w), y: 34, width: Math.max(2, Math.abs(w)), height: 24, rx: 3, style: `fill:var(${Math.abs(v) <= .3 ? '--ok' : '--ng'})` }), txt(x, 86, (v >= 0 ? '+' : '−') + Math.abs(v).toFixed(1), 'm s mono')); });
      const mv = ev => { const r = S.getBoundingClientRect(); if (!r.width) return; const x = ((ev.clientX - r.left) / r.width * 480 - 6) / K, y = ((ev.clientY - r.top) / r.height * 366 - 6) / K; if (x < 0 || x > 130 || y < 0 || y > 100) return; g = [Math.round(x), Math.round(y)]; draw(); };
      S.addEventListener('pointerdown', ev => { mv(ev); const m = e2 => mv2(e2), u = () => { window.removeEventListener('pointermove', m); window.removeEventListener('pointerup', u); window.removeEventListener('pointercancel', u); }; window.addEventListener('pointermove', m); window.addEventListener('pointerup', u); window.addEventListener('pointercancel', u); });
      const mv2 = ev => { const n = view.querySelector('svg'); if (!n) return; const r = n.getBoundingClientRect(); if (!r.width) return; const x = ((ev.clientX - r.left) / r.width * 480 - 6) / K, y = ((ev.clientY - r.top) / r.height * 366 - 6) / K; if (x < 0 || x > 130 || y < 0 || y > 100) return; g = [Math.round(x), Math.round(y)]; draw(); };
      if (ok) api.done(0); if (heat) api.done(use === 2 ? 1 : 2);
      const nud = (x, y, a, l) => btn(a, () => { g = [Math.max(0, Math.min(130, g[0] + x)), Math.max(0, Math.min(100, g[1] + y))]; draw(); }, 'sm');
      bar.replaceChildren(nud(-2, 0, '←'), nud(2, 0, '→'), nud(0, -2, '↑'), nud(0, 2, '↓'), btn(t(heat ? 'hide' : 'map'), () => { heat = !heat; draw(); }, heat ? 'sm' : 'primary'), btn(t('new'), () => { k = (k + 1) % Q.length; heat = false; g = [20, 50]; draw(); }, 'sm'));
      view.replaceChildren(h('div', { class: 'read' }, h('div', {}, h('span', {}, t('err')), h('b', { class: ok ? 'ok' : '' }, t('sv', { n: e.toFixed(1) })))), S, B, h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, t(heat ? 'm' + use : ok ? 'hit' : 'say')));
    }
    draw();
  });

  add('bigone', (el, t, api) => {
    const N = 28, SP = 20, E = 60, FAR = 23, f = R => Math.max(0, 6.4 - 2.3 * Math.log10(R / 25)); let len = 0, way = 0, now = 0; const view = h('div'), LV = v => v < .5 ? '0' : v < 1.5 ? t('i1') : v < 2.5 ? t('i2') : v < 3.5 ? t('i3') : v < 4.5 ? t('i4') : v < 5 ? t('i5') : v < 5.5 ? t('i6') : v < 6 ? t('i7') : t('i8');
    const memo = {}, obs = (i, u) => { const L = len ? 400 : 40, k = len * 1e6 + i * 1e3 + u * 2; if (memo[k] !== undefined) return memo[k]; let m = 0; for (let q = 0; q <= L; q += 5) { const R = Math.hypot(i * SP - E - q, 40); if (q / 3 + R / 4 <= u) m = Math.max(m, f(R)); } return memo[k] = m; };
    const pred = (i, u) => { if (!way) return u >= 10 ? f(Math.hypot(i * SP - E, 40)) : 0; let m = 0; for (let j = 0; j < N; j++) if (Math.abs(j - i) * SP <= 30) m = Math.max(m, obs(j, u)); return m; };
    const C = clock(t, 200, 2, v => { now = v; draw(); }, () => now);
    el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('len')), pick([[0, t('l0')], [1, t('l1')]], 0, v => { len = v; draw(); }).el), h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('way')), pick([[0, t('w0')], [1, t('w1')]], 0, v => { way = v; draw(); }).el), C.el, view);
    const first = g => { for (let u = 0; u <= 200; u += .5) if (g(u) >= 4.5) return u; return -1; };
    function draw() {
      const g = svg(480, 330, { 'aria-label': t('aria') }), X = i => 32 + i * 16.2, Y = v => 250 - v * 32, L = len ? 400 : 40, fr = Math.min(L, now * 3);
      [2, 4, 6].forEach(v => g.append(line(22, Y(v), 478, Y(v), 'lns'), txt(17, Y(v) + 5, v, 'e s mono')));
      for (let i = 0; i < N; i++) { const o = obs(i, now), p = pred(i, now); g.append(s('rect', { x: X(i) - 6, y: Y(o), width: 12, height: o * 32, style: `fill:var(${o >= 4.5 ? '--ng' : '--blue'})` })); if (p > .5) g.append(s('rect', { x: X(i) - 7.5, y: Y(p) - 3, width: 15, height: 6, rx: 2, style: 'fill:var(--acc);stroke:var(--card);stroke-width:1' })); }
      g.append(line(22, Y(4.5), 478, Y(4.5), 'ln lnr dash'), line(22, 250, 478, 250, 'ln')); const kx = v => X((E + v) / SP); g.append(line(kx(0), 292, kx(L), 292, 'lns'), line(kx(0), 292, kx(fr), 292, 'ln lna')); g.lastChild.style.strokeWidth = 9; g.append(txt(kx(0), 300, '★', 'm l ac')); g.append(txt(X(FAR), 272, '▲', 'm s b'), txt(X(FAR), 322, t('near'), 'm b'));
      const o = obs(FAR, now), p = pred(FAR, now), a = first(u => pred(FAR, u)), z = first(u => obs(FAR, u)), warned = a >= 0 && now >= a;
      if (len && now >= 200 && !way) api.done(0); if (len && way && warned) api.done(1);
      const rd = (k, v, c) => h('div', {}, h('span', {}, t(k)), h('b', { class: c || '' }, v)), lg = (c, k) => h('span', { style: 'display:inline-flex;align-items:center;gap:6px;margin-right:14px' }, h('i', { style: `width:16px;height:${k === 'lg0' ? 14 : 6}px;border-radius:3px;background:${c}` }), t(k));
      view.replaceChildren(h('div', { class: 'read' }, rd('now', LV(o), o >= 4.5 ? 'ng' : ''), rd('pred', p ? LV(p) : t('yet'), p >= 4.5 ? 'ng' : ''), rd('spare', warned && z >= 0 ? t('sv', { n: Math.max(0, z - a) }) : now >= 200 ? t('none') : t('yet'))), g, h('p', { class: 'lbl' }, lg('var(--blue)', 'lg0'), lg('var(--acc)', 'lg1'), lg('var(--ng)', 'lg2')), h('p', { class: 'msg', 'aria-live': 'off', style: 'min-height:3.4em' }, t(way ? warned ? 's3' : 's2' : len && o > p + .5 ? 's1' : 's0')));
    }
    draw();
  });
})();
