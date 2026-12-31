/* 外観検査：線で分ける／囲む、良品のかけらとくらべる、照明、しきい値 */
(() => {
  const { h, s, svg, txt, box, line, btn, slider, pick, rng } = window.CS;
  const read = (l, v) => h('span', { class: 'read' }, l, h('b', { class: 'mono' }, v));
  const gs = R => Math.sqrt(-2 * Math.log(1 - R())) * Math.cos(6.2832 * R());

  /* 1. 不良品から学ぶ／良品だけから学ぶ */
  window.CS.add('newdefect', (el, t, api) => {
    const R = rng(6), G = [...Array(60)].map(() => [170 + gs(R) * 22, 150 + gs(R) * 20]), D = [...Array(12)].map(() => [330 + gs(R) * 20, 80 + gs(R) * 18]);
    const NEW = [...Array(6)].map(() => [130 + gs(R) * 16, 40 + gs(R) * 9]).concat([...Array(6)].map(() => [290 + gs(R) * 16, 232 + gs(R) * 9]));
    let m = 'l', nw = false; const seen = new Set(), view = h('div');
    const bad = p => m === 'l' ? (p[0] - 250) * 160 - (p[1] - 115) * 70 > 0 : Math.hypot((p[0] - 170) / 66, (p[1] - 150) / 60) > 1;
    function draw(u) {
      const v = svg(480, 260, { 'aria-label': t('aria'), 'data-fit': 1 }); v.append(box(6, 6, 468, 248, 'bx'));
      if (m === 'l') v.append(line(202, 8, 309, 252, 'lna dash')); else v.append(s('ellipse', { cx: 170, cy: 150, rx: 66, ry: 60, class: 'lna dash', fill: 'none' }));
      const mk = (p, c, f) => { v.append(c === 'o' ? s('circle', { cx: p[0], cy: p[1], r: 4.5, class: f }) : s('rect', { x: p[0] - 4.5, y: p[1] - 4.5, width: 9, height: 9, class: f, transform: `rotate(45 ${p[0]} ${p[1]})` })); };
      G.forEach(p => mk(p, 'o', 'fb')); if (m === 'l' || !nw) D.forEach(p => mk(p, 'd', 'fr')); else D.forEach(p => mk(p, 'd', 'fr'));
      if (nw) NEW.forEach(p => mk(p, 'd', 'fa')); v.append(txt(170, 242, t('ryo'), 'm s'), txt(360, 44, t('kizu'), 'm s')); if (nw) v.append(txt(210, 34, t('arata'), 's'), txt(330, 236, t('arata'), 's'));
      const f = G.filter(bad).length, k = D.filter(bad).length, n = NEW.filter(bad).length;
      view.replaceChildren(v, h('div', { class: 'reads' }, read(t('shi'), `${k} / ${D.length}`), read(t('ata'), nw ? `${n} / ${NEW.length}` : '-'), read(t('goa'), `${f} / ${G.length}`)), h('p', { class: 'msg' }, !nw ? t('s0') : m === 'l' ? t('s_l') : t('s_c')));
      if (u && nw) { seen.add(m); if (m === 'l') api.done(0); if (seen.size === 2) api.done(1); }
    }
    el.append(pick([['l', t('m_l')], ['c', t('m_c')]], m, v => { m = v; draw(1); }).el, h('div', { class: 'row' }, btn(t('kuru'), () => { nw = true; draw(1); })), view); draw();
  });

  /* ビスケットの絵を計算で作る。0〜1 の明るさ、36×36 */
  const N = 36;
  function bis(seed, kind, lamp) {
    const R = rng(seed), a = new Float32Array(N * N), cx = 17.5 + (R() - .5) * 1.6, cy = 17.5 + (R() - .5) * 1.6, tone = .66 + (R() - .5) * .05, ph = R() * 6;
    const holes = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) holes.push([cx + (i - 1) * 7.2, cy + (j - 1) * 7.2]); if (kind === 'ana') holes.splice(4, 1);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const r = Math.hypot(x - cx, y - cy), w = 15 + .5 * Math.sin(5 * Math.atan2(y - cy, x - cx) + ph); let v = .12;
      if (r < w) { v = tone - .1 * Math.max(0, (r - w + 3) / 3) + (R() - .5) * .07; for (const [p, q] of holes) { const d = Math.hypot(x - p, y - q); if (d < 1.7) v -= .3 * (1 - d / 2.4); } } else R();
      if (kind === 'kizu' && Math.abs((x - 9) * .8 - (y - 10) * .55) < .9 && x > 8 && x < 24 && y > 9) v = .92;
      if (kind === 'kake' && Math.hypot(x - 29, y - 8) < 6.5) v = .12;
      if (kind === 'ibu' && Math.hypot(x - 14, y - 24) < 2.1) v = .02;
      if (kind === 'koge' && Math.hypot(x - 24, y - 24) < 5.5 && r < w) v -= .2 * (1 - Math.hypot(x - 24, y - 24) / 7);
      a[y * N + x] = Math.max(0, Math.min(1, v * lamp));
    }
    return a;
  }
  /* かけら（5×5 を 3×3 に平均した 9 つの数 ＋ ちらばり） */
  function pat(a) { const o = []; for (let y = 1; y + 6 <= N; y += 2) for (let x = 1; x + 6 <= N; x += 2) { const f = []; for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) f.push((a[(y + j * 2) * N + x + i * 2] + a[(y + j * 2) * N + x + i * 2 + 1] + a[(y + j * 2 + 1) * N + x + i * 2] + a[(y + j * 2 + 1) * N + x + i * 2 + 1]) / 4); f.x = x; f.y = y; o.push(f); } return o; }
  const BANK = {}; const bank = n => BANK[n] || (BANK[n] = [].concat(...[...Array(n)].map((_, i) => pat(bis(100 + i, 'ok', 1)))));
  function score(a, n) { const B = bank(n); let top = 0; const m = pat(a).map(f => { let b = 9; for (const g of B) { let d = 0; for (let i = 0; i < 9; i++) { const e = f[i] - g[i]; d += e * e; if (d > b) break; } if (d < b) b = d; } b = Math.sqrt(b); if (b > top) top = b; return { x: f.x, y: f.y, d: b }; }); return { m, top }; }
  const LIM = .27;
  const paint = (v, a, x0, y0, q, tint) => { for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const c = a[y * N + x]; v.append(s('rect', { x: x0 + x * q, y: y0 + y * q, width: q, height: q, style: `fill:rgb(${Math.round(c * 255)},${Math.round(c * (tint ? 205 : 255))},${Math.round(c * (tint ? 140 : 255))})` })); } };
  const heat = (v, m, x0, y0, q) => { for (const p of m) { const o = Math.min(1, Math.max(0, (p.d - .08) / .3)); if (o > 0) v.append(s('rect', { x: x0 + (p.x + 2) * q, y: y0 + (p.y + 2) * q, width: q * 2, height: q * 2, style: `fill:#ff3b1f;opacity:${o.toFixed(2)}` })); } };

  /* 2. 良品のかけらと、くらべる */
  window.CS.add('patchmap', (el, t, api) => {
    const K = ['ok', 'kizu', 'kake', 'ibu', 'koge', 'ana']; let k = 'ok', n = 1; const seen = new Set(), view = h('div');
    function draw(u) {
      const a = bis(900, k, 1), r = score(a, n), v = svg(480, 236, { 'aria-label': t('aria'), 'data-fit': 1, 'shape-rendering': 'crispEdges' });
      paint(v, a, 12, 24, 5.8, 1); paint(v, a.map(c => c * .45), 258, 24, 5.8); heat(v, r.m, 258, 24, 5.8);
      v.append(txt(116, 16, t('e'), 'm s'), txt(362, 16, t('chi'), 'm s')); const bad = r.top > LIM;
      view.replaceChildren(v, h('div', { class: 'reads' }, read(t('kazu'), bank(n).length.toLocaleString('en-US')), read(t('ten'), (r.top * 100).toFixed(0)), read(t('han'), t(bad ? 'ng' : 'good'))), h('p', { class: 'msg' }, k === 'ok' ? (bad ? t('s_fp') : t('s_ok')) : k === 'ana' ? (bad ? t('s_ana2') : t('s_ana')) : t('s_hit')));
      if (u) { if (k === 'ok' && !bad) api.done(0); if (k !== 'ok' && k !== 'ana' && bad && n >= 5) { seen.add(k); if (seen.size >= 3) api.done(1); } }
    }
    el.append(pick(K.map(x => [x, t('k_' + x)]), k, v => { k = v; draw(1); }).el, slider(t('mai'), 1, 20, 1, n, v => t('mm', { n: v }), v => { n = v; draw(1); }).el, view); draw();
  });

  /* 3. 照明が変わると */
  window.CS.add('lampshift', (el, t, api) => {
    let l = 100, fix = false; const view = h('div');
    const norm = a => { let m = 0, c = 0; a.forEach(x => { if (x > .3) { m += x; c++; } }); m /= c || 1; return a.map(x => Math.min(1, x * .655 / m)); };
    function draw(u) {
      const v = svg(480, 200, { 'aria-label': t('aria'), 'data-fit': 1, 'shape-rendering': 'crispEdges' }); let f = 0;
      for (let i = 0; i < 8; i++) { let a = bis(700 + i * 3, i === 5 ? 'kizu' : 'ok', l / 100); if (fix) a = norm(a); const r = score(a, 20), x = 12 + i % 4 * 118, y = 6 + Math.floor(i / 4) * 98, bad = r.top > LIM; if (bad && i !== 5) f++; paint(v, a, x, y, 2.4, 1); v.append(s('rect', { x: x - 2, y: y - 2, width: 90, height: 90, fill: 'none', style: `stroke:${bad ? '#ff5a3c' : '#35b27a'};stroke-width:3` })); if (i === 5) view._k = bad; }
      view.replaceChildren(v, h('div', { class: 'reads' }, read(t('kara'), `${f} / 7`), read(t('hon'), t(view._k ? 'ari' : 'nasi'))), h('p', { class: 'msg' }, f === 0 ? (!view._k ? t('s_noga') : fix ? t('s_fix') : t('s_ok')) : f < 7 ? t('s_some') : t('s_all')));
      if (u) { if (!fix && f >= 5) api.done(0); if (fix && f === 0 && Math.abs(l - 100) >= 15) api.done(1); }
    }
    el.append(slider(t('lamp'), 60, 130, 5, l, v => v + '%', v => { l = v; draw(1); }).el, pick([[false, t('f0')], [true, t('f1')]], fix, v => { fix = v; draw(1); }).el, view); draw();
  });

  /* 4. しきい値と、人の仕事 */
  window.CS.add('linetrade', (el, t, api) => {
    const ph = z => { const k = 1 / (1 + .2316419 * Math.abs(z)), p = .3989423 * Math.exp(-z * z / 2) * k * (.3193815 + k * (-.3565638 + k * (1.781478 + k * (-1.821256 + k * 1.330274)))); return z > 0 ? 1 - p : p; };
    let th = 60, q = 'a'; const SD = { a: [30, 10, 62, 13], b: [30, 7, 75, 11] }, view = h('div');
    function draw(u) {
      const [m0, s0, m1, s1] = SD[q], fp = Math.round(9990 * (1 - ph((th - m0) / s0))), mi = 10 * ph((th - m1) / s1), v = svg(480, 170, { 'aria-label': t('aria'), 'data-fit': 1 }), X = x => 24 + x * 4.3;
      const cur = (m, sd, c, H) => { let d = `M${X(0)} 140`; for (let x = 0; x <= 100; x++) d += `L${X(x).toFixed(1)} ${(140 - H * Math.exp(-((x - m) ** 2) / 2 / sd / sd)).toFixed(1)}`; v.append(s('path', { d: d + `L${X(100)} 140Z`, class: c, opacity: .75 })); };
      cur(m0, s0, 'fb', 110); cur(m1, s1, 'fr', 50); v.append(line(20, 140, 460, 140, 'ln'), line(X(th), 10, X(th), 146, 'lna dash'), txt(X(0), 160, t('niru'), 's'), txt(X(100), 160, t('chigau'), 'e s'));
      view.replaceChildren(v, h('div', { class: 'reads' }, read(t('mina'), t('ko', { n: (fp + 10 - mi).toFixed(0) })), read(t('mis'), t('ko', { n: mi.toFixed(1) }))), h('p', { class: 'msg' }, mi > 1 ? t('s_mis') : fp > 500 ? t('s_many') : fp > 60 ? t('s_ok') : t('s_best')));
      if (u) { if (mi <= 1 && fp <= 1000) api.done(0); if (mi <= 1 && fp <= 60) api.done(1); }
    }
    el.append(slider(t('th'), 30, 90, 1, th, v => String(v), v => { th = v; draw(1); }).el, pick([['a', t('q_a')], ['b', t('q_b')]], q, v => { q = v; draw(1); }).el, view); draw();
  });
})();
