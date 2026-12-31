/* 講座「1台こわれても、消えない」：RAID */
(() => {
  const { add, h, s, svg, txt, line, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, m);

  /* 1. ならべ方：4台・データ8個。こわしてみる */
  const LAY = {
    r0: d => [[0, 4], [1, 5], [2, 6], [3, 7]], r1: d => [[0, 2], [0, 2], [1, 3], [1, 3]], r5: d => [[0, 3, 'P'], [1, 'P', 6], ['P', 4, 7], [2, 5, 8]], r6: d => [[0, 'P', 'Q'], [1, 'Q', 4], ['P', 2, 5], ['Q', 3, 'P']]
  };
  /* その並べ方で、こわれた台の集まりから元にもどせるか */
  const okay = (k, X) => k === 'r0' ? !X.length : k === 'r1' ? !((X.includes(0) && X.includes(1)) || (X.includes(2) && X.includes(3))) : X.length <= (k === 'r5' ? 1 : 2), CAP = { r0: 100, r1: 50, r5: 75, r6: 50 };
  add('raidlay', (el, t, api) => {
    let k = 'r0', X = [], u = 0; const D = new Set(), view = h('div'); el.append(h('div', { class: 'row' }, pick(['r0', 'r1', 'r5', 'r6'].map(z => [z, t(z)]), k, v => { k = v; X = []; u = 1; draw(); }).el), view);
    function draw() {
      const L = LAY[k](), ok = okay(k, X), g = svg(480, 176, { 'data-fit': 1, 'aria-label': t('aria') }); L.forEach((c, i) => { const x = 22 + i * 114, dead = X.includes(i); g.append(s('rect', { x, y: 24, width: 94, height: 120, rx: 8, class: dead ? 'bxr' : 'bx' }), txt(x + 47, 16, t('dai', { n: i + 1 }), 'm s')); c.forEach((b, j) => { const p = typeof b === 'string'; g.append(s('rect', { x: x + 9, y: 32 + j * 36, width: 76, height: 30, rx: 5, class: dead ? 'fs' : p ? 'fa' : 'fb', opacity: dead ? .25 : p ? .55 : .32 }), txt(x + 47, 52 + j * 36, dead ? '×' : p ? (b === 'P' ? t('yobi') : t('yobi2')) : t('chu', { n: 'ABCDEFGHI'[b] }), 'm s')); }); });
      view.replaceChildren(g, h('div', { class: 'row' }, ...[0, 1, 2, 3].map(i => { const b = btn(t(X.includes(i) ? 'naosu' : 'kowasu', { n: i + 1 }), () => { X = X.includes(i) ? X.filter(q => q !== i) : [...X, i]; u = 1; draw(); }); return b; })), h('div', { class: 'read' }, rd(t('tsukaeru'), CAP[k] + '%'), rd(t('data'), t(ok ? 'buji' : 'kieta'), ok ? 'ok' : 'bad')), msg(!X.length ? t('s_' + k) : t(ok ? 's_modoru' : 's_kieta', { n: X.length }))); view.dataset.v = [k, X.join(''), ok].join(); if (!u) return; if (X.length === 1 && ok) D.add('1' + k); if (['1r1', '1r5', '1r6'].every(z => D.has(z))) api.done(0); if (k === 'r1' && X.length === 2) D.add(ok ? 'y' : 'n'); if (D.has('y') && D.has('n')) api.done(1);
    }
    draw();
  });

  /* 2. 小さな書きこみ：4台。1回の書きこみ＝古い中身を読む・古い予備を読む・書く・書く。台ごとの待ち行列 */
  add('raidsmall', (el, t, api) => {
    let k = 'r4', u = 0; const seen = new Set(), view = h('div'), J = (() => { const r = rng(12); return Array.from({ length: 12 }, () => { const row = Math.floor(r() * 4), c = Math.floor(r() * 3); return [row, c]; }); })(); el.append(h('div', { class: 'row' }, pick([['r4', t('hitotsu')], ['r5', t('mawasu')]], k, v => { k = v; u = 1; draw(); }).el), view);
    function draw() {
      const free = [0, 0, 0, 0], g = svg(480, 172, { 'data-fit': 1, 'aria-label': t('aria') }), W = 15; const busy = [0, 0, 0, 0], R = []; J.forEach(([row, c], i) => { const p = k === 'r4' ? 3 : (3 - row + 4) % 4, d = [0, 1, 2, 3].filter(q => q !== p)[c], st = Math.max(free[d], free[p]); [d, p].forEach((q, z) => { R.push([q, st, i, z]); free[q] = st + 2; busy[q] += 2; }); }); const T = Math.max(...free); for (let q = 0; q < 4; q++) g.append(txt(6, 36 + q * 36, t('dai', { n: q + 1 }), 's'), line(56, 47 + q * 36, 474, 47 + q * 36, 'ln')); R.forEach(([q, st, i, z]) => { const x = 58 + st * W * 1.12; g.append(s('rect', { x, y: 18 + q * 36, width: W * 1.12 * 2 - 2, height: 27, rx: 3, class: z ? 'fa' : 'fb', opacity: z ? .55 : .35 }), txt(x + W * 1.12 - 1, 36 + q * 36, i + 1, 'm s')); }); g.append(txt(58, 166, t('jikan'), 's'), line(58 + T * W * 1.12, 12, 58 + T * W * 1.12, 154, 'lnr'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('owari'), t('mr', { n: T }), k === 'r4' ? 'bad' : 'ok'), rd(t('isogashi'), busy.map(b => Math.round(b / T * 100) + '%').join(' / '))), msg(t('s_' + k))); view.dataset.v = [k, T, busy.join('/')].join(); if (!u) return; seen.add(k); if (seen.has('r5')) api.done(0);
    }
    draw();
  });

  /* 3. 作り直しの間に。1年の故障率2%、読めない場所にあたる割合は別 */
  add('raidrebuild', (el, t, api) => {
    let n = 12, tb = 20, sp = 100, k = 5, u = 0; const view = h('div'), row = (a, b) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, a), b); el.append(row(t('yobi'), pick([[5, t('y1')], [6, t('y2')]], 5, v => { k = +v; u = 1; draw(); }).el), slider(t('dai'), 4, 24, 1, n, v => t('dain', { n: v }), v => { n = +v; u = 1; draw(); }).el, slider(t('ooki'), 1, 30, 1, tb, v => t('tb', { n: v }), v => { tb = +v; u = 1; draw(); }).el, slider(t('hayasa'), 20, 250, 10, sp, v => t('mbs', { n: v }), v => { sp = +v; u = 1; draw(); }).el, view); const f = p => p >= 1 ? p.toFixed(1) : p >= .01 ? p.toFixed(2) : p.toFixed(4);
    function draw() {
      /* こわれた後は、いつもの10倍こわれやすい（同じ時に買い、いっせいに働かせる）と見て計算 */
      const hr = tb * 1e6 / sp / 3600, lam = .02 / 8766 * 10, q = 1 - Math.exp(-lam * hr), m = n - 1; let p0 = Math.pow(1 - q, m), p1 = m * q * Math.pow(1 - q, m - 1), bad = (k === 5 ? 1 - p0 : 1 - p0 - p1) * 100, use = (n - (k === 5 ? 1 : 2)) / n * 100; const g = svg(480, 92, { 'data-fit': 1, 'aria-label': t('aria') }), X = v => 36 + (Math.log10(Math.max(1e-4, v)) + 4) / 6 * 424; g.append(line(36, 50, 460, 50, 'ln')); [-4, -2, 0, 1, 2].forEach(e => g.append(line(X(10 ** e), 45, X(10 ** e), 55, 'ln'), txt(X(10 ** e), 74, (e < 0 ? (10 ** e).toFixed(-e) : 10 ** e) + '%', e === 2 ? 'e s' : 'm s'))); g.append(s('rect', { x: X(1), y: 38, width: X(100) - X(1), height: 24, class: 'fr', opacity: .16 }), s('circle', { cx: X(bad), cy: 50, r: 9, class: bad > 1 ? 'fr' : 'fg' }), txt(X(bad), 28, f(bad) + '%', bad > 30 ? 'e b' : 'm b'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('jikan'), hr < 48 ? t('jh', { n: hr.toFixed(0) }) : t('nichi', { n: (hr / 24).toFixed(1) })), rd(t('kieru'), f(bad) + '%', bad > 1 ? 'bad' : 'ok'), rd(t('tsukaeru'), use.toFixed(0) + '%')), msg(t(k === 6 ? 's_2' : bad > 1 ? 's_abunai' : 's_1'))); view.dataset.v = [k, n, tb, sp, hr.toFixed(1), f(bad)].join(); if (!u) return; if (k === 5 && bad < .5 && tb <= 10) api.done(0); if (k === 6 && bad < .1 && use >= 85) api.done(1);
    }
    draw();
  });
})();
