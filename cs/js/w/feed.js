/* 技術の紹介「魚が、もういらないと言うまで」：養殖の自動給餌 */
(() => {
  const { add, h, svg, txt, box, line, path, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);
  const MAI = 10, syoku = f => 1 / (1 + Math.exp((f - 12) / 2));

  add('feedstop', (el, t, api) => {
    let made = 20, u = 0; const view = h('div');
    el.append(slider(t('jikan'), 4, 30, 1, 20, v => v + t('fun'), v => { made = +v; u = 1; draw(); }).el, view);
    function draw() {
      let tabeta = 0, nokotta = 0;
      for (let f = 0; f < made; f++) { const k = MAI * syoku(f); tabeta += k; nokotta += MAI - k; }
      const muda = nokotta / (tabeta + nokotta) * 100;
      const g = svg(480, 170, { 'data-fit': 1, 'aria-label': t('aria') });
      const X = f => 40 + f / 30 * 400, Y = v => 112 - v * 80;
      let p = ''; for (let f = 0; f <= 30; f += .5) p += (p ? 'L' : 'M') + X(f).toFixed(1) + ' ' + Y(syoku(f)).toFixed(1);
      /* 撒いている区間を塗る */
      g.append(box(40, 24, X(made) - 40, 88, 'bxb'), path(p, 'lna', { style: 'fill:none;stroke-width:2.4' }),
        line(40, 112, 440, 112, 'ln'), line(X(made), 20, X(made), 118, 'lnr', { style: 'stroke-width:2' }),
        txt(X(made) + 5, 20, t('tomeru'), 's r'), txt(40, 130, '0' + t('fun'), 's'), txt(440, 130, '30' + t('fun'), 'e s'),
        txt(40, 16, t('tate'), 's'), txt(40, 156, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('tabeta'), tabeta.toFixed(0) + ' kg'), rd(t('umi'), nokotta.toFixed(0) + ' kg', muda > 15 ? 'bad' : 'ok'), rd(t('muda'), muda.toFixed(0) + '%', muda > 15 ? 'bad' : 'ok')),
        msg(t(muda > 30 ? 's_muda' : made <= 8 ? 's_hayai' : 's_yoi')));
      view.dataset.v = [made, muda.toFixed(0)].join(); if (!u) return;
      if (muda <= 5 && made >= 9) api.done(0); if (muda > 30) api.done(1);
    }
    draw();
  });

  add('turbid', (el, t, api) => {
    let nigori = 20, mode = 'cam', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['cam', t('cam')], ['both', t('both')]], mode, v => { mode = v; u = 1; draw(); }).el),
      slider(t('nigori'), 0, 100, 10, 20, v => v + '%', v => { nigori = +v; u = 1; draw(); }).el, view);
    function draw() {
      const cam = Math.max(0, 98 - Math.pow(nigori / 100, 2) * 110);   /* カメラの当たる率 */
      const oto = 86;                                                   /* 音響は濁りに強い */
      const seido = mode === 'cam' ? cam : Math.min(97, 100 - (100 - cam) * (100 - oto) / 100);
      const g = svg(480, 150, { 'data-fit': 1, 'aria-label': t('aria') });
      /* 濁り具合のいけす */
      g.append(box(30, 24, 170, 90, 'bx'));
      for (let i = 0; i < 26; i++) { const x = 34 + (i % 8) * 20, y = 30 + Math.floor(i / 8) * 22;
        g.append(box(x, y, 12, 8, i % 3 === 0 ? 'bxa' : 'bx')); }
      g.append(box(30, 24, 170, 90, nigori > 60 ? 'bxk' : 'bx'), txt(115, 128, t('ikesu') + '（' + t('nigori') + ' ' + nigori + '%）', 'm s'));
      const X = v => 240 + v / 100 * 200;
      [['cam', cam, 48], ['oto', oto, 80]].forEach(([na, v, y]) => {
        const tsukau = na === 'cam' || mode === 'both';
        g.append(txt(236, y + 4, t(na), 'e s' + (tsukau ? '' : ' g')), box(240, y - 8, Math.max(2, v / 100 * 200), 16, tsukau ? 'bxa' : 'bx'),
          txt(240 + Math.max(2, v / 100 * 200) + 6, y + 4, v.toFixed(0) + '%', 's' + (tsukau ? '' : ' g')));
      });
      g.append(txt(236, 116, t('awase'), 'e b'), box(240, 104, Math.max(2, seido / 100 * 200), 16, seido >= 90 ? 'bxa' : 'bxr'),
        txt(240 + Math.max(2, seido / 100 * 200) + 6, 116, seido.toFixed(0) + '%', 'b' + (seido >= 90 ? ' ac' : ' r')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('cam'), cam.toFixed(0) + '%', cam < 70 ? 'bad' : 'ok'), rd(t('awase'), seido.toFixed(0) + '%', seido >= 90 ? 'ok' : 'bad')),
        msg(t(cam < 50 && mode === 'both' ? 's_tasukaru' : cam < 50 ? 's_mienai' : mode === 'both' ? 's_ryouhou' : 's_ippan')));
      view.dataset.v = [mode, nigori, seido.toFixed(0)].join(); if (!u) return;
      if (cam < 50) api.done(0); if (mode === 'both' && cam < 50) api.done(1);
    }
    draw();
  });

  add('fcr', (el, t, api) => {
    let sugi = 30, u = 0; const view = h('div');
    el.append(slider(t('sugi'), 0, 60, 10, 30, v => '+' + v + '%', v => { sugi = +v; u = 1; draw(); }).el, view);
    function draw() {
      const hitsuyou = 300, yaru = hitsuyou * (1 + sugi / 100);        /* トン／年 */
      const fcr = yaru / 150, en = yaru * 0.25, chisso = (yaru - hitsuyou) * 0.065;  /* 億円、窒素トン */
      const g = svg(480, 140, { 'data-fit': 1, 'aria-label': t('aria') });
      const W = v => v / 500 * 380;
      g.append(txt(30, 36, t('tabeta2'), 's'), box(30, 44, W(hitsuyou), 22, 'bxa'), txt(30 + W(hitsuyou) + 6, 60, hitsuyou + ' t', 's'),
        txt(30, 92, t('sugita'), 's'), box(30, 100, Math.max(2, W(yaru - hitsuyou)), 22, 'bxr'), txt(30 + Math.max(2, W(yaru - hitsuyou)) + 6, 116, (yaru - hitsuyou).toFixed(0) + ' t', 's r'),
        txt(30, 16, t('nen'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('fcr'), fcr.toFixed(2), fcr > 2.2 ? 'bad' : 'ok'), rd(t('esadai'), en.toFixed(0) + t('oku'), sugi >= 40 ? 'bad' : ''), rd(t('chisso'), chisso.toFixed(0) + ' t', chisso > 5 ? 'bad' : 'ok')),
        msg(t(sugi === 0 ? 's_zero' : sugi >= 40 ? 's_ooi' : 's_ippan')));
      view.dataset.v = [sugi, fcr.toFixed(2)].join(); if (!u) return;
      if (sugi === 0) api.done(0); if (sugi >= 50) api.done(1);
    }
    draw();
  });
})();
