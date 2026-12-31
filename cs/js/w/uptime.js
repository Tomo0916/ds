/* 講座：こわれても、止まらない。信頼性の計算 */
(() => {
  const { h, s, svg, txt, line, path, btn, slider, pick } = window.CS;
  const read = (a, b) => h('div', { class: 'read' }, h('span', {}, a), h('b', {}, b));
  const pct = a => { const u = 1 - a; const d = u >= .005 ? 2 : u >= .0005 ? 3 : u >= .00005 ? 4 : 5; return (Math.floor(a * 100 * 10 ** d + 1e-9) / 10 ** d).toFixed(d) + '%'; };
  const down = (t, a) => { const m = (1 - a) * 365.25 * 1440; return m >= 2880 ? t('nichi', { n: (m / 1440).toFixed(1) }) : m >= 120 ? t('jikan', { n: (m / 60).toFixed(1) }) : m >= 2 ? t('fun', { n: m.toFixed(m < 10 ? 1 : 0) }) : t('byo', { n: (m * 60).toFixed(0) }); };

  /* 1. こわれる間隔と、直す時間 */
  window.CS.add('upmttr', (el, t, api) => {
    const F = [1, 3, 7, 14, 30, 90, 180, 365], M = [1, 5, 15, 60, 240, 720, 1440]; let f = 4, m = 4, u = false; const view = h('div'), fm = v => v >= 60 ? t('jikan', { n: v / 60 }) : t('fun', { n: v }); const way = {};
    function draw() {
      const up = F[f] * 1440, a = up / (up + M[m]), g = svg(480, 74, { 'data-fit': 1, 'aria-label': t('aria') }), T = 60 * 1440, per = up + M[m]; g.append(s('rect', { x: 10, y: 14, width: 460, height: 28, class: 'bxg', rx: 4 })); for (let x = up; x < T; x += per) { g.append(s('rect', { x: 10 + x / T * 460, y: 14, width: Math.max(1, M[m] / T * 460), height: 28, class: 'fr' })); if (T / per > 70 && x > T) break; }
      g.append(txt(10, 62, t('hajime'), 's'), txt(470, 62, t('owari'), 'e s')); view.replaceChildren(g, h('div', { class: 'reads' }, read(t('ritsu'), pct(a)), read(t('nen'), down(t, a))), h('p', { class: 'msg' }, t(a >= .9999 ? 's4' : a >= .999 ? 's3' : a >= .99 ? 's2' : 's1')));
      if (u && a >= .999) { if (m <= 2 && f <= 4) way.mm = 1; if (f >= 6 && m >= 3) way.ff = 1; if (way.mm) api.done(0); if (way.ff) api.done(1); }
    }
    el.append(slider(t('kan'), 0, F.length - 1, 1, f, v => t('nichi', { n: F[v] }), v => { u = true; f = v; draw(); }).el, slider(t('naosu'), 0, M.length - 1, 1, m, v => fm(M[v]), v => { u = true; m = v; draw(); }).el, view); draw();
  });

  /* 2. 台数を足して、目標をこえる */
  window.CS.add('upnet', (el, t, api) => {
    const A = [.99, .995, .98]; let n = [1, 1, 1], u = false; const view = h('div'), box = h('div');
    function draw() {
      const p = A.map((a, i) => 1 - (1 - a) ** n[i]), all = p.reduce((a, b) => a * b), g = svg(480, 206, { 'data-fit': 1, 'aria-label': t('aria') }), tot = n.reduce((a, b) => a + b);
      A.forEach((a, i) => { const x = 60 + i * 150, H = n[i] * 44; for (let k = 0; k < n[i]; k++) { const y = 92 - H / 2 + k * 44 + 4; g.append(s('rect', { x, y, width: 90, height: 36, rx: 6, class: ['bxb', 'bxg', 'bxa'][i] }), txt(x + 45, y + 23, t('b' + i), 'm s'), line(x - 26, 92, x, y + 18, 'ln'), line(x + 90, y + 18, x + 116, 92, 'ln')); } g.append(txt(x + 45, 192, pct(p[i]), 'm s b')); if (i < 2) g.append(line(x + 116, 92, x + 124, 92, 'ln')); }); g.append(line(14, 92, 34, 92, 'ln'), line(476, 92, 480, 92, 'ln'));
      box.replaceChildren(h('div', { class: 'row' }, ...A.map((a, i) => h('span', { style: 'display:inline-flex;gap:4px;align-items:center;margin:2px 8px 2px 0' }, t('b' + i), btn('−', () => { u = true; if (n[i] > 1) n[i]--; draw(); }, 'sm'), btn('＋', () => { u = true; if (n[i] < 4) n[i]++; draw(); }, 'sm')))));
      view.replaceChildren(g, h('div', { class: 'reads' }, read(t('zentai'), pct(all)), read(t('nen'), down(t, all)), read(t('daisu'), t('dai', { n: tot }))), h('p', { class: 'msg' }, t(all >= .999 ? 's_ok' : tot === 3 ? 's0' : Math.min(...n) === 1 && Math.max(...n) >= 3 ? 's_katayori' : 's_mada')));
      if (u && all >= .999 && tot <= 7) api.done(0); if (u && Math.max(...n) === 4 && Math.min(...n) === 1) api.done(1);
    }
    el.append(box, view); draw();
  });

  /* 3. いっしょにこわれる原因 */
  window.CS.add('upshare', (el, t, api) => {
    let b = 0, k = 2, u = false; const p = .01, BS = [0, .1, 1, 5, 10, 20], view = h('div');
    const un = (n, q) => q * p + (1 - q * p) * (((1 - q) * p) / (1 - q * p)) ** n;
    function draw() {
      const q = BS[b] / 100, g = svg(480, 214, { 'data-fit': 1, 'aria-label': t('aria') }), Y = v => 24 + (-Math.log10(v) - 2) / 8 * 150, X = n => 40 + n * 72; for (const e of [2, 4, 6, 8, 10]) g.append(line(66, Y(10 ** -e), 466, Y(10 ** -e), 'ln dash'), txt(62, Y(10 ** -e) + 4, t('k' + e), 'e s'));
      const pl = r => [1, 2, 3, 4, 5].map((n, i) => (i ? 'L' : 'M') + X(n) + ',' + Y(un(n, r)).toFixed(1)).join(' '); g.append(path(pl(0), 'ln dash', { 'stroke-width': 2 }), path(pl(q), 'lna', { 'stroke-width': 3 }), s('circle', { cx: X(k), cy: Y(un(k, q)), r: 6, class: 'fr' })); for (let n = 1; n <= 5; n++) g.append(txt(X(n), 192, t('dai', { n }), 'm s')); g.append(txt(70, 14, t('tate'), 's'));
      const v = un(k, q), one = Math.round(1 / v); view.replaceChildren(g, h('div', { class: 'reads' }, read(t('zen'), t('bun', { n: one >= 1e8 ? t('oku', { n: Math.round(one / 1e8) }) : one >= 1e4 ? t('man', { n: Math.round(one / 1e4).toLocaleString('en-US') }) : one.toLocaleString('en-US') }))), h('p', { class: 'msg' }, t(q === 0 ? 's0' : k === 1 ? 's_ichi' : k >= 3 && un(k, q) > un(k - 1, q) * .8 ? 's_uchi' : 's_mid')));
      if (u && q === 0 && k >= 3) api.done(0); if (u && q >= .05 && k === 5) api.done(1);
    }
    el.append(slider(t('issho'), 0, BS.length - 1, 1, b, v => t('pc', { n: BS[v] }), v => { u = true; b = v; draw(); }).el, slider(t('kazu'), 1, 5, 1, k, v => t('dai', { n: v }), v => { u = true; k = v; draw(); }).el, view); draw();
  });
})();
