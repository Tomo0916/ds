/* 講座「つながらないときに、何を選ぶか」 */
(() => {
  const { add, h, s, svg, txt, box, line, slider, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('bundan', (el, t, api) => {
    let kire = 1, hou = 'kotaeru', st = 0, u = 0; const MAX = 3; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['1', t('k_ari')], ['0', t('k_nashi')]], '1', v => { kire = +v; st = 0; u = 1; draw(); }).el,
      pick([['kotaeru', t('h_kotaeru')], ['soroeru', t('h_soroeru')]], 'kotaeru', v => { hou = v; st = 0; u = 1; draw(); }).el),
      h('div', { class: 'row' }, btn(t('susumu'), () => { if (st < MAX) { st++; u = 1; draw(); } }, 'p'), btn(t('saigo'), () => { st = MAX; u = 1; draw(); }), btn(t('hajime'), () => { st = 0; u = 1; draw(); })), view);
    function draw() {
      const kakeru = st >= 1, nishi = (kakeru && (!kire || hou === 'kotaeru')) ? 'NEW' : 'old';
      const higashi = (kakeru && !kire) ? 'NEW' : 'old';
      const kotae = st < 3 ? '-' : kire && hou === 'soroeru' ? t('kotowaru') : higashi;
      const g = svg(480, 190, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 20, t('jiku'), 's'));
      [[t('nishi'), 110, nishi], [t('higashi'), 370, higashi]].forEach(([nm, x, v]) => {
        g.append(box(x - 70, 34, 140, 28, v === 'NEW' ? 'bxg' : 'bx', 4), txt(x, 52, nm + '：' + v, 'm s' + (v === 'NEW' ? ' ac' : '')));
      });
      if (kire) { g.append(line(205, 34, 275, 62, 'lnr'), line(275, 34, 205, 62, 'lnr'), txt(240, 80, t('kireteru'), 'm s r')); }
      else g.append(line(182, 48, 298, 48, 'lna'), txt(240, 80, t('tsunagaru'), 'm s g'));
      const LOG = [t('l0'), t('l1'), t('l2'), kire && hou === 'soroeru' ? t('l3kotowaru') : higashi === 'NEW' ? t('l3new') : t('l3old')];
      for (let i = 1; i <= st; i++) g.append(txt(28, 98 + i * 18, i + '　' + LOG[i], 's' + (i === st ? '' : ' g')));
      if (!st) g.append(txt(28, 116, LOG[0], 's g'));
      if (st >= MAX) g.append(txt(24, 186, t(kire ? (hou === 'soroeru' ? 'r_kotowaru' : 'r_furui') : 'r_ok'), 's' + (kire ? ' r' : ' g')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('yomi'), kotae === 'old' ? t('furui') : kotae === 'NEW' ? t('atarashii') : kotae),
        rd(t('houshin'), t('h_' + hou))), msg(t(st === 0 ? 'p0' : st < MAX ? 'p_tochuu' : !kire ? 'p_ok' : hou === 'soroeru' ? 'p_soroeru' : 'p_kotaeru')));
      view.dataset.v = [kire, hou, st, kotae].join(); if (!u) return;
      if (kire && hou === 'kotaeru' && st >= MAX) api.done(0); if (kire && hou === 'soroeru' && st >= MAX) api.done(1);
    }
    draw();
  });

  add('nijuu', (el, t, api) => {
    let byou = 30, hindo = 4, hou = 'kotaeru', u = 0; const ZAIKO = 10; const view = h('div');
    el.append(slider(t('nagasa'), 5, 120, 5, 30, v => v + t('byou'), v => { byou = +v; u = 1; draw(); }).el,
      slider(t('hindo'), 1, 20, 1, 4, v => (v / 10).toFixed(1) + t('kenbyou'), v => { hindo = +v; u = 1; draw(); }).el,
      h('div', { class: 'row' }, pick([['kotaeru', t('h_kotaeru')], ['soroeru', t('h_soroeru')]], 'kotaeru', v => { hou = v; u = 1; draw(); }).el), view);
    function draw() {
      const kata = Math.floor(byou * hindo / 10), zen = kata * 2;
      const uretta = hou === 'kotaeru' ? Math.min(kata, ZAIKO) * 2 : 0;
      const over = Math.max(0, uretta - ZAIKO), kotowatta = hou === 'kotaeru' ? 0 : zen;
      const g = svg(480, 180, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 20, t('jiku2'), 's'),
        txt(24, 48, t('chumon') + '：' + t('nishi') + ' ' + kata + t('ken') + '、' + t('higashi') + ' ' + kata + t('ken'), 's'),
        txt(24, 78, t('zaiko') + '：' + ZAIKO + t('ken'), 's g'));
      const w = x => Math.max(2, Math.min(300, x / 40 * 300));
      g.append(txt(24, 112, t('uretta') + '：' + uretta + t('ken'), 's'), box(150, 98, w(uretta), 18, 'bxb', 3),
        txt(24, 144, (hou === 'kotaeru' ? t('over') : t('kotowatta')) + '：' + (hou === 'kotaeru' ? over : kotowatta) + t('ken'), 's r'),
        box(150, 130, w(hou === 'kotaeru' ? over : kotowatta), 18, 'bxr', 3),
        txt(24, 176, t(hou === 'kotaeru' ? (over ? 'h_over' : 'h_safe') : 'h_nigashi'), 's' + (hou === 'kotaeru' && over ? ' r' : ' g')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('houshin'), t('h_' + hou)),
        rd(hou === 'kotaeru' ? t('over') : t('kotowatta'), (hou === 'kotaeru' ? over : kotowatta) + t('ken'), (hou === 'kotaeru' ? over : kotowatta) ? 'bad' : 'ok')),
        msg(t(hou === 'soroeru' ? 's_soroeru' : over ? 's_over' : 's_safe')));
      view.dataset.v = [byou, hindo, hou, over, kotowatta].join(); if (!u) return;
      if (hou === 'kotaeru' && over > 0) api.done(0); if (hou === 'soroeru') api.done(1);
    }
    draw();
  });

  add('machi', (el, t, api) => {
    let rt = 30, hou = 'soroeru', u = 0; const view = h('div');
    el.append(slider(t('oufuku'), 2, 300, 2, 30, v => v + t('ms'), v => { rt = +v; u = 1; draw(); }).el,
      h('div', { class: 'row' }, pick([['soroeru', t('h_soroeru')], ['kotaeru', t('h_kotaeru')]], 'soroeru', v => { hou = v; u = 1; draw(); }).el), view);
    function draw() {
      const kaki = hou === 'soroeru' ? rt + 2 : 2, mado = hou === 'soroeru' ? 0 : rt;
      const g = svg(480, 170, { 'data-fit': 1, 'aria-label': t('aria') });
      const w = x => Math.max(3, Math.min(330, x / 320 * 330));
      g.append(txt(20, 20, t('jiku3'), 's'),
        txt(24, 52, t('kakikomi'), 's'), box(110, 38, w(kaki), 20, hou === 'soroeru' ? 'bxr' : 'bxg', 3), txt(116 + w(kaki), 52, kaki + t('ms'), 's'),
        txt(24, 96, t('mado'), 's'), box(110, 82, w(mado), 20, mado ? 'bxa' : 'bxg', 3), txt(116 + w(mado), 96, mado + t('ms'), 's' + (mado ? ' ac' : '')),
        txt(24, 134, t(hou === 'soroeru' ? 'h2_soroeru' : 'h2_kotaeru'), 's g'),
        txt(24, 162, t('chu'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kakikomi'), kaki + t('ms'), kaki > 100 ? 'bad' : 'ok'), rd(t('mado'), mado + t('ms'), mado ? 'bad' : 'ok')),
        msg(t(hou === 'soroeru' ? (rt > 150 ? 's2_osoi' : 's2_soroeru') : 's2_kotaeru')));
      view.dataset.v = [rt, hou, kaki, mado].join(); if (!u) return;
      if (hou === 'soroeru' && rt > 150) api.done(0); if (hou === 'kotaeru') api.done(1);
    }
    draw();
  });
})();
