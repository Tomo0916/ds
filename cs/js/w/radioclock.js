/* 技術紹介「電波時計」：標準電波JJYのタイムコード */
(() => {
  const { add, h, s, svg, txt, line, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = (m, c) => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, c ? h('b', { class: c }, m) : m), p2 = v => String(v).padStart(2, '0');
  /* 秒→[種類, 重み]。NICTの公開資料の並び */
  const W = {}; [[1, 'm', 40], [2, 'm', 20], [3, 'm', 10], [5, 'm', 8], [6, 'm', 4], [7, 'm', 2], [8, 'm', 1], [12, 'h', 20], [13, 'h', 10], [15, 'h', 8], [16, 'h', 4], [17, 'h', 2], [18, 'h', 1], [22, 'd', 200], [23, 'd', 100], [25, 'd', 80], [26, 'd', 40], [27, 'd', 20], [28, 'd', 10], [30, 'd', 8], [31, 'd', 4], [32, 'd', 2], [33, 'd', 1], [41, 'y', 80], [42, 'y', 40], [43, 'y', 20], [44, 'y', 10], [45, 'y', 8], [46, 'y', 4], [47, 'y', 2], [48, 'y', 1], [50, 'w', 4], [51, 'w', 2], [52, 'w', 1]].forEach(([i, k, w]) => W[i] = [k, w]);
  const MK = [0, 9, 19, 29, 39, 49, 59], bcd = v => { const o = {}; [[200, 100], [100, 100], [80, 10], [40, 10], [20, 10], [10, 10], [8, 1], [4, 1], [2, 1], [1, 1]].forEach(([w, u]) => { let d = Math.floor(v / u) % 10; const k = w / u; o[w] = (d & k) ? 1 : 0; }); return o; }, ones = (B, k) => Object.keys(W).filter(i => W[i][0] === k && B[i] === 1).length;
  const code = (hh, mm) => { const V = { m: bcd(mm), h: bcd(hh), d: bcd(91), y: bcd(27), w: { 4: 1, 2: 0, 1: 0 } }, B = Array(60).fill(0); Object.keys(W).forEach(i => B[i] = V[W[i][0]][W[i][1]]); B[36] = ones(B, 'h') % 2; B[37] = ones(B, 'm') % 2; MK.forEach(i => B[i] = 2); return B; };
  const sum = (B, k) => Object.keys(W).reduce((a, i) => a + (W[i][0] === k && B[i] === 1 ? W[i][1] : 0), 0);

  const sum1 = (B, k) => Object.keys(W).reduce((a, i) => a + (W[i][0] === k && B[i] === 1 && W[i][1] < 10 ? W[i][1] : 0), 0);

  add('jjycode', (el, t, api) => {
    let hh = 9, mm = 25, sel = -1; const view = h('div'), COL = { m: 'fb', h: 'fg' };
    el.append(slider(t('sh'), 0, 23, 1, hh, v => t('ji', { n: v }), v => { hh = +v; draw(1); }).el, slider(t('sm'), 0, 59, 1, mm, v => t('fun', { n: v }), v => { mm = +v; draw(1); }).el, view);
    function draw(u) { const B = code(hh, mm), g = svg(480, 312, { 'data-fit': 1, 'aria-label': t('aria', { a: hh, b: mm }) }); for (let i = 0; i < 60; i++) { const r = Math.floor(i / 10), x = 40 + i % 10 * 43, y = r * 52, w = [.8, .5, .2][B[i]] * 38, k = W[i]; g.append(line(x, y + 30, x + 41, y + 30, 'ln'), s('rect', { x, y: y + 8, width: w, height: 22, class: B[i] === 2 ? 'fr' : k && COL[k[0]] ? COL[k[0]] : i === 36 || i === 37 ? 'fa' : '', style: (k && COL[k[0]] || B[i] === 2 || i === 36 || i === 37 ? '' : 'fill:var(--sub);') + (B[i] === 0 ? 'opacity:.35' : '') })); if (k && COL[k[0]]) g.append(txt(x + 19, y + 44, k[1], 'm s' + (B[i] === 1 ? ' b' : ''))); if (i % 10 === 0) g.append(txt(34, y + 26, i, 'e s')); }
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('ra'), eq(B, 'h') + '=' + hh), rd(t('rb'), eq(B, 'm') + '=' + mm)), msg(t(hh === 17 ? 's1' : mm === 0 ? 's2' : 's0'))); if (!u) return; if (ones(B, 'h') === 4) api.done(0); if (mm === 0) api.done(1); }
    const eq = (B, k) => Object.keys(W).filter(i => W[i][0] === k && B[i] === 1).map(i => W[i][1]).join('+') || '0';
    draw();
  });

  add('jjycheck', (el, t, api) => {
    /* 13のビットを、雑音でひっくり返す。パリティと「次の分」で気づけるか */
    const K = [12, 13, 15, 16, 17, 18, 36, 1, 2, 3, 5, 6, 7, 8, 37], H0 = 9, M0 = 24; let F = {}, nx = false; const view = h('div');
    el.append(h('div', { class: 'row' }, btn(t('bz'), () => { const r = Math.random; const a = K[Math.floor(r() * 15)]; F = { [a]: 1 }; draw(1); }), btn(t('br'), () => { F = {}; draw(1); })), h('div', { class: 'row' }, pick([['0', t('m0')], ['1', t('m1')]], '0', v => { nx = v === '1'; draw(1); }).el), view);
    function draw(u) { const A = code(H0, M0), B = A.map((v, i) => F[i] ? 1 - v : v), hh = sum(B, 'h'), mm = sum(B, 'm'), okh = (ones(B, 'h') + B[36]) % 2 === 0, okm = (ones(B, 'm') + B[37]) % 2 === 0, n = Object.keys(F).length, g = svg(480, 176, { 'data-fit': 1, 'aria-label': t('aria') }); [[K.slice(0, 7), 0], [K.slice(7), 1]].forEach(([L, r]) => { const y = 8 + r * 86; g.append(txt(6, y + 34, t(r ? 'lm' : 'lh'), 'b')); L.forEach((i, j) => { const x = 46 + j * 53, c = s('g', { role: 'button', tabindex: 0, 'aria-label': t('ab', { n: W[i] ? W[i][1] : t('pa'), v: B[i] }), style: 'cursor:pointer' }, s('rect', { x, y, width: 47, height: 48, rx: 6, class: F[i] ? 'bx bxr' : W[i] ? 'bx' : 'bx bxa' }), txt(x + 23.5, y + 32, B[i], 'm xl b' + (F[i] ? ' r' : ''))); c.onclick = () => { F[i] ? delete F[i] : F[i] = 1; draw(1); }; c.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); c.onclick(); } }; g.append(c, txt(x + 23.5, y + 66, W[i] ? W[i][1] : t('pa'), 'm s')); }); });
      const dg = (a, b) => sum1(B, a) > 9 || b, imp = dg('h', hh > 23) || dg('m', mm > 59), bad = !okh || !okm || imp || (nx && (hh !== H0 || mm !== M0)); let k = !n ? 's0' : !okh || !okm ? 's1' : imp ? 's2' : hh === H0 && mm === M0 ? 's0' : nx ? 's4' : 's3';
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('ry'), p2(hh) + ':' + p2(mm), hh === H0 && mm === M0 ? 'ok' : 'ng'), rd(t('rk'), t(bad ? 'ng' : 'ok'), bad ? 'ng' : 'ok')), nx ? h('p', { class: 'cap' }, t('nm')) : h('span'), msg(t(k), k === 's3' ? 'ng' : '')); if (!u) return; if (n === 1 && k === 's1') api.done(0); if (k === 's3') api.done(1); if (k === 's4') api.done(2); }
    draw();
  });

  add('jjynoise', (el, t, api) => {
    /* 雑音に埋もれた10秒分。何分も聞いて、同じ秒どうしを足す */
    let nz = 3, n = 1; const S = 24, SEC = 8, first = 12, B = code(17, 0), view = h('div'); el.append(slider(t('z'), 0, 4, 1, nz, v => t('z' + v), v => { nz = +v; draw(1); }).el, slider(t('n'), 1, 30, 1, n, v => t('fun', { n: v }), v => { n = +v; draw(1); }).el, view);
    const ideal = (b, k) => k / S < [.8, .5, .2][b] ? 1 : .1, gs = r => { let u = 0; while (!u) u = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(6.2832 * r()); };
    function sim() { const sg = [.1, .5, 1.1, 1.9, 3.2][nz], r = rng(3), A = [...Array(60)].map(() => Array(S).fill(0)); for (let q = 0; q < n; q++) for (let i = 0; i < 60; i++) for (let k = 0; k < S; k++) A[i][k] += (ideal(B[i], k) + sg * gs(r)) / n; const G = A.map(a => { let best = 0, bv = 1e9; for (let b = 0; b < 3; b++) { let e = 0; for (let k = 0; k < S; k++) e += (a[k] - ideal(b, k)) ** 2; if (e < bv) { bv = e; best = b; } } return best; }); return { A, G, bad: G.filter((v, i) => v !== B[i]).length }; }
    function draw(u) { const R = sim(), g = svg(480, 190, { 'data-fit': 1, 'aria-label': t('aria', { n }) }), Y = v => 90 - Math.max(-1.6, Math.min(2.6, v)) * 30; let d = '', d0 = ''; for (let i = 0; i < SEC; i++) for (let k = 0; k < S; k++) { const x = 6 + (i * S + k) * 468 / (SEC * S), v = R.A[first + i][k]; d += (d ? 'L' : 'M') + x.toFixed(1) + ' ' + Y(v).toFixed(1); d0 += (d0 ? 'L' : 'M') + x.toFixed(1) + ' ' + Y(ideal(B[first + i], k)) + 'h' + (468 / (SEC * S)).toFixed(2); }
      g.append(s('path', { d, class: 'lnb', fill: 'none', style: 'fill:none' }), s('path', { d: d0, class: 'lng', style: 'fill:none;stroke-width:3' })); for (let i = 0; i < SEC; i++) { const x = 6 + (i + .5) * 58.5, o = R.G[first + i], ok = o === B[first + i]; g.append(txt(x, 166, o === 2 ? t('mk') : o, 'm b ' + (ok ? 'g' : 'r')), i ? line(6 + i * 58.5, 10, 6 + i * 58.5, 146, 'ln dash') : ''); } g.append(txt(240, 186, t('lg'), 'm s'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('bd'), t('ko', { n: R.bad }), R.bad ? 'ng' : 'ok')), msg(t(!R.bad ? (n > 1 ? 's2' : 's0') : n < 3 || R.bad > 12 ? 's1' : 's3'))); if (!u) return; if (nz >= 3 && !R.bad) api.done(0); if (nz === 4 && n >= 10) api.done(1); }
    draw();
  });
})();
