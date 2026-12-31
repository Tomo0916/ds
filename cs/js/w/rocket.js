/* 技術の紹介「ロケットの着陸」 */
(() => {
  const { add, h, s, svg, txt, line, path, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = (m, c) => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, c ? h('b', { class: c }, m) : m), G = 9.8;
  const ship = (x, y, a, fire) => { const g = s('g', { transform: `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a || 0})` }); if (fire) g.append(path('M-3 0L0 14L3 0Z', 'fr', '')); g.append(s('path', { d: 'M-4 0V-18L0 -26L4 -18V0L8 5H5L2 0H-2L-5 5H-8Z', class: 'fa' })); return g; };

  add('burnstart', (el, t, api) => {
    /* 高さ3000m、下向き200m/s。力÷重さ：最大30、最小12（重力9.8より大きい＝止まっていられない） */
    let H = 2000, re = false, res = null, seen = {}; const view = h('div'), po = pick([['0', t('m0')], ['1', t('m1')]], '0', v => { re = v === '1'; res = null; draw(); }); el.append(slider(t('h'), 1000, 2800, 20, H, v => v + ' m', v => { H = +v; res = null; draw(); }).el, h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('mode')), po.el), h('div', { class: 'row' }, btn(t('go'), () => { res = fly(); draw(1); }, 'primary')), view);
    function fly() { let y = 3000, v = -200, on = 0, fuel = 0, P = [[0, y]], T = 0; const dt = .02; for (;;) { if (!on && y <= H) on = 1; let a = 0; if (on) a = re ? Math.max(12, Math.min(30, v * v / (2 * Math.max(y, .05)) + G)) : 30; v += (a - G) * dt; y += v * dt; fuel += a * dt; T += dt; P.push([T, y]); if (y <= 0) return { end: 'g', v: -v, P, fuel, T }; if (v >= 0) return { end: y < 2 ? 'g' : 'up', y, v: 0, P, fuel, T }; } }
    function draw(u) {
      const g = svg(480, 190, { 'data-fit': 1, 'aria-label': t('aria') }), X = q => 50 + q * 9.2, Y = q => 168 - q / 3000 * 150; [0, 1000, 2000, 3000].forEach(v => g.append(line(50, Y(v), 470, Y(v), 'ln'), txt(44, Y(v) + 4, v, 'e s'))); g.append(txt(470, 184, t('ax'), 'e s'), s('line', { x1: 50, y1: Y(H), x2: 470, y2: Y(H), class: 'ln lnr dash' }), txt(466, Y(H) - 5, t('ig'), 'e s'));
      if (res) { const L = res.P.filter((_, i, a) => i % 10 === 0 || i === a.length - 1); g.append(s('path', { d: 'M' + L.map(q => `${X(q[0]).toFixed(1)} ${Y(Math.max(0, q[1])).toFixed(1)}`).join('L'), class: 'ln lna', style: 'fill:none;stroke-width:3' })); const e = L.at(-1); g.append(ship(X(e[0]), Y(Math.max(0, e[1])) - 5, 0, res.end === 'up')); } else g.append(ship(X(0) + 12, Y(3000) + 24, 0, 0));
      const soft = res && res.end === 'g' && res.v < 6; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('v'), !res ? '—' : res.end === 'up' ? t('none') : Math.round(res.v * 3.6) + ' km/h', !res ? '' : soft ? 'ok' : 'ng'), rd(t('fu'), res ? Math.round(res.fuel) : '—')), msg(!res ? t('s0') : soft ? t(res.fuel < 400 ? 's4' : 's3') : res.end === 'up' ? t('s1', { y: Math.round(res.y / 10) * 10 }) : t('s2'), !res ? '' : soft ? 'ok' : 'ng'));
      if (!u) return; if (!re) seen[res.end] = 1; if (!re && seen.up && seen.g) api.done(0); if (re && soft) api.done(1); if (re && soft && res.fuel < 400) api.done(2);
    }
    draw();
  });

  add('holelift', (el, t, api) => {
    let a = 60, b = 120, up = false; const view = h('div'), Q = [.4, 1], S = .85, po = pick([['0', t('v0')], ['1', t('v1')]], '0', v => { up = v === '1'; draw(1); });
    el.append(slider(t('a'), 0, 360, 10, a, v => v + '°', v => { a = +v; draw(1); }).el, slider(t('b'), 0, 360, 10, b, v => v + '°', v => { b = +v; draw(1); }).el, h('div', { class: 'row' }, po.el), view);
    function draw(u) {
      const P = q => [Math.cos(q * Math.PI / 180) * S, Math.sin(q * Math.PI / 180) * S], A = P(a), B = P(b), M = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], m = Math.hypot(...M), hole = m < Q[0] - 1e-9, g = svg(480, 230, { 'data-fit': 1, 'aria-label': t('aria') });
      if (!up) { const R = 100, cx = 240, cy = 115, C = p => [cx + p[0] * R, cy - p[1] * R]; g.append(s('path', { d: `M${cx - R} ${cy}a${R} ${R} 0 1 0 ${2 * R} 0a${R} ${R} 0 1 0 ${-2 * R} 0ZM${cx - 40} ${cy}a40 40 0 1 0 80 0a40 40 0 1 0 -80 0Z`, 'fill-rule': 'evenodd', class: 'bxa' }), txt(cx, cy + 4, t('hole'), 'm s'), txt(12, 20, t('n0'), 's')); const [x1, y1] = C(A), [x2, y2] = C(B), [x3, y3] = C(M); g.append(s('line', { x1, y1, x2, y2, class: 'ln lnb', style: 'stroke-width:3' }), s('circle', { cx: x1, cy: y1, r: 7, class: 'fb' }), s('circle', { cx: x2, cy: y2, r: 7, class: 'fb' }), s('circle', { cx: x3, cy: y3, r: 8, class: hole ? 'fr' : 'fg' })); }
      else { const R = 130, cx = 240, C = (p, z) => [cx + p[0] * R, 212 - z * 160 - p[1] * R * .3], E = z => s('ellipse', { cx, cy: 212 - z * 160, rx: z * R, ry: z * R * .3, class: 'bxa', style: 'fill-opacity:.35' }); g.append(E(Q[0]), s('path', { d: `M${cx - Q[0] * R} ${212 - Q[0] * 160}L${cx - R} 52M${cx + Q[0] * R} ${212 - Q[0] * 160}L${cx + R} 52`, class: 'ln lna', style: 'fill:none' }), E(1), txt(12, 20, t('n1'), 's'), line(30, 212 - Q[0] * 160, 30, 52, 'ln'), txt(38, 56, t('mx'), 's'), txt(38, 212 - Q[0] * 160 + 4, t('mn'), 's')); const [x1, y1] = C(A, S), [x2, y2] = C(B, S), [x3, y3] = C(M, S); g.append(s('line', { x1, y1, x2, y2, class: 'ln lnb', style: 'stroke-width:3' }), s('circle', { cx: x1, cy: y1, r: 7, class: 'fb' }), s('circle', { cx: x2, cy: y2, r: 7, class: 'fb' }), s('circle', { cx: x3, cy: y3, r: 8, class: 'fg' })); }
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('mag'), Math.round(m * 100) + '%', !up && hole ? 'ng' : ''), up ? rd(t('hi'), Math.round(S * 100) + '%') : h('div', {}, h('span', {}, t('rg')), h('b', {}, '40〜100%'))), msg(t(up ? 's2' : hole ? 's1' : 's0'), !up && hole ? 'ng' : up ? 'ok' : '')); if (!u) return; if (!up && hole) api.done(0); if (up && hole) api.done(1);
    }
    draw();
  });

  add('replan', (el, t, api) => {
    /* 20秒で着陸。残り時間から「いちばん力の少ない」動きを計算し、風で少しずつずれる。20機 */
    let K = 99, seed = 3, F = null, best = {}; const view = h('div'), po = pick([['99', t('k0')], ['5', t('k1')], ['1', t('k2')]], '99', v => { K = +v; F = null; draw(); }); el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('k')), po.el), h('div', { class: 'row' }, btn(t('go'), () => { F = [...Array(20)].map((_, i) => fly(seed * 100 + i)); seed++; draw(1); }, 'primary')), view);
    function fly(sd) {
      const r = rng(sd), n = () => { let x = 0; for (let i = 0; i < 12; i++) x += r(); return x - 6; }, T = 20, dt = .05; let p = [-300, 800], v = [25, -70], w = [n() * .8, n() * .2], c = null, t0 = 0, P = [[...p]];
      const plan = q => { const R = T - q; c = [0, 1].map(i => { const d = -p[i] - v[i] * R, dv = -v[i]; const B = 6 * (dv * R - 2 * d) / (R * R * R), A = dv / R - B * R / 2; return [A, B]; }); t0 = q; };
      plan(0); for (let k = 1; k <= T / dt; k++) { const q = (k - 1) * dt; if (k > 1 && (k - 1) % Math.round(K / dt) === 0 && T - q > .5) plan(q); if (k % 40 === 0) w = [w[0] + n() * .15, w[1] + n() * .04]; for (const i of [0, 1]) { const a = c[i][0] + c[i][1] * (q - t0) + w[i]; p[i] += v[i] * dt + a * dt * dt / 2; v[i] += a * dt; } if (k % 4 === 0) P.push([...p]); if (p[1] <= 0 && T - q > .3) break; }
      return { P, x: p[0], v: Math.hypot(...v), y: p[1] };
    }
    function draw(u) {
      const g = svg(480, 230, { 'data-fit': 1, 'aria-label': t('aria') }), X = x => 300 + x * .55, Y = y => 196 - Math.max(0, y) * .22; g.append(line(0, 196, 480, 196, 'ln'), s('rect', { x: X(-10), y: 196, width: 11, height: 7, class: 'fg' }), txt(X(0), 220, t('pad'), 'm s'));
      if (F) { F.forEach(f => g.append(s('path', { d: 'M' + f.P.map(q => `${X(q[0]).toFixed(1)} ${Y(q[1]).toFixed(1)}`).join('L'), class: 'ln lna', style: 'fill:none;opacity:.45' }))); F.forEach(f => g.append(s('circle', { cx: Math.max(5, Math.min(475, X(f.x))), cy: Y(f.y), r: 4, class: Math.abs(f.x) <= 10 && f.y < 5 && f.v < 6 ? 'fg' : 'fr' }))); } g.append(ship(X(-300), Y(800) + 8, 12, 0));
      const ok = F ? F.filter(f => Math.abs(f.x) <= 10 && f.y < 5 && f.v < 6).length : 0, av = F ? F.reduce((a, f) => a + Math.abs(f.x), 0) / 20 : 0; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('ok'), F ? ok + ' / 20' : '—', F ? ok > 17 ? 'ok' : 'ng' : ''), rd(t('av'), F ? (av < 10 ? av.toFixed(1) : Math.round(av)) + ' m' : '—')), msg(t(!F ? 's0' : K === 99 ? 's1' : K === 5 ? 's2' : 's3'), F && K === 1 ? 'ok' : '')); if (!u) return; best[K] = 1; if (K === 99) api.done(0); if (ok >= 18) api.done(1);
    }
    draw();
  });
})();
