/* 技術：花粉を、数えて、当てる */
(() => {
  const { h, s, svg, txt, line, path, slider, pick, rng } = window.CS;
  const read = (a, b) => h('div', { class: 'read' }, h('span', {}, a), h('b', {}, b));
  const gauss = r => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.2832 * r());

  /* 1. つぶを、見分ける */
  window.CS.add('plbox', (el, t, api) => {
    const R = rng(31), P = []; for (let i = 0; i < 60; i++) P.push([30 + gauss(R) * 1.8, .32 + gauss(R) * .08, 1]); for (let i = 0; i < 130; i++) P.push([Math.min(24, 10 * Math.exp(gauss(R) * .5)), .68 + gauss(R) * .13, 0]); for (let i = 0; i < 45; i++) P.push([24 + R() * 22, .7 + gauss(R) * .1, 0]);
    let lo = 0, hi = 60, up = 1, u = false; const view = h('div');
    function draw() {
      const g = svg(480, 236, { 'data-fit': 1, 'aria-label': t('aria') }), X = v => 40 + v * 7, Y = v => 196 - v * 170, ok = p => p[0] >= lo && p[0] <= hi && p[1] <= up;
      if (hi > lo) g.append(s('rect', { x: X(lo), y: Y(up), width: (hi - lo) * 7, height: up * 170, class: 'bxb' })); g.append(line(40, 196, 462, 196, 'ln'), line(40, 26, 40, 196, 'ln'), txt(462, 230, t('ookisa'), 'e s'), txt(40, 16, t('midare'), 's')); for (const v of [10, 20, 30, 40, 50]) g.append(txt(X(v), 212, v, 'm s'));
      for (const p of P) { const x = X(p[0]), y = Y(Math.max(0, Math.min(1, p[1]))), c = p[2] ? 'fg' : 'fs'; g.append(p[2] ? s('circle', { cx: x, cy: y, r: 4, class: c }) : s('rect', { x: x - 3, y: y - 3, width: 6, height: 6, class: c })); }
      const hit = P.filter(p => p[2] && ok(p)).length, bad = P.filter(p => !p[2] && ok(p)).length, re = hit / 60, pr = hit + bad ? hit / (hit + bad) : 0;
      view.replaceChildren(g, h('div', { class: 'reads' }, read(t('kazoeta'), t('ko', { n: hit + bad })), read(t('mitsuke'), t('bun', { n: hit, m: 60 })), read(t('mazari'), t('ko', { n: bad }))), h('p', { class: 'msg' }, t(re < .9 ? 's_mire' : pr >= .9 ? 's_ok' : up > .99 ? (bad > 60 ? 's0' : 's_size') : 's_mada')));
      if (u && re >= .9 && up > .99 && bad <= 30) api.done(0); if (u && re >= .9 && pr >= .9) api.done(1);
    }
    el.append(slider(t('shita'), 0, 60, 1, lo, v => t('um', { n: v }), v => { u = true; lo = v; draw(); }).el, slider(t('ue'), 0, 60, 1, hi, v => t('um', { n: v }), v => { u = true; hi = v; draw(); }).el, slider(t('mijou'), .2, 1, .02, up, v => v > .99 ? t('nashi') : v.toFixed(2), v => { u = true; up = v; draw(); }).el, view); draw();
  });

  /* 2. 温度をためて、日を当てる */
  window.CS.add('plwarm', (el, t, api) => {
    const R = rng(8), TR = 330, Y8 = []; for (let y = 0; y < 8; y++) { const b = [-2.2, 1.6, -.6, 2.6, .4, -1.5, 1, -.2][y], T = []; let w = 0; for (let d = 0; d < 80; d++) { w = w * .75 + gauss(R) * 1.4; T.push(9 + b + d * .045 + w); } Y8.push(T); }
    const cross = (T, th, add = 0) => { let a = 0; for (let d = 0; d < T.length; d++) { a += Math.max(0, T[d] + add); if (a >= th) return d + 1; } return 80; }, real = Y8.map((T, i) => cross(T, TR) + [1, -1, 0, 1, -2, 0, 1, -1][i]), avg = Math.round(real.reduce((a, b) => a + b) / 8), base = real.reduce((a, r) => a + Math.abs(r - avg), 0) / 8, now = Array.from({ length: 80 }, (_, d) => 9.2 + d * .045);
    let th = 200, add = 0, u = false; const view = h('div'), md = d => d <= 31 ? t('hi1', { n: d }) : d <= 59 ? t('hi2', { n: d - 31 }) : t('hi3', { n: d - 59 });
    function draw() {
      const g = svg(480, 250, { 'data-fit': 1, 'aria-label': t('aria') }), X = d => 70 + (d - 10) * 5.6, pr = Y8.map(T => cross(T, th)), er = pr.reduce((a, p, i) => a + Math.abs(p - real[i]), 0) / 8; for (const d of [10, 20, 32, 46, 60, 74]) g.append(line(X(d), 20, X(d), 204, 'ln dash'), txt(X(d), 14, md(d), 'm s'));
      pr.forEach((p, i) => { const y = 34 + i * 22; g.append(txt(60, y + 4, t('nen', { n: i + 1 }), 'e s'), line(X(real[i]), y, X(p), y, 'lnr'), s('circle', { cx: X(real[i]), cy: y, r: 6, class: 'fg' }), s('path', { d: `M${X(p) - 6},${y} L${X(p)},${y - 7} L${X(p) + 6},${y} L${X(p)},${y + 7} Z`, class: 'fa', opacity: .85 })); });
      const n0 = cross(now, th), n1 = cross(now, th, add); g.append(line(20, 212, 460, 212, 'ln'), txt(60, 234, t('kotoshi'), 'e s b'), s('path', { d: `M${X(n1) - 7},230 L${X(n1)},222 L${X(n1) + 7},230 L${X(n1)},238 Z`, class: 'fa' }), txt(X(n1) + (n1 > 60 ? -12 : 12), 234, md(n1), (n1 > 60 ? 'e' : '') + ' s b'));
      view.replaceChildren(g, h('div', { class: 'reads' }, read(t('hazure'), t('nichi', { n: er.toFixed(1) })), read(t('heikin', { d: md(avg) }), t('nichi', { n: base.toFixed(1) }))), h('p', { class: 'msg' }, t(er <= 1.5 ? (add >= 1 ? 's_warm' : 's_ok') : er < base ? 's_chika' : pr[0] < real[0] ? 's_haya' : 's_oso', { n: n0 - n1 })));
      if (u && er <= 1.5) api.done(0); if (u && er <= 1.5 && n0 - n1 >= 5) api.done(1);
    }
    el.append(slider(t('shikii'), 150, 500, 10, th, v => t('do', { n: v }), v => { u = true; th = v; draw(); }).el, slider(t('atatakai'), -2, 3, .5, add, v => t('sa', { n: (v > 0 ? '+' : '') + v }), v => { u = true; add = v; draw(); }).el, view); draw();
  });

  /* 3. 小さいほど、遠くへ */
  window.CS.add('plfall', (el, t, api) => {
    const K = { ame: [100, 1000], sugi: [30, 1000], suna: [4, 2600] }, fall = ([d, r]) => { let v = .01; for (let i = 0; i < 60; i++) { const re = 1.2 * v * d * 1e-6 / 1.8e-5, cd = 24 / re * (1 + .15 * re ** .687); v = (v + Math.sqrt(4 * 9.8 * d * 1e-6 * r / (3 * 1.2 * cd))) / 2; } return v; };
    let k = 'ame', H = 300, w = 3, u = false; const view = h('div'), tm = q => q < 90 ? t('byo', { n: q.toFixed(0) }) : q < 5400 ? t('fun', { n: (q / 60).toFixed(0) }) : q < 172800 ? t('jikan', { n: (q / 3600).toFixed(1) }) : t('nichi', { n: (q / 86400).toFixed(1) });
    function draw() {
      const v = fall(K[k]), q = H / v, km = q * w / 1000, g = svg(480, 176, { 'data-fit': 1, 'aria-label': t('aria') }), X = d => 50 + Math.max(0, Math.log10(d * 10)) * 82, y0 = 130 - H / 2000 * 96, S = [[1, 'k1'], [10, 'k10'], [100, 'k100'], [1000, 'k1000'], [10000, 'k10000']];
      g.append(line(20, 130, 470, 130, 'ln')); for (const [d, a] of S) g.append(line(X(d), 126, X(d), 134, 'ln'), txt(X(d), 150, t(a), 'm s')); const x = X(Math.max(.1, km)); g.append(path(`M50,${y0} Q${50 + (x - 50) * .6},${y0} ${x},130`, 'lna', { 'stroke-width': 3 }), s('circle', { cx: 50, cy: y0, r: 5, class: 'fg' }), s('circle', { cx: x, cy: 130, r: 6, class: 'fr' }), txt(50, 171, t('mori'), 's'), txt(470, 171, t('jiku'), 'e s'));
      view.replaceChildren(g, h('div', { class: 'reads' }, read(t('hayasa'), v >= .01 ? t('cm', { n: (v * 100).toFixed(v < .1 ? 1 : 0) }) : t('mm', { n: (v * 1000).toFixed(1) })), read(t('ochiru'), tm(q)), read(t('kyori'), t('km', { n: km < 10 ? km.toFixed(1) : Math.round(km).toLocaleString('en-US') }))), h('p', { class: 'msg' }, t(k === 'ame' ? 's_ame' : k === 'sugi' ? (km >= 100 ? 's_machi' : 's_sugi') : km >= 3000 ? 's_umi' : 's_suna')));
      if (u && k === 'sugi' && km >= 100) api.done(0); if (u && k === 'suna' && km >= 3000) api.done(1);
    }
    el.append(pick([['ame', t('ame')], ['sugi', t('sugi')], ['suna', t('suna')]], k, v => { u = true; k = v; draw(); }).el, slider(t('takasa'), 50, 2000, 50, H, v => t('m', { n: v.toLocaleString('en-US') }), v => { u = true; H = v; draw(); }).el, slider(t('kaze'), 1, 15, 1, w, v => t('mps', { n: v }), v => { u = true; w = v; draw(); }).el, view); draw();
  });
})();
