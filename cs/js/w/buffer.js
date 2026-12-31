/* 講座「作る人と、使う人の間に、箱を置く」：有限の箱とバックプレッシャー */
(() => {
  const { add, h, s, svg, txt, line, path, slider, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);
  const TSUKAU = 100, BYOU = 180;
  function sim(hako, tsukuru, matasu, yama) {
    let naka = 0, suteta = 0, matta = 0; const rireki = [];
    for (let t = 0; t < BYOU; t++) {
      const kuru = yama ? (t < 10 ? 300 : 80) : tsukuru;
      let ireru = kuru;
      if (matasu) { const aki = hako - naka + TSUKAU; if (ireru > aki) { matta += (ireru - aki) / Math.max(1, kuru); ireru = Math.max(0, aki); } }
      naka += ireru; naka = Math.max(0, naka - TSUKAU);
      if (naka > hako) { suteta += naka - hako; naka = hako; }
      rireki.push(naka);
    }
    return { suteta, matta, rireki, saidai: Math.max(...rireki) };
  }
  function chart(t, r, hako, lab) {
    const g = svg(480, 140, { 'data-fit': 1, 'aria-label': t('aria') }), X = i => 24 + i / (BYOU - 1) * 430, Y = v => 116 - Math.min(1, v / hako) * 92;
    let d = ''; r.rireki.forEach((v, i) => d += (d ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1));
    g.append(line(24, Y(hako), 456, Y(hako), 'lnr'), txt(28, Y(hako) - 6, t('ippai'), 's r'), path(d, 'lnb', { style: 'fill:none;stroke-width:2.4' }),
      line(24, 116, 456, 116, 'ln'), txt(24, 134, '0' + t('byou'), 's'), txt(456, 134, BYOU + t('byou'), 'e s'), txt(24, 16, lab, 's'));
    return g;
  }
  add('bufrun', (el, t, api) => {
    let tsukuru = 120, hako = 500, matasu = 0, u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['0', t('suteru')], ['1', t('mataseru')]], '0', v => { matasu = +v; u = 1; draw(); }).el),
      slider(t('hayasa'), 50, 200, 10, 120, v => v + t('kosyu'), v => { tsukuru = +v; u = 1; draw(); }).el,
      slider(t('hako'), 100, 3000, 100, 500, v => v + t('ko'), v => { hako = +v; u = 1; draw(); }).el, view);
    function draw() {
      const r = sim(hako, tsukuru, matasu, false);
      view.replaceChildren(chart(t, r, hako, t('naka')), h('div', { class: 'read' }, rd(t('suteta'), r.suteta + t('ko'), r.suteta ? 'bad' : 'ok'), rd(t('matta'), r.matta.toFixed(0) + t('byou'), r.matta > 5 ? 'bad' : 'ok')),
        msg(t(tsukuru <= TSUKAU ? 's_tsuriau' : matasu ? 's_matasu' : 's_suteru')));
      view.dataset.v = [matasu, tsukuru, hako, r.suteta, r.matta.toFixed(0)].join(); if (!u) return;
      if (!matasu && tsukuru > TSUKAU && hako >= 2000 && r.suteta > 0) api.done(0); if (matasu && tsukuru >= 150 && r.matta > 5) api.done(1);
    }
    draw();
  });

  add('bufburst', (el, t, api) => {
    let hako = 500, u = 0; const view = h('div');
    el.append(slider(t('hako'), 100, 3000, 100, 500, v => v + t('ko'), v => { hako = +v; u = 1; draw(); }).el, view);
    function draw() {
      const r = sim(hako, 0, 0, true);
      view.replaceChildren(chart(t, r, hako, t('naka')), h('div', { class: 'read' }, rd(t('suteta'), r.suteta + t('ko'), r.suteta ? 'bad' : 'ok'), rd(t('saidai'), r.saidai + t('ko'))),
        msg(t(r.suteta ? 's_afureta' : 's_nomikonda')));
      view.dataset.v = [hako, r.suteta, r.saidai].join(); if (!u) return;
      if (hako <= 1000 && r.suteta > 0) api.done(0); if (r.suteta === 0) api.done(1);
    }
    draw();
  });

  add('bufsem', (el, t, api) => {
    const HAKO = 4; let naka = 0, log = [], u = 0; const view = h('div');
    const row = h('div', { class: 'row' }, btn(t('tsukuru'), () => { u = 1; if (naka >= HAKO) log.push('p'); else { naka++; log.push('P'); } draw(); }),
      btn(t('tsukau'), () => { u = 1; if (naka <= 0) log.push('c'); else { naka--; log.push('C'); } draw(); }),
      btn(t('modosu'), () => { naka = 0; log = []; draw(); }, 'sub'));
    el.append(row, view);
    function draw() {
      const g = svg(480, 130, { 'data-fit': 1, 'aria-label': t('aria') });
      for (let i = 0; i < HAKO; i++) g.append(s('rect', { x: 150 + i * 46, y: 30, width: 40, height: 40, rx: 4, class: i < naka ? 'fa' : 'bxs' }));
      g.append(txt(140, 55, t('hakoo'), 'e s'), txt(150, 94, t('aki') + ' ' + (HAKO - naka), 's'), txt(330, 94, t('nakami') + ' ' + naka, 'e s'));
      const last = log[log.length - 1];
      if (last === 'p') g.append(txt(240, 118, t('ptomaru'), 'm s r'));
      if (last === 'c') g.append(txt(240, 118, t('ctomaru'), 'm s r'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('aki'), HAKO - naka), rd(t('nakami'), naka)),
        msg(t(last === 'p' ? 's_ptomaru' : last === 'c' ? 's_ctomaru' : naka === HAKO ? 's_ippai' : naka === 0 ? 's_kara' : 's_futsuu')));
      view.dataset.v = [naka, last || '-'].join(); if (!u) return;
      if (log.includes('p')) api.done(0); if (log.includes('c')) api.done(1);
    }
    draw();
  });
})();
