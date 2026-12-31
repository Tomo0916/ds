/* 講座「AIの『正解』は、だれが決めたのか」 */
(() => {
  const { add, h, s, svg, txt, line, path, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, m);

  add('lbself', (el, t, api) => {
    /* 角の丸みが8段階の形を、2回ずつ、ばらばらの順に見せる。丸か、四角か */
    const L = 8, r = rng(31), rad = i => 6 + i * 6.3; let round = 0, ord = [], k = 0, A = [], keep = []; const view = h('div'); el.append(view);
    const mix = () => { do { ord = [...Array(L * 2)].map((_, i) => i % L); for (let i = 15; i > 0; i--) { const j = r() * (i + 1) | 0; [ord[i], ord[j]] = [ord[j], ord[i]]; } } while (ord.some((v, i) => i && v === ord[i - 1])); k = 0; A = [...Array(L)].map(() => []); };
    mix();
    const ans = v => { A[ord[k]].push(v); k++; if (k === 16) { keep[round] = A; api.done(round); } draw(); };
    const shape = (g, x, y, q, i, c) => g.append(s('rect', { x: x - q, y: y - q, width: q * 2, height: q * 2, rx: rad(i) / 50 * q, class: c }));
    function draw() {
      const g = svg(480, 214, { 'data-fit': 1, 'aria-label': t('aria') });
      if (k < 16) {
        shape(g, 240, 108, 74, ord[k], 'bxb'); g.append(txt(476, 24, (k + 1) + ' / 16', 'e s'));
        if (round) { const x = 166, y = 34, q = 37; g.append(path(`M${x + q} ${y - 14}V${y + q}H${x - 14}`, 'lna dash'), txt(8, 24, t('rule'), 's')); }
        view.replaceChildren(g, h('div', { class: 'row' }, btn(t('maru'), () => ans(1)), btn(t('shikaku'), () => ans(0))), msg(t(round ? 's_go2' : 's_go'))); view.dataset.v = 'q' + k; return;
      }
      const same = A.filter(a => a[0] === a[1]).length;
      A.forEach((a, i) => { const x = 82 + i * 54; shape(g, x, 30, 21, i, a[0] === a[1] ? 'bxb' : 'bxr'); a.forEach((v, j) => g.append(txt(x, 82 + j * 26, t(v ? 'maru' : 'shikaku'), 'm s' + (a[0] === a[1] ? '' : ' b')))); });
      [t('k1'), t('k2'), t('ta'), t('tb')].forEach((v, j) => g.append(txt(4, 82 + j * 26 + (j > 1 ? 12 : 0), v, 's')));
      g.append(line(4, 119, 476, 119, 'ln'));
      const other = round ? [4, 4] : [2, 6]; other.forEach((th, j) => { for (let i = 0; i < L; i++) g.append(txt(82 + i * 54, 146 + j * 26, t(i >= th ? 'maru' : 'shikaku'), 'm s')); });
      const f = keep[0] && round ? keep[0].filter(a => a[0] === a[1]).length : 0, ab = L - Math.abs(other[0] - other[1]);
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('jibun'), t('of', { n: same })), rd(t('hito'), t('of', { n: ab }))), msg(t(round ? 's_e2' : same === L ? 's_e1a' : 's_e1b')), h('div', { class: 'row' }, btn(t(round ? 'mata' : 'tsugi'), () => { round = 1; mix(); draw(); }))); view.dataset.v = [round, same].join();
    }
    draw();
  });

  add('lbkappa', (el, t, api) => {
    let p = 30, c = 80; const view = h('div'); el.append(h('div', { class: 'row' }, slider(t('ari'), 5, 50, 5, p, v => t('pc', { n: v }), v => { p = +v; draw(1); }).el, slider(t('mite'), 0, 100, 5, c, v => t('pc', { n: v }), v => { c = +v; draw(1); }).el), view);
    function draw(u) {
      const q = p / 100, m = (c / 100) ** 2, pe = q * q + (1 - q) * (1 - q), po = m + (1 - m) * pe, N = [[m * q + (1 - m) * q * q, (1 - m) * q * (1 - q)], [(1 - m) * q * (1 - q), m * (1 - q) + (1 - m) * (1 - q) ** 2]];
      const g = svg(480, 232, { 'data-fit': 1, 'aria-label': t('aria') }); [0, 1].forEach(i => { g.append(txt(126 + i * 74, 22, t(i ? 'nasi' : 'aru'), 'm s'), txt(78, 74 + i * 74, t(i ? 'nasi' : 'aru'), 'e s')); [0, 1].forEach(j => g.append(s('rect', { x: 91 + j * 74, y: 34 + i * 74, width: 70, height: 70, rx: 9, class: i === j ? 'bxb' : 'bxr' }), txt(126 + j * 74, 75 + i * 74, Math.round(N[i][j] * 1000), 'm b'))); });
      g.append(txt(163, 206, t('yoko'), 'm s'), txt(4, 40, t('tate'), 's'));
      const X = 262, W = 210, bar = (y, k, seg) => { g.append(txt(X, y - 7, k, 's'), s('rect', { x: X, y, width: W, height: 24, rx: 5, class: 'bx' })); seg.forEach(([a, b, cl]) => b > a && g.append(s('rect', { x: X + a * W, y, width: (b - a) * W, height: 24, class: cl }))); };
      bar(58, t('b1'), [[0, pe, 'fs'], [pe, po, 'fg']]); g.append(txt(X, 98, t('guz'), 's'), txt(X + W, 98, t('jit'), 'e s')); bar(148, t('b2'), [[0, m, 'fg']]);
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('itti'), (po * 100).toFixed(0) + '%'), rd(t('guzen'), (pe * 100).toFixed(0) + '%'), rd(t('kappa'), m.toFixed(2), m >= .8 ? 'ok' : m < .4 ? 'bad' : '')), msg(t(m < .2 && po >= .85 ? 's_uso' : m >= .8 ? 's_ok' : m < .4 ? 's_low' : 's_mid'))); view.dataset.v = [po.toFixed(2), m.toFixed(2)].join();
      if (!u) return; if (po >= .9 && m <= .1) api.done(0); if (m >= .8) api.done(1);
    }
    draw();
  });

  add('lbvote', (el, t, api) => {
    let q = 70, n = 1, z = 0; const view = h('div'), C = (a, b) => { let v = 1; for (let i = 0; i < b; i++) v = v * (a - i) / (i + 1); return v; }, maj = (p, k) => { let v = 0; for (let i = (k + 1) / 2; i <= k; i++) v += C(k, i) * p ** i * (1 - p) ** (k - i); return v; };
    el.append(h('div', { class: 'row' }, slider(t('hitori'), 40, 95, 5, q, v => t('pc', { n: v }), v => { q = +v; draw(1); }).el, slider(t('nin'), 1, 21, 2, n, v => t('ri', { n: v }), v => { n = +v; draw(1); }).el, slider(t('onaji'), 0, 30, 5, z, v => t('pc', { n: v }), v => { z = +v; draw(1); }).el), view);
    /* z: みんなが同じ誤解をする問題の割合。そこでは多数決も必ずまちがえる。残りの問題で、1人の正しさがqになる */
    const f = k => (1 - z / 100) * maj(q / 100, k);
    function draw(u) {
      const g = svg(480, 236, { 'data-fit': 1, 'aria-label': t('aria') }), X = k => 56 + (k - 1) * 20, Y = v => 200 - (v - .2) * 230; [.2, .4, .6, .8, 1].forEach(v => g.append(line(50, Y(v), 470, Y(v), 'ln'), txt(44, Y(v) + 5, Math.round(v * 100) + '%', 'e s'))); if (z) g.append(line(50, Y(1 - z / 100), 470, Y(1 - z / 100), 'lnr dash'), txt(468, Y(1 - z / 100) - 5, t('ten'), 'e s'));
      let d = ''; for (let k = 1; k <= 21; k += 2) { d += (d ? 'L' : 'M') + X(k) + ' ' + Y(f(k)); } g.append(path(d, 'lnb')); for (let k = 1; k <= 21; k += 2) g.append(s('circle', { cx: X(k), cy: Y(f(k)), r: k === n ? 8 : 4, class: k === n ? 'fa' : 'fb' })); [1, 5, 9, 13, 17, 21].forEach(k => g.append(txt(X(k), 226, t('ri', { n: k }), 'm s')));
      const a = f(n); view.replaceChildren(g, h('div', { class: 'read' }, rd(t('tada'), (a * 100).toFixed(1) + '%', a >= .9495 ? 'ok' : ''), rd(t('hiyo'), t('bai', { n }))), msg(t(q < 50 && n > 1 ? 's_waru' : z && n >= 5 ? 's_kabe' : a >= .9495 ? 's_ok' : n === 1 ? 's_1' : q === 50 ? 's_50' : 's_mid'))); view.dataset.v = [a.toFixed(3)].join();
      if (!u) return; if (q === 70 && !z && a >= .9495) api.done(0); if (z >= 10 && n >= 15 && q >= 70) api.done(1);
    }
    draw();
  });

  add('lbfix', (el, t, api) => {
    /* 24枚。形が本当の中身、下が「正解」として書かれた名前。3枚は書きまちがい */
    const T = [0, 1, 2, 2, 0, 1, 1, 0, 2, 0, 1, 2, 0, 0, 1, 2, 1, 2, 0, 2, 1, 0, 1, 2], W = { 5: 2, 14: 0, 19: 1 }, a = [...T], b = [...T], lab = T.map((v, i) => W[i] ?? v), nm = i => t('n' + i); a[3] = 0; a[17] = 1; b[1] = 0; b[8] = 1; b[22] = 2; Object.keys(W).forEach(i => { b[i] = W[i]; });
    let cur = -1, bad = 0; const view = h('div'); el.append(view); const sc = m => lab.filter((v, i) => v === m[i]).length;
    const hit = i => { cur = i; if (lab[i] !== T[i]) { lab[i] = T[i]; bad = 0; } else bad = 1; draw(1); };
    function draw(u) {
      const g = svg(480, 268, { 'data-fit': 1, 'aria-label': t('aria') }); T.forEach((v, i) => { const x = 4 + i % 8 * 59.4, y = 4 + (i / 8 | 0) * 88, fx = i in W && lab[i] === T[i], c = s('g', { style: 'cursor:pointer', tabindex: 0, role: 'button', 'aria-label': t('mai', { n: i + 1, a: nm(v), b: nm(lab[i]) }) }); c.append(s('rect', { x, y, width: 55, height: 82, rx: 8, class: fx ? 'bxg' : 'bx' })); const X = x + 27.5, Y = y + 29; c.append(v === 0 ? s('circle', { cx: X, cy: Y, r: 16, class: 'fb' }) : v === 1 ? path(`M${X} ${Y - 18}L${X + 19} ${Y + 15}H${X - 19}Z`, 'fb') : s('rect', { x: X - 15, y: Y - 15, width: 30, height: 30, class: 'fb' })); c.append(txt(X, y + 70, nm(lab[i]), 'm s' + (fx ? ' b' : ''))); c.addEventListener('click', () => hit(i)); c.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); hit(i); } }); g.append(c); });
      const left = lab.filter((v, i) => v !== T[i]).length, A = sc(a), B = sc(b); view.replaceChildren(g, h('div', { class: 'read' }, rd(t('ma'), t('of', { n: A }), A > B ? 'ok' : ''), rd(t('mb'), t('of', { n: B }), B > A ? 'ok' : ''), rd(t('naosi'), t('mai3', { n: 3 - left }))), msg(t(!left ? 's_end' : bad ? 's_no' : left < 3 ? 's_mid' : 's0'))); view.dataset.v = [A, B, left].join(); if (u && !left) api.done(0);
    }
    draw();
  });
})();
