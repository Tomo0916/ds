/* 技術の紹介「のむカメラ」：カプセル内視鏡 */
(() => {
  const { add, h, s, svg, txt, line, path, slider, pick, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m), gs = r => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.28319 * r());

  /* 8時間を1分ずつ。ほとんど止まっていて、ときどき1.2秒だけ走る。1枚に写る長さは、30ミリとする */
  const SP = (() => { const r = rng(24), O = []; for (let i = 0; i < 480; i++) O.push(r() < .08 ? 40 + r() * 135 : .05 + r() * .25); return O; })(), SEE = 30;
  add('pcrate', (el, t, api) => {
    let m = 'ittei', f = 2, u = 0; const view = h('div'), F = [1, 2, 3, 4, 6]; el.append(h('div', { class: 'row' }, pick([['ittei', t('ittei')], ['kaeru', t('kaeru')]], m, v => { m = v; u = 1; draw(); }).el), slider(t('mai'), 0, 4, 1, 1, v => t('byou', { n: F[v] }), v => { f = F[+v]; u = 1; draw(); }).el, view); const D = new Set();
    function draw() {
      let L = 0, miss = 0, N = 0; const g = svg(480, 150, { 'data-fit': 1, 'aria-label': t('aria') }), X = i => 10 + i / 480 * 460; SP.forEach((v, i) => { const b = v > 1, q = m === 'ittei' ? f : b ? 6 : 2, sec = b ? 1.2 : 60, d = v * sec, seen = Math.min(d, SEE * q * sec); L += d; miss += d - seen; N += m === 'ittei' ? f * 60 : 2 * 58.8 + (b ? 6 : 2) * 1.2; const hh = Math.min(90, v * .5); g.append(s('rect', { x: X(i), y: 100 - hh, width: 1.1, height: Math.max(.6, hh), class: seen < d - .01 ? 'fr' : 'fb' })); if (i % 4 === 0) g.append(s('rect', { x: X(i), y: 126 - q * 2.6, width: 2.4, height: q * 2.6, class: 'fa' })); }); g.append(line(10, 100, 470, 100, 'ln'), txt(10, 14, t('hayasa'), 's'), txt(10, 144, t('totta'), 's')); const mp = miss / L * 100, bat = 100 - N / 62000 * 100;
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('zenbu'), t('mannmai', { n: (N / 1e4).toFixed(1) })), rd(t('nokoshi'), mp.toFixed(0) + '%', mp > 5 ? 'bad' : 'ok'), rd(t('denchi'), Math.max(0, bat).toFixed(0) + '%', bat < 5 ? 'bad' : '')), msg(t(m === 'kaeru' ? 's_kaeru' : bat <= 0 ? 's_kire' : mp > 5 ? 's_nokosu' : 's_ittei'))); view.dataset.v = [m, f, (N / 1e4).toFixed(2), mp.toFixed(1), bat.toFixed(0)].join(); if (!u) return; if (m === 'ittei' && bat <= 0) D.add(1); if (m === 'kaeru') D.add(2); if (D.has(1) && D.has(2)) api.done(0);
    }
    draw();
  });

  /* 2. AIが先に見る：5万枚、病気の写真は12枚（3か所） */
  const IM = (() => { const r = rng(51), O = []; for (let i = 0; i < 4988; i++) O.push([1 / (1 + Math.exp(-(gs(r) * 1.15 - 3.1))), 0, 10]); [.93, .88, .71, .6, .97, .82, .43, .31, .22, .15, .12, .09].forEach((p, i) => O.push([p, 1 + (i < 4 ? 0 : i < 7 ? 1 : 2), 1])); return O; })();
  add('pcread', (el, t, api) => {
    let k = 50, u = 0; const view = h('div'); el.append(slider(t('sen'), 2, 95, 1, 50, v => v + '%', v => { k = +v; u = 1; draw(); }).el, view);
    function draw() {
      const th = k / 100, P = IM.filter(q => q[0] >= th), n = P.reduce((a, q) => a + q[2], 0), sk = new Set(P.filter(q => q[1]).map(q => q[1])), min = n / 10 / 60, g = svg(480, 150, { 'data-fit': 1, 'aria-label': t('aria') }), X = p => 14 + p * 452, B = Array(40).fill(0); IM.forEach(q => { if (!q[1]) B[Math.min(39, Math.floor(q[0] * 40))] += q[2]; }); B.forEach((c, i) => { const H = Math.log10(1 + c) * 20; g.append(s('rect', { x: X(i / 40) + 1, y: 108 - H, width: 9.8, height: H, class: 'fs', opacity: (i + .5) / 40 >= th ? .75 : .25 })); }); IM.filter(q => q[1]).forEach(q => g.append(s('circle', { cx: X(q[0]), cy: 120, r: 5, class: ['fr', 'fb', 'fg'][q[1] - 1], opacity: q[0] >= th ? 1 : .3 }))); g.append(line(X(th), 10, X(th), 130, 'lna'), line(14, 108, 466, 108, 'ln'), txt(14, 146, t('hidari'), 's'), txt(466, 146, t('migi'), 'e s'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('miru'), t('mais', { n: n.toLocaleString('en-US') })), rd(t('jikan'), min < 1 ? t('byo', { n: Math.round(min * 60) }) : t('fun', { n: min.toFixed(0) })), rd(t('mitsuketa'), t('kasho', { n: sk.size }), sk.size === 3 ? 'ok' : 'bad')), msg(t(sk.size < 3 ? 's_otosu' : n < 12000 ? 's_yoi' : 's_ooi'))); view.dataset.v = [k, n, min.toFixed(1), sk.size].join(); if (!u) return; if (sk.size === 3 && n < 12000) api.done(0);
    }
    draw();
  });

  /* 3. どこにいる？ おなかの8つのアンテナ */
  const AN = [[60, 50], [150, 30], [240, 50], [40, 130], [260, 130], [60, 215], [150, 238], [240, 215]], TR = [[96, 80], [120, 160], [206, 98], [176, 190], [84, 176], [150, 118]];
  add('pcwhere', (el, t, api) => {
    let k = 0, nz = 0, m = 'chikai', u = 0; const view = h('div'), D = new Set(); el.append(h('div', { class: 'row' }, pick([['chikai', t('chikai')], ['heikin', t('heikin')]], m, v => { m = v; u = 1; draw(); }).el), slider(t('kyori'), 1, 6, 1, 1, v => t('ban', { n: v }), v => { k = v - 1; u = 1; draw(); }).el, slider(t('karada'), 0, 10, 1, 0, v => '±' + v + 'dB', v => { nz = +v; u = 1; draw(); }).el, view);
    const est = i => { const r = rng(300 + i), p = TR[i], S = AN.map(a => -32 * Math.log10(Math.max(12, Math.hypot(a[0] - p[0], a[1] - p[1]))) + gs(r) * nz); if (m === 'chikai') { const j = S.indexOf(Math.max(...S)); return [AN[j], S]; } let B = null; for (let x = 30; x <= 270; x += 4) for (let y = 30; y <= 236; y += 4) { const d = AN.map((a, j) => S[j] + 32 * Math.log10(Math.max(12, Math.hypot(a[0] - x, a[1] - y)))), me = d.reduce((a, b) => a + b, 0) / 8, e = d.reduce((a, b) => a + (b - me) ** 2, 0); if (!B || e < B[1]) B = [[x, y], e]; } return [B[0], S]; };
    function draw() {
      const [e, S] = est(k), p = TR[k], g = svg(480, 262, { 'data-fit': 1, 'aria-label': t('aria') }), cm = q => q / 9; g.append(s('rect', { x: 20, y: 8, width: 260, height: 246, rx: 60, class: 'bx' }), path('M96 80C130 50 220 70 206 98S90 110 90 140S210 130 212 156S180 196 150 186S70 190 84 176', 'lnk', { style: 'fill:none;stroke-width:9;opacity:.25' })); const mx = Math.max(...S), mn = Math.min(...S); AN.forEach((a, j) => { const z = (S[j] - mn) / (mx - mn || 1); g.append(s('circle', { cx: a[0], cy: a[1], r: 5 + z * 12, class: 'fb', opacity: .2 + z * .5 }), txt(a[0], a[1] + 4, j + 1, 'm s')); }); g.append(s('circle', { cx: p[0], cy: p[1], r: 6, class: 'fg' }), line(p[0], p[1], e[0], e[1], 'dash'), s('circle', { cx: e[0], cy: e[1], r: 9, style: 'fill:none;stroke:var(--on);stroke-width:2.5' }), s('circle', { cx: 316, cy: 40, r: 6, class: 'fg' }), txt(330, 44, t('honto'), 's'), s('circle', { cx: 316, cy: 66, r: 8, style: 'fill:none;stroke:var(--on);stroke-width:2.5' }), txt(330, 70, t('suisoku'), 's'), s('circle', { cx: 316, cy: 94, r: 9, class: 'fb', opacity: .6 }), txt(330, 98, t('anten'), 's'));
      const E = TR.map((q, i) => { const z = est(i)[0]; return cm(Math.hypot(z[0] - q[0], z[1] - q[1])); }), av = E.reduce((a, b) => a + b, 0) / 6; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('zure'), t('cm', { n: E[k].toFixed(1) })), rd(t('hei'), t('cm', { n: av.toFixed(1) }), av < 1 ? 'ok' : av > 3 ? 'bad' : '')), msg(t(m === 'chikai' ? 's_chikai' : nz < 2 ? 's_heikin' : 's_karada'))); view.dataset.v = [m, k + 1, nz, E[k].toFixed(1), av.toFixed(1)].join(); if (!u) return; if (m === 'heikin' && nz <= 1) D.add(1); if (m === 'heikin' && nz >= 5) D.add(2); if (D.size === 2) api.done(0);
    }
    draw();
  });
})();
