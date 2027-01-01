/* 講座「だんだん、当たらなくなる」 */
(() => {
  const { add, h, svg, txt, box, line, path, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);
  const erf = x => { const s = x < 0 ? -1 : 1; x = Math.abs(x);
    const t = 1 / (1 + 0.3275911 * x);
    const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
    return s * y; };
  const cdf = (x, m) => 0.5 * (1 + erf((x - m) / Math.SQRT2));

  add('zureru2', (el, t, api) => {
    let m = 0, c = 0, u = 0; const view = h('div');
    el.append(slider(t('nyuuryoku'), -30, 30, 2, 0, v => (v / 10).toFixed(1), v => { m = v / 10; u = 1; draw(); }).el,
      slider(t('kankei'), -20, 20, 2, 0, v => (v / 10).toFixed(1), v => { c = v / 10; u = 1; draw(); }).el, view);
    function draw() {
      const lo = Math.min(0, c), hi = Math.max(0, c);
      const acc = 1 - (cdf(hi, m) - cdf(lo, m));
      const warui = acc < 0.9, kakureru = Math.abs(c) > 0.1 && Math.abs(m) > 1.8;
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 20, t('jiku'), 's'));
      const X = 40, W = 400, Y = 36, H = 70, px = x => X + W * (x + 4) / 8;
      let d = '';
      for (let i = 0; i <= 160; i++) { const x = -4 + i * 0.05, y = Math.exp(-(x - m) * (x - m) / 2);
        d += (i ? ' L ' : 'M ') + px(x).toFixed(1) + ' ' + (Y + H - H * y).toFixed(1); }
      if (hi > lo) g.append(box(px(lo), Y, Math.max(2, px(hi) - px(lo)), H, 'bxr', 2));
      g.append(path(d, 'lna'), line(X, Y + H, X + W, Y + H, 'ln'));
      g.append(line(px(0), Y - 6, px(0), Y + H, 'lnb'), txt(px(0), Y - 12, t('model'), 'm s'));
      g.append(line(px(c), Y - 6, px(c), Y + H, 'lnr'), txt(px(c), Y + H + 16, t('hontou'), 'm s r'));
      g.append(txt(20, 146, t('seikai') + '：' + (acc * 100).toFixed(1) + '%', 's' + (warui ? ' r' : ' ac')),
        txt(20, 170, t(Math.abs(c) < 0.1 ? 'h_kankeinashi' : kakureru ? 'h_kakureru' : 'h_ochiru'), 's' + (Math.abs(c) < 0.1 ? ' ac' : ' r')),
        txt(20, 194, t('memo'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('seikai'), (acc * 100).toFixed(1) + '%', warui ? 'bad' : 'ok')),
        msg(t(Math.abs(c) < 0.1 ? 's_kankeinashi' : kakureru ? 's_kakureru' : 's_ochiru')));
      view.dataset.v = [m, c, (acc * 100).toFixed(1)].join(); if (!u) return;
      if (Math.abs(c) < 0.1 && Math.abs(m) > 1) api.done(0); if (warui) api.done(1);
    }
    draw();
  });

  add('okureru', (el, t, api) => {
    const START = 30, FALL = 15, HI = 0.95, LO = 0.70, DAYS = 90;
    let lag = 14, u = 0; const view = h('div');
    el.append(slider(t('okure'), 0, 60, 2, 14, v => v + ' ' + t('nichi'), v => { lag = +v; u = 1; draw(); }).el, view);
    const real = d => d < START ? HI : d > START + FALL ? LO : HI - (HI - LO) * (d - START) / FALL;
    function draw() {
      let kizuku = DAYS + 1;
      for (let d = 0; d <= DAYS; d++) if (d - lag >= 0 && real(d - lag) < HI - 0.05) { kizuku = d; break; }
      const g = svg(480, 216, { 'data-fit': 1, 'aria-label': t('aria2') });
      g.append(txt(20, 20, t('jiku2'), 's'));
      const X = 40, W = 400, Y = 48, H = 80, px = d => X + W * d / DAYS, py = a => Y + H - H * (a - 0.6) / 0.4;
      let d1 = '', d2 = '';
      for (let d = 0; d <= DAYS; d++) { d1 += (d ? ' L ' : 'M ') + px(d).toFixed(1) + ' ' + py(real(d)).toFixed(1);
        d2 += (d ? ' L ' : 'M ') + px(d).toFixed(1) + ' ' + py(d - lag >= 0 ? real(d - lag) : HI).toFixed(1); }
      g.append(path(d1, 'lnr dash'), path(d2, 'lna'), line(X, Y + H, X + W, Y + H, 'ln'));
      g.append(line(px(START), Y, px(START), Y + H, 'lns dash'), txt(px(START), Y - 8, t('hassei'), 'm s g'));
      if (kizuku <= DAYS) g.append(line(px(kizuku), Y, px(kizuku), Y + H, 'lnb'), txt(px(kizuku), Y + H + 16, t('kizuku2'), 'm s'));
      g.append(txt(20, 168, t('jissai'), 's r'), txt(20, 188, t('wakaru'), 's ac'));
      g.append(txt(20, 212, kizuku <= DAYS ? t('h_kizuku').replace('N', kizuku - START) : t('h_mada2'), 's' + (kizuku - START > 20 ? ' r' : ' g')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('okure'), lag + ' ' + t('nichi')), rd(t('kizuku3'), kizuku <= DAYS ? (kizuku - START) + ' ' + t('nichi') : t('mada3'), kizuku - START > 20 ? 'bad' : 'ok')),
        msg(t(lag === 0 ? 's2_sugu' : kizuku - START > 20 ? 's2_osoi' : 's2_futsuu')));
      view.dataset.v = [lag, kizuku].join(); if (!u) return;
      if (kizuku - START > 20) api.done(0); if (lag <= 4) api.done(1);
    }
    draw();
  });

  add('kuguri', (el, t, api) => {
    const K = ['toori', 'ransuu', 'zenbu'];
    const D = { toori: [0, 19.1, 0], ransuu: [5, 9.5, 1], zenbu: [100, 0, 20] };
    let k = 'toori', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick(K.map(x => [x, t('k_' + x)]), 'toori', v => { k = v; u = 1; draw(); }).el), view);
    function draw() {
      const [mie, nogasu, cost] = D[k];
      const g = svg(480, 252, { 'data-fit': 1, 'aria-label': t('aria3') });
      g.append(txt(20, 20, t('jiku3'), 's'));
      const rows = [[t('mieru'), mie, 100, mie ? 'bxg' : 'bxr'], [t('torikoboshi'), nogasu, 20, nogasu > 10 ? 'bxr' : nogasu ? 'bxa' : 'bxg'], [t('cost'), cost, 20, cost > 10 ? 'bxr' : cost ? 'bxa' : 'bxg']];
      rows.forEach((r, i) => {
        const y = 36 + i * 56;
        g.append(txt(20, y + 12, r[0], 's g'), box(20, y + 20, Math.max(3, 380 * r[1] / r[2]), 18, r[3], 3),
          txt(470, y + 34, r[1] + ' %', 's e'));
      });
      g.append(txt(20, 226, t('h_' + k), 's' + (k === 'toori' ? ' r' : ' ac')), txt(20, 248, t('memo3'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('torikoboshi'), nogasu + ' %', nogasu > 10 ? 'bad' : 'ok'), rd(t('cost'), cost + ' %', cost > 10 ? 'bad' : 'ok')),
        msg(t('s3_' + k)));
      view.dataset.v = [k, nogasu, cost].join(); if (!u) return;
      if (k === 'toori') api.done(0); if (k === 'ransuu') api.done(1);
    }
    draw();
  });
})();
