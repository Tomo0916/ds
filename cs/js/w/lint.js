/* 技術の紹介「走らせずに、間違いを見つける」：静的解析 */
(() => {
  const { add, h, svg, txt, box, line, arrow, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('dataflow', (el, t, api) => {
    let kai = 'soboku', michi = 'tooru', u = 0; const view = h('div'), mita = new Set();
    el.append(h('div', { class: 'row' }, pick([['soboku', t('soboku')], ['joken', t('joken')]], kai, v => { kai = v; u = 1; draw(); }).el),
      h('div', { class: 'row' }, pick([['tooru', t('tooru')], ['tobasu', t('tobasu')]], michi, v => { michi = v; u = 1; draw(); }).el), view);
    function draw() {
      const tooru = michi === 'tooru';
      const nonekamo = kai === 'soboku' ? !tooru : false;
      const LINE = ['l1', 'l2', 'l3', 'l4'];
      const g = svg(480, 190, { 'data-fit': 1, 'aria-label': t('aria') });
      LINE.forEach((k, i) => { const y = 24 + i * 34, toru = !(i === 2 && !tooru);
        g.append(box(20, y, 290, 26, toru ? 'bx' : 'bxk'), txt(30, y + 18, t(k), 'mono s' + (toru ? '' : ' g')));
        /* 右に、その行のあとの x の状態 */
        let st = i === 0 ? 'kamo' : i === 2 && tooru ? 'anzen' : i === 2 ? '' : null;
        if (i === 3) st = nonekamo ? 'kamo' : 'anzen';
        if (st === null) st = i === 1 ? '' : '';
        if (st) g.append(txt(324, y + 18, t(st), 's' + (st === 'kamo' ? ' r' : ' ac'))); });
      g.append(txt(20, 172, t(nonekamo ? 'keikoku' : 'nashi'), 's' + (nonekamo ? ' r' : ' ac')), txt(20, 188, t('setsumei'), 's'));
      mita.add(kai + michi);
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kaiseki'), t(kai)), rd(t('michi'), t(michi)), rd(t('kekka'), t(nonekamo ? 'deru' : 'denai'), nonekamo ? 'bad' : 'ok')),
        msg(t('s_' + kai + '_' + michi)));
      view.dataset.v = [kai, michi, nonekamo].join(); if (!u) return;
      if (kai === 'soboku' && !tooru) api.done(0); if (mita.size >= 4) api.done(1);
    }
    draw();
  });

  add('fpfn', (el, t, api) => {
    let kibishi = 3, u = 0; const view = h('div');
    el.append(slider(t('kibishi'), 1, 10, 1, 3, v => t('lv') + v, v => { kibishi = +v; u = 1; draw(); }).el, view);
    function draw() {
      const HONMONO = 20;
      const mitsuketa = Math.round(HONMONO * (1 - Math.exp(-kibishi * .35)));
      const gokenshutsu = Math.round(Math.pow(kibishi, 2.3) * .9);
      const wariai = gokenshutsu / Math.max(1, mitsuketa + gokenshutsu);
      const g = svg(480, 170, { 'data-fit': 1, 'aria-label': t('aria') });
      const W = v => Math.max(2, Math.min(300, v * 2.4));
      [['mitsuketa', mitsuketa, 'bxa'], ['gokenshutsu', gokenshutsu, 'bxr'], ['minogashi', HONMONO - mitsuketa, 'bx']].forEach(([k, v, cls], i) => {
        const y = 30 + i * 40;
        g.append(txt(10, y + 20, t(k), 's'), box(130, y, W(v), 28, cls), txt(138 + W(v), y + 20, v + t('ken'), 's')); });
      g.append(txt(10, 20, t('kibishi') + '：' + t('lv') + kibishi, 's'), txt(10, 166, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('mitsuketa'), mitsuketa + '/' + HONMONO + t('ken'), mitsuketa > 15 ? 'ok' : ''), rd(t('gokenshutsu'), gokenshutsu + t('ken'), gokenshutsu > 30 ? 'bad' : ''), rd(t('wariai'), (wariai * 100).toFixed(0) + '%', wariai > .7 ? 'bad' : 'ok')),
        msg(t(wariai > .7 ? 's_ooi' : kibishi <= 2 ? 's_yurui' : 's_futsuu')));
      view.dataset.v = [kibishi, mitsuketa, gokenshutsu].join(); if (!u) return;
      if (wariai > .7) api.done(0); if (kibishi <= 2) api.done(1);
    }
    draw();
  });

  add('diffonly', (el, t, api) => {
    let yari = 'zenbu', u = 0; const view = h('div'), mita = new Set(['zenbu']);
    el.append(h('div', { class: 'row' }, pick([['zenbu', t('zenbu')], ['sabun', t('sabun')]], yari, v => { yari = v; u = 1; mita.add(v); draw(); }).el), view);
    function draw() {
      const zen = yari === 'zenbu', kensuu = zen ? 4200 : 7;
      const g = svg(480, 160, { 'data-fit': 1, 'aria-label': t('aria') });
      const COL = 60, ROW = 14;
      for (let i = 0; i < COL; i++) for (let j = 0; j < ROW; j++) {
        const atarashii = i >= 56 && j >= 11;
        const keikoku = zen ? (i * 7 + j * 3) % 11 === 0 : atarashii && (i + j) % 3 === 0;
        g.append(box(20 + i * 7.4, 24 + j * 8, 6, 6.6, keikoku ? 'bxr' : atarashii ? 'bxa' : 'bxk'));
      }
      g.append(txt(20, 150, t('setsumei'), 's'), txt(470, 150, t('atarashii'), 'e s ac'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('tekiyou'), t(yari)), rd(t('kensuu'), kensuu.toLocaleString() + t('ken'), zen ? 'bad' : 'ok'), rd(t('genjitsu'), t(zen ? 'muri' : 'naoseru'), zen ? 'bad' : 'ok')),
        msg(t('s_' + yari)));
      view.dataset.v = [yari, kensuu].join(); if (!u) return;
      if (yari === 'sabun') api.done(0); if (mita.size >= 2) api.done(1);
    }
    draw();
  });
})();
