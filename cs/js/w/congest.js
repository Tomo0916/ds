/* 講座「みんなで使う道を、譲り合う」：輻輳制御 */
(() => {
  const { add, h, svg, txt, box, line, path, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);
  const YOU = 100;

  add('aimd', (el, t, api) => {
    let sa = 70, u = 0; const view = h('div');
    el.append(slider(t('hajime'), 0, 80, 10, 70, v => v + '', v => { sa = +v; u = 1; draw(); }).el, view);
    function draw() {
      let a = 50 + sa / 2, b = 50 - sa / 2; const A = [], B = [];
      for (let i = 0; i < 24; i++) { A.push(a); B.push(b);
        if (a + b > YOU) { a /= 2; b /= 2; } else { a += 4; b += 4; } }
      const sai = Math.abs(A[23] - B[23]);
      const g = svg(480, 160, { 'data-fit': 1, 'aria-label': t('aria') });
      const X = i => 40 + i / 24 * 400, Y = v => 112 - v / 110 * 90;
      const hiku = (arr, cls) => { let p = ''; arr.forEach((v, i) => p += (p ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1)); return path(p, cls, { style: 'fill:none;stroke-width:2' }); };
      g.append(line(40, Y(YOU), 440, Y(YOU), 'lnr', { style: 'stroke-dasharray:4 4' }), txt(440, Y(YOU) - 6, t('youryou'), 'e s r'),
        hiku(A, 'lna'), hiku(B, 'lnb'), line(40, 112, 440, 112, 'ln'),
        txt(40, 130, t('jikan'), 's'), txt(40, 16, t('tate'), 's'),
        txt(X(23) + 4, Y(A[23]), 'A', 's ac'), txt(X(23) + 4, Y(B[23]), 'B', 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('hajimesa'), sa + ''), rd(t('owarisa'), sai.toFixed(0), sai < 20 ? 'ok' : 'bad'), rd(t('goukei'), (A[23] + B[23]).toFixed(0))),
        msg(t(sai < 20 ? 's_kouhei' : 's_mada')));
      view.dataset.v = [sa, sai.toFixed(0)].join(); if (!u) return;
      if (sai < 20) api.done(0); if (sa >= 80) api.done(1);
    }
    draw();
  });

  add('collapse', (el, t, api) => {
    let mode = 'seigyo', u = 0; const view = h('div'), mita = new Set(['seigyo']);
    el.append(h('div', { class: 'row' }, pick([['nashi', t('nashi')], ['seigyo', t('seigyo')]], mode, v => { mode = v; u = 1; mita.add(v); draw(); }).el), view);
    function draw() {
      /* 送る量を増やしていったときの、実際に届く量 */
      const g = svg(480, 160, { 'data-fit': 1, 'aria-label': t('aria') });
      const X = v => 40 + v / 300 * 400, Y = v => 112 - v / 110 * 90;
      let p = ''; let saidai = 0, saigo = 0;
      for (let okuru = 0; okuru <= 300; okuru += 5) {
        let todoku;
        if (okuru <= YOU) todoku = okuru;
        else if (mode === 'nashi') todoku = Math.max(8, YOU * Math.exp(-(okuru - YOU) / 90));   /* 再送で崩れる */
        else todoku = YOU * .97;
        saidai = Math.max(saidai, todoku); saigo = todoku;
        p += (p ? 'L' : 'M') + X(okuru).toFixed(1) + ' ' + Y(todoku).toFixed(1);
      }
      g.append(line(40, Y(YOU), 440, Y(YOU), 'lng', { style: 'stroke-dasharray:4 4' }), txt(440, Y(YOU) - 6, t('youryou'), 'e s'),
        path(p, mode === 'nashi' ? 'lnr' : 'lna', { style: 'fill:none;stroke-width:2.4' }), line(40, 112, 440, 112, 'ln'),
        txt(40, 130, t('okuru'), 's'), txt(440, 130, '300', 'e s'), txt(40, 16, t('tate'), 's'),
        txt(40, 152, t(mode === 'nashi' ? 'houkai' : 'tamotsu'), 's' + (mode === 'nashi' ? ' r' : ' ac')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('yarikata'), t(mode)), rd(t('saidai'), saidai.toFixed(0)), rd(t('okurisugi'), saigo.toFixed(0), mode === 'nashi' ? 'bad' : 'ok')),
        msg(t('s_' + mode)));
      view.dataset.v = [mode, saigo.toFixed(0)].join(); if (!u) return;
      if (mode === 'nashi') api.done(0); if (mita.size >= 2) api.done(1);
    }
    draw();
  });

  add('gyouretsu', (el, t, api) => {
    const BUF = [10, 50, 200, 1000, 5000]; let k = 1, u = 0; const view = h('div');
    el.append(slider(t('buffer'), 0, 4, 1, 1, i => BUF[+i].toLocaleString('ja-JP') + ' KB', i => { k = +i; u = 1; draw(); }).el, view);
    function draw() {
      const b = BUF[k], okure = 10 + b / 100 * 8, loss = b <= 50 ? 1.2 : 0.1;    /* ms, % */
      const yoi = okure < 100;
      const g = svg(480, 150, { 'data-fit': 1, 'aria-label': t('aria') });
      const W = v => Math.min(360, Math.max(2, Math.log10(v + 1) / Math.log10(500) * 360));
      g.append(txt(30, 34, t('okure'), 's'), box(30, 42, W(okure), 24, yoi ? 'bxa' : 'bxr'), txt(30 + W(okure) + 6, 60, okure.toFixed(0) + ' ms', 's' + (yoi ? '' : ' r')),
        txt(30, 94, t('loss'), 's'), box(30, 102, Math.max(2, loss / 2 * 200), 24, 'bxb'), txt(30 + Math.max(2, loss / 2 * 200) + 6, 120, loss.toFixed(1) + '%', 's'),
        line(30 + W(100), 30, 30 + W(100), 70, 'lnr', { style: 'stroke-dasharray:3 3' }), txt(30 + W(100) + 4, 26, t('genkai'), 's r'),
        txt(30, 144, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('buffer'), b.toLocaleString('ja-JP') + ' KB'), rd(t('okure'), okure.toFixed(0) + ' ms', yoi ? 'ok' : 'bad'), rd(t('loss'), loss.toFixed(1) + '%')),
        msg(t(!yoi ? 's_bloat' : b <= 10 ? 's_chiisai' : 's_ippan')));
      view.dataset.v = [b, okure.toFixed(0)].join(); if (!u) return;
      if (!yoi) api.done(0); if (b <= 10) api.done(1);
    }
    draw();
  });
})();
