/* 技術紹介「落ちる前に、安全に落とす」 */
(() => {
  const { add, h, s, svg, txt, box, line, path, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('holdup', (el, t, api) => {
    let kirikae = 5, tameru = 17, u = 0; const view = h('div');
    el.append(slider(t('kirikae'), 0, 20, 1, 5, v => v + ' ms', v => { kirikae = +v; u = 1; draw(); }).el,
      slider(t('tameru'), 5, 25, 1, 17, v => v + ' ms', v => { tameru = +v; u = 1; draw(); }).el, view);
    function draw() {
      const ochiru = kirikae > tameru;
      const g = svg(480, 212, { 'data-fit': 1, 'aria-label': t('aria') });
      const X = ms => 40 + ms * 17;
      g.append(txt(20, 26, t('jiku'), 's'),
        box(40, 40, Math.max(2, X(kirikae) - 40), 26, 'bxr', 3), txt(20, 86, t('teiden') + '：' + kirikae + ' ms', 's r'),
        box(40, 106, Math.max(2, X(tameru) - 40), 26, 'bxb', 3), txt(20, 152, t('tameru') + '：' + tameru + ' ms', 's'),
        line(X(tameru), 100, X(tameru), 138, 'dash'),
        txt(20, 178, t(ochiru ? 'z_ochiru' : 'z_taeru'), 's' + (ochiru ? ' r' : ' ac')),
        txt(20, 198, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kirikae'), kirikae + ' ms'), rd(t('tameru'), tameru + ' ms'), rd(t('kekka'), t(ochiru ? 'ochiru' : 'taeru'), ochiru ? 'bad' : 'ok')),
        msg(t(ochiru ? 's_ochiru' : kirikae <= 2 ? 's_zero' : 's_taeru')));
      view.dataset.v = [kirikae, tameru, ochiru ? 1 : 0].join(); if (!u) return;
      if (ochiru) api.done(0); if (kirikae === 0) api.done(1);
    }
    draw();
  });

  add('runtime', (el, t, api) => {
    let fuka = 50, u = 0; const view = h('div');
    el.append(slider(t('fuka'), 10, 100, 5, 50, v => v + '%', v => { fuka = +v; u = 1; draw(); }).el, view);
    function draw() {
      const A = 20 * fuka / 100, K = 1.25, tei = 9 / 20;
      const jissai = 20 * Math.pow(tei / A, K - 1) * (tei / A) * 60;
      const tanjun = 9 / A * 60;
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria') });
      const X = p => 40 + (p - 10) * 4.6, Y = v => 150 - Math.min(140, Math.log10(Math.max(1, v)) * 48);
      let d1 = '', d2 = '';
      for (let p = 10; p <= 100; p += 2) {
        const a = 20 * p / 100;
        d1 += (p === 10 ? 'M' : 'L') + X(p).toFixed(1) + ' ' + Y(9 / a * 60).toFixed(1);
        d2 += (p === 10 ? 'M' : 'L') + X(p).toFixed(1) + ' ' + Y(20 * Math.pow(tei / a, K - 1) * (tei / a) * 60).toFixed(1);
      }
      g.append(line(40, 150, 460, 150, 'ln'), path(d1, 'lnb', { style: 'fill:none;stroke-width:2', opacity: .6 }), path(d2, 'lna', { style: 'fill:none;stroke-width:2.6' }),
        s('circle', { cx: X(fuka), cy: Y(jissai), r: 6, class: 'fa' }),
        txt(20, 26, t('jiku2'), 's'), txt(380, 48, t('tanjun'), 's g'), txt(380, 72, t('jissai'), 's ac'),
        txt(40, 172, '10%', 's'), txt(440, 172, '100%', 'e s'),
        txt(20, 194, t('kekka2') + '：' + jissai.toFixed(0) + t('fun') + '（' + t('tanjun') + ' ' + tanjun.toFixed(0) + t('fun') + '）', 's ac'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('fuka'), fuka + '%'), rd(t('jissai'), jissai.toFixed(0) + t('fun'), jissai < 10 ? 'bad' : 'ok'), rd(t('sa'), (tanjun / jissai).toFixed(1) + t('bai'))),
        msg(t(fuka >= 90 ? 's_omoi' : fuka <= 20 ? 's_karui' : 's_chuu')));
      view.dataset.v = [fuka, jissai.toFixed(0)].join(); if (!u) return;
      if (fuka >= 90) api.done(0); if (fuka <= 20) api.done(1);
    }
    draw();
  });

  add('safeshut', (el, t, api) => {
    let tsuuchi = 1, hitsuyou = 4, u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['1', t('tsuuchiari')], ['0', t('tsuuchinashi')]], '1', v => { tsuuchi = +v; u = 1; draw(); }).el),
      slider(t('hitsuyou'), 1, 12, 1, 4, v => v + t('fun'), v => { hitsuyou = +v; u = 1; draw(); }).el, view);
    function draw() {
      const motsu = 8, maniau = tsuuchi && hitsuyou <= motsu;
      const g = svg(480, 190, { 'data-fit': 1, 'aria-label': t('aria') });
      const X = m => 40 + m * 34;
      g.append(txt(20, 26, t('jiku3'), 's'),
        box(40, 40, X(motsu) - 40, 26, 'bxb', 3), txt(20, 86, t('motsu') + '：' + motsu + t('fun'), 's'),
        box(40, 106, Math.max(2, X(tsuuchi ? hitsuyou : 99) - 40), 26, maniau ? 'bxg' : 'bxr', 3),
        txt(20, 152, tsuuchi ? t('hitsuyou') + '：' + hitsuyou + t('fun') : t('kizukanai'), 's' + (maniau ? '' : ' r')),
        line(X(motsu), 34, X(motsu), 138, 'dash'),
        txt(20, 178, t(maniau ? 'z_maniau' : tsuuchi ? 'z_okureru' : 'z_nashi'), 's' + (maniau ? ' ac' : ' r')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('tsuuchi'), t(tsuuchi ? 'tsuuchiari' : 'tsuuchinashi'), tsuuchi ? 'ok' : 'bad'), rd(t('motsu'), motsu + t('fun')), rd(t('kekka3'), t(maniau ? 'anzen' : 'kiken'), maniau ? 'ok' : 'bad')),
        msg(t(!tsuuchi ? 's_nashi' : maniau ? 's_maniau' : 's_okureru')));
      view.dataset.v = [tsuuchi, hitsuyou, maniau ? 1 : 0].join(); if (!u) return;
      if (!tsuuchi) api.done(0); if (tsuuchi && hitsuyou > motsu) api.done(1);
    }
    draw();
  });
})();
