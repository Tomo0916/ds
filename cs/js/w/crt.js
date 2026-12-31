/* 講座「あまりだけで、数を決める」：中国剰余定理 */
(() => {
  const { add, h, s, svg, txt, line, slider, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('crtwheel', (el, t, api) => {
    let n = 7, set = '357', u = 0; const view = h('div'), D = new Set(), SETS = { 357: [3, 5, 7], 468: [4, 6, 8], '2 4': [2, 4] };
    el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('haguruma')), pick([['357', '3, 5, 7'], ['468', '4, 6, 8']], set, v => { set = v; u = 1; draw(); }).el), slider(t('kazu'), 0, 120, 1, 7, v => v, v => { n = +v; u = 1; draw(); }).el, view);
    function draw() {
      const M = SETS[set], R = M.map(m => n % m), L = M.reduce((a, b) => a * b / g(a, b), 1), hit = [];
      for (let k = 0; k <= 120; k++) if (M.every((m, i) => k % m === R[i])) hit.push(k);
      const g2 = svg(480, 190, { 'data-fit': 1, 'aria-label': t('aria') });
      M.forEach((m, i) => { const cx = 86 + i * 150, cy = 72, rr = 50; g2.append(s('circle', { cx, cy, r: rr, class: 'bx', style: 'fill:none;stroke:var(--line)' }), txt(cx, 150, t('wari', { n: m }), 'm s'), txt(cx, 170, t('amari', { n: R[i] }), 'm b')); for (let k = 0; k < m; k++) { const a = (k / m) * 6.28319 - 1.5708, x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr; g2.append(s('circle', { cx: x, cy: y, r: k === R[i] ? 9 : 5, class: k === R[i] ? 'fa' : 'fs', opacity: k === R[i] ? 1 : .4 }), txt(x, y + 4, k, 'm s' + (k === R[i] ? ' inv' : ''))); } });
      view.replaceChildren(g2, h('div', { class: 'read' }, rd(t('kumi'), R.join(', ')), rd(t('onaji'), hit.slice(0, 4).join(', ') + (hit.length > 4 ? ' …' : '')), rd(t('shuuki'), L)), msg(t(set === '468' ? 's_kasanaru' : hit.length > 1 ? 's_kurikaesu' : 's_hitotsu'))); view.dataset.v = [set, n, R.join(''), L, hit.length].join(); if (!u) return; if (set === '357' && n >= 105) api.done(0); if (set === '468') api.done(1); void D;
    }
    function g(a, b) { return b ? g(b, a % b) : a; }
    draw();
  });

  add('crtfind', (el, t, api) => {
    const R = [2, 3, 2], M = [3, 5, 7]; let step = 0, mode = 'sou', u = 0; const view = h('div'), D = new Set();
    el.append(h('div', { class: 'row' }, pick([['sou', t('sou')], ['kumi', t('kumi2')]], mode, v => { mode = v; step = 0; u = 1; draw(); }).el, btn(t('susumu'), () => { step++; u = 1; draw(); }), btn(t('modosu'), () => { step = 0; u = 1; draw(); })), view);
    function draw() {
      const g = svg(480, 170, { 'data-fit': 1, 'aria-label': t('aria') }); let ans = -1, tried = 0, cur = 0, mod = 1, log = [];
      if (mode === 'sou') { for (let k = 0; k <= 104 && tried <= step; k++) { tried++; if (M.every((m, i) => k % m === R[i])) { ans = k; break; } cur = k; } log = [t('l_sou', { n: Math.min(step, 104), a: cur })]; }
      else { /* 1つずつ、条件を足していく */ cur = R[0]; mod = M[0]; const steps = [[cur, mod]]; for (let i = 1; i < 3 && i <= step; i++) { while (cur % M[i] !== R[i]) cur += mod; mod *= M[i]; steps.push([cur, mod]); } if (step >= 2) ans = cur; log = steps.map(([c, m], i) => t('l_kumi', { i: i + 1, c, m })); }
      const W = 420 / 105; for (let k = 0; k <= 104; k++) { const ok = M.every((m, i) => k % m === R[i]), seen = mode === 'sou' ? k < tried : k <= cur; g.append(s('rect', { x: 30 + k * W, y: 30, width: W - .3, height: 26, class: ok ? 'fg' : seen ? 'fb' : 'fs', opacity: ok ? .9 : seen ? .35 : .12 })); }
      g.append(txt(30, 24, '0', 's'), txt(450, 24, '104', 'e s')); log.forEach((s2, i) => g.append(txt(30, 78 + i * 22, s2, 's mono')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('shirabeta'), mode === 'sou' ? t('ko', { n: Math.min(step + 1, 105) }) : t('ko', { n: Math.min(step + 1, 3) })), rd(t('kotae'), ans < 0 ? '—' : ans, ans >= 0 ? 'ok' : '')), msg(t(ans >= 0 ? (mode === 'sou' ? 's_sou_ok' : 's_kumi_ok') : mode === 'sou' ? 's_sou' : 's_kumi'))); view.dataset.v = [mode, step, ans].join(); if (!u) return; if (mode === 'sou' && ans >= 0) api.done(0); if (mode === 'kumi' && ans >= 0) api.done(1); void D;
    }
    draw();
  });

  /* 3. 大きな数の計算を、小分けにする */
  add('crtsplit', (el, t, api) => {
    let k = 3, u = 0; const view = h('div'), P = [97, 89, 83, 79, 73, 71], A = 1234, B = 5678;
    el.append(slider(t('tsukau'), 1, 6, 1, 3, v => t('ko', { n: v }), v => { k = +v; u = 1; draw(); }).el, view);
    function draw() {
      const M = P.slice(0, k), prod = M.reduce((a, b) => a * b, 1), real = A * B, ok = prod > real;
      const g = svg(480, 150, { 'data-fit': 1, 'aria-label': t('aria') }); M.forEach((m, i) => { const x = 16 + i * 76; g.append(s('rect', { x, y: 24, width: 66, height: 52, rx: 6, class: 'bxb' }), txt(x + 33, 44, t('wari', { n: m }), 'm s'), txt(x + 33, 66, (A % m) + '×' + (B % m) + '', 'm s'), txt(x + 33, 92, '→ ' + (A % m) * (B % m) % m, 'm s b')); });
      const X = v => 24 + Math.min(1, Math.max(0, (Math.log10(Math.max(10, v)) - 1) / 7)) * 430; g.append(line(24, 126, 460, 126, 'ln'), s('circle', { cx: X(real), cy: 126, r: 7, class: 'fa' }), txt(X(real), 150, t('kotae2'), 'm s'), s('circle', { cx: X(prod), cy: 126, r: 7, class: ok ? 'fg' : 'fr' }), txt(X(prod), 112, t('habaa'), 'm s'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('hyougen'), prod.toExponential(1), ok ? 'ok' : 'bad'), rd(t('hontou'), real.toExponential(1)), rd(t('kekka'), t(ok ? 'modoseru' : 'muri'), ok ? 'ok' : 'bad')), msg(t(ok ? 's_ok' : 's_tarinai'))); view.dataset.v = [k, prod, ok].join(); if (!u) return; if (!ok) D1.add(1); if (ok) D1.add(2); if (D1.size === 2) api.done(0);
    }
    const D1 = new Set();
    draw();
  });
})();
