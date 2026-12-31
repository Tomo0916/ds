/* 講座「同じ瞬間を、チップじゅうに配る」：クロック分配とスキュー */
(() => {
  const { add, h, s, svg, txt, line, path, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);
  const RONRI = 300;

  add('clockskew', (el, t, api) => {
    let mhz = 2000, skew = 0, u = 0; const view = h('div');
    el.append(slider(t('shuuhasuu'), 500, 4000, 100, 2000, v => (+v).toLocaleString() + ' MHz', v => { mhz = +v; u = 1; draw(); }).el,
      slider(t('skew'), 0, 800, 50, 0, v => v + ' ps', v => { skew = +v; u = 1; draw(); }).el, view);
    function draw() {
      const T = 1e6 / mhz, yoyuu = T - RONRI - skew;
      const g = svg(480, 150, { 'data-fit': 1, 'aria-label': t('aria') }), SC = 400 / Math.max(T + 200, 1200), X = ps => 50 + ps * SC;
      g.append(txt(46, 34, t('ff1'), 'e s'), line(X(0), 20, X(0), 44, 'lna', { style: 'stroke-width:2.4' }), txt(X(0), 16, '0', 'm s'),
        txt(46, 74, t('data'), 'e s'), s('rect', { x: X(0), y: 60, width: Math.max(2, RONRI * SC), height: 20, class: 'fa' }), txt(X(RONRI / 2), 75, t('ronri'), 'm s inv'),
        txt(46, 114, t('ff2'), 'e s'), line(X(T + skew), 100, X(T + skew), 124, 'lnb', { style: 'stroke-width:2.4' }), txt(X(T + skew), 140, t('toutatsu'), 'm s'),
        line(X(RONRI), 56, X(RONRI), 128, yoyuu >= 0 ? 'lng' : 'lnr', { style: 'stroke-dasharray:3 3' }));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('shuuki'), Math.round(T) + ' ps'), rd(t('yoyuu'), Math.round(yoyuu) + ' ps', yoyuu < 0 ? 'bad' : 'ok'), rd(t('hantei'), t(yoyuu >= 0 ? 'ugoku' : 'ugokanai'), yoyuu < 0 ? 'bad' : 'ok')),
        msg(t(yoyuu < 0 ? 's_dame' : skew === 0 ? 's_skewnashi' : 's_ok')));
      view.dataset.v = [mhz, skew, Math.round(yoyuu)].join(); if (!u) return;
      if (yoyuu < 0) api.done(0); if (skew >= 300 && yoyuu >= 0) api.done(1);
    }
    draw();
  });

  add('htree', (el, t, api) => {
    let mode = 'juzu', ni = 1, u = 0; const view = h('div'), HAI = 50, KAKU = 10;
    const N = () => [16, 64, 256][ni];
    el.append(h('div', { class: 'row' }, pick([['juzu', t('juzu')], ['htree', t('htree')]], mode, v => { mode = v; u = 1; draw(); }).el),
      slider(t('kazu'), 0, 2, 1, 1, v => [16, 64, 256][+v] + t('ko'), v => { ni = +v; u = 1; draw(); }).el, view);
    function draw() {
      const n = N(), side = Math.round(Math.sqrt(n)), g = svg(480, 170, { 'data-fit': 1, 'aria-label': t('aria') });
      const C = 150 / side, X0 = 165, Y0 = 12;
      let osoi, hayai;
      if (mode === 'juzu') { const kan = KAKU / n; hayai = kan * HAI; osoi = KAKU * HAI; }
      else { let nagasa = 0, haba = KAKU / 2; while (haba > KAKU / (2 * side)) { nagasa += haba; haba /= 2; } hayai = osoi = nagasa * HAI; }
      for (let i = 0; i < n; i++) { const cx = X0 + (i % side) * C, cy = Y0 + ((i / side) | 0) * C;
        const toutatsu = mode === 'juzu' ? (KAKU / n) * (i + 1) * HAI : osoi, q = (toutatsu - hayai) / Math.max(1, osoi - hayai);
        g.append(s('rect', { x: cx + 1, y: cy + 1, width: Math.max(2, C - 2), height: Math.max(2, C - 2), rx: 1, class: mode === 'juzu' ? (q > .66 ? 'fr' : q > .33 ? 'fa' : 'fg') : 'fg' })); }
      g.append(txt(X0 - 10, 90, t('chip'), 'e s'), txt(X0, 168, t(mode === 'juzu' ? 'setsu1' : 'setsu2'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('zure'), Math.round(osoi - hayai) + ' ps', osoi - hayai > 100 ? 'bad' : 'ok'), rd(t('saidai'), Math.round(osoi) + ' ps')),
        msg(t(mode === 'juzu' ? 's_juzu' : 's_htree')));
      view.dataset.v = [mode, n, Math.round(osoi - hayai)].join(); if (!u) return;
      if (mode === 'juzu' && n >= 64) api.done(0); if (mode === 'htree') api.done(1);
    }
    draw();
  });

  add('clockgate', (el, t, api) => {
    let ugoku = 100, gate = 0, u = 0; const view = h('div'), CLK = 30, RONRIP = 70;
    el.append(h('div', { class: 'row' }, pick([['0', t('nashi')], ['1', t('ari')]], '0', v => { gate = +v; u = 1; draw(); }).el),
      slider(t('wariai'), 10, 100, 10, 100, v => v + '%', v => { ugoku = +v; u = 1; draw(); }).el, view);
    function draw() {
      const w = ugoku / 100, clk = gate ? CLK * (.15 + .85 * w) : CLK, ronri = RONRIP * w, zen = clk + ronri;
      const g = svg(480, 120, { 'data-fit': 1, 'aria-label': t('aria') }), W = v => v / 100 * 400;
      g.append(s('rect', { x: 40, y: 40, width: Math.max(2, W(clk)), height: 28, class: gate ? 'fg' : 'fr' }), txt(40 + W(clk) / 2, 59, W(clk) > 60 ? t('kuro') : '', 'm s inv'),
        s('rect', { x: 40 + W(clk), y: 40, width: Math.max(2, W(ronri)), height: 28, class: 'fa' }), txt(40 + W(clk) + W(ronri) / 2, 59, W(ronri) > 60 ? t('ronri2') : '', 'm s inv'),
        line(440, 32, 440, 76, 'ln'), txt(440, 28, t('mansai'), 'e s'), txt(40, 96, t('setsumei'), 's'), txt(40, 114, t('setsumei2'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kuro2'), Math.round(clk) + '%', clk > 20 ? 'bad' : 'ok'), rd(t('goukei'), Math.round(zen) + '%', zen < 50 ? 'ok' : '')),
        msg(t(gate ? (w <= .3 ? 's_gate' : 's_gate2') : w <= .3 ? 's_muda' : 's_full')));
      view.dataset.v = [gate, ugoku, Math.round(clk), Math.round(zen)].join(); if (!u) return;
      if (!gate && ugoku <= 30) api.done(0); if (gate && ugoku <= 30) api.done(1);
    }
    draw();
  });
})();
