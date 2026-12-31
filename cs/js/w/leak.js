/* 技術：地面の下の水もれを、音でさがす */
(() => {
  const { h, s, svg, txt, line, path, btn, slider, pick, rng } = window.CS;
  const read = (a, b) => h('div', { class: 'read' }, h('span', {}, a), h('b', {}, b));
  const gauss = R => Math.sqrt(-2 * Math.log(1 - R())) * Math.cos(6.2832 * R());

  /* 1. 2つの音を、ずらして重ねる */
  window.CS.add('lkshift', (el, t, api) => {
    const N = 240, MX = 40, R = rng(Date.now() % 60037), view = h('div'); let S, NA, NB, d, nz = .3, sh = 0, u = false, show = false, prev = 0;
    function fresh() { const raw = Array.from({ length: N + 200 }, () => gauss(R)); S = raw.map((_, i) => { let a = 0; for (let k = -2; k <= 2; k++) a += (raw[i + k] || 0) * [.5, .8, 1, .8, .5][k + 2]; return a / 1.7; }); NA = S.map(() => gauss(R)); NB = S.map(() => gauss(R)); do { d = Math.round(R() * 60 - 30); } while (Math.abs(d) < 6 || Math.abs(d - prev) < 8); prev = d; show = false; }
    const A = i => S[i + 100] + NA[i + 100] * nz, B = i => S[i + 100 - d] + NB[i + 100] * nz;
    function corr(k) { let q = 0, a = 0, b = 0; for (let i = 0; i < N; i++) { const x = A(i), y = i + k + 100 < S.length && i + k + 100 >= 0 ? B(i + k) : 0; q += x * y; a += x * x; b += y * y; } return q / Math.sqrt(a * b); }
    function draw() {
      const g = svg(480, 262, { 'data-fit': 1, 'aria-label': t('aria') }), M = 110, X = i => 14 + i * 452 / M, tr = (f, y, c) => g.append(path([...Array(M)].map((_, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ',' + (y - Math.max(-34, Math.min(34, f(i) * 13))).toFixed(1)).join(' '), c, { 'stroke-width': 1.8 }));
      g.append(txt(14, 14, t('sa'), 's'), txt(14, 92, t('sb'), 's')); tr(i => A(i + 60), 48, 'lnb'); tr(i => B(i + 60 + sh), 126, 'lna');
      const C = [...Array(2 * MX + 1)].map((_, i) => corr(i - MX)), X2 = k => 240 + k * 5.4, Y2 = v => 232 - v * 56; g.append(line(24, 232, 456, 232, 'ln'), txt(456, 250, t('zurashi'), 'e s')); if (show) g.append(path(C.map((v, i) => (i ? 'L' : 'M') + X2(i - MX).toFixed(1) + ',' + Y2(v).toFixed(1)).join(' '), 'lng', { 'stroke-width': 2.5 }));
      const v = C[sh + MX], pk = C.indexOf(Math.max(...C)) - MX; g.append(s('circle', { cx: X2(sh), cy: Y2(v), r: 6, class: 'fr' })); if (show) g.append(txt(X2(pk), Y2(C[pk + MX]) - 8 < 170 ? 172 : Y2(C[pk + MX]) - 8, t('ms', { n: (pk / 2).toFixed(1) }), 'm b s'));
      const hit = Math.abs(sh - d) <= 1; view.replaceChildren(g, h('div', { class: 'reads' }, read(t('ai'), v.toFixed(2))), h('p', { class: 'msg' }, t(hit ? 's_ok' : Math.abs(sh - d) <= 3 ? 's_chika' : show ? 's_yama' : 's0', { n: (Math.abs(sh) / 2).toFixed(1), a: t(d > 0 ? 'k_a' : 'k_b') })));
      if (u && hit) { api.done(0); if (nz >= 1.2) api.done(1); }
    }
    fresh(); const sl = slider(t('zurasu'), -MX, MX, 1, 0, v => t('ms', { n: (v / 2).toFixed(1) }), v => { u = true; sh = v; draw(); });
    el.append(sl.el, slider(t('zatsu'), 0, 2, .1, nz, v => v.toFixed(1), v => { u = true; nz = v; draw(); }).el, view, h('div', { class: 'row' }, btn(t('zenbu'), () => { u = true; show = true; draw(); }, 'main'), btn(t('betsu'), () => { fresh(); draw(); }))); draw();
  });

  /* 2. 管の材料をまちがえると、ほる場所がずれる */
  window.CS.add('lkdig', (el, t, api) => {
    const L = 100, V = { fe: 1220, pl: 530 }; let x = 25, map = 'fe', real = 'fe', u = false; const view = h('div');
    function draw() {
      const dt = (x - (L - x)) / V[real], raw = (L + V[map] * dt) / 2, out = raw < 0 || raw > L, calc = Math.max(0, Math.min(L, raw)), er = Math.abs(raw - x), g = svg(480, 170, { 'data-fit': 1, 'aria-label': t('aria') }), X = m => 40 + m * 4;
      g.append(line(20, 60, 460, 60, 'ln'), s('rect', { x: 40, y: 100, width: 400, height: 16, rx: 6, class: real === 'fe' ? 'fs' : 'fb' })); for (const m of [0, 100]) g.append(line(X(m), 44, X(m), 100, 'ln'), s('rect', { x: X(m) - 13, y: 34, width: 26, height: 14, rx: 3, class: 'fg' }), txt(X(m), 26, t(m ? 'kb' : 'ka'), 'm s'));
      g.append(s('circle', { cx: X(x), cy: 108, r: 8, class: 'fr' }), txt(X(x), 142, t('more'), 'm s'), ...(out ? [] : [path(`M${X(calc) - 12},60 L${X(calc)},84 L${X(calc) + 12},60 Z`, 'fa'), txt(X(calc) < 90 ? 60 : X(calc) > 390 ? 420 : X(calc), 52, t('ana'), (X(calc) < 90 ? '' : X(calc) > 390 ? 'e' : 'm') + ' s b')])); if (er > 1 && !out) g.append(line(X(x), 154, X(calc), 154, 'lnr'), txt((X(x) + X(calc)) / 2, 167, t('m', { n: er.toFixed(0) }), 'm s'));
      view.replaceChildren(g, h('div', { class: 'reads' }, read(t('sa'), t('ms', { n: Math.abs(dt * 1000).toFixed(0) })), read(t('zure'), t('m', { n: er.toFixed(0) }))), h('p', { class: 'msg' }, t(map === real ? 's_ok' : out ? 's_soto' : er < 3 ? 's_naka' : 's_ng')));
      if (u && map !== real && er >= 15) api.done(0); if (u && map !== real && er < 3) api.done(1);
    }
    el.append(slider(t('basho'), 5, L - 5, 1, x, v => t('m', { n: v }), v => { u = true; x = v; draw(); }).el, h('p', {}, t('honto')), pick([['fe', t('fe')], ['pl', t('pl')]], real, v => { u = true; real = v; draw(); }).el, h('p', {}, t('chizu')), pick([['fe', t('fe')], ['pl', t('pl')]], map, v => { u = true; map = v; draw(); }).el, view); draw();
  });

  /* 3. 夜中の3時の水 */
  window.CS.add('lknight', (el, t, api) => {
    const R = rng(12), P = [14, 8, 5, 4, 5, 12, 38, 72, 80, 62, 50, 46, 52, 48, 42, 42, 50, 66, 84, 92, 88, 76, 52, 28], NZ = Array.from({ length: 168 }, () => 1 + gauss(R) * .09); let lk = 0, z = 'all', u = false; const view = h('div');
    function draw() {
      const D = NZ.map((e, i) => P[i % 24] * e + (i >= 72 ? lk : 0)), night = z === 'all' ? null : 1, g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria') }), X = i => 40 + i * 2.6, mx = night ? 24 : 125, Y = v => 160 - Math.min(v, mx) / mx * 135;
      g.append(line(40, 160, 478, 160, 'ln'), txt(44, 14, t('tate'), 's')); for (let d = 0; d < 7; d++) g.append(txt(X(d * 24 + 12), 178, t('nichi', { n: d + 1 }), 'm s'), line(X(d * 24), 22, X(d * 24), 160, 'ln dash'));
      if (!night) g.append(path(D.map((v, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ',' + Y(v).toFixed(1)).join(' '), 'lnb', { 'stroke-width': 2 })); const lo = [...Array(7)].map((_, d) => (D[d * 24 + 2] + D[d * 24 + 3] + D[d * 24 + 4]) / 3);
      if (night) lo.forEach((v, d) => g.append(s('rect', { x: X(d * 24 + 5), y: Y(v), width: 36, height: 160 - Y(v), rx: 3, class: d >= 3 && lk ? 'fa' : 'fb' }), txt(X(d * 24 + 12), Y(v) - 6, v.toFixed(1), 'm s b')));
      const bef = (lo[0] + lo[1] + lo[2]) / 3, af = (lo[3] + lo[4] + lo[5] + lo[6]) / 4, day = D.slice(72).reduce((a, b) => a + b) / D.slice(0, 72).reduce((a, b) => a + b) * 72 / 96 * 100 - 100;
      view.replaceChildren(g, h('div', { class: 'reads' }, read(t('zen'), t('pcu', { n: Math.round(day) || 0 })), read(t('yoru'), t('pcu', { n: ((af / bef - 1) * 100).toFixed(0) }))), h('p', { class: 'msg' }, t(lk === 0 ? 's0' : !night ? (lk <= 4 ? 's_mie' : 's_hiru') : 's_yoru', { n: (af - bef).toFixed(1) })));
      if (u && lk > 0 && lk <= 4 && z === 'all') draw.a = 1; if (u && lk > 0 && lk <= 4 && z === 'night' && draw.a) api.done(0); if (u && lk >= 10) api.done(1);
    }
    el.append(slider(t('moreru'), 0, 20, 1, 0, v => t('ton', { n: v }), v => { u = true; lk = v; draw(); }).el, pick([['all', t('all')], ['night', t('night')]], z, v => { u = true; z = v; draw(); }).el, view); draw();
  });
})();
