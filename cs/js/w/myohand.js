/* 技術の紹介「筋肉の声で、手を動かす」 */
(() => {
  const { add, h, s, svg, txt, line, path, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, m), gs = r => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.28319 * r());

  /* 2秒間、1ミリ秒ごと。力を入れたのは 0.6〜1.3秒 */
  const RAW = (() => { const r = rng(61); return Array.from({ length: 2000 }, (_, i) => { const on = i > 600 && i < 1300; const e = on ? 1 : .13; return gs(r) * e * (on ? .75 + .25 * Math.sin(i / 37) : 1); }); })();
  add('myenv', (el, t, api) => {
    let w = 1, u = 0; const WW = [1, 10, 30, 60, 100, 150, 200, 300, 400], view = h('div'); let k = 0; el.append(slider(t('haba'), 0, 8, 1, k, v => t('ms', { n: WW[v] }), v => { k = +v; w = WW[k]; u = 1; draw(); }).el, view);
    function draw() {
      const E = []; let a = 0; for (let i = 0; i < 2000; i++) { a += Math.abs(RAW[i]) - (i >= w ? Math.abs(RAW[i - w]) : 0); E.push(a / Math.min(w, i + 1)); } const TH = .4, on = E.map(v => v > TH); let sw = 0, st = -1; for (let i = 1; i < 2000; i++) { if (on[i] !== on[i - 1]) sw++; if (st < 0 && i >= 600 && on[i]) st = i; } const dl = st < 0 ? 0 : st - 600, g = svg(480, 196, { 'data-fit': 1, 'aria-label': t('aria') }), X = i => 12 + i / 2000 * 456; let D = '', F = ''; for (let i = 0; i < 2000; i += 3) { D += (D ? 'L' : 'M') + X(i).toFixed(1) + ' ' + (52 - RAW[i] * 15).toFixed(1); F += (F ? 'L' : 'M') + X(i).toFixed(1) + ' ' + (160 - Math.min(1.5, E[i]) * 46).toFixed(1); } g.append(s('rect', { x: X(600), y: 6, width: X(1300) - X(600), height: 158, class: 'fa', opacity: .12 }), path(D, 'lnb', { style: 'fill:none;stroke-width:1' }), path(F, 'lna', { style: 'fill:none;stroke-width:2' }), line(12, 160 - TH * 46, 468, 160 - TH * 46, 'dash')); let q = 0; for (let i = 1; i <= 2000; i++) if (i === 2000 || on[i] !== on[q]) { if (on[q]) g.append(s('rect', { x: X(q), y: 170, width: Math.max(.6, X(i) - X(q)), height: 9, class: 'fg' })); q = i; } g.append(txt(12, 194, t('setsu'), 's'));
      const good = sw <= 2 && dl <= 100; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kirikae'), t('kai', { n: sw }), sw <= 2 ? 'ok' : 'bad'), rd(t('okure'), t('ms', { n: dl }), dl > 125 ? 'bad' : '')), msg(t(good ? 's_yoi' : sw > 2 ? 's_barabara' : 's_osoi'))); view.dataset.v = [w, sw, dl].join(); if (!u) return; if (good) api.done(0); if (w >= 300) api.done(1);
    }
    draw();
  });

  const G4 = ['nigiru', 'hiraku', 'tsumamu', 'mawasu'], CEN = [[.8, .25], [.25, .8], [.62, .6], [.3, .32]];
  const SM = (() => { const r = rng(90), O = []; G4.forEach((g, k) => { for (let i = 0; i < 40; i++) O.push([CEN[k][0] + gs(r) * .065, CEN[k][1] + gs(r) * .065, k]); }); return O; })();
  add('myclass', (el, t, api) => {
    let m = 'hitotsu', sh = 0, re = 0, u = 0; const view = h('div'), CL = ['fa', 'fb', 'fg', 'fr']; el.append(h('div', { class: 'row' }, pick([['hitotsu', t('hitotsu')], ['futatsu', t('futatsu')]], m, v => { m = v; u = 1; draw(); }).el), slider(t('zure'), 0, 10, 1, sh, v => t('mm', { n: v * 2 }), v => { sh = +v; re = 0; u = 1; draw(); }).el, h('div', { class: 'row' }, btn(t('manabu'), () => { re = sh; u = 1; draw(); })), view);
    const mv = ([x, y], z) => { const a = z * .055; return [x * (1 - a) + y * a * .9 - z * .008, y * (1 - a * .6) + x * a * .7]; };
    function draw() {
      const C = CEN.map(c => mv(c, re)), ans = p => m === 'hitotsu' ? (p[0] > p[1] ? 0 : 1) : C.reduce((b, c, i) => Math.hypot(p[0] - c[0], p[1] - c[1]) < Math.hypot(p[0] - C[b][0], p[1] - C[b][1]) ? i : b, 0); let ok = 0; const P = SM.map(q => { const p = mv(q, sh), a = ans(p); if (a === q[2]) ok++; return [p, q[2], a]; }), pct = ok / SM.length * 100, g = svg(480, 300, { 'data-fit': 1, 'aria-label': t('aria') }), X = v => 100 + v * 280, Y = v => 276 - v * 262, N = 20; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const p = [(i + .5) / N, (j + .5) / N]; g.append(s('rect', { x: X(i / N), y: Y((j + 1) / N), width: 280 / N + .4, height: 262 / N + .4, class: CL[ans(p)], opacity: .16 })); } P.forEach(([p, k, a]) => { g.append(s('circle', { cx: X(p[0]).toFixed(1), cy: Y(p[1]).toFixed(1), r: 4, class: CL[k], opacity: .95 })); if (a !== k) g.append(path(`M${X(p[0]) - 5} ${Y(p[1]) - 5}l10 10m0-10l-10 10`, '', { style: 'fill:none;stroke:var(--ink);stroke-width:1.4' })); }); g.append(txt(100, 294, t('yoko'), 's'), txt(94, 24, t('tate'), 'e s')); G4.forEach((k, i) => g.append(s('circle', { cx: 396, cy: 40 + i * 24, r: 5, class: CL[i] }), txt(406, 44 + i * 24, t('g_' + k), 's')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('atari'), pct.toFixed(0) + '%', pct > 90 ? 'ok' : pct < 70 ? 'bad' : '')), msg(t(m === 'hitotsu' ? 's_hitotsu' : sh && re === sh ? 's_naoshita' : pct > 90 ? 's_futatsu' : 's_zureta'))); view.dataset.v = [m, sh, re, pct.toFixed(0)].join(); if (!u) return; if (m === 'futatsu' && pct > 90 && !sh) api.done(0); if (m === 'futatsu' && pct < 70) { view._z = 1; el._z = 1; } if (el._z && re && pct > 80) api.done(1);
    }
    draw();
  });

  add('mygrip', (el, t, api) => {
    let f = 3, fb = 0, u = 0; const view = h('div'), IT = [['tamago', 2, 5], ['cup', 4, 9], ['bin', 8, 60]]; let it = 0; el.append(h('div', { class: 'row' }, pick(IT.map((q, i) => [String(i), t('m_' + q[0])]), '0', v => { it = +v; f = 3; u = 1; draw(); }).el), h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('yubi')), pick([['a', t('nashi')], ['b', t('ari')]], 'a', v => { fb = v === 'b' ? 1 : 0; u = 1; draw(); }).el), view); const seen = new Set();
    /* 目だけ：同じ合図でも、力は毎回 ±40% ずれる。指先つき：すべったら少し足す */
    const res = () => { const [, lo, hi] = IT[it], r = rng(33 + it), O = []; for (let i = 0; i < 100; i++) { let p; if (!fb) p = Math.sqrt(lo * hi) * Math.exp(gs(r) * .45); else { p = lo * .4; while (p < lo) p += lo * .12 + Math.abs(gs(r)) * lo * .04; } O.push([p, p < lo ? 0 : p > hi ? 2 : 1]); } return O; };
    function draw() {
      const [k, lo, hi] = IT[it], O = res(), n = [0, 1, 2].map(z => O.filter(q => q[1] === z).length), g = svg(480, 150, { 'data-fit': 1, 'aria-label': t('aria') }), X = v => 20 + Math.log(v / .6) / Math.log(70 / .6) * 440, B = {}; g.append(s('rect', { x: X(lo), y: 10, width: X(hi) - X(lo), height: 104, class: 'fg', opacity: .2 })); O.forEach(([p, z]) => { const b = Math.round(X(p) / 9); B[b] = (B[b] || 0) + 1; g.append(s('circle', { cx: b * 9, cy: 110 - B[b] * 6, r: 3.6, class: ['fs', 'fg', 'fr'][z] })); }); g.append(line(20, 114, 460, 114, 'ln'), txt(20, 134, t('yowai'), 's'), txt(460, 134, t('tsuyoi'), 'e s'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('motsu'), t('kai', { n: n[1] }), n[1] > 95 ? 'ok' : ''), rd(t('otosu'), t('kai', { n: n[0] }), n[0] ? 'bad' : 'ok'), rd(t('tsubusu'), t('kai', { n: n[2] }), n[2] ? 'bad' : 'ok')), msg(t(fb ? 's_ari' : it === 2 ? 's_bin' : 's_nashi'))); view.dataset.v = [k, fb, n.join('/')].join(); if (!u) return; if (!fb && n[1] < 80) seen.add(1); if (fb && n[1] > 95) seen.add(2); if (seen.size === 2) api.done(0);
    }
    draw();
  });
})();
