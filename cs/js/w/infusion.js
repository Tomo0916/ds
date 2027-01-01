/* 技術の紹介「決めた速さで、少しずつ送る」 */
(() => {
  const { add, h, s, svg, txt, box, line, path, slider, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('peristal', (el, t, api) => {
    let kaiten = 20, u = 0; const view = h('div');
    el.append(slider(t('kaiten'), 2, 120, 2, 20, v => v + t('kaiten2'), v => { kaiten = +v; u = 1; draw(); }).el, view);
    function draw() {
      const hitooshi = 0.5, mlh = Math.round(kaiten * hitooshi * 60 * 60 / 1000);
      const g = svg(480, 198, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(box(40, 60, 400, 26, 'bxb', 4), txt(240, 42, t('kan'), 'm s g'));
      for (let i = 0; i < 6; i++) { const x = 80 + i * 62, osu = i < 3;
        g.append(box(x - 16, osu ? 44 : 30, 32, 14, osu ? 'bxr' : 'bx', 3),
          osu ? line(x, 58, x, 66, 'lnr') : line(x, 44, x, 58, 'lng')); }
      g.append(txt(20, 112, t('yubi'), 's'),
        txt(20, 140, t('hitooshi') + '：' + hitooshi + ' μL　' + t('kaiten') + '：' + kaiten + t('kaiten2'), 's'),
        txt(20, 164, t('ryuuryou') + '：' + mlh + ' mL/h', 's ac'),
        txt(20, 186, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kaiten'), kaiten + t('kaiten2')), rd(t('ryuuryou'), mlh + ' mL/h'), rd(t('seido'), t(kaiten <= 6 ? 'arai' : 'komakai'), kaiten <= 6 ? 'bad' : 'ok')),
        msg(t(kaiten <= 6 ? 's_osoi' : kaiten >= 100 ? 's_hayai' : 's_futsuu')));
      view.dataset.v = [kaiten, mlh].join(); if (!u) return;
      if (kaiten <= 6) api.done(0); if (kaiten >= 100) api.done(1);
    }
    draw();
  });

  add('occlusion', (el, t, api) => {
    let ryuu = 10, shikii = 500, u = 0; const view = h('div');
    el.append(slider(t('ryuuryou'), 1, 100, 1, 10, v => v + ' mL/h', v => { ryuu = +v; u = 1; draw(); }).el,
      slider(t('shikii'), 100, 800, 50, 500, v => v + ' mmHg', v => { shikii = +v; u = 1; draw(); }).el, view);
    function draw() {
      const tamaru = 0.5 * shikii / 1000, byou = Math.round(tamaru / ryuu * 3600);
      const g = svg(480, 180, { 'data-fit': 1, 'aria-label': t('aria') });
      const X = v => 40 + v / 800 * 380;
      let d = '';
      for (let k = 0; k <= 100; k++) { const tt = k / 100 * byou, atsu = Math.min(shikii, tt / byou * shikii);
        d += (d ? 'L' : 'M') + (40 + k * 3.9).toFixed(1) + ' ' + (110 - atsu / 800 * 76).toFixed(1); }
      g.append(line(40, 110 - shikii / 800 * 76, 450, 110 - shikii / 800 * 76, 'lnr', { style: 'stroke-dasharray:4 3' }),
        txt(450, 104 - shikii / 800 * 76, t('shikii'), 'e s r'),
        path(d, 'lna', { style: 'fill:none;stroke-width:2.4' }),
        txt(40, 28, t('atsuryoku'), 's'),
        txt(20, 134, t('naru') + '：' + (byou >= 120 ? (byou / 60).toFixed(1) + t('fun') : byou + t('byou')), 's' + (byou > 300 ? ' r' : ' ac')),
        txt(20, 158, t('tamaru') + '：' + tamaru.toFixed(2) + ' mL', 's' + (tamaru > 0.3 ? ' r' : '')),
        txt(20, 180, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('ryuuryou'), ryuu + ' mL/h'), rd(t('naru'), byou >= 120 ? (byou / 60).toFixed(1) + t('fun') : byou + t('byou'), byou > 300 ? 'bad' : 'ok'), rd(t('tamaru'), tamaru.toFixed(2) + ' mL', tamaru > 0.3 ? 'bad' : 'ok')),
        msg(t(byou > 120 ? 's_osoi' : shikii >= 700 ? 's_takai' : 's_futsuu')));
      view.dataset.v = [ryuu, shikii, byou].join(); if (!u) return;
      if (byou > 300) api.done(0); if (shikii <= 150) api.done(1);
    }
    draw();
  });

  add('doselimit', (el, t, api) => {
    const N = [['n0', 5], ['n1', 50], ['n2', 500]];
    let i = 0, seigen = 1, u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick(N.map((x, j) => [String(j), t(x[0])]), '0', v => { i = +v; u = 1; draw(); }).el,
      pick([['1', t('ari')], ['0', t('nashi')]], '1', v => { seigen = +v; u = 1; draw(); }).el), view);
    function draw() {
      const [na, ryuu] = N[i], jougen = 60, koeru = ryuu > jougen, tomaru = seigen && koeru;
      const g = svg(480, 170, { 'data-fit': 1, 'aria-label': t('aria') });
      const W = v => Math.max(4, Math.min(360, Math.log10(v + 1) * 130));
      g.append(txt(20, 42, t('nyuuryoku'), 's'), box(150, 28, W(ryuu), 22, koeru ? 'bxr' : 'bxa', 3), txt(156 + W(ryuu), 42, ryuu + ' mL/h', 's'),
        txt(20, 82, t('jougen'), 's'), box(150, 68, W(jougen), 22, 'bxb', 3), txt(156 + W(jougen), 82, jougen + ' mL/h', 's'),
        txt(20, 118, t('kekka') + '：' + t(tomaru ? 'tomeru' : koeru ? 'sonomama' : 'futsuu'), 's' + (tomaru ? ' ac' : koeru ? ' r' : '')),
        txt(20, 146, t(tomaru ? 'z_tomeru' : koeru ? 'z_sonomama' : 'z_futsuu'), 's' + (koeru && !tomaru ? ' r' : '')),
        txt(20, 172, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('nyuuryoku'), ryuu + ' mL/h'), rd(t('seigen'), t(seigen ? 'ari' : 'nashi')), rd(t('kekka'), t(tomaru ? 'tomeru' : koeru ? 'sonomama' : 'futsuu'), tomaru ? 'ok' : koeru ? 'bad' : 'ok')),
        msg(t(tomaru ? 's_tomeru' : koeru ? 's_sonomama' : 's_futsuu')));
      view.dataset.v = [ryuu, seigen, tomaru ? 1 : 0].join(); if (!u) return;
      if (koeru && !seigen) api.done(0); if (tomaru) api.done(1);
    }
    draw();
  });
})();
