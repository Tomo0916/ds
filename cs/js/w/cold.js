/* 技術の紹介「冷たいまま、届ける」：コールドチェーン */
(() => {
  const { add, h, s, svg, txt, line, path, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);
  const R = 8.314, DH = 83144;
  const mkt = arr => -DH / (R * Math.log(arr.reduce((a, t) => a + Math.exp(-DH / (R * (t + 273.15))), 0) / arr.length)) - 273.15;

  add('coldrun', (el, t, api) => {
    let soto = 30, hoshitsu = 4, u = 0; const view = h('div'), TAU = 6;
    el.append(slider(t('gaiki'), 0, 40, 5, 30, v => v + '℃', v => { soto = +v; u = 1; draw(); }).el,
      slider(t('hoshitsu'), 0, 10, 1, 4, v => v, v => { hoshitsu = +v; u = 1; draw(); }).el, view);
    function sim() {
      let Q = hoshitsu * 70, T = 4, haba = 0; const rec = [];
      for (let i = 0; i < 48; i++) {                      /* 30分ごと、24時間 */
        if (Q > 0) { Q -= Math.max(0, soto - 4) * .5; T = 4; }
        else T += (soto - T) * (.5 / TAU);
        rec.push(T); if (T > 8 || T < 2) haba += .5;
      }
      return { rec, haba, mk: mkt(rec) };
    }
    function draw() {
      const r = sim(), g = svg(480, 140, { 'data-fit': 1, 'aria-label': t('aria') }), X = i => 40 + i / 47 * 410, Y = v => 112 - v / 40 * 92;
      g.append(s('rect', { x: 40, y: Y(8), width: 410, height: Y(2) - Y(8), class: 'fg', style: 'opacity:.18' }), txt(36, Y(5) + 4, t('han'), 'e s'));
      let d = ''; r.rec.forEach((v, i) => d += (d ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1));
      g.append(path(d, 'lnb', { style: 'fill:none;stroke-width:2.2' }), line(40, 112, 450, 112, 'ln'), txt(40, 130, '0' + t('ji'), 's'), txt(450, 130, '24' + t('ji'), 'e s'), txt(40, 16, t('tate'), 's'));
      const ok = r.haba === 0 && r.mk <= 8;
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('hazure'), r.haba.toFixed(1) + t('jikan'), r.haba > 0 ? 'bad' : 'ok'), rd(t('mkt'), r.mk.toFixed(1) + '℃', r.mk > 8 ? 'bad' : 'ok'), rd(t('hantei'), t(ok ? 'goukaku' : 'dame'), ok ? 'ok' : 'bad')),
        msg(t(ok ? 's_ok' : r.haba > 6 ? 's_dame' : 's_girigiri')));
      view.dataset.v = [soto, hoshitsu, r.haba, r.mk.toFixed(1)].join(); if (!u) return;
      if (soto >= 30 && ok) api.done(0); if (r.haba >= 6) api.done(1);
    }
    draw();
  });

  add('q10', (el, t, api) => {
    let kion = 5, u = 0; const view = h('div');
    el.append(slider(t('ondo'), -5, 40, 1, 5, v => v + '℃', v => { kion = +v; u = 1; draw(); }).el, view);
    function draw() {
      const hayasa = Math.exp(-DH / (R * (kion + 273.15))) / Math.exp(-DH / (R * 278.15));
      const g = svg(480, 130, { 'data-fit': 1, 'aria-label': t('aria') }), X = q => 40 + (q + 5) / 45 * 400, Y = v => 104 - Math.log10(Math.max(.05, v)) / 2.2 * 84;
      let d = ''; for (let q = -5; q <= 40; q++) { const hz = Math.exp(-DH / (R * (q + 273.15))) / Math.exp(-DH / (R * 278.15)); d += (d ? 'L' : 'M') + X(q).toFixed(1) + ' ' + Y(hz).toFixed(1); }
      g.append(path(d, 'lnb', { style: 'fill:none;stroke-width:2.2' }), s('circle', { cx: X(kion), cy: Y(hayasa), r: 6, class: hayasa > 5 ? 'fr' : 'fa' }),
        line(40, 104, 450, 104, 'ln'), txt(40, 122, '-5℃', 's'), txt(450, 122, '40℃', 'e s'), txt(40, 16, t('tate'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('hayasa'), hayasa.toFixed(1) + t('bai'), hayasa > 5 ? 'bad' : 'ok'), rd(t('ichijikan'), hayasa.toFixed(1) + t('jikanbun'))),
        msg(t(kion <= 8 ? 's_hietetu' : hayasa > 10 ? 's_hidoi' : 's_atsui')));
      view.dataset.v = [kion, hayasa.toFixed(1)].join(); if (!u) return;
      if (hayasa > 10) api.done(0); if (kion <= 0) api.done(1);
    }
    draw();
  });

  add('mktcmp', (el, t, api) => {
    let mode = 'antei', u = 0; const view = h('div'), mita = new Set(['antei']);
    const PAT = { antei: new Array(24).fill(5), fureru: Array.from({ length: 24 }, (_, i) => i % 2 ? 2 : 8), itsyun: [...new Array(22).fill(4), 25, 25] };
    el.append(h('div', { class: 'row' }, pick([['antei', t('antei')], ['fureru', t('fureru')], ['itsyun', t('itsyun')]], mode, v => { mode = v; u = 1; mita.add(v); draw(); }).el), view);
    function draw() {
      const arr = PAT[mode], hei = arr.reduce((a, b) => a + b, 0) / arr.length, mk = mkt(arr);
      const g = svg(480, 130, { 'data-fit': 1, 'aria-label': t('aria') }), X = i => 40 + i / 23 * 410, Y = v => 104 - v / 28 * 84;
      g.append(s('rect', { x: 40, y: Y(8), width: 410, height: Y(2) - Y(8), class: 'fg', style: 'opacity:.18' }));
      let d = ''; arr.forEach((v, i) => d += (d ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1));
      g.append(path(d, 'lnb', { style: 'fill:none;stroke-width:2.2' }), line(40, Y(hei), 450, Y(hei), 'lna', { style: 'stroke-dasharray:4 3' }), txt(454, Y(hei) + 4, '', 's'),
        line(40, Y(mk), 450, Y(mk), 'lnr', { style: 'stroke-dasharray:2 4' }), line(40, 104, 450, 104, 'ln'), txt(40, 122, '0' + t('ji'), 's'), txt(450, 122, '24' + t('ji'), 'e s'), txt(40, 16, t('tate'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('heikin'), hei.toFixed(1) + '℃'), rd(t('mkt'), mk.toFixed(1) + '℃', mk > 8 ? 'bad' : 'ok')),
        msg(t(mode === 'antei' ? 's_antei' : mode === 'fureru' ? 's_fureru' : 's_itsyun')));
      view.dataset.v = [mode, hei.toFixed(1), mk.toFixed(1)].join(); if (!u) return;
      if (mita.size >= 2) api.done(0); if (mita.has('itsyun')) api.done(1);
    }
    draw();
  });
})();
