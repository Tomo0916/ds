/* 技術紹介「どの問題を、次に出すか」 */
(() => {
  const { add, h, svg, txt, box, line, path, btn, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);
  const LO = -3, HI = 3, N = 121, ST = (HI - LO) / (N - 1);
  const grid = Array.from({ length: N }, (_, i) => LO + i * ST);
  const A = 1.7, P = (th, b) => 1 / (1 + Math.exp(-A * (th - b)));

  add('susumeru', (el, t, api) => {
    let post = null, hist = [], u = 0; const view = h('div');
    const reset = () => { const s = grid.map(x => Math.exp(-x * x / 2)); const z = s.reduce((a, b2) => a + b2, 0); post = s.map(x => x / z); hist = []; };
    reset();
    const stat = () => { const m = grid.reduce((a, x, i) => a + x * post[i], 0);
      const v = grid.reduce((a, x, i) => a + (x - m) * (x - m) * post[i], 0); return [m, Math.sqrt(v)]; };
    const ans = ok => { const [m] = stat(); const b = Math.round(m * 10) / 10;
      const L = grid.map(x => { const p = P(x, b); return ok ? p : 1 - p; });
      const np = post.map((q, i) => q * L[i]); const z = np.reduce((a, b2) => a + b2, 0);
      post = np.map(q => q / z); hist.push([b, ok]); u = 1; draw(); };
    el.append(h('div', { class: 'row' }, btn(t('seikai'), () => ans(true)), btn(t('fuseikai'), () => ans(false)),
      btn(t('hajime'), () => { reset(); u = 1; draw(); })), view);
    function draw() {
      const [m, sd] = stat(), nb = Math.round(m * 10) / 10;
      const g = svg(480, 206, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 20, t('jiku'), 's'));
      const X = 40, W = 400, Y = 34, H = 70, px = x => X + W * (x - LO) / (HI - LO);
      const mx = Math.max(...post);
      let d = `M ${px(LO)} ${Y + H}`;
      grid.forEach((x, i) => { d += ` L ${px(x).toFixed(1)} ${(Y + H - H * post[i] / mx).toFixed(1)}`; });
      g.append(path(d, 'lna'), line(X, Y + H, X + W, Y + H, 'ln'));
      [-3, -2, -1, 0, 1, 2, 3].forEach(v => g.append(txt(px(v), Y + H + 16, String(v), 'm s g')));
      g.append(line(px(m), Y, px(m), Y + H, 'lnb'));
      g.append(txt(20, 140, t('suitei') + '：' + m.toFixed(2) + '　' + t('haba') + '：± ' + sd.toFixed(2), 's ac'));
      g.append(txt(20, 164, t('tsugi') + '：' + t('muzukashisa') + ' ' + nb.toFixed(1), 's'));
      const r = hist.slice(-12).map(x => x[1] ? '○' : '×').join(' ');
      g.append(txt(20, 186, t('rireki') + '：' + (r || t('mada')), 's g'));
      g.append(txt(20, 204, t(hist.length >= 8 ? 'h_semaku' : hist.length ? 'h_ugoku' : 'h_hajime'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('suitei'), m.toFixed(2)), rd(t('haba'), '± ' + sd.toFixed(2), sd < 0.5 ? 'ok' : '')),
        msg(t(hist.length === 0 ? 's_hajime' : sd < 0.5 ? 's_semai' : 's_tochuu')));
      view.dataset.v = [hist.length, m.toFixed(2), sd.toFixed(2)].join(); if (!u) return;
      if (hist.length >= 1) api.done(0); if (sd < 0.5) api.done(1);
    }
    draw();
  });

  add('jouhou', (el, t, api) => {
    let d = 0, u = 0; const view = h('div');
    el.append(slider(t('sa'), -30, 30, 1, 0, v => (v / 10).toFixed(1), v => { d = v / 10; u = 1; draw(); }).el, view);
    function draw() {
      const p = P(d, 0), I = A * A * p * (1 - p), best = Math.abs(d) < 0.3;
      const g = svg(480, 196, { 'data-fit': 1, 'aria-label': t('aria2') });
      g.append(txt(20, 20, t('jiku2'), 's'));
      const X = 40, W = 400, Y = 36, H = 80, px = x => X + W * (x + 3) / 6;
      let dd = '';
      for (let i = 0; i <= 120; i++) { const x = -3 + i * 0.05, q = P(x, 0), v = A * A * q * (1 - q);
        dd += (i ? ' L ' : 'M ') + px(x).toFixed(1) + ' ' + (Y + H - H * v / (A * A * 0.25)).toFixed(1); }
      g.append(path(dd, 'lna'), line(X, Y + H, X + W, Y + H, 'ln'));
      [-3, -2, -1, 0, 1, 2, 3].forEach(v => g.append(txt(px(v), Y + H + 16, String(v), 'm s g')));
      g.append(line(px(d), Y, px(d), Y + H, 'lnb'), box(px(d) - 3, Y + H - 3 - H * I / (A * A * 0.25), 6, 6, 'bxa', 3));
      g.append(txt(20, 146, t('seitou') + '：' + Math.round(p * 100) + '%　' + t('jou') + '：' + I.toFixed(3), 's' + (best ? ' ac' : '')),
        txt(20, 170, t(best ? 'h_best' : p > 0.5 ? 'h_yasashii' : 'h_muzukashii'), 's' + (best ? ' ac' : ' r')),
        txt(20, 192, t('memo'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('seitou'), Math.round(p * 100) + '%'), rd(t('jou'), I.toFixed(3), best ? 'ok' : 'bad')),
        msg(t(best ? 's2_best' : p > 0.5 ? 's2_yasashii' : 's2_muzukashii')));
      view.dataset.v = [d, I.toFixed(3)].join(); if (!u) return;
      if (!best) api.done(0); else api.done(1);
    }
    draw();
  });

  add('kazu', (el, t, api) => {
    let th = 1.5, n = 20, u = 0; const view = h('div');
    el.append(slider(t('chikara'), -30, 30, 5, 15, v => (v / 10).toFixed(1), v => { th = v / 10; u = 1; draw(); }).el,
      slider(t('monsuu'), 5, 40, 5, 20, v => v + ' ' + t('mon'), v => { n = +v; u = 1; draw(); }).el, view);
    function draw() {
      const pf = P(th, 0), If = A * A * pf * (1 - pf), Ia = A * A * 0.25;
      const sf = 1 / Math.sqrt(1 + n * If), sa = 1 / Math.sqrt(1 + n * Ia);
      const hi = sf / sa, onaji = hi < 1.1;
      const g = svg(480, 192, { 'data-fit': 1, 'aria-label': t('aria3') });
      g.append(txt(20, 20, t('jiku3'), 's'));
      const mx = Math.max(sf, sa, 0.4);
      [[t('kotei'), sf, 'bxs'], [t('tekiou'), sa, 'bxa']].forEach((r, i) => {
        const y = 44 + i * 42;
        g.append(txt(20, y + 14, r[0], 's g'), box(150, y, Math.max(3, 250 * r[1] / mx), 20, r[2], 3),
          txt(470, y + 14, '± ' + r[1].toFixed(2), 's e'));
      });
      g.append(txt(20, 146, t('hi') + '：' + hi.toFixed(2) + ' ' + t('bai'), 's' + (onaji ? ' g' : ' ac')),
        txt(20, 170, t(onaji ? 'h_onaji' : 'h_toku'), 's' + (onaji ? ' g' : ' ac')),
        txt(20, 190, t('memo3'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kotei'), '± ' + sf.toFixed(2)), rd(t('tekiou'), '± ' + sa.toFixed(2), onaji ? '' : 'ok')),
        msg(t(onaji ? 's3_onaji' : 's3_toku')));
      view.dataset.v = [th, n, hi.toFixed(2)].join(); if (!u) return;
      if (onaji) api.done(0); else api.done(1);
    }
    draw();
  });
})();
