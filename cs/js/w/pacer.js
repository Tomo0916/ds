/* 技術の紹介「来なければ、打つ：心臓ペースメーカー」 */
(() => {
  const { add, h, s, svg, txt, line, path, slider, pick, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, m);
  const OWN = [.4, 1.25, 2.1, 2.95, 5.6, 6.5, 7.35, 10.2, 11.05, 11.9], END = 12.6;

  add('pmrun', (el, t, api) => {
    let T = 20, see = 0, u = 0; const view = h('div'); el.append(h('div', { class: 'row' }, pick([['a', t('minai')], ['b', t('miru')]], 'a', v => { see = v === 'b' ? 1 : 0; u = 1; draw(); }).el), slider(t('matsu'), 6, 24, 1, T, v => t('byou', { n: (v / 10).toFixed(1) }), v => { T = +v; u = 1; draw(); }).el, view);
    function draw() {
      const W = T / 10, P = [], ev = []; if (!see) { for (let x = W; x < END; x += W) P.push(x); } else { let last = 0; const O = OWN.slice(); while (last < END) { const nx = O.find(v => v > last + 1e-9); if (nx !== undefined && nx - last <= W) last = nx; else { last += W; if (last < END) P.push(last); } } }
      OWN.forEach(v => ev.push([v, 0])); P.forEach(v => ev.push([v, 1])); ev.sort((a, b) => a[0] - b[0]); let gap = 0, hit = 0, pv = 0; ev.forEach(([v]) => { gap = Math.max(gap, v - pv); pv = v; }); gap = Math.max(gap, END - pv); const bad = P.filter(v => OWN.some(o => v - o > .02 && v - o < .4)); hit = bad.length;
      const g = svg(480, 170, { 'data-fit': 1, 'aria-label': t('aria') }), X = v => 14 + v / END * 452; let D = 'M14 80'; ev.forEach(([v]) => { D += `L${X(v) - 4} 80L${X(v)} 34L${X(v) + 4} 96L${X(v) + 8} 80`; }); g.append(path(D + 'L466 80', 'lnk', { style: 'fill:none;stroke-width:1.6' })); OWN.forEach(v => g.append(s('circle', { cx: X(v), cy: 114, r: 5, class: 'fb' }))); P.forEach(v => { const b = bad.includes(v); g.append(path(`M${X(v)} 128l-6 12h12z`, b ? 'fr' : 'fa')); if (b) g.append(s('circle', { cx: X(v), cy: 60, r: 13, class: 'lnr', style: 'fill:none;stroke-width:2' })); }); g.append(txt(14, 160, t('setsu'), 's'), txt(466, 160, t('jiku'), 'e s'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('yasumi'), t('byou', { n: gap.toFixed(1) }), gap > 1.5 ? 'bad' : 'ok'), rd(t('kasane'), t('kai', { n: hit }), hit ? 'bad' : 'ok'), rd(t('utta'), t('kai', { n: P.length }))), msg(t(hit ? 's_kasanari' : gap > 1.5 ? 's_yasumi' : see && P.length > 8 ? 's_sekkachi' : see ? 's_yoi' : 's_guzen'))); view.dataset.v = [see, W, gap.toFixed(2), hit, P.length].join(); if (!u) return; if (!see && hit) api.done(0); if (see && !hit && gap <= 1.5 && P.length <= 6) api.done(1);
    }
    draw();
  });

  const SIG = (() => { const R = rng(17), N = 1000, Y = new Float64Array(N), beats = [[70, 9], [190, 8], [310, 4.2], [430, 8.6], [700, 7.4], [820, 9.2], [940, 4.6]]; for (let i = 0; i < N; i++) { let v = (R() - .5) * 1.1; beats.forEach(([b, a]) => { v += a * Math.exp(-(((i - b) / 3) ** 2)) - a * .35 * Math.exp(-(((i - b - 6) / 3) ** 2)) + a * .31 * Math.exp(-(((i - b - 34) / 9) ** 2)); }); if (i > 520 && i < 640) v += 1.7 * Math.sin(i * .9) * Math.exp(-(((i - 580) / 26) ** 2)); Y[i] = v; } return { Y, beats }; })();
  add('pmsense', (el, t, api) => {
    let th = 12, bl = 0, u = 0; const view = h('div'); el.append(slider(t('takasa'), 2, 32, 1, th, v => t('mv', { n: (v / 4).toFixed(2) }), v => { th = +v; u = 1; draw(); }).el, slider(t('toji'), 0, 60, 5, bl, v => t('ms', { n: v * 10 }), v => { bl = +v; u = 1; draw(); }).el, view);
    function draw() {
      const { Y, beats } = SIG, H = th / 4, det = []; let last = -99; for (let i = 1; i < Y.length; i++) if (Y[i] >= H && Y[i - 1] < H && i - last > Math.max(4, bl)) { det.push(i); last = i; } const okd = det.filter(i => beats.some(b => Math.abs(b[0] - i) < 9)), miss = beats.filter(b => !det.some(i => Math.abs(b[0] - i) < 9)).length, ex = det.length - okd.length;
      const g = svg(480, 180, { 'data-fit': 1, 'aria-label': t('aria') }), X = i => 12 + i / 1000 * 456, y0 = 130, yy = v => y0 - v * 11.5; if (bl) det.forEach(i => g.append(s('rect', { x: X(i), y: 16, width: Math.min(bl, 1000 - i) / 1000 * 456, height: 132, class: 'fs', opacity: .25 }))); let D = ''; for (let i = 0; i < 1000; i += 1) D += (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + yy(Y[i]).toFixed(1); g.append(path(D, 'lnb', { style: 'fill:none;stroke-width:1.6' }), line(12, yy(H), 468, yy(H), 'lna', { 'stroke-width': 2 })); det.forEach(i => g.append(path(`M${X(i)} 152l-5 11h10z`, okd.includes(i) ? 'fg' : 'fr'))); beats.forEach(b => { if (!det.some(i => Math.abs(b[0] - i) < 9)) g.append(txt(X(b[0]), 163, '×', 'm b', { style: 'fill:var(--ng)' })); }); g.append(txt(12, 178, t('setsu'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('minogashi'), t('kai', { n: miss }), miss ? 'bad' : 'ok'), rd(t('kikimachigai'), t('kai', { n: ex }), ex ? 'bad' : 'ok')), msg(t(!miss && !ex ? 's_yoi' : miss && ex ? 's_ryouhou' : miss ? 's_minogashi' : bl < 30 ? 's_yama' : 's_zatsuon'))); view.dataset.v = [H, bl * 10, miss, ex].join(); if (!u) return; if (!miss && !ex) api.done(0); if (miss) api.done(1);
    }
    draw();
  });

  add('pmbatt', (el, t, api) => {
    let V = 12, th = 10, r = 100, u = 0; const view = h('div'); el.append(slider(t('tsuyosa'), 5, 50, 1, V, v => t('v', { n: (v / 10).toFixed(1) }), v => { V = +v; u = 1; draw(); }).el, slider(t('hitsuyou'), 5, 25, 1, th, v => t('v', { n: (v / 10).toFixed(1) }), v => { th = +v; u = 1; draw(); }).el, slider(t('wariai'), 5, 100, 5, r, v => v + '%', v => { r = +v; u = 1; draw(); }).el, view);
    const yr = (v, q) => 1 / ((5.5e-6 + v * v / 500 * .4e-3 * (70 / 60) / 2.8 * q) * 8766);
    function draw() {
      const v = V / 10, q = th / 10, Y = yr(v, r / 100), m = v / q, g = svg(480, 150, { 'data-fit': 1, 'aria-label': t('aria') }), X = z => 40 + z / 5 * 424, YY = z => 120 - z / 22 * 106; [0, 10, 20].forEach(z => g.append(line(40, YY(z), 466, YY(z), 'ln', { opacity: .25 }), txt(35, YY(z) + 4, z, 'e s'))); g.append(s('rect', { x: X(0), y: 14, width: X(q) - X(0), height: 106, class: 'fr', opacity: .25 }), s('rect', { x: X(q), y: 14, width: X(Math.min(5, q * 2)) - X(q), height: 106, class: 'fa', opacity: .16 })); let D = ''; for (let z = .5; z <= 5; z += .1) D += (D ? 'L' : 'M') + X(z).toFixed(1) + ' ' + YY(yr(z, r / 100)).toFixed(1); g.append(path(D, 'lng', { style: 'fill:none;stroke-width:3' }), s('circle', { cx: X(v), cy: YY(Y), r: 8, class: 'fk' }), txt(40, 138, t('x0'), 's'), txt(466, 138, t('x1'), 'e s'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('denchi'), t('nen', { n: Y.toFixed(1) })), rd(t('yoyuu'), t('bai', { n: m.toFixed(1) }), m < 1 ? 'bad' : m >= 2 ? 'ok' : '')), msg(t(m < 1 ? 's_todokanai' : m < 2 ? 's_girigiri' : m <= 2.6 ? 's_yoi' : 's_muda'))); view.dataset.v = [v, q, r, Y.toFixed(1), m.toFixed(2)].join(); if (!u) return; if (r === 100 && m >= 2 && Y >= 13) api.done(0); if (m > 3) api.done(1);
    }
    draw();
  });
})();
