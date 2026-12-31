/* 講座「止めてくれ、と伝える」：シグナルと、終わらせ方 */
(() => {
  const { add, h, svg, txt, box, line, arrow, btn, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('sigkind', (el, t, api) => {
    let kind = 'term', u = 0; const view = h('div'), mita = new Set(['term']);
    el.append(h('div', { class: 'row' }, pick([['term', t('term')], ['kill', t('kill')]], kind, v => { kind = v; u = 1; mita.add(v); draw(); }).el), view);
    function draw() {
      const term = kind === 'term';
      const g = svg(480, 170, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(box(30, 30, 110, 40, 'bx'), txt(85, 54, t('okuru'), 'm s'),
        arrow(140, 50, 210, 50, 'lna'), txt(175, 42, term ? 'TERM' : 'KILL', 'm s ac'),
        box(210, 30, 110, 40, 'bx'), txt(265, 54, t('kernel'), 'm s'));
      if (term) g.append(arrow(320, 50, 390, 50, 'lna'), box(390, 30, 70, 40, 'bxa'), txt(425, 54, t('program'), 'm s ac'));
      else g.append(box(390, 30, 70, 40, 'bx'), txt(425, 54, t('program'), 'm s g'), txt(355, 46, '×', 'm xl r'));
      const KEKKA = [[t('todoku'), term ? t('yes') : t('no')], [t('atoshimatsu'), term ? t('dekiru') : t('dekinai')], [t('hozon'), term ? t('sareru') : t('kieru')], [t('lock'), term ? t('hazusu') : t('nokoru')]];
      KEKKA.forEach(([a, b], i) => { const y = 100 + i * 20; g.append(txt(30, y, a, 's'), txt(230, y, b, 'b' + (term ? ' ac' : ' r'))); });
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('shingou'), term ? 'SIGTERM' : 'SIGKILL'), rd(t('atoshimatsu'), t(term ? 'dekiru' : 'dekinai'), term ? 'ok' : 'bad'), rd(t('mita'), mita.size + '/2')),
        msg(t(term ? 's_term' : 's_kill')));
      view.dataset.v = [kind].join(); if (!u) return;
      if (kind === 'kill') api.done(0); if (mita.size >= 2) api.done(1);
    }
    draw();
  });

  add('graceful', (el, t, api) => {
    let yuuyo = 2, u = 0; const view = h('div'), HITSUYOU = 8;
    el.append(slider(t('yuuyo'), 0, 20, 2, 2, v => v + t('byou'), v => { yuuyo = +v; u = 1; draw(); }).el, view);
    function draw() {
      const maniau = yuuyo >= HITSUYOU;
      const g = svg(480, 150, { 'data-fit': 1, 'aria-label': t('aria') });
      const X = s => 40 + s / 20 * 380;
      g.append(line(40, 96, 440, 96, 'ln'), txt(40, 114, '0' + t('byou'), 's'), txt(440, 114, '20' + t('byou'), 'e s'),
        box(40, 40, X(Math.min(HITSUYOU, yuuyo)) - 40, 22, 'bxa'), txt(44, 34, t('shigoto'), 's'),
        box(X(Math.min(HITSUYOU, yuuyo)), 40, Math.max(0, X(HITSUYOU) - X(Math.min(HITSUYOU, yuuyo))), 22, 'bxr'),
        line(X(yuuyo), 30, X(yuuyo), 104, 'lnr', { style: 'stroke-width:2' }), txt(Math.min(X(yuuyo) + 5, 330), 90, t('kyousei'), 's r'),
        txt(40, 136, t(maniau ? 'owatta' : 'kirareta'), 's' + (maniau ? ' ac' : ' r')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('yuuyo'), yuuyo + t('byou')), rd(t('hitsuyou'), HITSUYOU + t('byou')), rd(t('kekka'), t(maniau ? 'anzen' : 'kowareru'), maniau ? 'ok' : 'bad')),
        msg(t(maniau ? (yuuyo >= 16 ? 's_nagai' : 's_yoi') : 's_mijikai')));
      view.dataset.v = [yuuyo, maniau ? 'o' : 'x'].join(); if (!u) return;
      if (maniau) api.done(0); if (yuuyo <= 2 && !maniau) api.done(1);
    }
    draw();
  });

  add('zombie', (el, t, api) => {
    let ko = [], u = 0; const view = h('div');     /* 'ugoku' | 'zombie' */
    el.append(h('div', { class: 'row' }, btn(t('umu'), () => { if (ko.length < 6) ko.push('ugoku'); u = 1; draw(); }),
      btn(t('owaru'), () => { const i = ko.indexOf('ugoku'); if (i >= 0) ko[i] = 'zombie'; u = 1; draw(); }),
      btn(t('kaishuu'), () => { ko = ko.filter(k => k !== 'zombie'); u = 1; draw(); })), view);
    function draw() {
      const z = ko.filter(k => k === 'zombie').length;
      const g = svg(480, 150, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(box(180, 20, 120, 34, 'bx'), txt(240, 42, t('oya'), 'm s'));
      ko.forEach((k, i) => { const x = 40 + i * 70;
        g.append(line(240, 54, x + 28, 78, 'lng'), box(x, 78, 56, 32, k === 'zombie' ? 'bxr' : 'bxa'),
          txt(x + 28, 98, t(k === 'zombie' ? 'zonbi' : 'ugoku'), 'm s' + (k === 'zombie' ? ' r' : ' ac'))); });
      g.append(txt(40, 134, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kosuu'), ko.length + t('ko')), rd(t('zonbi'), z + t('ko'), z >= 3 ? 'bad' : z > 0 ? 'bad' : 'ok')),
        msg(t(z >= 3 ? 's_tamaru' : z > 0 ? 's_zonbi' : ko.length ? 's_ugoku' : 's_nai')));
      view.dataset.v = [ko.length, z].join(); if (!u) return;
      if (z >= 3) api.done(0); if (ko.length >= 2 && z === 0) api.done(1);
    }
    draw();
  });
})();
