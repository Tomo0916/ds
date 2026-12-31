/* 技術の紹介「匂いを、数で表す」：電子の鼻 */
(() => {
  const { add, h, svg, txt, box, line, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);
  const TEHON = { coffee: [82, 40, 61, 25, 70, 33, 55, 18], lemon: [30, 75, 22, 68, 35, 80, 20, 60], fish: [55, 28, 88, 20, 42, 25, 90, 35], gas: [20, 35, 30, 90, 25, 40, 28, 85] };
  const NA = ['coffee', 'lemon', 'fish', 'gas'];
  const kyo = (a, b) => Math.sqrt(a.reduce((s, x, i) => s + (x - b[i]) * (x - b[i]), 0));
  const bou = (g, v, X0, Y0, W, hi, cls) => { v.forEach((x, i) => g.append(box(X0 + i * (W + 4), Y0 + hi - x / 100 * hi, W, x / 100 * hi, cls))); };

  add('nosevec', (el, t, api) => {
    let na = 'coffee', u = 0; const view = h('div'), mita = new Set(['coffee']);
    el.append(h('div', { class: 'row' }, pick(NA.map(k => [k, t(k)]), na, v => { na = v; u = 1; mita.add(v); draw(); }).el), view);
    function draw() {
      const v = TEHON[na];
      const g = svg(480, 160, { 'data-fit': 1, 'aria-label': t('aria') });
      bou(g, v, 60, 24, 36, 90, 'bxa');
      v.forEach((x, i) => g.append(txt(60 + i * 40 + 18, 128, String(i + 1), 'm s'), txt(60 + i * 40 + 18, 20, String(x), 'm s')));
      g.append(line(56, 114, 444, 114, 'ln'), txt(60, 148, t('setsumei'), 's'));
      const chikai = NA.filter(k => k !== na).sort((a, b) => kyo(v, TEHON[a]) - kyo(v, TEHON[b]))[0];
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('nioi'), t(na)), rd(t('chikai'), t(chikai) + '（' + kyo(v, TEHON[chikai]).toFixed(0) + '）'), rd(t('mita'), mita.size + '/4')),
        msg(t('s_' + na)));
      view.dataset.v = [na].join(); if (!u) return;
      if (mita.size >= 4) api.done(0); if (na === 'gas') api.done(1);
    }
    draw();
  });

  add('nosedrift', (el, t, api) => {
    const IMA = [78, 44, 58, 29, 73, 30, 52, 22], ZURE = [.45, 1.4, .85, 1.5, .45, 1.4, .8, 1.5];
    let tsuki = 0, kousei = 'nashi', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['nashi', t('nashi')], ['ari', t('ari')]], kousei, v => { kousei = v; u = 1; draw(); }).el),
      slider(t('tsuki'), 0, 6, 1, 0, v => v + t('kagetsu'), v => { tsuki = +v; u = 1; draw(); }).el, view);
    function draw() {
      const r = tsuki / 6;
      let v = IMA.map((x, i) => x * (1 + (ZURE[i] - 1) * r));
      if (kousei === 'ari') v = v.map((x, i) => x / (1 + (ZURE[i] - 1) * r));
      const kotae = NA.reduce((a, b) => kyo(v, TEHON[a]) <= kyo(v, TEHON[b]) ? a : b), atari = kotae === 'coffee';
      const g = svg(480, 170, { 'data-fit': 1, 'aria-label': t('aria') });
      bou(g, TEHON.coffee, 60, 24, 16, 80, 'bx');
      bou(g, v.map(x => Math.min(100, x)), 78, 24, 16, 80, atari ? 'bxa' : 'bxr');
      g.append(line(56, 104, 444, 104, 'ln'), txt(60, 124, t('usui') + '　' + t('koi'), 's'),
        txt(60, 146, t('kotae') + '：' + t(kotae), 'b' + (atari ? ' ac' : ' r')), txt(60, 164, t(atari ? 'atari' : 'hazure'), 's' + (atari ? ' ac' : ' r')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('tsuki'), tsuki + t('kagetsu')), rd(t('kotae'), t(kotae), atari ? 'ok' : 'bad'), rd(t('kyori'), kyo(v, TEHON.coffee).toFixed(0), atari ? 'ok' : 'bad')),
        msg(t(!atari ? 's_hazure' : kousei === 'ari' && tsuki >= 4 ? 's_naotta' : tsuki === 0 ? 's_shinpin' : 's_mada')));
      view.dataset.v = [tsuki, kousei, kotae].join(); if (!u) return;
      if (!atari) api.done(0); if (kousei === 'ari' && tsuki >= 4 && atari) api.done(1);
    }
    draw();
  });

  add('nosemix', (el, t, api) => {
    let tayou = 100, u = 0; const view = h('div');
    el.append(slider(t('tayou'), 0, 100, 10, 100, v => v + '%', v => { tayou = +v; u = 1; draw(); }).el, view);
    function draw() {
      /* 多様性が下がると、どのセンサーも似た反応になる（1本目に近づく） */
      const mazeru = v => v.map(x => v[0] + (x - v[0]) * tayou / 100);
      const T2 = {}; NA.forEach(k => T2[k] = mazeru(TEHON[k]));
      let saisho = 1e9; NA.forEach((a, i) => NA.slice(i + 1).forEach(b => { const d = kyo(T2[a], T2[b]); if (d < saisho) saisho = d; }));
      const wakeru = saisho >= 40;
      const g = svg(480, 170, { 'data-fit': 1, 'aria-label': t('aria') });
      NA.forEach((k, i) => { const y = 20 + i * 34;
        T2[k].forEach((x, j) => g.append(box(120 + j * 38, y, Math.max(2, x / 100 * 34), 14, 'bxa')));
        g.append(txt(112, y + 12, t(k), 'e s')); });
      g.append(txt(120, 168, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('tayou'), tayou + '%'), rd(t('hanare'), saisho.toFixed(0), wakeru ? 'ok' : 'bad'), rd(t('wakeru'), t(wakeru ? 'dekiru' : 'dekinai'), wakeru ? 'ok' : 'bad')),
        msg(t(tayou <= 20 ? 's_onaji' : wakeru ? 's_yoi' : 's_bimyou')));
      view.dataset.v = [tayou, saisho.toFixed(0)].join(); if (!u) return;
      if (!wakeru) api.done(0); if (tayou >= 90) api.done(1);
    }
    draw();
  });
})();
