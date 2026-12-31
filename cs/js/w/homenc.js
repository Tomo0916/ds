/* 講座「中身を見ないで、計算する」 */
(() => {
  const { add, h, s, svg, txt, line, path, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, m);

  add('heclock', (el, t, api) => {
    let a = 3, b = 5, op = 0, sd = 1, u = 0; const view = h('div'), se = {}; el.append(slider(t('hitotsu'), 0, 9, 1, a, v => v, v => { a = +v; u = 1; draw(); }).el, slider(t('futatsu'), 0, 9, 1, b, v => v, v => { b = +v; u = 1; draw(); }).el, view);
    function draw() {
      const r = rng(sd * 7919), ra = r(), rb = r(), ea = (r() - .5) * .3, eb = (r() - .5) * .3, S = 20, M = [[a, ra, ea], [b, rb, eb], [a + b, (ra + rb) % 1, ea + eb]], g = svg(480, 214, { 'data-fit': 1, 'aria-label': t('aria') }), nm = ['A', 'B', 'A＋B']; M.forEach(([m, rot, e], k) => { const cx = 80 + k * 160, cy = 104, R = 60; g.append(s('circle', { cx, cy, r: R, class: 'bxs' })); for (let q = 0; q < S; q++) { const w = (q / S - .25) * 6.28319; g.append(line(cx + Math.cos(w) * (R - 5), cy + Math.sin(w) * (R - 5), cx + Math.cos(w) * R, cy + Math.sin(w) * R, 'ln')); if (op && q % 5 === 0) g.append(txt(cx + Math.cos(w) * (R + 13), cy + Math.sin(w) * (R + 13) + 4, String(q), 'm s')); } const pos = (m + e) / S + (op ? 0 : rot), w = (pos - .25) * 6.28319; g.append(line(cx, cy, cx + Math.cos(w) * (R - 9), cy + Math.sin(w) * (R - 9), k === 2 ? 'lng' : 'lna', { 'stroke-width': 4 }), s('circle', { cx, cy, r: 4, class: 'fk' }), txt(cx, 18, nm[k], 'm b'), txt(cx, 200, op ? t('yomu', { n: m }) : t('mieru', { n: Math.floor((pos % 1) * 1e6).toLocaleString('en-US') }), op ? 'm b' : 'm s')); });
      view.replaceChildren(g, h('div', { class: 'row' }, btn(t(op ? 'kakusu' : 'kagi'), () => { op ^= 1; u = 1; draw(); }, 'pri'), btn(t('mouichido'), () => { sd++; u = 1; op = 0; se.r = 1; draw(); })), msg(t(op ? 's_kagi' : sd > 1 ? 's_mata' : 's_mise', { a, b, c: a + b }))); view.dataset.v = [a, b, op, sd].join(); if (!u) return; if (op) api.done(0); if (se.r) api.done(1);
    }
    draw();
  });

  const LIM = 100000;
  add('henoise', (el, t, api) => {
    let n, tm, kk, dead, log, u = 0; const view = h('div'), init = () => { n = 1; tm = 0; kk = 0; dead = 0; log = [1]; }; el.append(view); const go = (f, c, m) => { if (dead || tm > 1e7) return; u = 1; n = f(n); tm += c; kk += m; if (n > LIM) dead = 1; log.push(n); draw(); };
    function draw() {
      const g = svg(480, 196, { 'data-fit': 1, 'aria-label': t('aria') }), L = Math.log10(LIM), Y = v => 156 - Math.min(L * 1.25, Math.log10(Math.max(1, v))) / (L * 1.25) * 130, W = Math.min(40, 400 / log.length); g.append(s('rect', { x: 60, y: Y(1e9), width: 410, height: Y(LIM) - Y(1e9), class: 'fr', opacity: .16 }), line(60, Y(LIM), 470, Y(LIM), 'lnr', { 'stroke-width': 2 }), txt(64, Y(LIM) - 6, t('koko'), 's'), line(60, Y(LIM / 4), 470, Y(LIM / 4), 'dash'), txt(466, Y(LIM / 4) + 14, t('made'), 'e s'), line(60, 156, 470, 156, 'ln')); [1, 100, 10000].forEach(v => g.append(txt(54, Y(v) + 4, v.toLocaleString('en-US'), 'e s'))); log.forEach((v, i) => g.append(s('rect', { x: 64 + i * W, y: Y(v), width: Math.max(2, W - 4), height: Math.max(2, 156 - Y(v)), rx: 2, class: v > LIM ? 'fr' : 'fa' }))); g.append(txt(64, 178, t('jiku'), 's'));
      const can = n <= LIM / 4, bs = [btn('＋ ' + t('tasu'), () => go(v => v * 2, 1, 0)), btn('× ' + t('kakeru'), () => go(v => v * 30, 20, 1), 'pri'), btn(t('kirei'), () => go(() => 100, 2000, 0))]; if (dead) bs.forEach(b => { b.disabled = true; }); else if (!can) bs[2].disabled = true; view.replaceChildren(g, h('div', { class: 'row' }, ...bs, btn(t('modosu'), () => { u = 1; init(); draw(); })), h('div', { class: 'read' }, rd(t('zure'), n > 1e8 ? t('oosugi') : n.toLocaleString('en-US'), dead ? 'bad' : ''), rd(t('kakezan'), t('kai', { n: kk })), rd(t('tema'), tm.toLocaleString('en-US'))), msg(t(dead ? 's_dame' : !can ? 's_moumuri' : log.length > 1 && n === 100 ? 's_kirei' : log.length === 1 ? 's0' : 's_ok'))); view.dataset.v = [n, kk, tm, dead].join(); if (!u) return; if (dead) api.done(0); if (!dead && kk >= 8) api.done(1);
    }
    init(); draw();
  });

  const TB = [41, 7, 93, 18, 65, 22];
  add('hepir', (el, t, api) => {
    let w = 2, md = 'a', u = 0; const view = h('div'); el.append(slider(t('hoshii'), 0, 5, 1, w, v => t('ban', { n: +v + 1 }), v => { w = +v; u = 1; draw(); }).el, h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('tanomi')), pick([['a', t('iu')], ['b', t('kakushite')]], 'a', v => { md = v; u = 1; draw(); }).el), view);
    function draw() {
      const g = svg(480, 266, { 'data-fit': 1, 'aria-label': t('aria') }), r = rng(w * 31 + 5), he = md === 'b'; g.append(txt(66, 18, t('anata'), 'm s'), txt(202, 18, t('mise'), 'm s'), txt(326, 18, t('hyou'), 'm s'), txt(426, 18, t('keisan'), 'm s')); TB.forEach((v, i) => { const y = 28 + i * 33, me = i === w, seen = Math.floor(r() * 899999 + 1e5).toLocaleString('en-US'); g.append(s('rect', { x: 36, y, width: 60, height: 26, rx: 4, class: me ? 'bxa' : 'bxs' }), txt(66, y + 18, he ? (me ? '1' : '0') : me ? t('kore') : '', 'm b')); g.append(s('rect', { x: 142, y, width: 120, height: 26, rx: 4, class: !he && me ? 'bxr' : 'bx' }), txt(202, y + 18, he ? seen : me ? t('banwo', { n: i + 1 }) : '', 'm s mono'), s('rect', { x: 296, y, width: 60, height: 26, rx: 4, class: 'bxb' }), txt(326, y + 18, String(v), 'm b')); g.append(txt(426, y + 18, he ? `? × ${v}` : me ? t('yomu') : '—', 'm s mono')); }); g.append(line(36, 230, 470, 230, 'ln'), txt(36, 254, t('kotae'), 's'), txt(326, 254, String(TB[w]), 'm b'), txt(426, 254, he ? t('goukei') : '', 'm s'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('yonda'), t('gyou', { n: he ? 6 : 1 })), rd(t('shitta'), he ? t('nani') : t('banme', { n: w + 1 }), he ? 'ok' : 'bad')), msg(t(he ? 's_kakushi' : 's_iu', { n: w + 1, v: TB[w] }))); view.dataset.v = [w, md].join(); if (!u) return; if (he) api.done(0);
    }
    draw();
  });
})();
