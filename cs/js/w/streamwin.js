/* 講座：流れてくるデータを、区切って数える */
(() => {
  const { h, s, svg, txt, line, path, btn, slider, pick, rng } = window.CS;
  const read = (a, b) => h('div', { class: 'read' }, h('span', {}, a), h('b', {}, b));
  const dot = (x, y, r, c) => s('circle', { cx: x, cy: y, r, class: c });

  /* 1. 起きた時刻と、届いた時刻 */
  window.CS.add('stlate', (el, t, api) => {
    const R = rng(77), EV = Array.from({ length: 60 }, (_, i) => ({ e: i + R() * .9, d: .3 + R() * 1.2 })), view = h('div'); let tun = 0, by = 'a', u = false;
    const X = e => 40 + e * 7, Y = a => 226 - a * 2.9;
    function draw() {
      const g = svg(480, 292, { 'data-fit': 1, 'aria-label': t('aria') }), real = Array(6).fill(0), cnt = Array(7).fill(0), out = 22 + tun;
      for (let w = 0; w <= 6; w++) g.append(by === 'e' ? line(X(w * 10), Y(66), X(w * 10), Y(0), 'ln dash') : line(X(0), Y(w * 10), X(60), Y(w * 10), 'ln dash'));
      g.append(line(X(0), Y(0), X(60), Y(0), 'ln'), line(X(0), Y(0), X(0), Y(66), 'ln'), path(`M${X(0)},${Y(0)} L${X(60)},${Y(60)}`, 'ln'), txt(X(30), 244, t('yoko'), 'm s'), txt(44, 26, t('tate'), 's'));
      for (const v of EV) { const inT = tun && v.e >= 22 && v.e < out, a = inT ? out + (v.e - 22) * .05 + .3 : v.e + v.d; real[Math.floor(v.e / 10)]++; cnt[Math.floor((by === 'e' ? v.e : a) / 10)]++; g.append(dot(X(v.e), Y(a), 3.4, inT ? 'fa' : 'fb')); }
      let bad = 0; for (let w = 0; w < 6; w++) { const x = X(w * 10) + 35, ng = cnt[w] !== real[w]; if (ng) bad++; g.append(txt(x, 268, t('kai', { n: cnt[w] }), 'm b' + (ng ? ' ac' : '')), txt(x, 286, t('toki', { a: w * 10 }), 'm s')); }
      view.replaceChildren(g, h('p', { class: 'msg' }, by === 'e' ? t('s_e') : bad ? t(tun ? 's_a' : 's_a0', { n: bad }) : t('s_ok')));
      if (u && by === 'a' && cnt.slice(0, 6).some((c, i) => c <= real[i] - 5) && tun >= 10) { api.done(0); draw.saw = 1; } if (u && by === 'e' && tun >= 10 && draw.saw) api.done(1);
    }
    el.append(slider(t('ton'), 0, 24, 2, tun, v => t('byo', { n: v }), v => { u = true; tun = v; draw(); }).el, h('div', { class: 'row' }, h('span', {}, t('kazo')), pick([['a', t('ba')], ['e', t('be')]], by, v => { u = true; by = v; draw(); }).el), view); draw();
  });

  /* 2. いつ、締め切るか */
  window.CS.add('stwm', (el, t, api) => {
    const R = rng(Date.now() % 60013), view = h('div'); let D = 2, late = false, u = false, EV;
    function fresh() { do { EV = Array.from({ length: 70 }, (_, i) => { const e = i * .86 + R() * .8; return { e, a: Math.min(74, e + Math.min(20, .4 - Math.log(1 - R() * .98) * (R() < .18 ? 6 : 1.3))) }; }).sort((a, b) => a.a - b.a); } while (early() < 7); }
    /* 待たないとき、間に合わない数。少なすぎるデータは、作り直す */
    function early() { let mx = 0, n = 0; for (const v of EV) { if (Math.floor(v.e / 10) < Math.floor(mx / 10)) n++; if (v.e > mx) mx = v.e; } return n; }
    const X = e => 40 + e * 7, Y = a => 250 - a * 3, TOP = 76;
    function draw() {
      const g = svg(480, 290, { 'data-fit': 1, 'aria-label': t('aria') }); let mx = 0; const close = Array(6).fill(TOP), stairs = [[0, 0]];
      for (const v of EV) { if (v.e > mx) { const o = Math.max(0, mx - D), n = Math.max(0, v.e - D); stairs.push([o, v.a], [n, v.a]); mx = v.e; for (let w = 0; w < 6; w++) if (close[w] === TOP && n >= (w + 1) * 10) close[w] = v.a; } }
      for (let w = 0; w < 6; w++) { if (close[w] === TOP) close[w] = Math.min(TOP, Math.max((w + 1) * 10 + D + .5, mx + 1)); g.append(s('rect', { x: X(w * 10) + 2, y: Y(close[w]), width: 66, height: Y(0) - Y(close[w]), class: w % 2 ? 'bx' : 'bxs', rx: 3 }), txt(X(w * 10 + 5), 266, t('toki', { a: w * 10 }), 'm s')); }
      g.append(line(X(0), Y(0), X(60), Y(0), 'ln'), txt(X(30), 284, t('yoko'), 'm s'), txt(44, 14, t('tate'), 's'), path(stairs.map((q, i) => (i ? 'L' : 'M') + X(Math.min(60, q[0])).toFixed(1) + ',' + Y(q[1]).toFixed(1)).join(' '), 'lng', { 'stroke-width': 2 }));
      let miss = 0; for (const v of EV) { const w = Math.min(5, Math.floor(v.e / 10)), L = v.a > close[w]; if (L) miss++; g.append(dot(X(v.e), Y(v.a), L ? 4.6 : 3.2, L ? 'fr' : 'fb')); }
      const wait = close.reduce((q, c, w) => q + c - (w + 1) * 10, 0) / 6;
      view.replaceChildren(g, h('div', { class: 'reads' }, read(t(late ? 'naosu' : 'miss'), t('ken', { n: miss })), read(t('wait'), t('byo', { n: wait.toFixed(1) }))), h('p', { class: 'msg' }, miss === 0 ? t('s_all') : late ? t('s_late', { n: miss }) : miss > 8 ? t('s_many') : t('s_some')));
      if (u && !late && miss >= 6) api.done(0); if (u && !late && miss === 0) api.done(1); if (u && late && miss > 0 && D <= 3) api.done(2);
    }
    const lb = btn(t('uke'), () => { u = true; late = !late; lb.classList.toggle('on', late); draw(); }, 'sm');
    fresh(); el.append(slider(t('matsu'), 0, 30, 1, D, v => t('byo', { n: v }), v => { u = true; D = v; draw(); }).el, h('div', { class: 'row' }, lb, btn(t('again'), () => { fresh(); draw(); }, 'sm')), view); draw();
  });

  /* 3. 窓の切り方 */
  window.CS.add('stwin', (el, t, api) => {
    const TP = [3, 5, 6, 9, 24, 27, 28, 33, 35, 52, 53, 56], view = h('div'); let k = 'f', gap = 4, u = false, sawCut = false;
    const X = m => 24 + m * 7.2;
    function draw() {
      const W = []; if (k === 'f') for (let a = 0; a < 60; a += 10) W.push([a, a + 10]); else if (k === 's') for (let a = -15; a < 60; a += 5) W.push([a, a + 20]);
      else { let a = TP[0], b = TP[0]; for (const x of TP.slice(1)) { if (x - b >= gap) { W.push([a, b]); a = x; } b = x; } W.push([a, b]); }
      const rows = k === 's' ? 4 : 1, H = 92 + rows * 34, g = svg(480, H, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(line(X(0), 40, X(60), 40, 'ln')); for (let m = 0; m <= 60; m += 10) g.append(line(X(m), 36, X(m), 44, 'ln'), txt(X(m), 62, String(m), 'm s'));
      for (const x of TP) g.append(dot(X(x), 40, 5, 'fb')); g.append(txt(X(0), 20, t('jiku'), 's'));
      let use = 0; W.forEach(([a, b], i) => { const c = TP.filter(x => k === 'g' ? x >= a && x <= b : x >= a && x < b).length; if (!c) return; use++; const p = k === 'g' ? .8 : 0, x1 = X(Math.max(0, a - p)), x2 = X(Math.min(60, b + p)), y = 76 + (k === 's' ? (i % 4) * 34 : 0); g.append(s('rect', { x: x1 + 1, y, width: Math.max(16, x2 - x1 - 2), height: 26, rx: 5, class: i % 2 ? 'bxb' : 'bxa' }), txt((x1 + Math.max(x1 + 18, x2)) / 2, y + 18, String(c), 'm b')); });
      view.replaceChildren(g, h('div', { class: 'reads' }, read(t('mado'), t('ko', { n: use })), read(t('kasa'), t('ko', { n: k === 's' ? 4 : 1 }))), h('p', { class: 'msg' }, k === 'g' ? t(use === 3 ? 's_g3' : use > 3 ? 's_gm' : 's_gl', { n: use }) : t('s_' + k)));
      if (u && k === 's') api.done(0); if (u && k === 'g' && use === 3) api.done(1);
    }
    const sl = slider(t('aida'), 1, 25, 1, gap, v => t('fun', { n: v }), v => { u = true; gap = v; draw(); }); const sync = () => { sl.el.style.display = k === 'g' ? '' : 'none'; };
    el.append(pick([['f', t('kf')], ['s', t('ks')], ['g', t('kg')]], k, v => { u = true; k = v; sync(); draw(); }).el, sl.el, view); sync(); draw();
  });
})();
