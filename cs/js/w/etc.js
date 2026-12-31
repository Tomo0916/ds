/* 技術の紹介「ETC：止まらずに、料金を払う」 */
(() => {
  const { add, h, s, svg, txt, line, path, arrow, slider, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, m);
  const car = (x, y, c, w = 74) => { const g = s('g', {}); g.append(path(`M${x} ${y}v-14h12l10 -15h${w - 40}l10 15h8v14z`, c), s('circle', { cx: x + 15, cy: y, r: 7, class: 'fk' }), s('circle', { cx: x + w - 15, cy: y, r: 7, class: 'fk' })); return g; };

  add('ettalk', (el, t, api) => {
    /* 4mの電波の部屋にいる間に、8往復を終える。1回10ミリ秒（練習用） */
    let v = 20, p = 20; const view = h('div'); el.append(slider(t('v'), 10, 160, 10, v, x => t('kmh', { n: x }), x => { v = +x; draw(1); }).el, slider(t('p'), 0, 80, 10, p, x => x + '%', x => { p = +x; draw(1); }).el, view);
    const C = (n, k) => { let r = 1; for (let i = 0; i < k; i++) r *= (n - i) / (i + 1); return r; };
    function draw(u) {
      const T = 4 / (v / 3.6), n = Math.floor(T * 100 + 1e-9), q = 1 - p / 100; let bad = 0; for (let k = 0; k < 8; k++) if (k <= n) bad += C(n, k) * q ** k * (1 - q) ** (n - k); const ok = n < 8 ? 0 : 1 - bad, g = svg(480, 176, { 'data-fit': 1, 'aria-label': t('aria') }); g.append(line(10, 132, 470, 132, 'ln'), path('M240 24L170 132H310Z', 'fb', { style: 'opacity:.28' }), s('rect', { x: 218, y: 8, width: 44, height: 16, rx: 4, class: 'bx' }), txt(240, 20, t('ant'), 'm s'), car(150, 126, 'fa'), line(170, 146, 310, 146, 'lna'), txt(240, 166, t('heya'), 'm s'));
      const sh = ok > .9999 ? t('hobo') : ok < .0001 ? t('muri') : (ok * 100).toFixed(ok > .99 ? 2 : 1) + '%'; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('jikan'), t('byo', { n: T.toFixed(2) })), rd(t('kai'), t('kaisu', { n })), rd(t('seikou'), sh, ok > .999 ? 'ok' : ok < .9 ? 'bad' : '')), msg(t(n < 8 ? 's_tarinai' : ok > .999 ? 's_yoyu' : 's_gir'))); view.dataset.v = [v, p, n, ok.toFixed(5)].join(); if (!u) return; if (v === 80 && ok > .999) api.done(0); if (ok < .9) api.done(1);
    }
    draw();
  });

  add('etlane', (el, t, api) => {
    let w = 30, edge = 0, roof = 1; const view = h('div'); el.append(slider(t('haba'), 10, 70, 5, w, x => t('m', { n: (x / 10).toFixed(1) }), x => { w = +x; draw(1); }).el, h('div', { class: 'row' }, pick([[0, t('man')], [1, t('hasi')]], 0, x => { edge = +x; draw(1); }).el, pick([[1, t('kyu')], [0, t('kyunasi')]], 1, x => { roof = +x; draw(1); }).el), view);
    function draw(u) {
      const W = w / 10, a = edge ? -1 : 0, b = 2.9, inA = Math.abs(a) <= W / 2 + 1e-9, dir = b <= W / 2 + 1e-9, ref = !roof && W >= 2.5, inB = dir || ref, X = m => 170 + m * 52, g = svg(480, 214, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(s('rect', { x: 20, y: 6, width: 440, height: 12, class: roof ? 'fg' : 'fs' }), txt(28, 36, t(roof ? 'yane1' : 'yane0'), 's'), path(`M${X(0)} 44L${X(-W / 2)} 170H${X(W / 2)}Z`, 'fb', { style: 'opacity:.25' }), s('circle', { cx: X(0), cy: 44, r: 6, class: 'fb' }), line(10, 170, 470, 170, 'ln'), line(X(1.62), 170, X(1.62), 120, 'ln dash')); if (ref) g.append(line(X(0), 44, X(1.4), 18, 'lnb dash'), line(X(1.4), 18, X(b), 128, 'lnb dash'));
      [[a, 'A', inA], [b, 'B', inB]].forEach(([m, k, on]) => g.append(s('rect', { x: X(m) - 40, y: 136, width: 80, height: 30, rx: 8, class: on ? 'bxa' : 'bx' }), txt(X(m), 156, k, 'm b'), s('circle', { cx: X(m), cy: 130, r: 5, class: on ? 'fa' : 'fs' }))); g.append(txt(X(0), 194, t('kono'), 'm s'), txt(X(b), 194, t('tonari'), 'm s'));
      const r = inA && !inB ? 'ok' : inA ? 'ryo' : 'nasi'; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('hanasu'), [inA && 'A', inB && 'B'].filter(Boolean).join(t('to')) || t('inai'), r === 'ok' ? 'ok' : 'bad')), msg(t('s_' + r))); view.dataset.v = [w, edge, roof, r].join(); if (!u) return; if (r === 'ryo') api.done(0); if (edge && r === 'ok') api.done(1);
    }
    draw();
  });

  add('etstop', (el, t, api) => {
    /* アンテナからバーまで17m。反応1秒、摩擦0.7。成功のときは、遅らせ+0.6秒で上がりきる */
    let v = 40, dl = 5, ok = 1; const view = h('div'); el.append(slider(t('v'), 10, 80, 5, v, x => t('kmh', { n: x }), x => { v = +x; draw(1); }).el, h('div', { class: 'row' }, pick([[1, t('seikou')], [0, t('sippai')]], 1, x => { ok = +x; draw(1); }).el), h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('okure')), pick([[5, t('byo', { n: '0.5' })], [10, t('byo', { n: '1.0' })]], dl, x => { dl = +x; draw(1); }).el), view);
    function draw(u) {
      const m = v / 3.6, T = 17 / m, op = dl / 10 + .6, re = m * 1, br = m * m / (2 * 9.8 * .7), st = re + br, hit = ok ? T < op : st > 17, X = d => 40 + d * 15, g = svg(480, 178, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(line(10, 116, 470, 116, 'ln'), txt(X(0), 16, t('ant'), 'm s'), line(X(0), 22, X(0), 116, 'lnb dash'), txt(X(17), 16, t('bar'), 'm s'), s('rect', { x: X(17) - 5, y: 58, width: 10, height: 58, class: 'fs' })); g.append(ok && !hit ? line(X(17), 62, X(17) + 14, 24, 'lna', { 'stroke-width': 5 }) : line(X(17) - 34, 78, X(17), 78, 'lna', { 'stroke-width': 5 }));
      if (!ok) { g.append(s('rect', { x: X(0), y: 128, width: Math.min(28, re) * 15, height: 14, class: 'fb' }), s('rect', { x: X(re), y: 128, width: Math.max(0, Math.min(28 - re, br)) * 15, height: 14, class: 'fa' }), txt(X(0), 162, t('kara'), 's'), txt(470, 162, t('mtr'), 'e s')); } const end = ok ? hit ? 17 : 23 : Math.min(st, 24); g.append(car(X(end) - 74, 110, hit ? 'fr' : 'fg'));
      view.replaceChildren(g, h('div', { class: 'read' }, ...(ok ? [rd(t('tuku'), t('byo', { n: T.toFixed(2) })), rd(t('aku'), t('byo', { n: op.toFixed(1) }))] : [rd(t('tomaru'), t('m', { n: st.toFixed(1) })), rd(t('made'), t('m', { n: 17 }))]), rd(t('kekka'), t(hit ? 'butukaru' : 'buji'), hit ? 'bad' : 'ok')), msg(t(ok ? hit ? 's_aku' : 's_toru' : hit ? 's_hit' : 's_tomaru'))); view.dataset.v = [v, dl, ok, T.toFixed(2), st.toFixed(1), hit].join(); if (!u) return; if (!ok && hit) api.done(0); if (!ok && !hit) api.done(1); if (ok && hit) api.done(2);
    }
    draw();
  });

  add('etjam', (el, t, api) => {
    /* 1時間に来る台数。5本の車線。有人は1台15秒（240台/時）、ETCは800台/時 */
    let q = 1500, r = 0, k = 0; const view = h('div'), hit = {}; el.append(slider(t('kuru'), 600, 3000, 100, q, x => t('dai', { n: (+x).toLocaleString() }), x => { q = +x; draw(1); }).el, slider(t('wari'), 0, 100, 5, r, x => x + '%', x => { r = +x; draw(1); }).el, slider(t('sya'), 0, 5, 1, k, x => t('hon', { n: x }), x => { k = +x; draw(1); }).el, view);
    function draw(u) {
      const e = q * r / 100, n = q - e, ce = k * 800, cn = (5 - k) * 240, je = Math.max(0, e - ce), jn = Math.max(0, n - cn), g = svg(480, 196, { 'data-fit': 1, 'aria-label': t('aria') }); for (let i = 0; i < 5; i++) { const E = i < k, c = E ? je / k : jn / (5 - k), y = 8 + i * 37, L = Math.min(330, c * .55); g.append(s('rect', { x: 4, y, width: 72, height: 28, rx: 6, class: E ? 'bxb' : 'bxs' }), txt(40, y + 19, t(E ? 'etc' : 'yuu'), 'm s'), s('rect', { x: 82, y: y + 5, width: Math.max(2, L), height: 18, rx: 3, class: c > .5 ? 'fr' : 'fg' }), txt(82 + L + 8, y + 19, c > .5 ? t('dai', { n: Math.round(c).toLocaleString() }) : t('nagare'), 's')); }
      const lost = (k === 0 && e > 0) || (k === 5 && n > 0), J = Math.round(je + jn); view.replaceChildren(g, h('div', { class: 'read' }, rd(t('nokori'), t('dai', { n: J.toLocaleString() }), J ? 'bad' : 'ok')), msg(t(lost ? 's_nai' : J === 0 ? 's_ok' : je && jn ? 's_ryo' : je ? 's_etc' : k ? 's_yuu' : 's_zero'))); view.dataset.v = [q, r, k, J, Math.round(je), Math.round(jn)].join(); if (!u) return; if (q >= 1500 && !lost && J === 0) api.done(0); if (q >= 2500 && !lost && J === 0) api.done(1); if (r >= 50 && jn === 0 && je > 0 && k > 0 || r > 0 && je === 0 && jn > 0 && k >= 3) api.done(2);
    }
    draw();
  });
})();
