/* 技術の紹介「もろみの温度を、先回りして下げる」：発酵の温度管理 */
(() => {
  const { add, h, svg, txt, box, line, path, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);
  const MOK = 12, JIKA = .5, KIKI = .25;
  const sim = (muda, tsuyosa, n = 120) => {
    let ondo = MOK; const q = new Array(muda + 1).fill(0), rec = [];
    for (let i = 0; i < n; i++) { const s = Math.max(0, (ondo - MOK) * tsuyosa); q.push(s); ondo += JIKA - KIKI * q.shift(); rec.push(ondo); }
    return rec;
  };

  add('deadtime', (el, t, api) => {
    const MU = [0, 2, 4, 6, 8], TS = [.5, 1, 2, 3];
    let mi = 0, ti = 2, u = 0; const view = h('div');
    el.append(slider(t('muda'), 0, 4, 1, 0, i => MU[+i] + t('jikan'), i => { mi = +i; u = 1; draw(); }).el,
      slider(t('tsuyosa'), 0, 3, 1, 2, i => TS[+i].toFixed(1), i => { ti = +i; u = 1; draw(); }).el, view);
    function draw() {
      const rec = sim(MU[mi], TS[ti]), tail = rec.slice(60), haba = Math.max(...tail) - Math.min(...tail);
      const g = svg(480, 160, { 'data-fit': 1, 'aria-label': t('aria') });
      const X = i => 40 + i / 120 * 400, Y = v => 108 - (v - 6) / 16 * 86;
      let p = ''; rec.forEach((v, i) => p += (p ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Math.max(16, Math.min(120, Y(v))).toFixed(1));
      g.append(line(40, Y(MOK), 440, Y(MOK), 'lng', { style: 'stroke-dasharray:4 4' }), txt(440, Y(MOK) - 6, t('mokuhyou'), 'e s'),
        path(p, haba > 2 ? 'lnr' : 'lna', { style: 'fill:none;stroke-width:2' }), line(40, 108, 440, 108, 'ln'),
        txt(40, 126, '0' + t('jikan'), 's'), txt(440, 126, '120' + t('jikan'), 'e s'), txt(40, 16, t('tate'), 's'),
        txt(40, 150, t(haba > 2 ? 'yureru' : 'ochitsuku'), 's' + (haba > 2 ? ' r' : ' ac')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('muda'), MU[mi] + t('jikan')), rd(t('tsuyosa'), TS[ti].toFixed(1)), rd(t('haba'), haba.toFixed(1) + t('do'), haba > 2 ? 'bad' : 'ok')),
        msg(t(haba > 5 ? 's_hidoi' : haba > 2 ? 's_yureru' : MU[mi] >= 4 ? 's_yukkuri' : 's_ippan')));
      view.dataset.v = [MU[mi], TS[ti], haba.toFixed(1)].join(); if (!u) return;
      if (haba > 5) api.done(0); if (MU[mi] >= 4 && haba < 2) api.done(1);
    }
    draw();
  });

  add('sakitori', (el, t, api) => {
    let mode = 'mite', u = 0; const view = h('div'), mita = new Set(['mite']);
    el.append(h('div', { class: 'row' }, pick([['nanimo', t('nanimo')], ['mite', t('mite')], ['saki', t('saki')]], mode, v => { mode = v; u = 1; mita.add(v); draw(); }).el), view);
    function draw() {
      /* 発酵の勢いは、途中で山になる。見てから冷やすと遅れる */
      const ikioi = i => .1 + .9 * Math.exp(-Math.pow((i - 50) / 10, 2)), H = .3;
      let ondo = MOK; const rec = [], q = [0, 0, 0, 0, 0, 0];
      for (let i = 0; i < 120; i++) {
        let s = 0;
        if (mode === 'mite') s = Math.max(0, (ondo - MOK) * 1.2);
        else if (mode === 'saki') s = Math.max(0, (ondo - MOK) * 1.2 + ikioi(i + 6) * H / KIKI);
        q.push(s); ondo += H * ikioi(i) - KIKI * q.shift(); rec.push(ondo);
      }
      const saikou = Math.max(...rec), zure = saikou - MOK;
      const g = svg(480, 160, { 'data-fit': 1, 'aria-label': t('aria') });
      const X = i => 40 + i / 120 * 400, Y = v => 112 - (v - 10) / 11 * 90;
      let p = ''; rec.forEach((v, i) => p += (p ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Math.max(16, Math.min(124, Y(v))).toFixed(1));
      g.append(box(40, Y(13), 400, Y(11) - Y(13), 'bxb'), txt(440, Y(13) - 6, t('mokuhyou'), 'e s'),
        path(p, zure > 1 ? 'lnr' : 'lna', { style: 'fill:none;stroke-width:2.2' }), line(40, 112, 440, 112, 'ln'),
        txt(40, 130, t('shikomi'), 's'), txt(440, 130, t('owari'), 'e s'), txt(40, 16, t('tate'), 's'),
        txt(40, 152, t('obi'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('yarikata'), t(mode)), rd(t('saikou'), saikou.toFixed(1) + t('do'), zure > 1 ? 'bad' : 'ok'), rd(t('mita'), mita.size + '/3')),
        msg(t('s_' + mode)));
      view.dataset.v = [mode, saikou.toFixed(1)].join(); if (!u) return;
      if (mode === 'saki' && zure <= 1) api.done(0); if (mita.size >= 3) api.done(1);
    }
    draw();
  });

  add('bousou', (el, t, api) => {
    let hajime = 12, u = 0; const view = h('div');
    el.append(slider(t('hajime'), 10, 18, 1, 12, v => v + t('do'), v => { hajime = +v; u = 1; draw(); }).el, view);
    function draw() {
      /* 温度が上がると発酵が速くなり、さらに熱が出る。冷やす力には上限がある */
      let ondo = hajime; const rec = [], JOUGEN = 1.5;
      for (let i = 0; i < 100; i++) {
        const netsu = Math.pow(1.25, ondo - 12);             /* 温度が上がるほど、発酵が速くなる */
        const hiyasu = ondo > 12 ? JOUGEN * Math.min(1, (ondo - 12) * 2) : 0;
        ondo = Math.min(40, ondo + netsu - hiyasu);
        rec.push(ondo);
      }
      const saigo = rec[rec.length - 1], bousou = saigo > 20;
      const g = svg(480, 150, { 'data-fit': 1, 'aria-label': t('aria') });
      const X = i => 40 + i / 100 * 400, Y = v => 110 - (v - 9) / 18 * 90;
      let p = ''; rec.forEach((v, i) => p += (p ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Math.max(14, Math.min(120, Y(v))).toFixed(1));
      g.append(line(40, Y(20), 440, Y(20), 'lnr', { style: 'stroke-dasharray:4 4' }), txt(440, Y(20) - 6, t('genkai'), 'e s r'),
        path(p, bousou ? 'lnr' : 'lna', { style: 'fill:none;stroke-width:2.2' }), line(40, 110, 440, 110, 'ln'),
        txt(40, 128, t('hi'), 's'), txt(40, 16, t('tate'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('hajime'), hajime + t('do')), rd(t('saigo'), saigo.toFixed(1) + t('do'), bousou ? 'bad' : 'ok'), rd(t('kekka'), t(bousou ? 'bousou' : 'osamaru'), bousou ? 'bad' : 'ok')),
        msg(t(bousou ? 's_bousou' : hajime <= 11 ? 's_hikui' : 's_ippan')));
      view.dataset.v = [hajime, saigo.toFixed(1)].join(); if (!u) return;
      if (bousou) api.done(0); if (!bousou) api.done(1);
    }
    draw();
  });
})();
