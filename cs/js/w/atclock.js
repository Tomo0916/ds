/* 技術紹介「1秒を、どう決めるか」 */
(() => {
  const { add, h, s, svg, txt, box, line, path, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);
  const NEN = 3.156e7, UCHUU = 1.38e10;
  const yomi = n => n < 1 ? (n * 365).toFixed(1) + '日' : n < 1e4 ? Math.round(n).toLocaleString() + '年' : n < 1e8 ? (n / 1e4).toFixed(1) + '万年' : (n / 1e8).toFixed(1) + '億年';

  add('zureru', (el, t, api) => {
    let e = 16, u = 0; const view = h('div');
    el.append(slider(t('seido'), 6, 19, 1, 16, v => '10^-' + v, v => { e = +v; u = 1; draw(); }).el, view);
    function draw() {
      const p = Math.pow(10, -e), nen = 1 / p / NEN, koeru = nen > UCHUU;
      const g = svg(480, 180, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 20, t('jiku'), 's'), line(30, 60, 440, 60, 'ln'));
      [[16, t('cs')], [18, t('kousi')], [19, t('best')]].forEach(([v, nm]) => { const x = 30 + (v - 6) / 13 * 410;
        g.append(line(x, 50, x, 70, 'lna'), txt(x, 44, nm, 'm s ac')); });
      const X = 30 + (e - 6) / 13 * 410;
      g.append(box(X - 5, 52, 10, 16, 'bxk', 2), txt(X, 88, '10^-' + e, 'm s'),
        txt(30, 122, t('zure') + '：' + yomi(nen), 's' + (koeru ? ' ac' : '')),
        txt(30, 150, koeru ? t('h_koeru') : nen > 1e6 ? t('h_nagai') : t('h_mijikai'), 's' + (koeru ? ' ac' : ' g')),
        txt(30, 176, t('chu'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('seido'), '10^-' + e), rd(t('zure'), yomi(nen), e >= 16 ? 'ok' : 'bad')),
        msg(t(e >= 18 ? 's_hikari' : e >= 16 ? 's_cs' : 's_arai')));
      view.dataset.v = [e, Math.round(nen)].join(); if (!u) return;
      if (e <= 9) api.done(0); if (e >= 18) api.done(1);
    }
    draw();
  });

  add('hikikomu', (el, t, api) => {
    let zure = 30, u = 0; const view = h('div');
    el.append(slider(t('zure2'), -100, 100, 5, 30, v => (v > 0 ? '+' : '') + v, v => { zure = +v; u = 1; draw(); }).el, view);
    function draw() {
      const y = Math.exp(-(zure / 45) * (zure / 45)), muki = Math.abs(zure) < 6 ? 'pitari' : zure > 0 ? 'sageru' : 'ageru';
      const g = svg(480, 196, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 20, t('jiku2'), 's'));
      let d = '';
      for (let i = -100; i <= 100; i += 4) { const x = 240 + i * 1.9, yy = 130 - Math.exp(-(i / 45) * (i / 45)) * 72; d += (d ? 'L' : 'M') + x.toFixed(1) + ' ' + yy.toFixed(1); }
      g.append(path(d, 'lnb'), line(50, 130, 430, 130, 'ln'), line(240, 36, 240, 136, 'dash'), txt(240, 150, t('chuushin'), 'm s g'));
      const px = 240 + zure * 1.9, py = 130 - y * 72;
      g.append(box(px - 4, py - 4, 8, 8, 'bxa', 2), txt(px, py - 12, (y * 100).toFixed(0) + '%', 'm s ac'),
        txt(30, 164, t('outou') + '：' + (y * 100).toFixed(0) + '%　' + t('m_' + muki), 's' + (muki === 'pitari' ? ' ac' : '')),
        txt(30, 184, t('chu2'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('outou'), (y * 100).toFixed(0) + '%', y > 0.9 ? 'ok' : 'bad'), rd(t('hosei'), t('m_' + muki))),
        msg(t('s_' + muki)));
      view.dataset.v = [zure, (y * 100).toFixed(0), muki].join(); if (!u) return;
      if (Math.abs(zure) >= 80) api.done(0); if (muki === 'pitari') api.done(1);
    }
    draw();
  });

  add('takasa', (el, t, api) => {
    const CLK = { cs: 1e-16, kousi: 2e-18, best: 9.4e-19 };
    let mm = 100, ck = 'cs', u = 0; const view = h('div');
    el.append(slider(t('takasa2'), 1, 2000, 1, 100, v => v >= 1000 ? (v / 1000).toFixed(2) + 'm' : v >= 10 ? (v / 10).toFixed(1) + 'cm' : v + 'mm', v => { mm = +v; u = 1; draw(); }).el,
      h('div', { class: 'row' }, pick([['cs', t('cs')], ['kousi', t('kousi')], ['best', t('best')]], 'cs', v => { ck = v; u = 1; draw(); }).el), view);
    function draw() {
      const d = 9.80665 * (mm / 1000) / (299792458 ** 2), hakareru = d >= CLK[ck];
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 20, t('jiku3'), 's'));
      const hh = Math.min(70, 8 + mm / 2000 * 62);
      g.append(line(40, 130, 200, 130, 'ln'), box(60, 120, 40, 10, 'bxs', 2), txt(80, 148, t('shita'), 'm s g'),
        line(240, 130, 400, 130, 'ln'), box(260, 120 - hh, 40, 10, 'bxa', 2), txt(280, 148, t('ue'), 'm s g'),
        line(300, 130 - hh, 300, 130, 'lna'), txt(312, 130 - hh / 2, mm >= 1000 ? (mm / 1000).toFixed(2) + 'm' : mm >= 10 ? (mm / 10).toFixed(1) + 'cm' : mm + 'mm', 's ac'),
        txt(30, 172, t('chigai') + '：' + d.toExponential(1), 's'),
        txt(30, 196, t(hakareru ? (ck === 'cs' ? 'h_cs' : 'h_hikari') : 'h_muri'), 's' + (hakareru ? ' ac' : ' r')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('chigai'), d.toExponential(1)), rd(t('hakareru'), t(hakareru ? 'hai' : 'iie'), hakareru ? 'ok' : 'bad')),
        msg(t(!hakareru ? 's_muri' : ck === 'cs' ? 's_cs2' : 's_hikari2')));
      view.dataset.v = [mm, ck, d.toExponential(1), hakareru].join(); if (!u) return;
      if (!hakareru) api.done(0); if (hakareru && ck === 'cs') api.done(1);
    }
    draw();
  });
})();
