/* 講座「測ると、変わってしまう」：指標の限界 */
(() => {
  const { add, h, svg, txt, box, line, path, slider, pick, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('proxy', (el, t, api) => {
    let atsu = 0, u = 0; const view = h('div');
    el.append(slider(t('atsuryoku'), 0, 100, 10, 0, v => v + '%', v => { atsu = +v; u = 1; draw(); }).el, view);
    function draw() {
      const r = rng(13), TEN = [];
      for (let i = 0; i < 40; i++) { const honto = .15 + r() * .7, noise = (r() - .5) * .12;
        /* 圧力をかけると、中身と関係なく指標だけを上げる動きが入る */
        const shihyou = Math.min(1, honto * (1 - atsu / 100 * .8) + noise + atsu / 100 * (.75 * r()));
        const honto2 = Math.max(.05, honto - atsu / 100 * r() * .45);
        TEN.push([honto2, shihyou]); }
      /* 相関 */
      const mx = TEN.reduce((s, p) => s + p[0], 0) / 40, my = TEN.reduce((s, p) => s + p[1], 0) / 40;
      let sxy = 0, sx = 0, sy = 0;
      TEN.forEach(([x, y]) => { sxy += (x - mx) * (y - my); sx += (x - mx) ** 2; sy += (y - my) ** 2; });
      const sou = sxy / Math.sqrt(sx * sy);
      const g = svg(480, 170, { 'data-fit': 1, 'aria-label': t('aria') });
      const X = v => 60 + v * 360, Y = v => 130 - v * 110;
      g.append(line(60, 130, 440, 130, 'ln'), line(60, 20, 60, 130, 'ln'),
        txt(240, 150, t('yoko'), 'm s'), txt(64, 16, t('tate'), 's'));
      TEN.forEach(([x, y]) => g.append(box(X(x) - 3, Y(y) - 3, 6, 6, sou > .5 ? 'bxa' : 'bxr')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('atsuryoku'), atsu + '%'), rd(t('soukan'), sou.toFixed(2), sou > .5 ? 'ok' : 'bad'), rd(t('imi'), t(sou > .5 ? 'tsukaeru' : 'tsukaenai'), sou > .5 ? 'ok' : 'bad')),
        msg(t(sou > .7 ? 's_yoi' : sou > .3 ? 's_kuzure' : 's_dame')));
      view.dataset.v = [atsu, sou.toFixed(2)].join(); if (!u) return;
      if (sou < .3) api.done(0); if (atsu === 0) api.done(1);
    }
    draw();
  });

  add('guardrail', (el, t, api) => {
    const M = ['click', 'taizai', 'guard'];
    let mode = 'click', u = 0; const view = h('div'), mita = new Set(['click']);
    el.append(h('div', { class: 'row' }, pick(M.map(k => [k, t(k)]), mode, v => { mode = v; u = 1; mita.add(v); draw(); }).el), view);
    function draw() {
      const D = { click: [96, 22, 38], taizai: [74, 61, 55], guard: [68, 70, 77] };   /* クリック率, 満足, 翌週も来た */
      const [cl, man, saihou] = D[mode];
      const g = svg(480, 160, { 'data-fit': 1, 'aria-label': t('aria') });
      [[t('click2'), cl, 30], [t('manzoku'), man, 70], [t('saihou'), saihou, 110]].forEach(([na, v, y]) => {
        g.append(txt(126, y + 16, na, 'e s'), box(132, y, Math.max(2, v / 100 * 280), 22, v >= 60 ? 'bxa' : 'bxr'),
          txt(132 + Math.max(2, v / 100 * 280) + 6, y + 16, v + '%', 's' + (v >= 60 ? '' : ' r'))); });
      g.append(txt(30, 152, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('mokuhyou'), t(mode)), rd(t('manzoku'), man + '%', man >= 60 ? 'ok' : 'bad'), rd(t('saihou'), saihou + '%', saihou >= 60 ? 'ok' : 'bad')),
        msg(t('s_' + mode)));
      view.dataset.v = [mode, man, saihou].join(); if (!u) return;
      if (mode === 'guard') api.done(0); if (mita.size >= 3) api.done(1);
    }
    draw();
  });

  add('winner', (el, t, api) => {
    const N = [1, 10, 100, 1000]; let k = 0, u = 0; const view = h('div');
    el.append(slider(t('tameshita'), 0, 3, 1, 0, i => N[+i].toLocaleString('ja-JP') + t('ko'), i => { k = +i; u = 1; draw(); }).el, view);
    function draw() {
      const n = N[k], val = [80.2, 84.6, 87.4, 89.8][k], test = [80.1, 79.8, 80.0, 80.0][k], sa = val - test;
      const g = svg(480, 150, { 'data-fit': 1, 'aria-label': t('aria') });
      const Y = v => 118 - (v - 75) / 20 * 96;
      g.append(line(60, 118, 440, 118, 'ln'), line(60, Y(80), 440, Y(80), 'lng', { style: 'stroke-dasharray:4 4' }), txt(440, Y(80) - 6, t('jitsuryoku'), 'e s'),
        box(120, Y(val), 90, 118 - Y(val), 'bxr'), txt(165, Y(val) - 8, val.toFixed(1) + '%', 'm s r'), txt(165, 136, t('kenshou'), 'm s'),
        box(290, Y(test), 90, 118 - Y(test), 'bxa'), txt(335, Y(test) - 8, test.toFixed(1) + '%', 'm s ac'), txt(335, 136, t('honban'), 'm s'),
        txt(60, 16, t('tate'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('tameshita'), n.toLocaleString('ja-JP') + t('ko')), rd(t('sa'), '+' + sa.toFixed(1) + t('point'), sa > 3 ? 'bad' : 'ok'), rd(t('honban'), test.toFixed(1) + '%')),
        msg(t(sa > 5 ? 's_hidoi' : sa > 1 ? 's_zure' : 's_ippan')));
      view.dataset.v = [n, sa.toFixed(1)].join(); if (!u) return;
      if (sa > 5) api.done(0); if (n === 1) api.done(1);
    }
    draw();
  });
})();
