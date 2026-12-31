/* 技術の紹介「変わったところだけ、作り直す」 */
(() => {
  const { add, h, s, svg, txt, box, line, slider, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('incbuild', (el, t, api) => {
    const DEP = { 'gamen.o': ['gamen.c', 'kyoutsuu.h'], 'keisan.o': ['keisan.c', 'kyoutsuu.h'], 'db.o': ['db.c'], app: ['gamen.o', 'keisan.o', 'db.o'] };
    const J = { 'gamen.o': 4, 'keisan.o': 6, 'db.o': 3, app: 2 }, SRC = ['gamen.c', 'keisan.c', 'db.c', 'kyoutsuu.h'];
    let kaeta = 'db.c', u = 0; const view = h('div'), mita = new Set(['db.c']);
    el.append(h('div', { class: 'row' }, pick(SRC.map(x => [x, x]), 'db.c', v => { kaeta = v; u = 1; mita.add(v); draw(); }).el), view);
    function draw() {
      const kw = new Set([kaeta]), yaru = [];
      ['gamen.o', 'keisan.o', 'db.o', 'app'].forEach(n => { if (DEP[n].some(m => kw.has(m))) { yaru.push(n); kw.add(n); } });
      const byou = yaru.reduce((a, n) => a + J[n], 0), zen = 15;
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria') });
      const PX = { 'gamen.c': 20, 'kyoutsuu.h': 140, 'keisan.c': 260, 'db.c': 370 };
      SRC.forEach(n => { const x = PX[n], ima = n === kaeta;
        g.append(box(x, 26, 100, 22, ima ? 'bxr' : 'bx', 3), txt(x + 50, 42, n, 'm s' + (ima ? '' : ' g'))); });
      const OX = { 'gamen.o': 30, 'keisan.o': 180, 'db.o': 330 };
      ['gamen.o', 'keisan.o', 'db.o'].forEach(n => { const x = OX[n], y = 96, nao = yaru.includes(n);
        g.append(box(x, y, 110, 24, nao ? 'bxr' : 'bxa', 3), txt(x + 55, y + 16, n, 'm s'));
        DEP[n].forEach(m => g.append(line(PX[m] + 50, 48, x + 55, y, kw.has(m) ? 'lnr' : 'lng'))); });
      g.append(box(180, 150, 110, 24, yaru.includes('app') ? 'bxr' : 'bxa', 3), txt(235, 166, 'app', 'm s'));
      ['gamen.o', 'keisan.o', 'db.o'].forEach(n => g.append(line(OX[n] + 55, 120, 235, 150, yaru.includes(n) ? 'lnr' : 'lng')));
      g.append(txt(20, 196, t('akai') + '：' + yaru.join('、'), 's r'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kaeta'), kaeta), rd(t('sabun'), byou + t('byou'), byou < zen ? 'ok' : 'bad'), rd(t('zenbu'), zen + t('byou'))),
        msg(t(kaeta === 'kyoutsuu.h' ? 's_h' : 's_c')));
      view.dataset.v = [kaeta, byou].join(); if (!u) return;
      if (kaeta === 'kyoutsuu.h') api.done(0); if (mita.size >= 3) api.done(1);
    }
    draw();
  });

  add('stamp', (el, t, api) => {
    const CASE = [['c0', 1, 1], ['c1', 1, 0], ['c2', 0, 1]];
    let naiyou = 1, k = 0, u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['1', t('naiyou')], ['0', t('jikoku')]], '1', v => { naiyou = +v; u = 1; draw(); }).el),
      h('div', { class: 'row' }, pick(CASE.map((x, j) => [String(j), t(x[0])]), '0', v => { k = +v; u = 1; draw(); }).el), view);
    function draw() {
      const [na, kawatta, atarashii] = CASE[k];
      const nao = naiyou ? kawatta : atarashii, tadashii = nao === kawatta;
      const g = svg(480, 192, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 30, t('jokyou') + '：' + t(na), 's'),
        box(20, 46, 200, 30, kawatta ? 'bxr' : 'bxa', 3), txt(120, 66, t(kawatta ? 'chigau' : 'onaji'), 'm s'),
        box(250, 46, 200, 30, atarashii ? 'bxr' : 'bxa', 3), txt(350, 66, t(atarashii ? 'atarashii' : 'furui'), 'm s'),
        txt(120, 94, t('c_naiyou'), 'm s g'), txt(350, 94, t('c_jikoku'), 'm s g'),
        txt(20, 126, t('handan') + '：' + t(nao ? 'naosu' : 'skip'), 's ac'),
        txt(20, 152, t(tadashii ? 'tadashii' : 'machigai'), 's' + (tadashii ? ' ac' : ' r')),
        txt(20, 180, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kijun'), t(naiyou ? 'naiyou' : 'jikoku')), rd(t('handan'), t(nao ? 'naosu' : 'skip')), rd(t('kekka'), t(tadashii ? 'ok' : 'ng'), tadashii ? 'ok' : 'bad')),
        msg(t('s_' + (naiyou ? 'n' : 'j') + k)));
      view.dataset.v = [naiyou, k, nao].join(); if (!u) return;
      if (!naiyou && k === 2) api.done(0); if (naiyou) api.done(1);
    }
    draw();
  });

  add('parbuild', (el, t, api) => {
    const SHIGOTO = [4, 6, 3, 5, 2, 7, 3, 4], KUSARI = 9;  /* 鎖になった部分の長さ */
    let n = 1, u = 0; const view = h('div');
    el.append(slider(t('heiretsu'), 1, 8, 1, 1, v => v + t('hon'), v => { n = +v; u = 1; draw(); }).el, view);
    function draw() {
      const goukei = SHIGOTO.reduce((a, b) => a + b, 0);
      const byou = Math.max(KUSARI, Math.ceil(goukei / n));
      const g = svg(480, 170, { 'data-fit': 1, 'aria-label': t('aria') });
      const X = v => Math.max(4, Math.min(360, v * 8));
      g.append(txt(20, 30, t('ichihon'), 's'), box(100, 16, X(goukei), 20, 'bx', 3), txt(106 + X(goukei), 32, goukei + t('byou'), 's'),
        txt(20, 70, t('ima'), 's'), box(100, 56, X(byou), 20, 'bxa', 3), txt(106 + X(byou), 72, byou + t('byou'), 's'),
        line(100 + X(KUSARI), 10, 100 + X(KUSARI), 90, 'lnr', { style: 'stroke-dasharray:4 3' }),
        txt(100 + X(KUSARI) + 6, 104, t('kusari') + '：' + KUSARI + t('byou'), 's r'),
        txt(20, 134, t('setsumei'), 's'), txt(20, 158, t('setsumei2'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('heiretsu'), n + t('hon')), rd(t('kakaru'), byou + t('byou'), byou <= KUSARI ? 'bad' : 'ok'), rd(t('hi'), (goukei / byou).toFixed(1) + t('bai'))),
        msg(t(byou <= KUSARI ? 's_atama' : n === 1 ? 's_ichi' : 's_chuu')));
      view.dataset.v = [n, byou].join(); if (!u) return;
      if (byou <= KUSARI) api.done(0); if (n === 1) api.done(1);
    }
    draw();
  });
})();
