/* 講座「ただで強くなる方法は、ない」：ノーフリーランチと帰納バイアス */
(() => {
  const { add, h, svg, txt, box, line, path, pick, slider } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('samefit', (el, t, api) => {
    const TEN = [[0, 1.0], [1, 2.1], [2, 2.9], [3, 4.2], [4, 4.8], [5, 6.1]];
    let kata = 'chokusen', u = 0; const view = h('div'), mita = new Set(['chokusen']);
    el.append(h('div', { class: 'row' }, pick([['chokusen', t('chokusen')], ['tanya', t('tanya')], ['kinbou', t('kinbou')]], kata, v => { kata = v; u = 1; mita.add(v); draw(); }).el), view);
    function draw() {
      const X = x => 40 + x / 9 * 400, Y = y => 150 - y / 12 * 120;
      const f = x => kata === 'chokusen' ? 1.0 + x * 1.02
        : kata === 'tanya' ? 1.0 + x * 1.02 + Math.sin(x * 2.1) * (x > 5 ? (x - 5) * 1.1 : 0)
          : x <= 5 ? 1.0 + x * 1.02 : 6.1;
      let d = ''; for (let x = 0; x <= 9; x += .1) d += (d ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(f(x)).toFixed(1);
      const g = svg(480, 190, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(line(40, 150, 440, 150, 'ln'), line(X(5.5), 24, X(5.5), 154, 'lng', { style: 'stroke-dasharray:4 3' }),
        txt(X(5.6), 36, t('koko'), 's g'), path(d, 'lna', { style: 'fill:none;stroke-width:2.2' }));
      TEN.forEach(([x, y]) => g.append(box(X(x) - 4, Y(y) - 4, 8, 8, 'bxa')));
      g.append(txt(10, 20, t('ten'), 's'), txt(10, 186, t('setsumei'), 's'),
        txt(440, 174, 'x = 9', 'e s'), txt(X(9) - 6, Y(f(9)) + 18, f(9).toFixed(1), 'e s ac'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('katei'), t(kata)), rd(t('x9'), f(9).toFixed(1), 'ok'), rd(t('mita'), mita.size + '/3')),
        msg(t('s_' + kata)));
      view.dataset.v = [kata, f(9).toFixed(1)].join(); if (!u) return;
      if (mita.size >= 3) api.done(0); if (kata === 'kinbou') api.done(1);
    }
    draw();
  });

  add('assume', (el, t, api) => {
    const AI = { chikaku: { nameraka: 'ok', kaidan: 'bad', shuuki: 'bad' }, chokusen: { nameraka: 'ok', kaidan: 'bad', shuuki: 'bad' }, ki: { nameraka: 'bad', kaidan: 'ok', shuuki: 'bad' }, shuuhasuu: { nameraka: 'bad', kaidan: 'bad', shuuki: 'ok' } };
    let katei = 'chikaku', mondai = 'nameraka', u = 0; const view = h('div'), mita = new Set();
    el.append(h('div', { class: 'row' }, pick([['chikaku', t('chikaku')], ['ki', t('ki')], ['shuuhasuu', t('shuuhasuu')]], katei, v => { katei = v; u = 1; draw(); }).el),
      h('div', { class: 'row' }, pick([['nameraka', t('nameraka')], ['kaidan', t('kaidan')], ['shuuki', t('shuuki')]], mondai, v => { mondai = v; u = 1; draw(); }).el), view);
    function draw() {
      const kekka = AI[katei][mondai];
      const g = svg(480, 180, { 'data-fit': 1, 'aria-label': t('aria') });
      /* 問題の形を描く */
      const X = x => 60 + x / 10 * 360, Y = y => 120 - y * 70;
      const f = x => mondai === 'nameraka' ? .2 + x / 13 : mondai === 'kaidan' ? (x < 4 ? .2 : x < 7 ? .6 : .9) : .5 + Math.sin(x * 1.6) * .35;
      let d = ''; for (let x = 0; x <= 10; x += .1) d += (d ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(f(x)).toFixed(1);
      g.append(line(60, 120, 420, 120, 'ln'), path(d, kekka === 'ok' ? 'lna' : 'lnr', { style: 'fill:none;stroke-width:2.2' }),
        txt(60, 24, t('mondai') + '：' + t(mondai), 's'), txt(60, 148, t('katei') + '：' + t(katei), 's'),
        txt(60, 172, t(kekka === 'ok' ? 'au' : 'awanai'), 's' + (kekka === 'ok' ? ' ac' : ' r')));
      mita.add(katei + mondai);
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('katei'), t(katei)), rd(t('mondai'), t(mondai)), rd(t('aisei'), t(kekka === 'ok' ? 'yoi' : 'warui'), kekka === 'ok' ? 'ok' : 'bad')),
        msg(t('s_' + (kekka === 'ok' ? 'au' : 'awanai'))));
      view.dataset.v = [katei, mondai, kekka].join(); if (!u) return;
      if (kekka === 'bad') api.done(0); if (mita.size >= 4) api.done(1);
    }
    draw();
  });

  add('nfl', (el, t, api) => {
    let kazu = 2, u = 0; const view = h('div');
    el.append(slider(t('kazu'), 1, 8, 1, 2, v => t('mondai2') + v + t('shu'), v => { kazu = +v; u = 1; draw(); }).el, view);
    function draw() {
      /* ありうる正解を kazu 種類だけ選ぶ → かたよりがあると差が出る。全部だと同じ */
      const SUBETE = [[0, 0, 0], [0, 0, 1], [0, 1, 0], [0, 1, 1], [1, 0, 0], [1, 0, 1], [1, 1, 0], [1, 1, 1]];
      const A = [0, 0, 0], B = [1, 0, 1];
      const erabi = SUBETE.slice(0, kazu);
      const ten = k => erabi.reduce((s, sei) => s + sei.reduce((c, v, i) => c + (v === k[i] ? 1 : 0), 0), 0) / erabi.length;
      const ta = ten(A), tb = ten(B);
      const g = svg(480, 170, { 'data-fit': 1, 'aria-label': t('aria') });
      [['gakuA', ta], ['gakuB', tb]].forEach(([k, v], i) => { const y = 40 + i * 50;
        g.append(txt(10, y + 20, t(k), 's'), box(150, y, Math.max(2, v / 3 * 250), 28, 'bxa'), txt(158 + v / 3 * 250, y + 20, v.toFixed(2) + ' / 3', 's')); });
      g.append(txt(10, 24, t('heikin'), 's'), txt(10, 150, t('setsumei'), 's'), txt(10, 168, t('setsumei2'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kazu'), kazu + t('shu')), rd(t('sa'), Math.abs(ta - tb).toFixed(2), Math.abs(ta - tb) < .01 ? 'ok' : 'bad')),
        msg(t(kazu === 8 ? 's_zenbu' : Math.abs(ta - tb) > .3 ? 's_katayori' : 's_sukoshi')));
      view.dataset.v = [kazu, ta.toFixed(2), tb.toFixed(2)].join(); if (!u) return;
      if (kazu === 8) api.done(0); if (Math.abs(ta - tb) > .3) api.done(1);
    }
    draw();
  });
})();
