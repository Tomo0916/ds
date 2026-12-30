/* 技術の紹介「ノイズキャンセリング」：逆の音を足す、耳あてとの分担、学ぶフィルタ（LMS） */
(() => {
  const { add, h, s, svg, txt, box, line, path, btn, pick, slider, rng } = window.CS;
  const rd = (l, v, c) => h('div', {}, h('span', {}, l), h('b', { class: c || '' }, v)), dB = r => 20 * Math.log10(Math.max(r, 1e-3)), sg = v => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v), left = (f, d) => Math.abs(2 * Math.sin(Math.PI * f * d / 1e6));
  const key = (c, l) => h('span', { style: 'display:inline-flex;align-items:center;gap:6px;margin-right:14px' }, h('i', { style: `width:22px;height:4px;border-radius:2px;background:var(${c})` }), l);
  let ac, cur; const stop = () => { if (cur) try { cur.stop(); } catch (e) {} cur = null; };
  const play = x => { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ac = ac || new A(); if (ac.state === 'suspended') ac.resume(); stop(); const b = ac.createBuffer(1, x.length, 44100); b.getChannelData(0).set(x); cur = ac.createBufferSource(); cur.buffer = b; cur.connect(ac.destination); cur.start(); };

  add('cancel', (el, t, api) => {
    const F = [50, 100, 200, 300, 500, 700, 1000, 1500, 2000, 3000, 4000, 5000]; let f = 200, d = 200, u = false; const view = h('div');
    const tone = k => { const n = 66150, x = new Float32Array(n), a = .22 * k; for (let i = 0; i < n; i++) x[i] = a * Math.sin(2 * Math.PI * f * i / 44100) * Math.min(1, i / 2000, (n - i) / 2000); return x; };
    el.append(slider(t('f'), 0, F.length - 1, 1, F.indexOf(f), i => t('fv', { n: F[i] }), i => { f = F[i]; u = true; stop(); draw(); }).el, slider(t('d'), 0, 300, 10, d, v => t('dv', { n: v }), v => { d = v; u = true; stop(); draw(); }).el,
      h('div', { class: 'row' }, btn(t('p0'), () => play(tone(1))), btn(t('p1'), () => play(tone(left(f, d))), 'primary'), btn(t('stop'), stop, 'sm')), view);
    function draw() {
      const r = left(f, d), g = svg(480, 330, { 'aria-label': t('aria') }), W = (fn, y, a, cls) => { const p = []; for (let i = 0; i <= 600; i++) p.push((84 + i * .65).toFixed(1) + ',' + (y - fn(i / 600 * .01) * a).toFixed(1)); g.append(line(84, y, 474, y, 'ln lns'), path('M' + p.join('L'), 'ln ' + cls, { style: 'fill:none;stroke-width:2.6' })); }, w = 2 * Math.PI * f, D = d / 1e6;
      W(x => Math.sin(w * x), 50, 32, 'lnb'); W(x => -Math.sin(w * (x - D)), 140, 32, 'lng'); W(x => Math.sin(w * x) - Math.sin(w * (x - D)), 254, 32, 'lna');
      g.append(txt(78, 55, t('n'), 'e b s'), txt(78, 145, t('a'), 'e b s'), txt(78, 259, t('s'), 'e b s'), txt(16, 104, '＋', 'b l'), line(6, 190, 474, 190, 'ln'));
      const v = Math.round(dB(r));
      view.replaceChildren(h('div', { class: 'read' }, rd(t('left'), Math.round(r * 100) + '%', r < .12 ? 'ok' : r > 1.05 ? 'ng' : ''), rd(t('level'), d === 0 ? '−∞ dB' : sg(v) + ' dB', r < .12 ? 'ok' : r > 1.05 ? 'ng' : '')), g, h('p', { class: 'lbl' }, t('ms')), h('p', { class: 'msg', 'aria-live': 'polite' }, t(r < .12 ? 'great' : r < .7 ? 'some' : r <= 1.05 ? 'none' : 'worse')));
      if (!u) return; if (d === 0) api.done(0); if (f === 100 && d === 100) api.done(1); if (d === 100 && r > 1.05) api.done(2);
    }
    draw();
  });

  add('anclimit', (el, t, api) => {
    let v = 0, d = 20; const seen = new Set([0]), sd = new Set(), view = h('div'); const X = f => 46 + Math.log10(f / 50) / 2 * 412, Y = x => 24 + -Math.max(-50, x) / 50 * 230;
    const cup = f => -32 / (1 + (700 / f) ** 1.6), can = f => { const lim = 1 / (6 * d / 1e6) * .55, r = left(f, d), e = Math.max(.02, r), roll = 1 / (1 + (f / lim) ** 4); return dB(roll * e + (1 - roll)); };
    el.append(pick([0, 1, 2].map(i => [i, t('v' + i)]), 0, x => { v = x; seen.add(x); draw(); }).el, slider(t('d'), 5, 100, 5, d, x => t('dv', { n: x }), x => { d = x; draw(); }).el, view);
    function draw() {
      const g = svg(480, 310, { 'aria-label': t('aria') }), C = (fn, cls, w, o) => { const p = []; for (let i = 0; i <= 120; i++) { const f = 50 * 100 ** (i / 120); p.push(X(f).toFixed(1) + ',' + Y(fn(f)).toFixed(1)); } g.append(path('M' + p.join('L'), 'ln ' + cls, { style: `fill:none;stroke-width:${w};opacity:${o || 1}` })); };
      [0, -10, -20, -30, -40, -50].forEach(y => g.append(line(46, Y(y), 458, Y(y), 'ln lns'), txt(40, Y(y) + 5, String(y).replace('-', '−'), 'e s mono'))); [[50, '50'], [100, '100'], [500, '500'], [1000, '1000'], [5000, '5000']].forEach(([f, l]) => g.append(txt(X(f), 278, l, 'm s mono'))); g.append(txt(252, 302, t('x') + '（Hz）', 'm s'));
      const both = f => cup(f) + can(f); if (v !== 1) C(cup, 'lnb', v ? 2 : 4, v ? .6 : 1); if (v !== 0) C(can, 'lng', v === 2 ? 2 : 4, v === 2 ? .6 : 1); if (v === 2) C(both, 'lna', 4);
      const fn = [cup, can, both][v], q = f => { const x = Math.round(fn(f)); return t('db', { n: x === 0 ? '0' : sg(x) }); };
      view.replaceChildren(h('div', { class: 'read' }, rd(t('low'), q(100)), rd(t('high'), q(3000))), g, h('p', { class: 'lbl' }, ...(v !== 1 ? [key('--blue', t('v0'))] : []), ...(v !== 0 ? [key('--ok', t('v1'))] : []), ...(v === 2 ? [key('--acc', t('v2'))] : [])), h('p', { class: 'msg', 'aria-live': 'polite' }, t('m' + v) + (v && d >= 50 ? ' ' + t('cut') : '')));
      if (seen.has(0) && seen.has(1)) api.done(0); if (v === 1) { sd.add(d); if (sd.has(5) && sd.has(100)) api.done(1); }
    }
    draw();
  });

  add('lms', (el, t, api) => {
    const P = [[0, 0, .15, .75, .45, -.25, -.3, .1, .15, -.05, -.05, .02], [0, .1, .55, .35, .3, .2, -.35, -.2, .05, .12, 0, -.04]], N = 12, MU = [.001, .02, .2]; let H = 0, mu = 1, w, x, n, hist, R, moved = false, was = false; const view = h('div'), start = () => { w = Array(N).fill(0); x = Array(N).fill(0); n = 0; hist = []; R = rng(5); moved = was = false; }; start();
    const rms = () => hist.length ? hist.at(-1) : null;
    const run = k => { let a = 0, c = 0; for (let j = 0; j < k; j++) { x.unshift((R() + R() + R() - 1.5) * 2); x.pop(); let e = (R() - .5) * .02; for (let i = 0; i < N; i++) e += (P[H][i] - w[i]) * x[i]; if (Math.abs(e) > 1e6) e = 1e6 * Math.sign(e); for (let i = 0; i < N; i++) w[i] = Math.max(-1e6, Math.min(1e6, w[i] + MU[mu] * e * x[i])); n++; a += e * e; if (++c === 50) { hist.push(Math.sqrt(a / 50) / .9); a = c = 0; } } moved = false; if (hist.length > 160) hist = hist.slice(-160); draw(true); };
    el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('mu')), pick([0, 1, 2].map(i => [i, t('u' + i)]), mu, v => { mu = v; }).el), h('div', { class: 'row' }, btn(t('go'), () => run(200), 'primary'), btn(t('go2'), () => run(2000)), btn(t('move'), () => { H = 1 - H; if (n) { moved = true; let a = 0; for (let i = 0; i < N; i++) a += (P[H][i] - w[i]) ** 2; hist.push(Math.sqrt(a) / .9); } draw(); }, 'sm'), btn(t('clear'), () => { start(); draw(); }, 'sm')), view);
    function draw(u) {
      const g = svg(480, 230, { 'aria-label': t('aria') }), cl = v => Math.max(-1.05, Math.min(1.05, v)), Y = v => 112 - cl(v) * 95; g.append(line(8, 112, 472, 112, 'ln'));
      for (let i = 0; i < N; i++) { const X = 14 + i * 38, b = (v, dx, W, st) => g.append(s('rect', { x: X + dx, y: Math.min(112, Y(v)), width: W, height: Math.max(1.5, Math.abs(Y(v) - 112)), rx: 3, style: st })); b(P[H][i], 0, 32, 'fill:color-mix(in srgb,var(--ink) 30%,var(--card))'); b(w[i], 7, 18, `fill:var(${Math.abs(w[i]) > 1.05 ? '--ng' : '--acc'})`); g.append(txt(X + 16, 226, i + 1, 'm s mono')); }
      const q = rms(), g2 = svg(480, 170, { 'aria-label': t('aria2') }), Y2 = v => 20 + -Math.max(-50, Math.min(10, dB(v))) / 50 * 120; [[1, '100%'], [.1, '10%'], [.01, '1%']].forEach(([v, l]) => g2.append(line(46, Y2(v), 472, Y2(v), 'ln lns'), txt(40, Y2(v) + 5, l, 'e s mono')));
      if (hist.length > 1) g2.append(path('M' + hist.map((v, i) => (46 + i / Math.max(40, hist.length - 1) * 426).toFixed(1) + ',' + Y2(v).toFixed(1)).join('L'), 'ln lna', { style: 'fill:none;stroke-width:2.6' }));
      const boom = q !== null && q > 1.6, ok = q !== null && q < .03;
      view.replaceChildren(h('div', { class: 'read' }, rd(t('count'), n.toLocaleString()), rd(t('left'), q === null ? '100%' : q > 9.99 ? '×' + (q > 9999 ? '10000+' : Math.round(q)) : (q * 100).toFixed(q < .1 ? 1 : 0) + '%', boom ? 'ng' : ok ? 'ok' : ''), rd(t('time'), t('sec', { n: (n / 48000).toFixed(3) }))), g, h('p', { class: 'lbl' }, h('span', { style: 'display:inline-flex;align-items:center;gap:6px;margin-right:14px' }, h('i', { style: 'width:22px;height:8px;border-radius:2px;background:color-mix(in srgb,var(--ink) 30%,var(--card))' }), t('true')), key('--acc', t('learn'))), h('p', { class: 'lbl', style: 'margin-bottom:0' }, t('hist')), g2, h('p', { class: 'msg', 'aria-live': 'polite' }, t(!n ? 'start' : moved ? 'moved' : boom ? 'boom' : ok ? 'done' : 'slow')));
      if (moved && !boom) was = true; if (!u) return; if (ok && mu === 1) api.done(0); if (ok && was) api.done(1); if (boom) api.done(2);
    }
    draw();
  });
})();
