/* 講座「秘密を明かさずに、知っていると納得させる」 */
(() => {
  const { add, h, s, svg, txt, box, line, path, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('cavetest', (el, t, api) => {
    let n = 1, shitteru = 0, u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['0', t('shiranai')], ['1', t('shitteru')]], '0', v => { shitteru = +v; u = 1; draw(); }).el),
      slider(t('kurikaeshi'), 1, 40, 1, 1, v => v + t('kai'), v => { n = +v; u = 1; draw(); }).el, view);
    function draw() {
      const p = Math.pow(0.5, n), tooru = shitteru ? 1 : p;
      const g = svg(480, 192, { 'data-fit': 1, 'aria-label': t('aria') });
      const W = 420, H = 26;
      g.append(txt(20, 26, t('bar'), 's'), box(20, 40, W, H, 'bxs', 3));
      const w = Math.max(1.5, W * tooru);
      g.append(box(20, 40, w, H, shitteru ? 'bxg' : 'bxr', 3),
        txt(20, 92, t('tooru') + '：' + (tooru >= 0.01 ? (tooru * 100).toFixed(1) + '%' : '1/' + Math.pow(2, n).toLocaleString('ja-JP')), 's' + (shitteru ? ' ac' : ' r')),
        txt(20, 122, t(shitteru ? 'z_shiru' : 'z_shiranai'), 's'),
        txt(20, 154, t('wakaranai'), 's'),
        txt(20, 186, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kurikaeshi'), n + t('kai')), rd(t('tooru'), tooru >= 0.01 ? (tooru * 100).toFixed(1) + '%' : '1/' + Math.pow(2, n).toLocaleString('ja-JP'), shitteru ? 'ok' : 'bad')),
        msg(t(shitteru ? 's_shiru' : n >= 20 ? 's_ooi' : n <= 2 ? 's_sukunai' : 's_chuu')));
      view.dataset.v = [shitteru, n].join(); if (!u) return;
      if (!shitteru && n >= 20) api.done(0); if (shitteru) api.done(1);
    }
    draw();
  });

  add('commitment', (el, t, api) => {
    let fuu = 1, dete = 0, u = 0; const view = h('div');
    const R = rng(7);
    el.append(h('div', { class: 'row' }, pick([['1', t('fuuari')], ['0', t('fuunashi')]], '1', v => { fuu = +v; u = 1; dete = 0; draw(); }).el,
      btn(t('nageru'), () => { dete = R() < 0.5 ? 1 : 2; u = 1; draw(); }, 'sm')), view);
    function draw() {
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria') });
      const ST = [['p0', fuu ? 'done' : 'skip'], ['p1', dete ? 'done' : 'now'], ['p2', dete ? 'done' : 'mada']];
      ST.forEach(([k, st], j) => { const y = 30 + j * 42;
        g.append(box(20, y, 300, 30, st === 'done' ? 'bxa' : st === 'skip' ? 'bxk' : 'bx', 4),
          txt(34, y + 20, t(k), 's' + (st === 'skip' ? ' g' : '')),
          txt(336, y + 20, t('st_' + st), 's' + (st === 'skip' ? ' r' : st === 'done' ? ' ac' : ' g'))); });
      g.append(txt(20, 172, dete ? t(fuu ? 'z_seikou' : 'z_atodashi') : t('z_mae'), 's' + (dete && !fuu ? ' r' : '')),
        txt(20, 194, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('fuu'), t(fuu ? 'fuuari' : 'fuunashi'), fuu ? 'ok' : 'bad'), rd(t('deta'), dete ? t('q' + dete) : '—'), rd(t('shinyou'), t(dete ? (fuu ? 'takai' : 'hikui') : 'mada2'), dete && !fuu ? 'bad' : '')),
        msg(t(!dete ? 's_mae' : fuu ? 's_ari' : 's_nashi')));
      view.dataset.v = [fuu, dete].join(); if (!u) return;
      if (dete && !fuu) api.done(0); if (dete && fuu) api.done(1);
    }
    draw();
  });

  add('ageonly', (el, t, api) => {
    let how = 'menkyo', u = 0; const view = h('div');
    const KOU = { menkyo: ['namae', 'umare', 'juusho', 'bangou', 'kao'], app: ['umare'], zk: [] };
    el.append(h('div', { class: 'row' }, pick([['menkyo', t('menkyo')], ['app', t('app')], ['zk', t('zk')]], 'menkyo', v => { how = v; u = 1; draw(); }).el), view);
    function draw() {
      const w = KOU[how], ALL = ['namae', 'umare', 'juusho', 'bangou', 'kao'];
      const g = svg(480, 206, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 26, t('aiteni'), 's'));
      ALL.forEach((k, j) => { const x = 20 + (j % 3) * 150, y = 40 + Math.floor(j / 3) * 40, watasu = w.includes(k);
        g.append(box(x, y, 136, 28, watasu ? 'bxr' : 'bxk', 4), txt(x + 68, y + 19, t(k), 'm s' + (watasu ? '' : ' g'))); });
      g.append(box(20, 122, 286, 28, 'bxg', 4), txt(34, 141, t('kekka'), 's'),
        txt(20, 176, t('kosuu') + '：' + w.length + t('ko') + ' / 5' + t('ko'), 's' + (w.length ? ' r' : ' ac')),
        txt(20, 200, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('houhou'), t(how)), rd(t('kosuu'), w.length + t('ko'), w.length ? 'bad' : 'ok'), rd(t('wakaru'), t('ijou'))),
        msg(t('s_' + how)));
      view.dataset.v = [how, w.length].join(); if (!u) return;
      if (how === 'menkyo') api.done(0); if (how === 'zk') api.done(1);
    }
    draw();
  });
})();
