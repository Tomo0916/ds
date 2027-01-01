/* 講座「どこまで見えてしまうか」 */
(() => {
  const { add, h, s, svg, txt, box, line, slider, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('ijou', (el, t, api) => {
    const SEQ = {
      dirty: [['a', 'w1'], ['b', 'r1'], ['a', 'rb'], ['b', 'r2']],
      nonrep: [['b', 'r1'], ['a', 'w1'], ['a', 'cm'], ['b', 'r2']],
      phantom: [['b', 'c1'], ['a', 'ins'], ['a', 'cm'], ['b', 'c2']]
    };
    let kind = 'dirty', step = 0, u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['dirty', t('dirty')], ['nonrep', t('nonrep')], ['phantom', t('phantom')]], 'dirty', v => { kind = v; step = 0; u = 1; draw(); }).el),
      h('div', { class: 'row' }, btn(t('susumu'), () => { if (step < SEQ[kind].length) step++; u = 1; draw(); }, 'sm'),
        btn(t('saigo'), () => { step = SEQ[kind].length; u = 1; draw(); }, 'sm'),
        btn(t('modosu'), () => { step = 0; u = 1; draw(); }, 'sm')), view);
    function draw() {
      const sq = SEQ[kind], owari = step >= sq.length;
      const g = svg(480, 210, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 24, t('jiku'), 's'), txt(40, 46, t('ta'), 's'), txt(270, 46, t('tb'), 's'),
        line(240, 34, 240, 200, 'lns'));
      sq.forEach(([who, act], i) => { const y = 58 + i * 34, done = i < step, now = i === step - 1;
        const x = who === 'a' ? 30 : 256;
        g.append(box(x, y, 200, 26, now ? 'bxa' : done ? 'bxs' : 'bxs', 4),
          txt(x + 100, y + 17, t('k_' + act), 'm s' + (done ? '' : ' g'))); });
      g.append(txt(20, 204, t(owari ? 'r_' + kind : 'tochuu'), 's' + (owari ? ' r' : '')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('ijou2'), t(kind)), rd(t('susunda'), step + ' / ' + sq.length)),
        msg(t(owari ? 's_' + kind : step === 0 ? 's_hajime' : 's_tochuu')));
      view.dataset.v = [kind, step].join(); if (!u) return;
      if (owari) api.done(0); if (kind === 'phantom') api.done(1);
    }
    draw();
  });

  add('dankai', (el, t, api) => {
    const L = { ru: [1, 1, 1, 1], rc: [0, 1, 1, 1], rr: [0, 0, 1, 1], ser: [0, 0, 0, 0] };
    const IJ = ['dirty', 'nonrep', 'phantom', 'serial'];
    const MACHI = { ru: 0, rc: 1, rr: 2, ser: 3 };
    let cur = 'rc', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick(Object.keys(L).map(k => [k, t(k)]), 'rc', v => { cur = v; u = 1; draw(); }).el), view);
    function draw() {
      const v = L[cur], nokoru = v.reduce((a, b) => a + b, 0);
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 24, t('jiku2'), 's'));
      IJ.forEach((k, i) => { const y = 40 + i * 30;
        g.append(txt(24, y + 17, t(k), 's'), box(280, y, 50, 24, v[i] ? 'bxr' : 'bxg', 4),
          txt(305, y + 17, v[i] ? '×' : '○', 'm s' + (v[i] ? ' r' : ' ac')),
          txt(344, y + 17, t(v[i] ? 'okiru' : 'okinai'), 's' + (v[i] ? ' r' : ' g'))); });
      g.append(txt(24, 178, t('machi') + '：' + '■'.repeat(MACHI[cur] + 1) + '　' + t('m_' + cur), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('dan'), t(cur)), rd(t('nokoru'), nokoru + ' / 4', nokoru ? 'bad' : 'ok')),
        msg(t('s_' + cur)));
      view.dataset.v = [cur, nokoru].join(); if (!u) return;
      if (cur === 'ser') api.done(0); if (cur === 'ru') api.done(1);
    }
    draw();
  });

  add('kakikae', (el, t, api) => {
    let dan = 'rr', step = 0, u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['rr', t('rr')], ['ser', t('ser')]], 'rr', v => { dan = v; step = 0; u = 1; draw(); }).el),
      h('div', { class: 'row' }, btn(t('susumu'), () => { if (step < 4) step++; u = 1; draw(); }, 'sm'),
        btn(t('saigo'), () => { step = 4; u = 1; draw(); }, 'sm'),
        btn(t('modosu'), () => { step = 0; u = 1; draw(); }, 'sm')), view);
    function draw() {
      const ser = dan === 'ser';
      const LINES = [t('l1'), t('l2'), t('l3'), t('l4')];
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 24, t('jiku3'), 's'));
      LINES.forEach((k, i) => { const y = 38 + i * 30, done = i < step;
        g.append(box(24, y, 420, 26, i === step - 1 ? 'bxa' : 'bxs', 4), txt(34, y + 17, k, 's' + (done ? '' : ' g'))); });
      const owari = step >= 4;
      g.append(txt(24, 176, t(owari ? (ser ? 'ser_ng' : 'rr_ok') : 'tochuu2'), 's' + (owari && !ser ? ' r' : ' ac')));
      if (owari) g.append(txt(24, 196, t(ser ? 'ser_setsumei' : 'rr_setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('dan'), t(dan)), rd(t('kekka'), owari ? t(ser ? 'katahou' : 'ryouhou') : '—', owari ? (ser ? 'ok' : 'bad') : '')),
        msg(t(!owari ? 's_mada' : ser ? 's_ser' : 's_rr')));
      view.dataset.v = [dan, step].join(); if (!u) return;
      if (!ser && step >= 4) api.done(0); if (ser && step >= 4) api.done(1);
    }
    draw();
  });
})();
