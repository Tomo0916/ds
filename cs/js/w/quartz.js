/* 技術の紹介「クオーツ時計」 */
(() => {
  const { add, h, s, svg, txt, line, path, slider, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, m), F = n => n.toLocaleString('en-US');
  const TPM = -.035, MON = 2.592; // ppm/度^2、1ppm は30日で2.592秒
  const sg = (t, v, d) => (v > 0.004 ? t('susumu') : v < -0.004 ? t('okureru') : '') + Math.abs(v).toFixed(d) + t('byo');

  add('qzdiv', (el, t, api) => {
    let e = 15, n = 3, u = 0; const view = h('div'), se = {}; el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('moto')), pick([13, 15, 22].map(k => [k, t('kai', { n: F(2 ** k) })]), e, v => { e = +v; u = 1; draw(); }).el), slider(t('dan'), 0, 23, 1, n, v => t('danb', { n: v }), v => { n = +v; u = 1; draw(); }).el, view);
    function draw() {
      const f = 2 ** (e - n), g = svg(480, 190, { 'data-fit': 1, 'aria-label': t('aria') }), rows = [Math.max(0, n - 2), Math.max(0, n - 1), n].filter((v, i, a) => a.indexOf(v) === i); rows.forEach((k, i) => { const y = 24 + i * 54, per = 40 * 2 ** (k - rows[rows.length - 1] + 2); let d = `M96 ${y + 26}`, x = 96, hi = 0; while (x < 468) { const nx = Math.min(468, x + per / 2); d += `H${x}V${y + (hi ? 26 : 2)}`; hi ^= 1; d = d.replace(/V[\d.]+$/, '') + `V${y + (hi ? 2 : 26)}H${nx}`; x = nx; } const v = 2 ** (e - k); g.append(txt(88, y + 12, k ? t('danme', { n: k }) : t('suishou'), 'e s'), txt(88, y + 28, v >= 1 ? t('kai', { n: F(v) }) : t('nibyo', { n: 1 / v }), 'e s'), path(d, k === n ? 'lna' : 'lnb', { style: 'fill:none;stroke-width:2.4' })); });
      g.append(txt(96, 184, t('yoko'), 's')); const ok = f === 1; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('deru'), f >= 1 ? t('kai', { n: F(f) }) : t('nibyo', { n: 1 / f }), ok ? 'ok' : '')), msg(t(ok ? 's_ok' : f > 1 ? 's_hayai' : 's_osoi', { n }))); view.dataset.v = [e, n, f].join(); if (!u || !ok) return; se[e] = 1; if (se[15]) api.done(0); if (se[13] || se[22]) api.done(1);
    }
    draw();
  });

  add('qztemp', (el, t, api) => {
    let w = 30, d = 20, hr = 16, u = 0; const view = h('div'), P = T => TPM * (T - 25) ** 2; el.append(slider(t('ude'), 20, 35, 1, w, v => t('do', { n: v }), v => { w = +v; u = 1; draw(); }).el, slider(t('oku'), -10, 60, 1, d, v => t('do', { n: v }), v => { d = +v; u = 1; draw(); }).el, slider(t('jikan'), 0, 24, 1, hr, v => t('jikanb', { n: v }), v => { hr = +v; u = 1; draw(); }).el, view);
    function draw() {
      const m = (P(w) * hr + P(d) * (24 - hr)) / 24, sec = m * MON, g = svg(480, 206, { 'data-fit': 1, 'aria-label': t('aria') }), X = T => 58 + (T + 10) / 70 * 410, Y = v => 18 - v * 3.4; [0, -10, -20, -30, -40].forEach(v => g.append(line(58, Y(v), 468, Y(v), v ? 'dash' : 'ln'), txt(52, Y(v) + 4, v ? Math.round(v * MON) : 0, 'e s'))); let q = ''; for (let T = -10; T <= 60; T++) q += (T > -10 ? 'L' : 'M') + X(T).toFixed(1) + ' ' + Y(P(T)).toFixed(1); g.append(path(q, 'lnb', { style: 'fill:none;stroke-width:3' })); [-10, 0, 25, 40, 60].forEach(T => g.append(txt(X(T), 184, t('do', { n: T }), T === 60 ? 'e s' : 'm s'))); if (hr < 24) g.append(s('circle', { cx: X(d), cy: Y(P(d)), r: 7, class: 'fs' }), txt(X(d), Y(P(d)) + (P(d) < -30 ? -12 : 22), t('okub'), d > 52 ? 'e s' : d < -4 ? 's' : 'm s')); if (hr) g.append(s('circle', { cx: X(w), cy: Y(P(w)), r: 7, class: 'fa' }), txt(X(w), Y(P(w)) - 10, t('udeb'), 'm s')); g.append(txt(58, 202, t('jiku'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('zure'), sg(t, sec, 1), Math.abs(sec) < 1 ? 'ok' : Math.abs(sec) > 20 ? 'bad' : '')), msg(t(Math.abs(sec) < 1 ? 's_yoi' : Math.abs(sec) > 20 ? 's_hidoi' : 's_futsu'))); view.dataset.v = [w, d, hr, sec.toFixed(1)].join(); if (!u) return; if (Math.abs(sec) > 20) api.done(0); if (Math.abs(sec) < 1 && hr <= 16) api.done(1);
    }
    draw();
  });

  const CR = [['a', 14.2], ['b', 33.6], ['c', 7.4]];
  add('qzskip', (el, t, api) => {
    let c = 0, k = 0, iv = 10, u = 0; const view = h('div'), done = {}; el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('suishou')), pick(CR.map(([q], i) => [i, t('ko_' + q)]), c, v => { c = +v; u = 1; draw(); }).el), h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('kankaku')), pick([[10, t('goto', { n: 10 })], [60, t('goto', { n: 60 })]], iv, v => { iv = +v; u = 1; draw(); }).el), slider(t('tobasu'), 0, 80, 1, k, v => t('kai', { n: v }), v => { k = +v; u = 1; draw(); }).el, view);
    function draw() {
      const one = 1e6 / 32768 / iv, r = CR[c][1] - k * one, sec = r * MON, g = svg(480, 132, { 'data-fit': 1, 'aria-label': t('aria') }), X = v => 240 + Math.max(-100, Math.min(100, v)) * 2.2; g.append(line(20, 60, 460, 60, 'ln'), s('rect', { x: X(-4), y: 44, width: X(4) - X(-4), height: 32, class: 'fg', opacity: .25 }), line(240, 40, 240, 80, 'lnk')); [-100, -50, 0, 50, 100].forEach(v => g.append(line(X(v), 60, X(v), 66, 'ln'), txt(X(v), 96, v ? (v > 0 ? '+' : '−') + Math.abs(v) : 0, 'm s'))); const n = Math.min(k, 40); let v0 = CR[c][1] * MON; g.append(s('circle', { cx: X(v0), cy: 60, r: 6, class: 'fs' }), txt(X(v0), 34, t('mae'), 'm s')); if (k) g.append(line(X(v0), 60, X(sec), 60, 'lna', { 'stroke-width': 4 })); g.append(s('circle', { cx: X(sec), cy: 60, r: 9, class: 'fa' }), txt(240, 122, t('jiku'), 'm s'));
      const A = Math.abs(sec); view.replaceChildren(g, h('div', { class: 'read' }, rd(t('ikkai'), t('byob', { n: (one * MON).toFixed(2) })), rd(t('zure'), sg(t, sec, 2), A < .7 ? 'ok' : A > 15 ? 'bad' : '')), msg(t(!k ? 's_0' : A < .7 ? 's_yoi' : A <= one * MON / 2 + .001 ? 's_koko' : sec > 0 ? 's_mada' : 's_sugi'))); view.dataset.v = [c, iv, k, sec.toFixed(2)].join(); if (!u) return; if (iv === 10 && k && A <= one * MON / 2 + .001) api.done(0); if (A < .7) { done[c] = 1; if (Object.keys(done).length >= 2) api.done(1); }
    }
    draw();
  });
})();
