/* 技術紹介「動いている機械を、更新する」 */
(() => {
  const { add, h, s, svg, txt, box, line, slider, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('nimen', (el, t, api) => {
    let mode = 'ok', st = 0, u = 0; const MAX = 6; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['ok', t('m_ok')], ['denki', t('m_denki')], ['kidou', t('m_kidou')]], 'ok', v => { mode = v; st = 0; u = 1; draw(); }).el),
      h('div', { class: 'row' }, btn(t('susumu'), () => { if (st < MAX) { st++; u = 1; draw(); } }, 'p'), btn(t('saigo'), () => { st = MAX; u = 1; draw(); }), btn(t('hajime'), () => { st = 0; u = 1; draw(); })), view);
    function draw() {
      const tomaru = mode === 'denki' ? 3 : mode === 'kidou' ? 5 : 99, ima = Math.min(st, tomaru);
      const Bjoutai = ima < 2 ? 'furui' : ima < 3 ? 'fuka' : ima < 4 ? 'kakikomi' : mode === 'kidou' && ima >= 5 ? 'fuka' : 'atarashii';
      const ugoku = (mode === 'ok' && ima >= 6) ? 'B' : 'A';
      const owari = st >= MAX;
      const g = svg(480, 190, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 20, t('jiku'), 's'));
      [['A', 120, ugoku === 'A'], ['B', 340, ugoku === 'B']].forEach(([nm, x, on]) => {
        g.append(box(x - 80, 34, 160, 30, on ? 'bxg' : 'bx', 4), txt(x, 54, t('men') + nm + (on ? '（' + t('ugoku') + '）' : ''), 'm s'));
      });
      g.append(txt(120, 84, t('j_atarashii'), 'm s g'), txt(340, 84, t('j_' + Bjoutai), 'm s' + (Bjoutai === 'fuka' ? ' r' : Bjoutai === 'atarashii' ? ' ac' : ' g')));
      const LOG = [t('l0'), t('l1'), t('l2'), t('l3'), t('l4'), t('l5'), t('l6')];
      for (let i = 1; i <= ima; i++) g.append(txt(28, 96 + i * 16, i + '　' + LOG[i], 's' + (i === ima ? '' : ' g')));
      if (!st) g.append(txt(28, 112, LOG[0], 's g'));
      if (st > tomaru) g.append(txt(28, 96 + (tomaru + 1) * 16, t('x_' + mode), 's r'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('ugokimen'), t('men') + ugoku), rd(t('kekka'), t(!owari ? 'k_tochuu' : 'k_' + mode), !owari ? '' : mode === 'ok' ? 'ok' : 'bad')),
        msg(t(st === 0 ? 'p0' : !owari ? 'p_tochuu' : 'p_' + mode)));
      view.dataset.v = [mode, st, ugoku].join(); if (!u) return;
      if (mode === 'denki' && owari) api.done(0); if (mode === 'kidou' && owari) api.done(1);
    }
    draw();
  });

  add('sabun', (el, t, api) => {
    let pct = 3, awanai = 0, u = 0; const view = h('div');
    el.append(slider(t('kawatta'), 1, 60, 1, 3, v => v + '%', v => { pct = +v; u = 1; draw(); }).el,
      h('div', { class: 'row' }, pick([['0', t('a_au')], ['1', t('a_awanai')]], '0', v => { awanai = +v; u = 1; draw(); }).el), view);
    function draw() {
      const zen = 2048, sab = Math.round(zen * pct / 100), okuru = awanai ? zen : sab;
      const fun = okuru / 60, zenfun = zen / 60;
      const g = svg(480, 186, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 20, t('jiku2'), 's'));
      const w = x => Math.max(3, x / zen * 324);
      g.append(txt(24, 48, t('marugoto'), 's'), box(120, 34, w(zen), 20, 'bx', 3), txt(24, 68, zen + ' MiB / ' + zenfun.toFixed(0) + t('fun'), 's g'),
        txt(24, 104, t('sabun2'), 's'), box(120, 90, w(sab), 20, 'bxb', 3), txt(24, 124, sab + ' MiB / ' + (sab / 60).toFixed(1) + t('fun'), 's g'),
        txt(24, 156, t('jissai') + '：' + okuru + ' MiB（' + fun.toFixed(1) + t('fun') + '）', 's' + (awanai ? ' r' : ' ac')),
        txt(24, 178, t(awanai ? 'h_awanai' : pct > 40 ? 'h_ooi' : 'h_sukunai'), 's' + (awanai ? ' r' : ' g')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('okuru'), okuru + ' MiB', awanai ? 'bad' : 'ok'), rd(t('jikan'), fun.toFixed(1) + t('fun'))),
        msg(t(awanai ? 's_awanai' : pct > 40 ? 's_ooi' : 's_sukunai')));
      view.dataset.v = [pct, awanai, okuru].join(); if (!u) return;
      if (awanai) api.done(0); if (!awanai && pct > 40) api.done(1);
    }
    draw();
  });

  add('shirushi', (el, t, api) => {
    let kensa = 1, jitai = 'ugoku', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['1', t('k_ari')], ['0', t('k_nashi')]], '1', v => { kensa = +v; u = 1; draw(); }).el,
      pick([['ugoku', t('j_ugoku')], ['kowareta', t('j_kowareta')], ['shinai', t('j_shinai')]], 'ugoku', v => { jitai = v; u = 1; draw(); }).el), view);
    function draw() {
      const kidou = jitai !== 'shinai';
      const shirushiTsuku = kidou && (kensa ? jitai === 'ugoku' : true);
      const modoru = !shirushiTsuku;
      const g = svg(480, 170, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 20, t('jiku3'), 's'));
      const ROW = [[t('r_kidou'), kidou], [t('r_kensa'), kensa ? (jitai === 'ugoku') : null], [t('r_shirushi'), shirushiTsuku], [t('r_modoru'), modoru]];
      ROW.forEach(([nm, v], i) => { const y = 32 + i * 30;
        g.append(txt(28, y + 17, nm, 's'),
          box(300, y, 80, 24, v === null ? 'bx' : v ? 'bxg' : 'bxr', 4),
          txt(340, y + 17, v === null ? t('shinai2') : t(v ? 'hai' : 'iie'), 'm s')); });
      g.append(txt(24, 168, t(shirushiTsuku && jitai === 'kowareta' ? 'h_abunai' : shirushiTsuku ? 'h_ok' : 'h_modoru'), 's' + (shirushiTsuku && jitai === 'kowareta' ? ' r' : ' g')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('hantei'), t(shirushiTsuku ? 'seikou' : 'modosu'), shirushiTsuku && jitai === 'kowareta' ? 'bad' : shirushiTsuku ? 'ok' : 'bad'), rd(t('kensaK'), t(kensa ? 'k_ari' : 'k_nashi'))),
        msg(t((kensa ? 'a_' : 'b_') + jitai)));
      view.dataset.v = [kensa, jitai, shirushiTsuku].join(); if (!u) return;
      if (!kensa && jitai === 'kowareta') api.done(0); if (kensa && jitai === 'kowareta') api.done(1);
    }
    draw();
  });
})();
