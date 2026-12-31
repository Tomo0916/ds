/* 技術の紹介「ぬすみ見ると、こわれる鍵」：量子鍵配送 */
(() => {
  const { add, h, s, svg, txt, line, path, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.8em' }, m);
  const BAS = ['+', '×'];
  add('qkbb84', (el, t, api) => {
    let n = 12, eve = 0, sd = 2, u = 0; const view = h('div'), D = new Set();
    el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('nusumi')), pick([['0', t('inai')], ['1', t('iru')]], '0', v => { eve = +v; u = 1; draw(); }).el), slider(t('kazu'), 8, 60, 4, 12, v => t('ko', { n: v }), v => { n = +v; u = 1; draw(); }).el, h('div', { class: 'row' }, btn(t('mou'), () => { sd++; u = 1; draw(); })), view);
    function draw() {
      const r = rng(sd * 131 + n + eve * 7), R = [];
      for (let i = 0; i < n; i++) {
        const ab = r() < .5 ? 0 : 1, bit = r() < .5 ? 0 : 1, bb = r() < .5 ? 0 : 1;
        let got = bit, eb = -1;
        if (eve) { eb = r() < .5 ? 0 : 1; const ebit = eb === ab ? bit : (r() < .5 ? 0 : 1); got = bb === eb ? ebit : (r() < .5 ? 0 : 1); }
        else if (bb !== ab) got = r() < .5 ? 0 : 1;
        R.push([ab, bit, bb, got, eb]);
      }
      const keep = R.filter(q => q[0] === q[2]), err = keep.filter(q => q[1] !== q[3]).length, qber = keep.length ? err / keep.length * 100 : 0;
      const g = svg(480, 150, { 'data-fit': 1, 'aria-label': t('aria') }), X = i => 18 + i * (444 / n), W = Math.min(26, 420 / n);
      R.forEach(([ab, bit, bb, got, eb], i) => {
        const on = ab === bb, bad = on && bit !== got;
        g.append(txt(X(i) + W / 2, 20, BAS[ab], 'm s'), txt(X(i) + W / 2, 40, bit, 'm s mono'), txt(X(i) + W / 2, 92, BAS[bb], 'm s'), txt(X(i) + W / 2, 112, got, 'm s mono ' + (bad ? 'r' : '')), s('rect', { x: X(i), y: 48, width: W, height: 36, rx: 3, class: on ? (bad ? 'fr' : 'fg') : 'fs', opacity: on ? .5 : .18 }));
        if (eve) g.append(txt(X(i) + W / 2, 70, BAS[eb], 'm s'));
      });
      g.append(txt(8, 20, t('a'), 's'), txt(8, 112, t('b'), 's'), txt(8, 70, eve ? t('e') : '', 's r'), txt(18, 142, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('nokotta'), t('ko', { n: keep.length })), rd(t('chigai'), qber.toFixed(0) + '%', qber > 10 ? 'bad' : 'ok')), msg(t(eve ? (qber > 10 ? 's_bare' : 's_unyoku') : 's_nashi'))); view.dataset.v = [n, eve, keep.length, qber.toFixed(0)].join(); if (!u) return; if (!eve && qber < 1) api.done(0); if (eve && qber > 10 && n >= 24) api.done(1); void D;
    }
    draw();
  });

  /* 2. どこまで届くか */
  add('qkreach', (el, t, api) => {
    let km = 100, mode = 'fiber', u = 0; const view = h('div'), D = new Set();
    el.append(h('div', { class: 'row' }, pick([['fiber', t('hikari')], ['sat', t('eisei')]], mode, v => { mode = v; u = 1; draw(); }).el), slider(t('kyori'), 50, 1200, 50, 100, v => t('km', { n: v }), v => { km = +v; u = 1; draw(); }).el, view);
    const rate = (m, d) => m === 'fiber' ? Math.pow(10, 6.97 - .0095 * d) : (d < 200 ? 0 : Math.pow(10, 4.469 - 1.128 * (d / 1000) ** 2));
    function draw() {
      const v = rate(mode, km), g = svg(480, 160, { 'data-fit': 1, 'aria-label': t('aria') }), X = d => 36 + (d - 50) / 1150 * 420, Y = q => 120 - (Math.log10(Math.max(1e-4, q)) + 4) / 10 * 104;
      ['fiber', 'sat'].forEach(m => { let p = ''; for (let d = 50; d <= 1200; d += 10) { const q = rate(m, d); if (q <= 0) continue; p += (p ? 'L' : 'M') + X(d).toFixed(1) + ' ' + Y(q).toFixed(1); } g.append(path(p, m === mode ? 'lnb' : 'ln', { style: 'fill:none;stroke-width:' + (m === mode ? 2.5 : 1.2) + ';opacity:' + (m === mode ? 1 : .45) })); });
      [[1e6, '1M'], [1e3, '1k'], [1, '1'], [1e-3, '0.001']].forEach(([q, lb]) => g.append(line(36, Y(q), 456, Y(q), 'dash', { opacity: .3 }), txt(32, Y(q) + 4, lb, 'e s')));
      g.append(line(36, 120, 456, 120, 'ln'), txt(36, 142, '50', 'm s'), txt(456, 142, '1200 km', 'e s'), v > 0 ? s('circle', { cx: X(km), cy: Y(v), r: 7, class: 'fa' }) : txt(X(km), 60, t('todokanai'), 'm s r'), txt(460, 18, t('tate'), 'e s'));
      const sec = v > 0 ? 256 / v : Infinity;
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('hayasa'), v <= 0 ? t('zero') : v > 1 ? t('bps', { n: Math.round(v).toLocaleString('en-US') }) : v.toFixed(4), v > 1 ? 'ok' : 'bad'), rd(t('kagi256'), !isFinite(sec) ? '—' : sec < 1 ? t('sugu') : sec < 3600 ? t('byou', { n: Math.round(sec) }) : t('jikan', { n: Math.round(sec / 3600) }), sec < 60 ? 'ok' : 'bad')), msg(t(mode === 'sat' ? (v > 0 ? 's_eisei' : 's_mienai') : km > 600 ? 's_tooi' : 's_hikari'))); view.dataset.v = [mode, km, v.toExponential(1)].join(); if (!u) return; if (mode === 'fiber' && km >= 800) api.done(0); if (mode === 'sat' && v > 0) api.done(1); void D;
    }
    draw();
  });

  /* 3. 何ビット調べれば、安心できるか */
  add('qksure', (el, t, api) => {
    let m = 50, p = 5, u = 0; const view = h('div'), D = new Set();
    el.append(slider(t('shiraberu'), 20, 2000, 20, 50, v => t('ko', { n: v }), v => { m = +v; u = 1; draw(); }).el, slider(t('nusumu'), 0, 100, 5, 5, v => v + '%', v => { p = +v; u = 1; draw(); }).el, view);
    function draw() {
      /* ぬすみ見た割合 p なら、ちがいが出る確率は p×0.25。m個しらべて、1つも出ない確率 */
      const q = p / 100 * .25, miss = Math.pow(1 - q, m), g = svg(480, 120, { 'data-fit': 1, 'aria-label': t('aria') }), X = v => 30 + (Math.log10(Math.max(1e-12, v)) + 12) / 12 * 430;
      g.append(line(30, 70, 460, 70, 'ln')); [-9, -6, -3, 0].forEach(e => g.append(line(X(10 ** e), 64, X(10 ** e), 76, 'ln'), txt(X(10 ** e), 92, e ? '10^' + e : '1', 'm s')));
      g.append(s('rect', { x: X(1e-12), y: 42, width: X(1e-9) - X(1e-12), height: 22, class: 'fg', opacity: .2 }), txt(X(3e-11), 36, t('anshin'), 'm s'), s('circle', { cx: X(miss), cy: 70, r: 8, class: miss < 1e-9 ? 'fg' : 'fr' }), txt(30, 20, t('midashi'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('minogasu'), miss < 1e-4 ? miss.toExponential(1) : (miss * 100).toFixed(1) + '%', miss < 1e-9 ? 'ok' : 'bad')), msg(t(p === 0 ? 's_inai' : miss < 1e-9 ? 's_anshin' : miss > .05 ? 's_abunai' : 's_mada'))); view.dataset.v = [m, p, miss.toExponential(1)].join(); if (!u) return; if (p > 0 && p <= 10 && miss < 1e-9) api.done(0); if (p >= 5 && m <= 60 && miss > .05) api.done(1); void D;
    }
    draw();
  });
})();
