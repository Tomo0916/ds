/* 技術の紹介「ごみを、1秒で見分ける」 */
(() => {
  const { add, h, s, svg, txt, line, path, arrow, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, m);
  /* 近赤外線の反射。[中心nm, 深さ, はば] へこみの位置は本物に近く、形は簡単にしたもの */
  const DIP = { pet: [[1130, .22, 22], [1415, .2, 25], [1660, .55, 18]], pe: [[1210, .38, 24], [1420, .22, 26], [1730, .6, 18], [1765, .35, 12]], pp: [[1192, .36, 24], [1395, .2, 24], [1703, .5, 14], [1732, .35, 14]], ps: [[1143, .3, 16], [1205, .2, 18], [1650, .3, 12], [1682, .5, 14]] }, F = (k, x) => k === 'kuro' ? .06 : .92 - DIP[k].reduce((a, [c, d, w]) => a + d * Math.exp(-((x - c) ** 2) / (2 * w * w)), 0);

  add('rcspec', (el, t, api) => {
    const KEY = Object.keys(DIP), Q = ['pp', 'pet', 'kuro', 'ps', 'pe'], r = rng(9), nz = Q.map(() => [...Array(80)].map(() => (r() - .5) * .035)), sc = [.8, .95, 1, .7, .88]; let q = 0, k = 'pet', ok = 0, said = null; const view = h('div'); el.append(h('div', { class: 'row' }, pick(KEY.map(v => [v, t(v)]), k, v => { k = v; draw(1); }).el), view); const X = v => 40 + (v - 1080) / 760 * 430, Y = v => 200 - v * 180, cur = x => { const i = Math.round((x - 1080) / 10); return Math.max(0, F(Q[q], x) * sc[q] + nz[q][Math.min(79, i)] * (Q[q] === 'kuro' ? .5 : 1)); };
    const same = () => { let a = [], b = []; for (let x = 1080; x <= 1840; x += 10) { a.push(cur(x)); b.push(F(k, x)); } const m = v => v.reduce((x, y) => x + y, 0) / v.length, A = m(a), B = m(b); let xy = 0, xx = 0, yy = 0; a.forEach((v, i) => { xy += (v - A) * (b[i] - B); xx += (v - A) ** 2; yy += (b[i] - B) ** 2; }); return xy / Math.sqrt(xx * yy); };
    function draw(u) {
      const g = svg(480, 236, { 'data-fit': 1, 'aria-label': t('aria') }); g.append(line(40, 200, 470, 200, 'ln'), line(40, 14, 40, 200, 'ln'), txt(46, 14, t('hansya'), 's')); [1200, 1400, 1600, 1800].forEach(v => g.append(line(X(v), 14, X(v), 200, 'ln', { style: 'opacity:.2' }), txt(X(v), 218, v + '', 'm s'))); g.append(txt(470, 234, t('nm'), 'e s')); let d = '', e = ''; for (let x = 1080; x <= 1840; x += 10) { d += (d ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(cur(x)).toFixed(1); e += (e ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(F(k, x)).toFixed(1); } g.append(path(e, 'lnb dash', { 'stroke-width': 2 }), path(d, 'lna', { 'stroke-width': 2.5 }));
      const c = same(), last = q === 4; const say = v => { said = v; if (v === Q[q]) ok++; if (v === 'kuro' && Q[q] === 'kuro') api.done(1); draw(1); }; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('nite'), c.toFixed(2), c > .9 ? 'ok' : ''), rd(t('atari'), t('ko', { n: ok }))), h('p', {}, h('b', {}, t('kore', { n: q + 1 }))), h('div', { class: 'row' }, ...(said ? [btn(t(last ? 'mou' : 'tugi'), () => { if (last) { q = 0; ok = 0; } else q++; said = null; draw(1); })] : [...KEY.map(v => btn(t(v), () => say(v))), btn(t('kuro'), () => say('kuro'))])), msg(said ? t(said === Q[q] ? (Q[q] === 'kuro' ? 'm_kuro' : 'm_ok') : 'm_ng', { a: t(Q[q]) }) : t('m0'))); view.dataset.v = [q, k, c.toFixed(2), ok].join(); if (u && ok >= 4) api.done(0);
    }
    draw();
  });

  add('rcjet', (el, t, api) => {
    /* カメラからノズルまで1.2m。待つ時間（ミリ秒）を決める */
    let v = 3, w = 250, sz = 0; const L = 1.2, view = h('div'), did = {}; el.append(h('div', { class: 'row' }, slider(t('hayasa'), 1, 5, 1, v, q => t('ms', { n: q }), q => { v = +q; draw(1); }).el, slider(t('matu'), 100, 1300, 10, w, q => t('miri', { n: q }), q => { w = +q; draw(1); }).el), h('div', { class: 'row' }, pick([[0, t('hanare')], [1, t('tikai')]], 0, q => { sz = +q; draw(1); }).el), view);
    function draw(u) {
      const X = m => 40 + m * 270, at = v * w / 1000, gap = sz ? .1 : .5, g = svg(480, 206, { 'data-fit': 1, 'aria-label': t('aria') }), R = .06; g.append(s('rect', { x: 14, y: 104, width: X(L) - 24, height: 12, rx: 6, class: 'fs' }), path(`M${X(0)} 40L${X(0) - 14} 98H${X(0) + 14}Z`, 'ln'), s('rect', { x: X(0) - 26, y: 18, width: 52, height: 24, rx: 6, class: 'bx' }), txt(X(0), 35, t('kamera'), 'm s b')); const nx = X(L); g.append(s('rect', { x: nx - 24, y: 160, width: 48, height: 24, rx: 6, class: 'bx' }), txt(nx, 177, t('nozuru'), 'm s b')); const d = Math.abs(at - L), hit = d < R + .02, d2 = Math.abs(at - gap - L), hit2 = d2 < R + .05; for (let i = -1; i <= 1; i++) g.append(line(nx + i * 9, 158, nx + i * 9, 72, 'lnb dash')); const put = (m, c, lab, up) => { if (m < -.1 || m > 1.62) return; const y = m > L - .06 && !up ? 92 + Math.max(0, m - L) * 160 : 92; g.append(s('circle', { cx: X(m), cy: up ? 44 : Math.min(150, y), r: 15, class: c }), txt(X(m), (up ? 44 : Math.min(150, y)) + 5, lab, 'm s b')); }; put(at - gap, 'bxb', 'B', hit2 && hit); put(at, 'bxa', 'A', hit); g.append(line(X(0), 128, nx, 128, 'ln dash'), txt((X(0) + nx) / 2, 146, t('kyori'), 'm s'));
      const both = hit && hit2; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('susunda'), t('m', { n: at.toFixed(2) })), rd(t('kekka'), t(both ? 'makizoe' : hit ? 'meityu' : 'hazure'), hit && !both ? 'ok' : 'bad')), msg(t(both ? 's_maki' : hit ? 's_hit' : at < L ? 's_hayai' : 's_osoi'))); view.dataset.v = [at.toFixed(2), hit, both].join(); if (!u) return; if (hit && !both) did[v] = 1; if (Object.keys(did).length >= 2) api.done(0); if (both) api.done(1);
    }
    draw();
  });

  add('rcpure', (el, t, api) => {
    let th = 50, k = 1, p = 60; const view = h('div'), cdf = z => { const a = Math.abs(z), q = 1 / (1 + .2316419 * a), d = .3989423 * Math.exp(-a * a / 2), v = 1 - d * q * (.3193815 + q * (-.3565638 + q * (1.781478 + q * (-1.821256 + q * 1.330274)))); return z < 0 ? 1 - v : v; }; el.append(h('div', { class: 'row' }, slider(t('sen'), 10, 90, 5, th, v => v + '', v => { th = +v; draw(1); }).el, slider(t('mazari'), 20, 95, 5, p, v => 100 - v + '%', v => { p = +v; draw(1); }).el), h('div', { class: 'row' }, pick([[1, t('k1')], [2, t('k2')], [3, t('k3')]], 1, v => { k = +v; draw(1); }).el), view);
    function draw(u) {
      /* 当たり具合の点数：ねらいの物 平均68、ちがう物 平均32、ばらつき16。通すたびに少しぶれる */
      const T = 1 - cdf((th - 68) / 16), N = 1 - cdf((th - 32) / 16), a = p * T ** k, b = (100 - p) * N ** k, pu = a / (a + b) * 100, re = T ** k * 100, g = svg(480, 150, { 'data-fit': 1, 'aria-label': t('aria') }), W = 4.4; const bar = (y, lab, seg) => { let x = 20; g.append(txt(20, y - 6, lab, 's')); seg.forEach(([v, c]) => { g.append(s('rect', { x, y, width: Math.max(0, v * W - .5), height: 34, class: c })); x += v * W; }); }; bar(24, t('mae'), [[p, 'fg'], [100 - p, 'fr']]); bar(92, t('ato'), [[a, 'fg'], [b, 'fr']]); view.replaceChildren(g, h('div', { class: 'read' }, rd(t('jundo'), pu.toFixed(1) + '%', pu >= 99 ? 'ok' : pu < 95 ? 'bad' : ''), rd(t('kaisyu'), Math.round(re) + '%', re >= 85 ? 'ok' : re < 60 ? 'bad' : '')), msg(t(pu >= 99 && re >= 85 ? 's_ryoho' : pu >= 99 ? 's_kibisii' : pu < 95 ? 's_yurui' : 's_naka'))); view.dataset.v = [pu.toFixed(2), re.toFixed(1)].join(); if (!u) return; if (k === 1 && pu >= 99) api.done(0); if (pu >= 99 && re >= 85) api.done(1);
    }
    draw();
  });
})();
