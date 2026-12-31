/* 技術：エアバッグ。0.03秒の判断 */
(() => {
  const { h, s, svg, txt, line, path, slider, pick, rng } = window.CS;
  const read = (a, b) => h('div', { class: 'read' }, h('span', {}, a), h('b', {}, b));
  const gauss = r => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.2832 * r());

  /* 1. 間に合うか */
  window.CS.add('abclock', (el, t, api) => {
    let D = 45, V = 50, u = false; const view = h('div'), FILL = 30;
    const body = (v, T = 90) => { const o = [0]; let c = v / 3.6, x = 0; const A = v / 3.6 * Math.PI / 2 / (T / 1000); for (let ms = 1; ms <= 200; ms++) { c -= ms <= T ? A * Math.sin(Math.PI * ms / T) / 1000 : 0; x += (v / 3.6 - Math.max(0, c)) / 1000; o.push(x * 100); } return o; };
    function draw() {
      const B = body(V), hit = B.findIndex(x => x >= 30), near = B.findIndex(x => x >= 15), full = D + FILL, g = svg(480, 214, { 'data-fit': 1, 'aria-label': t('aria') }), X = m => 40 + m * 3.3, Y = c => 150 - Math.min(c, 40) * 3; for (const m of [0, 30, 60, 90, 120]) g.append(line(X(m), 26, X(m), 150, 'ln dash'), txt(X(m), 166, m === 120 ? t('ms', { n: 120 }) : m, 'm s')); g.append(line(X(0), Y(30), X(130), Y(30), 'lnr dash'), txt(X(0) + 4, Y(30) - 5, t('handoru'), 's')); g.append(path(B.slice(0, 131).map((c, m) => (m ? 'L' : 'M') + X(m).toFixed(1) + ',' + Y(c).toFixed(1)).join(' '), 'lnb', { 'stroke-width': 3 }), txt(X(2), 20, t('tate'), 's'));
      g.append(s('rect', { x: X(0), y: 178, width: D * 3.3, height: 18, class: 'fs' }), s('rect', { x: X(D), y: 178, width: FILL * 3.3, height: 18, class: 'fa' }), txt(X(0) + 4, 210, t('kangae'), 's'), txt(X(D) + 4, 210, t('fukuramu'), 's'), s('circle', { cx: X(Math.min(full, 130)), cy: Y(B[Math.min(full, 200)]), r: 7, class: full <= near ? 'fg' : 'fr' }));
      view.replaceChildren(g, h('div', { class: 'reads' }, read(t('dekiru'), t('ms', { n: full })), read(t('karada'), t('cm', { n: B[Math.min(200, full)].toFixed(0) }))), h('p', { class: 'msg' }, t(full <= near ? 's_ok' : full >= hit ? 's_butsukaru' : 's_chikai')));
      if (u && full >= hit) api.done(0); if (u && full <= near && near - full <= 3) api.done(1);
    }
    el.append(slider(t('hayasa'), 30, 65, 5, V, v => t('kmh', { n: v }), v => { u = true; V = v; draw(); }).el, slider(t('hantei'), 2, 80, 1, D, v => t('ms', { n: v }), v => { u = true; D = v; draw(); }).el, view); draw();
  });

  /* 2. 事故か、段差か */
  const EV = (() => { const R = rng(14), mk = f => Array.from({ length: 100 }, (_, i) => f(i) + gauss(R) * 1.6), hs = (i, a, b, p) => i >= a && i < a + b ? p * Math.sin(Math.PI * (i - a) / b) : 0; return [['kabe', 1, mk(i => hs(i, 0, 90, 28) + hs(i, 8, 14, 12))], ['tsuyo', 1, mk(i => hs(i, 0, 80, 44) + hs(i, 5, 10, 14))], ['ki', 1, mk(i => hs(i, 0, 100, 31))], ['danda', 0, mk(i => hs(i, 4, 5, 54) - hs(i, 9, 6, 40) + hs(i, 26, 5, 26) - hs(i, 31, 6, 22))], ['hammer', 0, mk(i => hs(i, 3, 3, 95) - hs(i, 6, 3, 70))], ['kosuri', 0, mk(i => hs(i, 0, 50, 6))]]; })();
  window.CS.add('abwave', (el, t, api) => {
    let k = 'kabe', z = 'ooki', th = { ooki: 30, tasu: 3 }, u = false; const view = h('div'), sl = h('div');
    const fire = (a, m, q) => { let v = 0; for (let i = 0; i < 60; i++) { v = Math.max(0, v + (a[i] - 1.5) * 9.8 * .001 * 3.6); if (m === 'ooki' ? a[i] >= q : v >= q) return i + 1; } return -1; };
    function draw() {
      const q = th[z], e = EV.find(x => x[0] === k), g = svg(480, 180, { 'data-fit': 1, 'aria-label': t('aria') }), X = i => 40 + i * 4.3, f = fire(e[2], z, q); let v = 0; const S = z === 'ooki' ? e[2] : e[2].map(a => v = Math.max(0, v + (a - 1.5) * 9.8 * .001 * 3.6)), Y = z === 'ooki' ? c => 90 - c * .85 : c => 165 - Math.min(c, 26) * 5.6; g.append(line(40, Y(0), 470, Y(0), 'ln'), line(40, Y(q), 470, Y(q), 'lnr dash'), path(S.map((c, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ',' + Math.max(4, Y(c)).toFixed(1)).join(' '), 'lnb', { 'stroke-width': 2 }), txt(44, 14, t(z === 'ooki' ? 'y1' : 'y2'), 's'), txt(470, 178, t('x'), 'e s')); if (f > 0) g.append(line(X(f), 6, X(f), 172, 'lna', { 'stroke-width': 3 }));
      const res = EV.map(([n, w, a]) => [n, w, fire(a, z, q)]), good = res.filter(r => r[1] ? r[2] > 0 && r[2] <= 25 : r[2] < 0).length;
      sl.replaceChildren(z === 'ooki' ? slider(t('sen1'), 5, 90, 1, q, v => t('ge', { n: v }), v => { u = true; th.ooki = v; draw(); }).el : slider(t('sen2'), .5, 12, .25, q, v => t('kmh', { n: v }), v => { u = true; th.tasu = v; draw(); }).el);
      view.replaceChildren(g, h('table', { class: 't' }, h('tbody', {}, ...res.map(([n, w, f2]) => { const ok = w ? f2 > 0 && f2 <= 25 : f2 < 0; return h('tr', {}, h('td', {}, t('e_' + n)), h('td', {}, t(w ? 'hiraku' : 'damena')), h('td', {}, f2 > 0 ? t('hiraita', { n: f2 }) : t('hirakanai')), h('td', { style: `color:var(--${ok ? 'green' : 'red'})` }, ok ? '✓' : '✗')); }))), h('p', { class: 'msg' }, t(good === 6 ? 's_ok' : z === 'ooki' ? 's_ooki' : res.some(r => !r[1] && r[2] > 0) ? 's_hikui' : 's_takai', { n: good })));
      if (u && z === 'ooki' && q >= 20 && good < 6) api.done(0); if (u && z === 'tasu' && good === 6) api.done(1);
    }
    el.append(pick([['ooki', t('ooki')], ['tasu', t('tasu')]], z, v => { u = true; z = v; draw(); }).el, sl, pick(EV.map(([n]) => [n, t('e_' + n)]), k, v => { u = true; k = v; draw(); }).el, view); draw();
  });

  /* 3. だれが座っているか */
  window.CS.add('abwho', (el, t, api) => {
    let belt = 1, w = 'otona', sp = 25, u = false; const seen = new Set(), view = h('div');
    const rule = () => w === 'kara' ? ['nashi', 'r_kara'] : w === 'isu' ? ['nashi', 'r_isu'] : sp < 16 ? ['nashi', 'r_osoi'] : belt && sp < 26 ? ['nashi', 'r_belt'] : sp < 40 ? ['yowaku', 'r_yowaku'] : ['tsuyoku', 'r_tsuyoku'];
    function draw() { const [r, why] = rule(), c = { nashi: 'bxs', yowaku: 'bxb', tsuyoku: 'bxa' }[r], g = svg(480, 110, { 'data-fit': 1, 'aria-label': t('aria') }); g.append(s('circle', { cx: 150, cy: 34, r: 18, class: w === 'kara' ? 'bxs' : 'fs' }), s('rect', { x: 128, y: 54, width: 44, height: 46, rx: 10, class: w === 'kara' ? 'bxs' : 'fs' }), s('circle', { cx: r === 'nashi' ? 290 : 270, cy: 56, r: { nashi: 6, yowaku: 32, tsuyoku: 48 }[r], class: c }), line(330, 20, 330, 100, 'ln')); if (belt && w !== 'kara') g.append(line(130, 58, 170, 96, 'lng', { 'stroke-width': 5 })); if (u) seen.add(r + why); view.replaceChildren(g, h('div', { class: 'reads' }, read(t('kekka'), t('k_' + r))), h('p', { class: 'msg' }, t(why))); const S = [...seen]; if (['nashi', 'yowaku', 'tsuyoku'].every(q => S.some(x => x.startsWith(q)))) api.done(0); if (seen.has('nashir_belt') && u && !belt && w === 'otona' && sp >= 16 && sp < 26) api.done(1); }
    el.append(h('p', {}, t('seki')), pick([['otona', t('w_otona')], ['isu', t('w_isu')], ['kara', t('w_kara')]], w, v => { u = true; w = v; draw(); }).el, h('p', {}, t('beruto')), pick([[1, t('b_shita')], [0, t('b_nai')]], belt, v => { u = true; belt = +v; draw(); }).el, slider(t('sokudo'), 5, 60, 1, sp, v => t('kmh', { n: v }), v => { u = true; sp = v; draw(); }).el, view); draw();
  });
})();
