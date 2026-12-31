/* 技術：電話。ボタンの音と、2人をつなぐ機械 */
(() => {
  const { h, s, svg, txt, line, path, btn, slider, pick, rng } = window.CS;
  const read = (a, b) => h('div', { class: 'read' }, h('span', {}, a), h('b', {}, b));
  const dot = (x, y, r, c) => s('circle', { cx: x, cy: y, r, class: c });
  const LO = [697, 770, 852, 941], HI = [1209, 1336, 1477], KEY = ['123', '456', '789', '*0#'];

  /* 1. 2つの音で、番号を伝える */
  let ac = null;
  function beep(a, b) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ac = ac || new A(); if (ac.state === 'suspended') ac.resume(); const g = ac.createGain(), n = ac.currentTime; g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(.07, n + .01); g.gain.setValueAtTime(.07, n + .28); g.gain.linearRampToValueAtTime(0, n + .3); g.connect(ac.destination); for (const f of [a, b]) { const o = ac.createOscillator(); o.frequency.value = f; o.connect(g); o.start(n); o.stop(n + .32); } }
  window.CS.add('phtone', (el, t, api) => {
    const R = rng(Date.now() % 70001), FS = 8000, N = 400, view = h('div'); let noise = .3, cur = null, quiz = null, ok = 0, seen = new Set(), res = null;
    /* 0.05秒分の音を作り、7つの高さの強さを、かけて足すだけで調べる */
    function measure(r, c) { const x = Array.from({ length: N }, (_, i) => Math.sin(6.28319 * LO[r] * i / FS) + Math.sin(6.28319 * HI[c] * i / FS) + noise * 2 * (R() * 2 - 1) * 1.7); return LO.concat(HI).map(f => { let a = 0, b = 0; for (let i = 0; i < N; i++) { a += x[i] * Math.sin(6.28319 * f * i / FS); b += x[i] * Math.cos(6.28319 * f * i / FS); } return Math.hypot(a, b) / N * 2; }); }
    function draw() {
      const g = svg(480, 206, { 'data-fit': 1, 'aria-label': t('aria') }), X = i => 46 + i * 60 + (i > 3 ? 24 : 0); g.append(line(20, 160, 466, 160, 'ln'));
      LO.concat(HI).forEach((f, i) => { const v = cur ? cur.v[i] : 0, hh = Math.min(130, v * 120); g.append(s('rect', { x: X(i) - 18, y: 160 - hh, width: 36, height: Math.max(1, hh), rx: 3, class: i < 4 ? 'fb' : 'fa' }), txt(X(i), 178, f.toLocaleString('en-US'), 'm s')); });
      g.append(txt(136, 198, t('hikui'), 'm s'), txt(400, 198, t('takai'), 'm s'));
      view.replaceChildren(g, h('p', { class: 'msg' }, res || t(quiz ? 's_q' : cur ? 's_a' : 's0', cur && !quiz ? { k: cur.k, a: LO[cur.r], b: HI[cur.c].toLocaleString('en-US') } : {})));
    }
    const pad = h('div', { style: 'display:grid;grid-template-columns:repeat(3,64px);gap:6px;justify-content:center;margin:8px 0' }); KEY.forEach((row, r) => [...row].forEach((k, c) => pad.append(btn(k, () => { if (quiz) { const good = quiz.r === r && quiz.c === c; res = good ? t('s_ok', { k }) : t('s_ng', { k: quiz.k }); if (good && ++ok >= 2) api.done(1); if (!good) ok = 0; quiz = null; draw(); return; } res = null; beep(LO[r], HI[c]); cur = { r, c, k, v: measure(r, c) }; seen.add(k); if (seen.size >= 3) api.done(0); draw(); }))));
    el.append(pad, h('div', { class: 'row' }, btn(t('dasu'), () => { const r = Math.floor(R() * 4), c = Math.floor(R() * 3); quiz = { r, c, k: KEY[r][c] }; res = null; cur = { r, c, k: '', v: measure(r, c) }; beep(LO[r], HI[c]); draw(); }, 'main')), slider(t('zatsu'), 0, 1.5, .1, noise, v => v.toFixed(1), v => { noise = v; if (cur) cur.v = measure(cur.r, cur.c); draw(); }).el, view); draw();
  });

  /* 2. 3段に分けた交換機 */
  window.CS.add('phclos', (el, t, api) => {
    const R = rng(Date.now() % 50021), n = 2, r = 3, view = h('div'); let m = 2, C = [], msg = '', blk = 0;
    const reset = () => { C = []; msg = t('s0'); };
    function call() {
      const a = [0, 1, 2, 3, 4, 5].filter(i => !C.some(c => c[0] === i)), b = [0, 1, 2, 3, 4, 5].filter(i => !C.some(c => c[1] === i)); if (!a.length) { msg = t('s_full'); return draw(); }
      const x = a[Math.floor(R() * a.length)], y = b[Math.floor(R() * b.length)]; const fr = [...Array(m).keys()].filter(q => !C.some(c => c[2] === q && (Math.floor(c[0] / n) === Math.floor(x / n) || Math.floor(c[1] / n) === Math.floor(y / n)))), k = fr.length ? fr[Math.floor(R() * fr.length)] : m;
      if (k === m) { blk++; msg = t('s_blk', { a: x + 1, b: y + 1 }); if (m <= 2) api.done(0); } else { C.push([x, y, k]); msg = t(C.length === 6 ? 's_full' : 's_ok', { a: x + 1, b: y + 1, k: k + 1 }); if (C.length === 6 && m === 3) api.done(1); } draw(x, y, k === m);
    }
    function draw(nx, ny, bad) {
      const g = svg(480, 236, { 'data-fit': 1, 'aria-label': t('aria') }), YP = i => 22 + i * 34 + Math.floor(i / n) * 6, YB = j => (YP(j * n) + YP(j * n + 1)) / 2, YM = k => 116 + (k - (m - 1) / 2) * 70, cols = ['lna', 'lnb', 'lng'];
      for (let j = 0; j < r; j++) for (let k = 0; k < m; k++) g.append(line(144, YB(j), 218, YM(k), 'ln'), line(262, YM(k), 336, YB(j), 'ln'));
      for (const [x, y, k] of C) { const p = `M40,${YP(x)} L104,${YP(x)} L144,${YB(Math.floor(x / n))} L218,${YM(k)} L262,${YM(k)} L336,${YB(Math.floor(y / n))} L376,${YP(y)} L440,${YP(y)}`; g.append(path(p, cols[k], { 'stroke-width': 4 })); }
      for (let j = 0; j < r; j++) for (const x of [104, 336]) g.append(s('rect', { x, y: YB(j) - 30, width: 40, height: 60, rx: 6, class: 'bx', style: 'fill-opacity:.35' })); for (let k = 0; k < m; k++) g.append(s('rect', { x: 218, y: YM(k) - 24, width: 44, height: 48, rx: 6, class: 'bx', style: 'fill-opacity:.35' }), txt(240, YM(k) + 5, k + 1, 'm b'));
      for (let i = 0; i < 6; i++) { g.append(dot(30, YP(i), 12, nx === i ? (bad ? 'fr' : 'fa') : 'fs'), dot(450, YP(i), 12, ny === i ? (bad ? 'fr' : 'fa') : 'fs'), txt(8, YP(i) + 4, i + 1, 'm s'), txt(472, YP(i) + 4, i + 1, 'm s')); }
      view.replaceChildren(g, h('div', { class: 'reads' }, read(t('tsuwa'), t('hon', { n: C.length })), read(t('kotowari'), t('kai', { n: blk }))), h('p', { class: 'msg' }, msg));
    }
    reset(); el.append(slider(t('naka'), 1, 3, 1, m, v => t('dai', { n: v }), v => { m = v; blk = 0; reset(); draw(); }).el, h('div', { class: 'row' }, btn(t('kakeru'), call, 'main'), btn(t('kiru'), () => { if (C.length) { C.splice(Math.floor(R() * C.length), 1); msg = t('s_cut'); } draw(); }), btn(t('zen'), () => { reset(); draw(); }, 'sm')), view); draw();
  });

  /* 3. 何本の線があれば、つながるか（アーランB式） */
  window.CS.add('pherl', (el, t, api) => {
    let P = 100, L = 10, u = false; const view = h('div'), PS = [10, 20, 50, 100, 200, 500, 1000];
    function draw() {
      const A = P * .1, p = [1]; let sum = 1; for (let k = 1; k <= L; k++) { p.push(p[k - 1] * A / k); sum += p[k]; if (sum > 1e200) { for (let j = 0; j <= k; j++) p[j] /= 1e200; sum /= 1e200; } }
      const q = p.map(v => v / sum), B = q[L], g = svg(480, 190, { 'data-fit': 1, 'aria-label': t('aria') }), w = Math.min(28, 440 / (L + 1)), mx = Math.max(...q, .05); g.append(line(24, 150, 470, 150, 'ln'));
      q.forEach((v, k) => { const hh = v / mx * 126; g.append(s('rect', { x: 26 + k * w, y: 150 - hh, width: Math.max(1, w - 1.5), height: hh, class: k === L ? 'fr' : 'fb' })); if (k === 0 || k === L || (k % Math.ceil(L / 8) === 0 && L - k > L / 12)) g.append(txt(26 + k * w + w / 2, 168, k, 'm s')); }); g.append(txt(240, 186, t('yoko'), 'm s'));
      const pc = B * 100; view.replaceChildren(g, h('div', { class: 'reads' }, read(t('ryo'), t('erl', { n: A })), read(t('tsuna'), t('pc', { n: pc >= 10 ? pc.toFixed(0) : pc.toFixed(1) }))), h('p', { class: 'msg' }, t(L <= A ? 's_min' : pc >= 1 ? 's_mada' : A >= 50 ? 's_big' : 's_ok')));
      if (u && P === 100 && pc < 1) api.done(0); if (u && P === 1000 && pc < 1) api.done(1);
    }
    el.append(slider(t('hito'), 0, 6, 1, 3, v => t('nin', { n: PS[v].toLocaleString('en-US') }), v => { u = true; P = PS[v]; draw(); }).el, slider(t('sen'), 1, 150, 1, L, v => t('hon', { n: v }), v => { u = true; L = v; draw(); }).el, view); draw();
  });
})();
