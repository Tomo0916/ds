/* 講座「待たずに、呼んでもらう」：割り込み */
(() => {
  const { add, h, s, svg, txt, line, box, path, btn, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, m);
  const RATES = [10, 100, 1000, 10000, 50000, 100000, 200000];

  add('irqpoll', (el, t, api) => {
    let mode = 'miru', kan = 100, ri = 2, u = 0; const view = h('div');
    const pk = pick([['miru', t('miru')], ['yobu', t('yobu')]], mode, v => { mode = v; u = 1; draw(); });
    el.append(h('div', { class: 'row' }, pk.el), slider(t('kankaku'), 10, 500, 10, 100, v => v + ' µs', v => { kan = +v; u = 1; draw(); }).el,
      slider(t('kaisuu'), 0, 6, 1, 2, v => RATES[+v].toLocaleString() + t('kai'), v => { ri = +v; u = 1; draw(); }).el, view);
    function draw() {
      const n = RATES[ri], muda = mode === 'miru' ? 1e6 / kan * .5 : n * 5, okure = mode === 'miru' ? kan / 2 : 1;
      const g = svg(480, 140, { 'data-fit': 1, 'aria-label': t('aria') }), W = 440, T = 1000; /* 1000µsを見る */
      const X = us => 20 + us / T * W;
      g.append(txt(20, 16, t('jishou'), 's'), line(20, 34, 460, 34, 'ln'));
      const kank = Math.max(1000 / 20, 1e6 / n); for (let x = kank / 2; x < T; x += kank) g.append(line(X(x), 22, X(x), 34, 'lna', { style: 'stroke-width:2' }));
      g.append(txt(20, 58, t(mode === 'miru' ? 'mi' : 'yo'), 's'), line(20, 76, 460, 76, 'ln'));
      if (mode === 'miru') { for (let x = 0; x < T; x += kan) g.append(line(X(x), 64, X(x), 76, 'lng', { style: 'stroke-width:2' })); }
      else { for (let x = kank / 2; x < T; x += kank) g.append(s('rect', { x: X(x), y: 62, width: Math.max(1.2, 5 / T * W), height: 14, class: 'fr' })); }
      g.append(txt(20, 100, t('cpu'), 's'), s('rect', { x: 20, y: 110, width: W, height: 18, class: 'bxs' }),
        s('rect', { x: 20, y: 110, width: Math.min(W, W * muda / 1e6), height: 18, class: muda > 2e5 ? 'fr' : 'fa' }), txt(460, 136, t('ichibyou'), 'e s'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('muda'), (muda / 1e4).toFixed(muda / 1e4 < 10 ? 1 : 0) + '%', muda > 2e5 ? 'bad' : 'ok'), rd(t('okure'), okure.toFixed(1) + ' µs', okure > 20 ? 'bad' : 'ok')),
        msg(t(mode === 'yobu' ? (muda > 2e5 ? 's_arashi' : 's_yobu') : okure > 20 ? 's_osoi' : 's_komakai')));
      view.dataset.v = [mode, kan, n, Math.round(muda)].join(); if (!u) return;
      if (mode === 'miru' && kan <= 20) api.done(0); if (mode === 'yobu' && muda > 2e5) api.done(1);
    }
    draw();
  });

  add('irqlock', (el, t, api) => {
    let L = 120, at = 260, u = 0; const view = h('div'), KIGEN = 100, SHUUKI = 300, HAJIME = 60;
    el.append(slider(t('kinshi'), 0, 240, 10, 120, v => v + ' µs', v => { L = +v; u = 1; draw(); }).el, slider(t('itsu'), 0, 880, 20, 260, v => v + ' µs', v => { at = +v; u = 1; draw(); }).el, view);
    function draw() {
      const g = svg(480, 150, { 'data-fit': 1, 'aria-label': t('aria') }), W = 440, T = 900, X = us => 20 + us / T * W;
      let matsu = 0; for (let st = HAJIME; st < T; st += SHUUKI) { if (at >= st && at < st + L) { matsu = st + L - at; break; } }
      const waru = Math.max(0, L - 0);
      g.append(txt(20, 16, t('kinshiobi'), 's'), s('rect', { x: 20, y: 26, width: W, height: 22, class: 'bxs' }));
      for (let st = HAJIME; st < T; st += SHUUKI) g.append(s('rect', { x: X(st), y: 26, width: Math.max(0, L / T * W), height: 22, class: 'fr' }));
      g.append(line(X(at), 58, X(at), 86, 'lna', { style: 'stroke-width:2.6' }), txt(X(at), 100, t('kita'), 'm s ac'));
      g.append(line(X(at), 120, X(at + matsu), 120, 'lnb', { style: 'stroke-width:4' }), s('circle', { cx: X(at + matsu), cy: 120, r: 5, class: 'fb' }), txt(20, 140, t('shori'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kono'), Math.round(matsu) + ' µs', matsu > KIGEN ? 'bad' : 'ok'), rd(t('saiaku'), waru + ' µs', waru > KIGEN ? 'bad' : 'ok'), rd(t('kigen'), KIGEN + ' µs')),
        msg(t(waru > KIGEN ? (matsu > KIGEN ? 's_ochita' : 's_kiken') : 's_mamoru')));
      view.dataset.v = [L, at, Math.round(matsu)].join(); if (!u) return;
      if (matsu > KIGEN) api.done(0); if (waru <= KIGEN && L >= 60) api.done(1);
    }
    draw();
  });

  add('irqhalf', (el, t, api) => {
    let H = 80, K = 120, mode = 'zenbu', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['zenbu', t('zenbu')], ['wake', t('wake')]], mode, v => { mode = v; u = 1; draw(); }).el),
      slider(t('nagasa'), 20, 300, 20, 80, v => v + ' µs', v => { H = +v; u = 1; draw(); }).el, slider(t('aida'), 40, 300, 20, 120, v => v + ' µs', v => { K = +v; u = 1; draw(); }).el, view);
    function draw() {
      const T = 1200, UE = 6, ev = []; for (let x = 40; x < T; x += K) ev.push(x);
      let busy = -1, lost = 0, nokori = 0, bands = [], tame = 0;
      if (mode === 'zenbu') { ev.forEach(x => { if (x < busy) { lost++; return; } bands.push([x, H]); busy = x + H; }); }
      else { let shita = 0; ev.forEach(x => { if (x < busy) { lost++; return; } bands.push([x, UE]); busy = x + UE; shita += H - UE; }); tame = shita; nokori = Math.max(0, shita - (T - ev[0] - bands.length * UE)); }
      const g = svg(480, 150, { 'data-fit': 1, 'aria-label': t('aria') }), W = 440, X = us => 20 + us / T * W;
      g.append(txt(20, 16, t('jishou'), 's'), line(20, 34, 460, 34, 'ln'));
      ev.forEach(x => { const ok = bands.some(b => b[0] === x); g.append(line(X(x), 22, X(x), 34, ok ? 'lna' : 'lnr', { style: 'stroke-width:2' })); if (!ok) g.append(txt(X(x), 20, '×', 'm s r')); });
      g.append(txt(20, 58, t('naka'), 's'), s('rect', { x: 20, y: 68, width: W, height: 20, class: 'bxs' }));
      bands.forEach(b => g.append(s('rect', { x: X(b[0]), y: 68, width: Math.max(1.5, b[1] / T * W), height: 20, class: 'fr' })));
      if (mode === 'wake') { g.append(txt(20, 112, t('ato'), 's'), s('rect', { x: 20, y: 122, width: W, height: 20, class: 'bxs' }), s('rect', { x: 20, y: 122, width: Math.min(W, tame / T * W), height: 20, class: nokori ? 'fr' : 'fg' })); }
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('nogashi'), lost + t('ko'), lost ? 'bad' : 'ok'), rd(t('tsumori'), mode === 'wake' ? (nokori ? t('oitsukanai') : t('oitsuku')) : '—', nokori ? 'bad' : '')),
        msg(t(mode === 'zenbu' ? (lost ? 's_nogasu' : 's_maniau') : nokori ? 's_oitsukanai' : 's_wake')));
      view.dataset.v = [mode, H, K, lost, nokori].join(); if (!u) return;
      if (mode === 'zenbu' && lost >= 3) api.done(0); if (mode === 'wake' && lost === 0 && !nokori && H >= 160) api.done(1);
    }
    draw();
  });
})();
