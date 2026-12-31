/* 技術：荷物のX線検査 */
(() => {
  const { h, s, svg, txt, line, path, btn, slider, pick, rng } = window.CS;
  const read = (a, b) => h('div', { class: 'read' }, h('span', {}, a), h('b', {}, b));
  /* 1cm で弱くなる強さ（NISTの表 × 密度）：60keV、100keV */
  const MU = { mizu: [.206, .171], pura: [.229, .195], arumi: [.750, .460], tetsu: [9.48, 2.93] };

  /* 1. 影の濃さだけでは、わからない */
  window.CS.add('bagtwo', (el, t, api) => {
    const M = ['mizu', 'pura', 'arumi', 'tetsu']; let c = [6, 0, 0, 0], q, ans, n = 0; const view = h('div'), R = rng(Date.now() % 60013);
    const THK = { mizu: [5, 9, 14], pura: [4, 8, 12], arumi: [1.5, 3, 5], tetsu: [.15, .3, .45] };
    function next() { const m = M[Math.floor(R() * 4)]; q = [m, THK[m][Math.floor(R() * 3)]]; ans = null; draw(); }
    function draw(u) {
      const L = Math.exp(-MU[q[0]][0] * q[1]), Hh = Math.exp(-MU[q[0]][1] * q[1]), r = Math.log(L) / Math.log(Hh), v = svg(480, 236, { 'aria-label': t('aria'), 'data-fit': 1 });
      [[t('hikui'), L, 40], [t('takai'), Hh, 100]].forEach(([a, z, y]) => { v.append(txt(16, y - 8, a, 's'), s('rect', { x: 16, y, width: 330, height: 24, class: 'fs', opacity: .25 }), s('rect', { x: 16, y, width: 330 * z, height: 24, class: 'fb' }), txt(356, y + 17, t('nuke', { n: (z * 100).toFixed(1) }), 's mono')); });
      const X = z => 16 + (z - 1) / 2.6 * 440; v.append(line(16, 178, 456, 178, 'ln')); M.forEach((m, i) => { const z = MU[m][0] / MU[m][1]; v.append(line(X(z), 170, X(z), 186, 'ln'), txt(i === 1 ? X(z) - 16 : X(z), i % 2 ? 204 : 162, t(m) + ' ' + z.toFixed(2), (i === 1 ? '' : 'm ') + 's')); }); if (ans !== null) v.append(s('circle', { cx: X(r), cy: 178, r: 7, class: 'fa' })); v.append(txt(16, 228, t('hiritsu'), 's'));
      view.replaceChildren(v, h('div', { class: 'reads' }, read(t('hi'), r.toFixed(2))), h('div', { class: 'row' }, ...M.map(m => btn(t(m), () => { if (ans !== null) return; ans = m === q[0]; n = ans ? n + 1 : 0; if (n >= 1) api.done(0); if (n >= 3) api.done(1); draw(1); })), btn(t('tsugi'), next, 'main')), h('p', { class: 'msg' }, ans === null ? t('s0') : ans ? t('s_ok', { a: t(q[0]), c: q[1], n }) : t('s_ng', { a: t(q[0]), c: q[1] })));
    }
    el.append(view); next();
  });

  /* 2. 重なりを、ほどく */
  window.CS.add('bagstack', (el, t, api) => {
    let w = 8, f = .2, m = 'ichi', n = 0; const view = h('div');
    function draw(u) {
      const lo = MU.mizu[0] * w + MU.tetsu[0] * f, hi = MU.mizu[1] * w + MU.tetsu[1] * f, v = svg(480, 280, { 'aria-label': t('aria'), 'data-fit': 1 }), X = z => 48 + z / 20 * 410, Y = z => 244 - z / .5 * 220; v.append(line(48, 244, 462, 244, 'ln'), line(48, 244, 48, 20, 'ln')); [0, 5, 10, 15, 20].forEach(z => v.append(txt(X(z), 262, z, 'm s'))); [.1, .2, .3, .4, .5].forEach(z => v.append(txt(42, Y(z) + 4, z, 'e s'))); v.append(txt(255, 278, t('jikux'), 'm s'), txt(56, 16, t('jikuy'), 's'));
      const seg = (tot, a, b, c) => { const x1 = Math.min(20, tot / a), y1 = (tot - a * x1) / b, y0 = Math.min(.5, tot / b), x0 = (tot - b * y0) / a; v.append(line(X(x0), Y(y0), X(x1), Y(y1), c, { style: 'stroke-width:3' })); }; seg(lo, MU.mizu[0], MU.tetsu[0], 'lna'); if (m === 'ni') { seg(hi, MU.mizu[1], MU.tetsu[1], 'lnb'); v.append(s('circle', { cx: X(w), cy: Y(f), r: 8, class: 'fg' })); }
      view.replaceChildren(v, h('div', { class: 'reads' }, read(t('mizu'), m === 'ni' ? t('cm', { n: w }) : t('wakaranai')), read(t('tetsu'), m === 'ni' ? t('mm', { n: (f * 10).toFixed(1) }) : t('wakaranai'))), h('p', { class: 'msg' }, m === 'ichi' ? t('s_ichi') : t('s_ni')));
      if (u) { n++; if (m === 'ichi' && n >= 3) api.done(0); if (m === 'ni') api.done(1); }
    }
    el.append(pick([['ichi', t('ichi')], ['ni', t('ni')]], 'ichi', v => { m = v; draw(1); }).el, slider(t('atsumi'), 0, 18, 1, w, v => t('cm', { n: v }), v => { w = v; draw(1); }).el, slider(t('teppan'), 0, .45, .05, f, v => t('mm', { n: (v * 10).toFixed(1) }), v => { f = v; draw(1); }).el, view); draw();
  });

  /* 3. めったにない物は、見のがす */
  window.CS.add('bagrare', (el, t, api) => {
    const R = rng(Date.now() % 90001), N = 20; let m = 'han', list, k, hit, miss, fa, has, st = 'start'; const view = h('div'), rec = {};
    function begin(mode) { m = mode; const c = mode === 'han' ? 10 : 2; list = [...Array(N)].map((_, i) => i < c); for (let i = N - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; } k = 0; hit = miss = fa = 0; st = 'play'; draw(); }
    function scene() { const v = svg(480, 260, { 'aria-label': t('aria'), 'data-fit': 1 }), P = []; v.append(s('rect', { x: 6, y: 6, width: 468, height: 248, rx: 16, class: 'fs', opacity: .15 })); while (P.length < 26) { const p = [28 + R() * 424, 28 + R() * 204]; if (P.every(q => Math.hypot(q[0] - p[0], q[1] - p[1]) > 31)) P.push(p); } P.forEach(([x, y], i) => { const T = has && i === 13, r = Math.floor(R() * 4) * 90, z = 9, o = T ? 0 : 3.4 + R() * 2.2; v.append(s('path', { d: `M${-z} ${-z}H${z}M${T ? 0 : -z + 9 - o * 1.4} ${-z}V${z}`, transform: `translate(${x} ${y}) rotate(${r})`, fill: 'none', class: 'ln', style: 'stroke-width:3' })); }); return v; }
    function say(y) { if (st !== 'play') return; if (has) { if (y) hit++; else miss++; } else if (y) fa++; k++; if (k >= N) { st = 'end'; rec[m] = [miss, hit + miss, fa]; api.done(m === 'han' ? 0 : 1); } draw(); }
    function draw() {
      if (st === 'play') has = list[k];
      const res = Object.keys(rec).length ? h('table', { class: 't' }, h('thead', {}, h('tr', {}, h('th', {}, ''), h('th', {}, t('minogashi')), h('th', {}, t('machigai')))), h('tbody', {}, ...Object.entries(rec).map(([a, r]) => h('tr', {}, h('th', {}, t(a)), h('td', {}, t('uchi', { n: r[1], a: r[0] })), h('td', {}, t('ko', { n: r[2] })))))) : '';
      view.replaceChildren(...(st === 'play' ? [scene(), h('div', { class: 'reads' }, read(t('nimotsu'), `${k + 1}/${N}`)), h('div', { class: 'row' }, btn(t('aru'), () => say(true)), btn(t('nai'), () => say(false)))] : [h('p', { class: 'msg' }, st === 'start' ? t('s0') : t('s_end')), res].filter(Boolean)));
    }
    el.append(h('div', { class: 'row' }, btn(t('b_han'), () => begin('han'), 'main'), btn(t('b_mare'), () => begin('mare'), 'main')), view); draw();
  });
})();
