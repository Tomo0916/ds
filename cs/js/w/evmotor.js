/* 技術の紹介「電気自動車のモーター」 */
(() => {
  const { add, h, s, svg, txt, line, path, arrow, slider, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, m), R = Math.PI / 180;

  add('evring', (el, t, api) => {
    /* 3つのコイル（0, 120, 240度）。磁石は、磁場の向きへ引かれる */
    
    let c = [0, 0, 0], ang = 100, turn = 0, laps = 0, msgk = 's0'; const view = h('div'), ph = ['A', 'B', 'C']; const row = h('div', { class: 'row' }); el.append(row, view);
    const field = () => { let x = 0, y = 0; c.forEach((v, i) => { x += v * Math.cos((90 - i * 120) * R); y += v * Math.sin((90 - i * 120) * R); }); return [x, y]; };
    const step = () => { const [x, y] = field(); if (Math.hypot(x, y) < .1) { msgk = c.some(v => v) ? 's_uchikeshi' : 's0'; return; } const tg = Math.atan2(y, x) / R; let d = ((tg - ang) % 360 + 540) % 360 - 180; if (Math.abs(Math.abs(d) - 180) < 1) { msgk = 's_ma'; return; } if (Math.abs(d) < 1) { msgk = 's_tomaru'; return; } ang += d; turn += d; msgk = Math.abs(turn) >= 360 ? 's_shu' : 's_mawaru'; };
    function draw(u) {
      row.replaceChildren(...ph.map((p, i) => btn(t('coil', { n: p }) + ' ' + ['−', '0', '＋'][c[i] + 1], () => { c[i] = c[i] === 1 ? -1 : c[i] + 1; step(); draw(1); })), btn(t('jun'), () => { /* 60度先へ進む組み合わせを、自動で選ぶ */ const tg = ang - 60; let best = null, bd = 1e9; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let d = -1; d <= 1; d++) { const old = c; c = [a, b, d]; const [x, y] = field(); if (Math.hypot(x, y) > 1.9) { const q = Math.abs(((Math.atan2(y, x) / R - tg) % 360 + 540) % 360 - 180); if (q < bd) { bd = q; best = [a, b, d]; } } c = old; } c = best; step(); draw(1); }));
      const g = svg(480, 272, { 'data-fit': 1, 'aria-label': t('aria') }), cx = 240, cy = 136; g.append(s('circle', { cx, cy, r: 124, class: 'bx' })); ph.forEach((p, i) => [0, 180].forEach(o => { const a = (90 - i * 120 + o) * R, X = cx + Math.cos(a) * 98, Y = cy - Math.sin(a) * 98, v = c[i] * (o ? -1 : 1); g.append(s('circle', { cx: X, cy: Y, r: 21, class: v > 0 ? 'bxr' : v < 0 ? 'bxb' : 'bxs' }), txt(X, Y + 5, p + (o ? '′' : ''), 'm b')); }));
      const [x, y] = field(), m = Math.hypot(x, y); if (m > .1) g.append(arrow(cx, cy, cx + x / m * 72, cy - y / m * 72, 'lna')); const a = ang * R, w = 13; const bar = (sg, cl) => { const X = cx + sg * Math.cos(a) * 34, Y = cy - sg * Math.sin(a) * 34; g.append(s('rect', { x: X - 26, y: Y - w, width: 52, height: w * 2, rx: 4, class: cl, transform: `rotate(${-ang} ${X} ${Y})` })); }; bar(-1, 'fb'); bar(1, 'fr'); if (m > .1) g.append(arrow(cx, cy, cx + x / m * 72, cy - y / m * 72, 'lna')); g.append(txt(6, 20, t('muki'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('mawatta'), t('do', { n: Math.round(Math.abs(turn)) }))), msg(t(msgk))); view.dataset.v = [Math.round(ang), Math.round(turn)].join(); if (!u) return; if (Math.abs(turn) >= 120) api.done(0); if (Math.abs(turn) >= 360) api.done(1);
    }
    draw();
  });

  add('evpwm', (el, t, api) => {
    let f = 6, k = 80, sm = 0; const view = h('div'), V = 100; el.append(h('div', { class: 'row' }, slider(t('kai'), 4, 60, 2, f, v => t('kk', { n: v }), v => { f = +v; draw(1); }).el, slider(t('tuyosa'), 0, 100, 5, k, v => v + '%', v => { k = +v; draw(1); }).el), h('div', { class: 'row' }, pick([[0, t('sw')], [1, t('coilde')]], 0, v => { sm = +v; draw(1); }).el), view);
    /* スイッチのON/OFFは三角波との比較。コイルの電流は1次おくれ */
    const calc = f => { const N = 6000, on = [], cur = [], a = 1 - Math.exp(-1 / 240); let y = 0; for (let j = 0; j < N * 2; j++) { const i = j % N, w = k / 100 * Math.sin(i / N * 6.28318), p = i / N * f % 1, tri = p < .5 ? p * 4 - 1 : 3 - p * 4, o = w > tri ? 1 : -1; y += (o - y) * a; if (j >= N) { on.push(o); cur.push(y); } } return { on, cur }; };
    function draw(u) {
      const g = svg(480, 214, { 'data-fit': 1, 'aria-label': t('aria') }), { on, cur } = calc(f), N = on.length, X = i => 14 + i / N * 456, Y = v => 104 - v * 84; g.append(line(14, 104, 470, 104, 'ln dash'), txt(14, 12, t('plus', { n: V }), 's'), txt(14, 206, t('minus', { n: V }), 's')); let d = 'M' + X(0) + ' ' + Y(on[0]); for (let i = 1; i < N; i++) if (on[i] !== on[i - 1]) d += 'H' + X(i).toFixed(1) + 'V' + Y(on[i]); d += 'H470'; g.append(path(d, 'lnb', { 'stroke-width': 1.5, style: sm ? 'opacity:.3' : '' })); let e = '', w = ''; for (let i = 0; i < N; i += 12) { e += (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(cur[i]).toFixed(1); w += (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(k / 100 * Math.sin(i / N * 6.28318)).toFixed(1); } g.append(path(w, 'lng dash', { 'stroke-width': 2 })); if (sm) g.append(path(e, 'lna', { 'stroke-width': 3 }));
      /* 目標（少しおくれた波）との差 */ let best = 1e9; for (let sft = 0; sft < 700; sft += 50) { let q = 0; for (let i = 0; i < N; i += 20) q += (cur[i] - k / 100 * Math.sin((i - sft) / N * 6.28318) * .97) ** 2; best = Math.min(best, q); } const er = Math.sqrt(best / (N / 20)) * 100, sw = on.filter((v, i) => i && v !== on[i - 1]).length; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kiri'), t('n', { n: sw })), rd(t('gata'), er.toFixed(0) + '%', er < 8 ? 'ok' : er > 20 ? 'bad' : '')), msg(t(!sm ? 's_sw' : er < 8 ? 's_naka' : er > 20 ? 's_gata' : 's_mama'))); view.dataset.v = [sw, er.toFixed(1)].join(); if (!u) return; if (sm && er < 8 && k >= 50) api.done(0); if (sm && k <= 30 && f >= 20) api.done(1);
    }
    draw();
  });

  add('evregen', (el, t, api) => {
    /* 1.6トンの車。止まるたびに運動エネルギーを捨てるか、もどすか。単位kJ */
    let n = 5, v = 50, rg = 0; const view = h('div'); el.append(h('div', { class: 'row' }, slider(t('kai'), 0, 20, 1, n, q => t('n', { n: q }), q => { n = +q; draw(1); }).el, slider(t('hayasa'), 20, 100, 10, v, q => t('kmh', { n: q }), q => { v = +q; draw(1); }).el), h('div', { class: 'row' }, pick([[0, t('nashi')], [1, t('ari')]], 0, q => { rg = +q; draw(1); }).el), view);
    const calc = (n, v, rg) => { const ms = v / 3.6, ke = .5 * 1600 * ms * ms / 1000, air = .5 * 1.2 * .28 * 2.2 * ms * ms * 10, roll = .01 * 1600 * 9.8 * 10, need = air + roll + n * ke, back = rg ? n * ke * .65 : 0; return { air, roll, brake: n * ke - back, back, used: (need - back) / .85, ke }; };
    function draw(u) {
      const a = calc(n, v, rg), b = calc(n, v, 0), mx = Math.max(6000, b.used * 1.02), g = svg(480, 172, { 'data-fit': 1, 'aria-label': t('aria') }), W = 460; let x = 10; const seg = (q, c, k, y) => { const w = q / mx * W; g.append(s('rect', { x, y, width: Math.max(0, w - 1), height: 44, class: c })); if (w > 58) g.append(txt(x + w / 2, y + 62, t(k), 'm s')); x += w; }; seg(a.roll / .85, 'fs', 'taiya', 26); seg(a.air / .85, 'fb', 'kuuki', 26); seg(a.brake / .85, 'fr', 'nez', 26); g.append(txt(10, 16, t('ue'), 's')); if (a.back) { const w = a.back / .85 / mx * W; g.append(s('rect', { x, y: 26, width: w, height: 44, class: 'bxg', 'stroke-dasharray': '5 4' })); if (w > 58) g.append(txt(x + w / 2, 88, t('modo'), 'm s')); }
      const km = a.used / 3600 / 10, r = 60 / km; g.append(line(10, 140, 470, 140, 'ln'), s('rect', { x: 10, y: 124, width: Math.min(460, r / 800 * 460), height: 26, rx: 4, class: 'fa' }), txt(10, 116, t('sita'), 's')); view.replaceChildren(g, h('div', { class: 'read' }, rd(t('tukau'), t('kwh', { n: (a.used / 3600).toFixed(2) })), rd(t('hasireru'), t('km', { n: Math.round(r) }), rg ? 'ok' : ''), rd(t('setu'), Math.round((1 - a.used / b.used) * 100) + '%')), msg(t(!n ? 's_kousoku' : !rg ? 's_nashi' : a.brake + a.back > (a.air + a.roll) ? 's_machi' : 's_sukoshi'))); view.dataset.v = [a.used.toFixed(0), r.toFixed(0)].join(); if (!u) return; if (rg && 1 - a.used / b.used >= .3) api.done(0); if (rg && n <= 1 && v >= 80) api.done(1);
    }
    draw();
  });
})();
