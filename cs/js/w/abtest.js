/* 技術の紹介「A/Bテスト」：偶然の差、のぞき見、計算で組を分ける */
(() => {
  const { add, h, s, svg, txt, line, path, btn, pick, slider, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), gas = r => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
  const bino = (r, n, p) => { if (n <= 300) { let k = 0; for (let i = 0; i < n; i++) k += r() < p; return k; } return Math.max(0, Math.min(n, Math.round(n * p + gas(r) * Math.sqrt(n * p * (1 - p))))); }, sg = (v, d) => (v < 0 ? '−' : '+') + Math.abs(v).toFixed(d);

  add('chance', (el, t, api) => {
    const NS = [100, 300, 1000, 3000, 10000], r = rng(17); let i = 0, one = null, D = null, big = false; const view = h('div');
    el.append(slider(t('n'), 0, 4, 1, 0, v => t('nn', { n: NS[v].toLocaleString() }), v => { i = v; one = D = null; draw(); }).el, h('div', { class: 'row' }, btn(t('one'), () => { one = [bino(r, NS[i], .1), bino(r, NS[i], .1)]; D = null; draw(); }, 'primary'), btn(t('many'), () => { one = null; D = Array.from({ length: 1000 }, () => (bino(r, NS[i], .1) - bino(r, NS[i], .1)) / NS[i] * 100); if (NS[i] === 100) { big = true; api.done(0); } if (NS[i] === 10000 && big) api.done(1); draw(); })), view);
    function draw() {
      const n = NS[i], w = 196 * Math.sqrt(2 * .09 / n), S = svg(720, 230, { 'aria-label': t('aria') }), X = v => 360 + v * 23; for (let v = -14; v <= 14; v += 2) S.append(line(X(v), 14, X(v), 190, 'lns'), txt(X(v), 210, v ? sg(v, 0) : '0', 'm s mono'));
      S.append(s('rect', { x: X(-w), y: 14, width: w * 46, height: 176, style: 'fill:var(--accsoft);opacity:.7' }), line(X(0), 14, X(0), 190, 'ln'));
      if (D) { const st = Math.max(.1, w / 14), B = {}; D.forEach(d => { const k = Math.round(d / st); B[k] = (B[k] || 0) + 1; }); const mx = Math.max(...Object.values(B)); for (const k in B) { const v = k * st, H = B[k] / mx * 160; if (Math.abs(v) < 15) S.append(s('rect', { x: X(v - st / 2) + .4, y: 190 - H, width: Math.max(1, st * 23 - .8), height: H, style: `fill:var(${Math.abs(v) > w ? '--ng' : '--blue'})` })); } }
      if (one) S.append(s('circle', { cx: X((one[1] - one[0]) / n * 100), cy: 100, r: 10, style: 'fill:var(--ng);stroke:var(--card);stroke-width:2' }));
      view.replaceChildren(h('div', { class: 'read' }, ...(one ? [rd(t('a'), t('rate', { p: (one[0] / n * 100).toFixed(1) })), rd(t('b'), t('rate', { p: (one[1] / n * 100).toFixed(1) })), rd(t('gap'), t('gp', { p: sg((one[1] - one[0]) / n * 100, 1) }), 'ng')] : [rd(t('wide'), D ? t('gp', { p: t('pm', { p: w.toFixed(1) }) }) : '–')])), S, h('p', { class: 'lbl' }, t('hist')), h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, t(D ? 's2' : one ? 's1' : 's0')));
    }
    draw();
  });

  add('peek', (el, t, api) => {
    const r = rng(29), LK = [1, 2, 5, 10, 20]; let i = 4, Z = null, res = null; const view = h('div'), seen = new Set(), run = () => { const K = LK[i], m = 10000 / K, z = []; let a = 0, b = 0; for (let k = 1; k <= K; k++) { a += bino(r, m, .1); b += bino(r, m, .1); const p = (a + b) / 2 / m / k; z.push((b - a) / (m * k) / Math.sqrt(2 * p * (1 - p) / (m * k))); } return z; };
    el.append(slider(t('looks'), 0, 4, 1, i, v => t('ln', { n: LK[v] }), v => { i = v; Z = res = null; draw(); }).el, h('div', { class: 'row' }, btn(t('go'), () => { Z = run(); res = null; draw(); }, 'primary'), btn(t('many'), () => { let e = 0, p = 0; for (let k = 0; k < 1000; k++) { Z = run(); if (Math.abs(Z[Z.length - 1]) > 1.96) e++; if (Z.some(v => Math.abs(v) > 1.96)) p++; } res = [e / 10, p / 10]; seen.add(LK[i]); if (LK[i] === 20) api.done(0); if (LK[i] === 1 && seen.has(20)) api.done(1); draw(); })), view);
    function draw() {
      const S = svg(720, 240, { 'aria-label': t('aria') }), K = LK[i], X = k => 50 + k / K * 640, Y = z => 120 - Math.max(-3.6, Math.min(3.6, z)) * 30, hit = Z ? Z.findIndex(v => Math.abs(v) > 1.96) : -1;
      if (!res) S.append(s('rect', { x: 50, y: 12, width: 640, height: Y(1.96) - 12, style: 'fill:var(--ngbg)' }), s('rect', { x: 50, y: Y(-1.96), width: 640, height: 228 - Y(-1.96), style: 'fill:var(--ngbg)' }), line(50, Y(1.96), 690, Y(1.96), 'ln lnr dash'), line(50, Y(-1.96), 690, Y(-1.96), 'ln lnr dash'), line(50, 120, 690, 120, 'lns'), txt(40, Y(1.96) + 5, 'B', 'e b'), txt(40, Y(-1.96) + 5, 'A', 'e b'), txt(40, 125, '0', 'e s mono'));
      if (Z && !res) { S.append(path('M' + [[0, 0], ...Z.map((z, k) => [k + 1, z])].map(([k, z]) => `${X(k).toFixed(1)},${Y(z).toFixed(1)}`).join('L'), 'ln lnb')); Z.forEach((z, k) => S.append(s('circle', { cx: X(k + 1), cy: Y(z), r: k === hit ? 9 : 4.5, style: `fill:var(${Math.abs(z) > 1.96 ? '--ng' : '--blue'})` }))); }
      if (res) [[t('end'), res[0], '--blue'], [t('peek'), res[1], '--ng']].forEach(([l, v, c], q) => { S.append(s('rect', { x: 60, y: 62 + q * 62, width: v * 18, height: 34, rx: 5, style: `fill:var(${c})` }), txt(60 + v * 18 + 10, 85 + q * 62, t('pc', { n: v.toFixed(1) }), 'b mono'), txt(62, 56 + q * 62, l, 's b')); });
      view.replaceChildren(h('div', { class: 'read' }, rd(t('wrong'), res ? t('pc', { n: res[1].toFixed(1) }) : '–', res && res[1] > 9 ? 'ng' : '')), S, h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, res ? t('s3') : !Z ? t('s0') : hit < 0 ? t('s1') : t('s2', { d: hit + 1 })));
    }
    draw();
  });

  add('bucket', (el, t, api) => {
    const N = 20, r = rng(5), hash = str => { let x = 2166136261; for (const c of str) { x ^= c.charCodeAt(0); x = Math.imul(x, 16777619) >>> 0; } x ^= x >>> 13; x = Math.imul(x, 1540483477) >>> 0; return (x ^ x >>> 15) >>> 0; }, ID = Array.from({ length: N }, (_, i) => 1001 + i * 7); let w = 0, nm = 0, vis = 1, G, mv = 0, chg = false; const view = h('div'), mk = () => ID.map(i => w ? hash(['btn', 'ship'][nm] + i) & 1 : r() < .5 ? 1 : 0);
    G = mk(); el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('way')), pick([[0, t('w0')], [1, t('w1')]], 0, v => { w = v; vis = 1; mv = 0; chg = false; G = mk(); draw(); }).el), h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('name')), pick([[0, t('n0')], [1, t('n1')]], 0, v => { nm = v; vis = 1; mv = 0; chg = !!w; G = mk(); if (w) api.done(2); draw(); }).el), h('div', { class: 'row' }, btn(t('again'), () => { const o = G; G = mk(); mv = G.filter((g, i) => g !== o[i]).length; vis++; chg = false; if (!w && mv) api.done(0); if (w && vis >= 3) api.done(1); draw(); }, 'primary')), view);
    function draw() {
      const b = G.filter(x => x).length; view.replaceChildren(h('div', { class: 'read' }, rd(t('visit'), t('vn', { n: vis })), rd(t('moved'), t('mn', { n: mv }), mv ? 'ng' : 'ok')), h('div', { role: 'img', 'aria-label': t('aria'), style: 'display:grid;grid-template-columns:repeat(auto-fill,minmax(66px,1fr));gap:6px' }, ...G.map((g, i) => h('div', { style: `border-radius:9px;padding:7px 4px;text-align:center;border:2px solid var(${g ? '--blue' : '--acc'});background:var(${g ? '--bluesoft' : '--accsoft'})` }, h('div', { class: 'mono', style: 'font-size:12px;color:var(--sub)' }, ID[i]), h('b', {}, t(g ? 'b' : 'a'))))), h('p', { class: 'lbl' }, t('ab', { a: N - b, b })), h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, t(chg ? 's3' : vis === 1 ? 's0' : w ? 's2' : 's1')));
    }
    draw();
  });
})();
