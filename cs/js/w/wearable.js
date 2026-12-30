/* 技術の紹介「歩数計と心拍」：加速度のおもり、歩数の数え方、光で測る脈 */
(() => {
  const { add, h, s, svg, txt, line, path, btn, pick, slider, rng } = window.CS, P2 = Math.PI * 2;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, m);

  add('tiltmass', (el, t, api) => {
    let a = 0, fall = false; const view = h('div'), sg = v => (v < -.004 ? '−' : '') + Math.abs(v).toFixed(2);
    const sl = slider(t('a'), 0, 90, 5, 0, v => t('deg', { n: v }), v => { a = v; draw(); }); el.append(sl.el, h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('st')), pick([[0, t('hold')], [1, t('fall')]], 0, v => { fall = !!v; draw(); }).el), view);
    function draw() {
      const r = a / 180 * Math.PI, gx = fall ? 0 : Math.sin(r), gy = fall ? 0 : Math.cos(r), S = svg(480, 270, { 'aria-label': t('aria') }), G = s('g', { transform: `rotate(${a} 130 135)` }), k = 26, zig = (x0, y0, x1, y1, n) => { const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, p = []; for (let i = 0; i <= n; i++) { const u = i / n, o = i % 2 && i < n ? 6 : i && i < n ? -6 : 0; p.push(`${x0 + dx * u - dy / L * o},${y0 + dy * u + dx / L * o}`); } return path('M' + p.join('L'), 'ln'); };
      const mx = 130 + gx * k, my = 135 + gy * k; G.append(s('rect', { x: 50, y: 55, width: 160, height: 160, rx: 14, style: 'fill:var(--soft);stroke:var(--ink);stroke-width:2.5' }), zig(56, 135, mx - 26, my, 9), zig(204, 135, mx + 26, my, 9), zig(130, 61, mx, my - 26, 9), zig(130, 209, mx, my + 26, 9), s('rect', { x: mx - 26, y: my - 26, width: 52, height: 52, rx: 6, style: 'fill:var(--acc)' }), txt(mx, my + 5, t('mass'), 'm b', { style: 'fill:#16181d' })); S.append(G);
      [[t('x'), gx, 70], [t('y'), gy, 140]].forEach(([l, v, y]) => { S.append(txt(270, y, l, 's b'), line(270, y + 24, 470, y + 24, 'lns'), s('rect', { x: 270, y: y + 12, width: Math.max(1, Math.abs(v) * 200), height: 24, rx: 4, style: 'fill:var(--blue)' })); });
      const back = Math.round(Math.atan2(gx, gy) * 180 / Math.PI); if (a === 90 && !fall) api.done(0); if (fall) api.done(1);
      view.replaceChildren(h('div', { class: 'read' }, rd(t('x'), t('g', { n: sg(gx) })), rd(t('y'), t('g', { n: sg(gy) })), rd(t('back'), fall ? '？' : t('deg', { n: back }), fall ? 'ng' : 'ok')), S, msg(t(fall ? 's2' : a ? 's1' : 's0')));
    }
    draw();
  });

  const HZ = 50, SIG = (() => { const R = rng(12), g = () => Math.sqrt(-2 * Math.log(1 - R())) * Math.cos(P2 * R()), N = 600, nz = (a, n) => { let v = 0; return Array.from({ length: n || N }, () => v = v * .6 + g() * a); };
    const walk = (to) => { const o = []; let ph = 0, c = 0; for (let i = 0; i < N; i++) { const on = i > 50 && i < to; if (on) { const p = ph; ph += (1.85 + .08 * Math.sin(i / 60)) / HZ; if (Math.floor(ph + .75) > Math.floor(p + .75)) c++; } o.push(1 + (on ? .24 * Math.sin(P2 * ph) + .1 * Math.sin(P2 * 2 * ph + .8) + .05 * Math.sin(P2 * ph / 2) : 0)); } return [o, c]; };
    const add2 = (a, b) => a.map((v, i) => v + b[i]); const [w, c] = walk(560), w2 = nz(.045); const hand = nz(.012).map((v, i) => { const e = [[70, 3], [190, 2], [300, 4], [470, 2]].reduce((q, [st, n]) => { const u = (i - st) / 24; return u > 0 && u < n ? q + .42 * Math.sin(P2 * u) * (1 - .15 * u) : q; }, 0); return 1 + v + e; }); const train = nz(.01).map((v, i) => 1 + v + .05 * Math.sin(i / 21) + .035 * Math.sin(i / 7.7) + (i % 170 > 160 ? .07 * Math.sin((i % 170 - 160) / 10 * P2) : 0)); return [[add2(w, w2), c], [hand, 0], [train, 0]]; })();
  add('stepcount', (el, t, api) => {
    let q = 0, sm = 1, th = 2, run = 1, bad = false, moved = false; const view = h('div'), dr = () => { moved = true; draw(); };
    el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('sc')), pick([0, 1, 2].map(i => [i, t('c' + i)]), 0, v => { q = v; dr(); }).el), slider(t('sm'), 1, 8, 1, sm, v => t('pt', { n: v }), v => { sm = v; dr(); }).el, slider(t('th'), 1, 40, 1, th, v => t('g', { n: (v / 100).toFixed(2) }), v => { th = v; dr(); }).el, slider(t('run'), 1, 10, 1, run, v => t('k', { n: v }), v => { run = v; dr(); }).el, view);
    function draw() {
      const [raw, truth] = SIG[q], y = raw.map((_, i) => { let a = 0, n = 0; for (let k = Math.max(0, i - sm + 1); k <= i; k++) { a += raw[k]; n++; } return a / n; }), hit = []; let up = false, pk = -1; const hi = 1 + th / 100, lo = 1 - th / 200;
      for (let i = 0; i < y.length; i++) { if (y[i] > hi) { if (!up) { up = true; pk = i; } if (y[i] > y[pk]) pk = i; } else if (up && y[i] < lo) { hit.push(pk); up = false; } } const gr = []; hit.forEach(i => { const g = gr[gr.length - 1]; g && i - g[g.length - 1] < 50 ? g.push(i) : gr.push([i]); }); const ok = new Set(gr.filter(g => g.length >= run).flat()), cnt = ok.size, good = q ? !cnt : Math.abs(cnt - truth) <= 1;
      const S = svg(720, 220, { 'aria-label': t('aria') }), X = i => 34 + i * 1.13, Y = v => 110 - (v - 1) * 190; S.append(line(34, Y(1), 712, Y(1), 'lns'), line(34, Y(hi), 712, Y(hi), 'ln lna dash')); for (let k = 0; k <= 10; k += 2) S.append(txt(X(k * 50), 214, t('sec', { n: k }), 'm s mono')); S.append(path('M' + raw.map((v, i) => `${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join('L'), 'lns'), path('M' + y.map((v, i) => `${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join('L'), 'ln lnb')); hit.forEach(i => S.append(s('circle', { cx: X(i), cy: Y(y[i]) - 9, r: 5, style: ok.has(i) ? 'fill:var(--acc)' : 'fill:var(--card);stroke:var(--sub);stroke-width:1.5' })));
      if (moved) { if (q === 0 && Math.abs(cnt - truth) <= 1) api.done(0); if (q === 1 && cnt >= 5) bad = true; if (q === 1 && !cnt && run > 1 && bad) api.done(1); if (q === 0 && Math.abs(cnt - truth) <= 1 && run >= 5) api.done(2); }
      view.replaceChildren(h('div', { class: 'read' }, rd(t('cnt'), t('k', { n: cnt }), good ? 'ok' : 'ng'), rd(t('tru'), t('k', { n: truth }))), S, msg(t(good ? q ? 's3' : 's0' : cnt > truth ? q ? 's2' : 's1' : 's4')));
    }
    draw();
  });

  add('pulse', (el, t, api) => {
    let sw = 0, cut = 0, wrong = false; const F = 25, N = 500, HR = 76 / 60, AR = 108 / 60, view = h('div'), R = rng(3), nz = Array.from({ length: N }, () => (R() - .5) * .5);
    el.append(slider(t('sw'), 0, 10, 1, 0, v => v ? String(v) : t('zero'), v => { sw = v; draw(); }).el, h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('cut')), pick([[0, t('n0')], [1, t('n1')]], 0, v => { cut = v; draw(); }).el), view);
    function draw() {
      const y = nz.map((n, i) => { const u = i / F; return n + Math.sin(P2 * HR * u) + .35 * Math.sin(P2 * 2 * HR * u + 1) + sw * .3 * Math.sin(P2 * AR * u + .6) + 1.2 * Math.sin(u / 3); }), amp = b => { let a = 0, c = 0; for (let i = 0; i < N; i++) { const w = .5 - .5 * Math.cos(P2 * i / N), g = P2 * b / 60 * i / F; a += y[i] * w * Math.sin(g); c += y[i] * w * Math.cos(g); } return Math.hypot(a, c) * 4 / N; };
      const B = []; for (let b = 40; b <= 180; b += 2) B.push([b, amp(b), cut && sw && Math.abs(b - 108) < 9]); const top = B.filter(x => !x[2]).reduce((a, x) => x[1] > a[1] ? x : a), ok = Math.abs(top[0] - 76) <= 3, S = svg(720, 290, { 'aria-label': t('aria') }), X = i => 20 + i * 2.72, yr = y.slice(0, 250), mx = Math.max(...yr.map(Math.abs));
      S.append(txt(20, 14, t('r0'), 's'), path('M' + yr.map((v, i) => `${X(i).toFixed(1)},${(66 - v / mx * 42).toFixed(1)}`).join('L'), 'ln lnb'), txt(20, 138, t('r1'), 's'), line(20, 268, 700, 268, 'ln')); const mm = Math.max(1.2, ...B.map(x => x[1])), bx = b => 26 + (b - 40) * 4.76;
      B.forEach(([b, v, c]) => S.append(s('rect', { x: bx(b) - 3.4, y: 268 - v / mm * 112, width: 6.8, height: v / mm * 112, style: `fill:var(${b === top[0] ? '--acc' : c ? '--line' : '--blue'})` }))); for (let b = 40; b <= 180; b += 20) S.append(txt(bx(b), 285, b, 'm s mono'));
      if (!ok && sw) { wrong = true; api.done(0); } if (ok && cut && sw >= 5 && wrong) api.done(1);
      view.replaceChildren(h('div', { class: 'read' }, rd(t('bpm'), t('b', { n: top[0] }), ok ? 'ok' : 'ng'), rd(t('tru'), t('b', { n: 76 }))), S, msg(t(!ok ? 's1' : !sw ? 's0' : cut ? 's2' : 's3')));
    }
    draw();
  });
})();
