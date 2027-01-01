/* 講座「2つの台帳を、そろえて書く」 */
(() => {
  const { add, h, s, svg, txt, box, line, btn, pick, slider } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('junbi', (el, t, api) => {
    let mode = 'ok', st = 0, u = 0; const view = h('div');
    const MAX = 5;
    el.append(h('div', { class: 'row' }, pick([['ok', t('m_ok')], ['ng', t('m_ng')], ['ochi', t('m_ochi')]], 'ok', v => { mode = v; st = 0; u = 1; draw(); }).el),
      h('div', { class: 'row' }, btn(t('susumu'), () => { if (st < MAX) { st++; u = 1; draw(); } }, 'p'), btn(t('saigo'), () => { st = MAX; u = 1; draw(); }), btn(t('hajime'), () => { st = 0; u = 1; draw(); })), view);
    function jyoutai() {
      if (st === 0) return ['machi', 'machi', 'machi'];
      if (st === 1) return ['kiku', 'machi', 'machi'];
      if (st === 2) return ['kiku', 'youi', mode === 'ng' ? 'dame' : 'youi'];
      if (st === 3) return [mode === 'ng' ? 'torikesu' : 'kakutei', 'youi', mode === 'ng' ? 'dame' : 'youi'];
      if (st === 4) return mode === 'ochi' ? ['ochita', 'youi', 'youi'] : [mode === 'ng' ? 'torikesu' : 'kakutei', mode === 'ng' ? 'modosu' : 'kaita', mode === 'ng' ? 'modosu' : 'kaita'];
      return mode === 'ochi' ? ['ochita', 'chuuzuri', 'chuuzuri'] : [mode === 'ng' ? 'torikesu' : 'kakutei', mode === 'ng' ? 'modosu' : 'kaita', mode === 'ng' ? 'modosu' : 'kaita'];
    }
    function draw() {
      const j = jyoutai(), kekka = st < 3 ? 'mitei' : mode === 'ochi' && st >= 4 ? 'chuuzuri' : mode === 'ng' ? 'torikesu' : 'kakutei';
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 20, t('jiku'), 's'));
      const NM = [t('chousei'), 'A', 'B'], XS = [60, 240, 400];
      XS.forEach((x, i) => { const cl = j[i] === 'ochita' ? 'bxr' : j[i] === 'dame' ? 'bxr' : j[i] === 'kaita' ? 'bxg' : j[i] === 'chuuzuri' ? 'bxa' : 'bx';
        g.append(box(x - 48, 36, 96, 26, cl, 4), txt(x, 53, NM[i], 'm s'), txt(x, 80, t('j_' + j[i]), 'm s' + (j[i] === 'chuuzuri' || j[i] === 'dame' ? ' r' : ''))); });
      if (st >= 1 && st <= 2) { g.append(line(108, 49, 192, 49, 'lna'), line(288, 49, 352, 49, 'lna')); }
      const LOG = [t('l0'), t('l1'), mode === 'ng' ? t('l2ng') : t('l2'), mode === 'ng' ? t('l3ng') : t('l3'), mode === 'ochi' ? t('l4ochi') : mode === 'ng' ? t('l4ng') : t('l4'), mode === 'ochi' ? t('l5ochi') : t('l5')];
      for (let i = 1; i <= st; i++) g.append(txt(28, 100 + i * 18, i + '　' + LOG[i], 's' + (i === st ? '' : ' g')));
      if (st === 0) g.append(txt(28, 118, LOG[0], 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('dankai'), st + ' / ' + MAX), rd(t('kekka'), t('k_' + kekka), kekka === 'kakutei' ? 'ok' : kekka === 'mitei' ? '' : 'bad')),
        msg(t(st >= 3 ? 's5_' + mode : st === 2 ? 's2_' + (mode === 'ng' ? 'ng' : 'ok') : 's' + st)));
      view.dataset.v = [mode, st, kekka].join(); if (!u) return;
      if (mode === 'ng' && st >= 4) api.done(0); if (mode === 'ochi' && st >= 5) api.done(1);
    }
    draw();
  });

  add('nigiru', (el, t, api) => {
    let n = 2, rt = 20, u = 0; const view = h('div');
    el.append(slider(t('ninzu'), 2, 8, 1, 2, v => v + t('dai'), v => { n = +v; u = 1; draw(); }).el,
      slider(t('oufuku'), 5, 600, 5, 20, v => v + t('ms'), v => { rt = +v; u = 1; draw(); }).el, view);
    function draw() {
      const lock = rt * 2, ken = Math.round(1000 / lock), sorou = Math.pow(0.99, n), torikesu = (1 - sorou) * 100;
      const g = svg(480, 180, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 20, t('jiku2'), 's'));
      const w1 = Math.min(150, rt / 600 * 150);
      g.append(txt(24, 48, t('junbi2'), 's'), box(120, 34, Math.max(3, w1), 18, 'bxb', 3), txt(126 + w1, 48, rt + t('ms'), 's'),
        txt(24, 80, t('kakutei2'), 's'), box(120, 66, Math.max(3, w1), 18, 'bxb', 3), txt(126 + w1, 80, rt + t('ms'), 's'),
        txt(24, 112, t('lock'), 's'), box(120, 98, Math.max(3, w1 * 2), 18, lock > 1000 ? 'bxr' : 'bxa', 3), txt(126 + w1 * 2, 112, lock + t('ms'), 's' + (lock > 1000 ? ' r' : '')),
        txt(24, 144, t('ken') + '：' + ken + t('kenbyou'), 's' + (ken < 10 ? ' r' : '')),
        txt(24, 170, t('torikesu2') + '：' + torikesu.toFixed(1) + '%', 's' + (torikesu > 5 ? ' r' : ' g')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('lock'), lock + t('ms'), lock > 1000 ? 'bad' : 'ok'), rd(t('torikesu2'), torikesu.toFixed(1) + '%', torikesu > 5 ? 'bad' : 'ok')),
        msg(t(lock > 1000 ? 's_osoi' : torikesu > 5 ? 's_ooi' : 's_futsuu')));
      view.dataset.v = [n, rt, lock, ken].join(); if (!u) return;
      if (lock > 1000) api.done(0); if (n >= 6) api.done(1);
    }
    draw();
  });

  add('tsugunai', (el, t, api) => {
    const STEP = ['zaiko', 'harai', 'haisou'];
    let shippai = 1, st = 0, u = 0; const view = h('div'); const MAX = 6;
    el.append(h('div', { class: 'row' }, pick([['1', t('f1')], ['2', t('f2')], ['0', t('f0')]], '1', v => { shippai = +v; st = 0; u = 1; draw(); }).el),
      h('div', { class: 'row' }, btn(t('susumu'), () => { if (st < MAX) { st++; u = 1; draw(); } }, 'p'), btn(t('saigo'), () => { st = MAX; u = 1; draw(); }), btn(t('hajime'), () => { st = 0; u = 1; draw(); })), view);
    function draw() {
      const sumi = [], stt = [];
      let susunda = Math.min(st, shippai === 0 ? 3 : shippai + 1);
      for (let i = 0; i < 3; i++) {
        if (shippai && i === shippai && st > shippai) stt.push('sippai');
        else if (i < susunda) stt.push('sumi');
        else stt.push('mada');
      }
      if (shippai && st > shippai + 1) { const modosu = st - shippai - 1;
        for (let k = 0; k < modosu && k < shippai; k++) stt[shippai - 1 - k] = 'keshita'; }
      const owari = shippai === 0 ? st >= 3 : st >= shippai + 1 + shippai;
      const g = svg(480, 180, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 20, t('jiku3'), 's'));
      STEP.forEach((k, i) => { const y = 34 + i * 34, s2 = stt[i];
        g.append(txt(28, y + 17, (i + 1) + '　' + t(k), 's'),
          box(250, y, 110, 24, s2 === 'sumi' ? 'bxg' : s2 === 'sippai' ? 'bxr' : s2 === 'keshita' ? 'bxa' : 'bx', 4),
          txt(305, y + 17, t('st_' + s2), 'm s')); });
      g.append(txt(24, 156, t('mieru') + '：' + t(stt.some(x => x === 'sumi') && !owari ? 'tochuu' : owari ? (shippai ? 'modotta' : 'kanryou') : 'nashi'), 's'),
        txt(24, 176, t(owari ? (shippai ? 'h_modoshi' : 'h_kanryou') : 'h_tochuu'), 's' + (owari && shippai ? ' ac' : '')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('dankai'), st + ' / ' + MAX), rd(t('kekka'), t(owari ? (shippai ? 'k_modoshi' : 'k_kanryou') : 'k_tochuu'), owari && !shippai ? 'ok' : owari ? 'bad' : '')),
        msg(t(!st ? 'p0' : owari ? (shippai ? 'p_modoshi' : 'p_kanryou') : st > shippai && shippai ? 'p_sippai' : 'p_susumu')));
      view.dataset.v = [shippai, st, stt.join('/')].join(); if (!u) return;
      if (shippai && owari) api.done(0); if (!shippai && owari) api.done(1);
    }
    draw();
  });
})();
