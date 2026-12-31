/* 講座「書いたとおりに動いているか、自分で確かめる」 */
(() => {
  const { add, h, svg, txt, box, line, slider, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);
  const DATA = [2, 5, 8, 11, 14, 19, 23];

  add('invariant', (el, t, api) => {
    let bug = 0, step = 0, u = 0; const view = h('div'), TARGET = 5;
    const hashiru = () => { let lo = 0, hi = DATA.length - 1; const log = [[lo, hi]];
      while (lo <= hi && log.length < 8) { const mid = (lo + hi) >> 1;
        if (DATA[mid] === TARGET) { log.push([lo, hi, mid, 'atari']); break; }
        if (DATA[mid] < TARGET) lo = mid + 1; else if (bug) lo = mid + 1; else hi = mid - 1;
        log.push([lo, hi, mid]); }
      return log; };
    el.append(h('div', { class: 'row' }, pick([['0', t('tadashii')], ['1', t('bug')]], '0', v => { bug = +v; step = 0; u = 1; draw(); }).el,
      btn(t('susumu'), () => { step = Math.min(hashiru().length - 1, step + 1); u = 1; draw(); }, 'primary'),
      btn(t('modosu'), () => { step = 0; u = 1; draw(); }, 'sm')), view);
    function draw() {
      const log = hashiru(), [lo, hi, mid, atari] = log[Math.min(step, log.length - 1)];
      const ichi = DATA.indexOf(TARGET), mamoru = ichi >= lo && ichi <= hi;
      const owari = step >= log.length - 1;
      const g = svg(480, 170, { 'data-fit': 1, 'aria-label': t('aria') });
      DATA.forEach((v, i) => { const x = 20 + i * 64, naka = i >= lo && i <= hi;
        g.append(box(x, 44, 56, 34, i === ichi ? 'bxg' : naka ? 'bxa' : 'bx'), txt(x + 28, 66, String(v), 'm s mono' + (naka ? '' : ' g')));
        if (mid === i && step > 0) g.append(txt(x + 28, 36, t('mannaka'), 'm s ac')); });
      g.append(txt(20, 100, t('han') + '：' + lo + ' 〜 ' + hi, 's'),
        box(20, 112, 440, 30, mamoru ? 'bxg' : 'bxr'),
        txt(240, 132, t(mamoru ? 'tamotsu' : 'yabureta'), 'm s' + (mamoru ? ' g' : ' r')),
        txt(20, 164, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('han'), lo + ' 〜 ' + hi), rd(t('fuhen'), t(mamoru ? 'tamotsu' : 'yabureta'), mamoru ? 'ok' : 'bad')),
        msg(t(!mamoru ? (owari ? 's_nai' : 's_yabure') : atari ? 's_atari' : step === 0 ? 's_hajime' : 's_tochuu')));
      view.dataset.v = [bug, step, lo, hi, mamoru ? 1 : 0].join(); if (!u) return;
      if (!mamoru) api.done(0); if (atari) api.done(1);
    }
    draw();
  });

  add('contract', (el, t, api) => {
    const C = [['seijou', 1, 1], ['narabi', 0, 1], ['jissou', 1, 0]];
    let i = 0, u = 0; const view = h('div'), mita = new Set([0]);
    el.append(h('div', { class: 'row' }, pick(C.map((c, k) => [String(k), t(c[0])]), '0', v => { i = +v; u = 1; mita.add(i); draw(); }).el), view);
    function draw() {
      const [na, zen, go] = C[i];
      const doko = !zen ? 'yobu' : !go ? 'naka' : 'nashi';
      const g = svg(480, 190, { 'data-fit': 1, 'aria-label': t('aria') });
      const M = [['yobu2', 20, zen], ['jizen', 140, zen], ['honntai', 260, zen && go], ['jigo', 380, zen && go]];
      M.forEach(([k, x, ok], j) => {
        g.append(box(x, 50, 86, 40, ok ? 'bxa' : 'bxr'), txt(x + 43, 68, t(k), 'm s' + (ok ? '' : ' r')),
          txt(x + 43, 84, t(ok ? 'tsuuka' : 'tomaru'), 'm s' + (ok ? ' g' : ' r')));
        if (j) g.append(line(x - 28, 70, x - 4, 70, 'lna')); });
      g.append(txt(20, 42, t('nagare'), 's'),
        box(20, 108, 440, 32, doko === 'nashi' ? 'bxg' : 'bxr'), txt(240, 129, t('d_' + doko), 'm s' + (doko === 'nashi' ? ' g' : ' r')),
        txt(20, 162, t('setsumei'), 's'), txt(20, 182, t('setsumei2'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('baai'), t(na)), rd(t('tomatta'), t('d_' + doko), doko === 'nashi' ? 'ok' : 'bad')),
        msg(t('s_' + na)));
      view.dataset.v = [na, doko].join(); if (!u) return;
      if (i === 2) api.done(0); if (mita.size >= 3) api.done(1);
    }
    draw();
  });

  add('failfast', (el, t, api) => {
    let on = 1, u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['1', t('ari')], ['0', t('nashi')]], '1', v => { on = +v; u = 1; draw(); }).el), view);
    function draw() {
      const DAN = ['nyuuryoku', 'keisan1', 'keisan2', 'hozon', 'hyouji'];
      const kowareru = 1, deru = on ? 1 : 4;  /* 2段目で壊れ、表明がなければ5段目で変な結果 */
      const g = svg(480, 180, { 'data-fit': 1, 'aria-label': t('aria') });
      DAN.forEach((k, j) => { const x = 16 + j * 92, warui = j >= kowareru, koko = j === deru;
        g.append(box(x, 44, 80, 38, koko ? 'bxr' : warui ? 'bxk' : 'bxa'), txt(x + 40, 62, t(k), 'm s' + (koko ? ' r' : '')),
          txt(x + 40, 77, t(koko ? 'koko' : warui ? 'hen' : 'seijou'), 'm s' + (koko ? ' r' : warui ? ' g' : ' g')));
        if (j) g.append(line(x - 10, 63, x - 2, 63, 'lna')); });
      g.append(txt(16, 36, t('nagare'), 's'), txt(16, 112, t(on ? 'z_ari' : 'z_nashi'), 's' + (on ? ' g' : ' r')),
        txt(16, 140, t('kyori') + '：' + (deru - kowareru) + t('dan'), 's'),
        txt(16, 170, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('hyoumei'), t(on ? 'ari' : 'nashi')), rd(t('kyori'), (deru - kowareru) + t('dan'), on ? 'ok' : 'bad')),
        msg(t(on ? 's_ari' : 's_nashi')));
      view.dataset.v = [on, deru].join(); if (!u) return;
      if (!on) api.done(0); if (on) api.done(1);
    }
    draw();
  });
})();
