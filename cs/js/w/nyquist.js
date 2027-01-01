/* 講座「速く測らないと、別の波に見える」 */
(() => {
  const { add, h, s, svg, txt, box, line, path, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);
  const alias = (f, fs) => { const a = f % fs; return a <= fs / 2 ? a : fs - a; };

  add('orikaeshi', (el, t, api) => {
    let f = 300, fs = 1000, u = 0; const view = h('div');
    el.append(slider(t('hontou'), 50, 1800, 50, 300, v => v + ' Hz', v => { f = +v; u = 1; draw(); }).el,
      slider(t('kaisuu'), 400, 2000, 100, 1000, v => v + t('kaibyou'), v => { fs = +v; u = 1; draw(); }).el, view);
    function draw() {
      const m = alias(f, fs), bakeru = m !== f, T = 0.01;
      const g = svg(480, 208, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 20, t('jiku'), 's'));
      const X = tt => 30 + tt / T * 400, Y = (v, c) => c - v * 34;
      let d1 = '', d2 = '';
      for (let i = 0; i <= 200; i++) { const tt = i / 200 * T;
        d1 += (i ? 'L' : 'M') + X(tt).toFixed(1) + ' ' + Y(Math.sin(2 * Math.PI * f * tt), 70).toFixed(1);
        d2 += (i ? 'L' : 'M') + X(tt).toFixed(1) + ' ' + Y(Math.sin(2 * Math.PI * m * tt), 150).toFixed(1); }
      g.append(path(d1, 'lnb'), txt(30, 40, t('moto') + ' ' + f + ' Hz', 's'));
      const n = Math.floor(T * fs);
      for (let i = 0; i <= n; i++) { const tt = i / fs, x = X(tt);
        g.append(box(x - 2.5, Y(Math.sin(2 * Math.PI * f * tt), 70) - 2.5, 5, 5, 'bxa', 1),
          box(x - 2.5, Y(Math.sin(2 * Math.PI * m * tt), 150) - 2.5, 5, 5, 'bxa', 1)); }
      g.append(path(d2, bakeru ? 'lnr' : 'lnb'), txt(30, 120, t('mieru') + ' ' + m.toFixed(0) + ' Hz', 's' + (bakeru ? ' r' : '')),
        txt(30, 202, t(bakeru ? 'h_bakeru' : 'h_ok') + '（' + t('jougen') + ' ' + (fs / 2) + ' Hz）', 's' + (bakeru ? ' r' : ' g')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('mieru'), m.toFixed(0) + ' Hz', bakeru ? 'bad' : 'ok'), rd(t('jougen'), (fs / 2) + ' Hz')),
        msg(t(bakeru ? (m < 1 ? 's_zero' : 's_bakeru') : 's_ok')));
      view.dataset.v = [f, fs, m.toFixed(0)].join(); if (!u) return;
      if (bakeru) api.done(0); if (!bakeru && f > 400) api.done(1);
    }
    draw();
  });

  add('filter', (el, t, api) => {
    let fil = 0, u = 0; const view = h('div');
    const SEIBUN = [[200, 1], [350, 0.7], [700, 0.5], [1300, 0.4]];
    el.append(h('div', { class: 'row' }, pick([['0', t('f_nashi')], ['1', t('f_ari')]], '0', v => { fil = +v; u = 1; draw(); }).el), view);
    function draw() {
      const fs = 1000, nq = fs / 2;
      const ato = SEIBUN.map(([f, a]) => { if (fil && f > nq) return null; return [alias(f, fs), a, f > nq]; }).filter(Boolean);
      const nokori = ato.filter(x => x[2]).length;
      const g = svg(480, 190, { 'data-fit': 1, 'aria-label': t('aria') });
      const X = f => 30 + f / 1500 * 400;
      g.append(txt(20, 20, t('jiku2'), 's'), txt(30, 40, t('mae'), 's'), line(30, 80, 440, 80, 'ln'));
      SEIBUN.forEach(([f, a]) => g.append(box(X(f) - 3, 80 - a * 32, 6, a * 32, f > nq ? (fil ? 'bx' : 'bxr') : 'bxb', 1)));
      g.append(line(X(nq), 44, X(nq), 86, 'lna'), txt(X(nq), 100, t('jougen'), 'm s ac'),
        txt(30, 126, t('ato'), 's'), line(30, 166, 440, 166, 'ln'));
      ato.forEach(([f, a, b]) => g.append(box(X(f) - 3, 166 - a * 32, 6, a * 32, b ? 'bxr' : 'bxb', 1)));
      g.append(txt(30, 186, t(nokori ? 'h_nokoru' : 'h_kirei'), 's' + (nokori ? ' r' : ' g')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('filter2'), t(fil ? 'f_ari' : 'f_nashi')), rd(t('magire'), nokori + t('ko'), nokori ? 'bad' : 'ok')),
        msg(t(fil ? 's_ari' : 's_nashi')));
      view.dataset.v = [fil, nokori].join(); if (!u) return;
      if (!fil) api.done(0); if (fil) api.done(1);
    }
    draw();
  });

  add('mawaru', (el, t, api) => {
    let kaiten = 5, koma = 24, u = 0; const view = h('div');
    el.append(slider(t('kaiten'), 1, 40, 1, 5, v => v + t('kaibyou2'), v => { kaiten = +v; u = 1; draw(); }).el,
      slider(t('koma'), 6, 60, 1, 24, v => v + t('komabyou'), v => { koma = +v; u = 1; draw(); }).el, view);
    function draw() {
      const SPOKE = 6, hane = kaiten * SPOKE;
      let mi = ((hane % koma) + koma) % koma; if (mi > koma / 2) mi -= koma;
      const mieru = mi / SPOKE;
      const jotai = Math.abs(mieru) < 0.05 ? 'tomaru' : mieru < 0 ? 'gyaku' : Math.abs(mieru - kaiten) < 0.05 ? 'tadashii' : 'osoi';
      const g = svg(480, 196, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 20, t('jiku3'), 's'));
      [[120, kaiten, t('hontou2'), 'lnb'], [330, mieru, t('mieru2'), jotai === 'tadashii' ? 'lnb' : 'lnr']].forEach(([cx, sp, nm, cl]) => {
        g.append(txt(cx, 44, nm, 'm s'));
        for (let i = 0; i < SPOKE; i++) { const a = i / SPOKE * 2 * Math.PI - Math.PI / 2;
          g.append(line(cx, 105, cx + Math.cos(a) * 42, 105 + Math.sin(a) * 42, cl)); }
        const st = sp / koma * 2 * Math.PI - Math.PI / 2;
        g.append(line(cx, 105, cx + Math.cos(-Math.PI / 2) * 48, 105 + Math.sin(-Math.PI / 2) * 48, 'lna'),
          line(cx, 105, cx + Math.cos(st) * 48, 105 + Math.sin(st) * 48, 'dash'),
          box(cx - 3, 102, 6, 6, 'bxk', 3));
      });
      g.append(txt(330, 164, (mieru >= 0 ? '+' : '') + mieru.toFixed(1) + t('kaibyou2'), 'm s' + (jotai === 'tadashii' ? '' : ' r')),
        txt(120, 164, '+' + kaiten + t('kaibyou2'), 'm s'),
        txt(30, 186, t('h_' + jotai), 's' + (jotai === 'tadashii' ? ' g' : ' r')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('mieru2'), (mieru >= 0 ? '+' : '') + mieru.toFixed(1) + t('kaibyou2'), jotai === 'tadashii' ? 'ok' : 'bad'), rd(t('jotai'), t('h_' + jotai))),
        msg(t('s_' + jotai)));
      view.dataset.v = [kaiten, koma, mieru.toFixed(1), jotai].join(); if (!u) return;
      if (jotai === 'gyaku') api.done(0); if (jotai === 'tomaru') api.done(1);
    }
    draw();
  });
})();
