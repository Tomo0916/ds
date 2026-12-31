/* 講座「動かしたまま、形を変える」：スキーマ変更 */
(() => {
  const { add, h, svg, txt, box, line, arrow, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  const DAN = ['mae', 'tasu', 'ryouhou', 'utsusu', 'kesu'];
  const ugoku = (d, atarashii) => atarashii ? (d >= 1 && d >= 3) : d <= 3;

  add('expand3', (el, t, api) => {
    let d = 0, u = 0; const view = h('div');
    el.append(slider(t('dan'), 0, 4, 1, 0, v => t(DAN[v]), v => { d = +v; u = 1; draw(); }).el, view);
    function draw() {
      const furui = ugoku(d, false), atara = ugoku(d, true), ryouhou = furui && atara;
      const g = svg(480, 212, { 'data-fit': 1, 'aria-label': t('aria') });
      /* 表の列 */
      g.append(txt(10, 20, t('hyou'), 's'));
      const COL = [[t('cName'), d <= 3], [t('cFull'), d >= 1]];
      COL.forEach(([na, aru], i) => { const x = 30 + i * 180;
        g.append(box(x, 30, 160, 34, aru ? 'bx' : 'bxk'), txt(x + 80, 52, aru ? na : t('nashi'), 'm s' + (aru ? '' : ' g'))); });
      if (d >= 2) g.append(txt(30, 82, t('ryoukaki'), 's ac'));
      if (d >= 3) g.append(txt(30, 100, t('utsushizumi'), 's ac'));
      /* アプリ2つ */
      [[t('appFurui'), furui, 110], [t('appAtara'), atara, 150]].forEach(([na, ok, y]) => {
        g.append(box(30, y, 150, 30, ok ? 'bxa' : 'bxr'), txt(105, y + 20, na, 'm s'),
          arrow(186, y + 15, 230, y + 15, ok ? 'lna' : 'lnr'),
          txt(240, y + 20, t(ok ? 'ugoku' : 'kowareru'), 's' + (ok ? ' ac' : ' r')));
      });
      g.append(txt(10, 208, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('dan'), t(DAN[d])), rd(t('appFurui'), t(furui ? 'ugoku' : 'kowareru'), furui ? 'ok' : 'bad'), rd(t('appAtara'), t(atara ? 'ugoku' : 'kowareru'), atara ? 'ok' : 'bad')),
        msg(t('s_' + DAN[d])));
      view.dataset.v = [d, furui, atara].join(); if (!u) return;
      if (ryouhou) api.done(0); if (d === 4) api.done(1);
    }
    draw();
  });

  add('ikinari', (el, t, api) => {
    let yari = 'ikki', u = 0; const view = h('div'), mita = new Set(['ikki']);
    el.append(h('div', { class: 'row' }, pick([['ikki', t('ikki')], ['dankai', t('dankai')]], yari, v => { yari = v; u = 1; mita.add(v); draw(); }).el), view);
    function draw() {
      const ikki = yari === 'ikki';
      const g = svg(480, 190, { 'data-fit': 1, 'aria-label': t('aria') });
      /* 時間軸：デプロイ中は新旧が混ざる */
      const X = s => 40 + s * 40;
      g.append(line(40, 150, 440, 150, 'ln'));
      for (let s = 0; s < 10; s++) {
        const konzai = s >= 2 && s <= 6;                   /* 入れ替え中 */
        const kowareru = ikki ? (s >= 2 && s <= 6) : false; /* 一気だと混在中に壊れる */
        g.append(box(X(s) + 2, 60, 36, 80, kowareru ? 'bxr' : konzai ? 'bxa' : 'bx'));
        if (kowareru) g.append(txt(X(s) + 20, 106, '×', 'm b r'));
      }
      g.append(txt(40, 50, t('konzai'), 's'), txt(X(2) + 2, 160, '↑', 's'), txt(X(6) + 38, 160, '↑', 'e s'),
        txt(X(2), 180, t('kaishi'), 's'), txt(440, 180, t('kanryou'), 'e s'), txt(40, 180, t('jikan'), 's'),
        txt(40, 30, t(ikki ? 'ikki_say' : 'dankai_say'), 's' + (ikki ? ' r' : ' ac')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('yarikata'), t(yari)), rd(t('teishi'), ikki ? t('aru') : t('nashi2'), ikki ? 'bad' : 'ok'), rd(t('tejun'), ikki ? '1' + t('kai') : '5' + t('kai'))),
        msg(t('s_' + yari)));
      view.dataset.v = [yari].join(); if (!u) return;
      if (yari === 'dankai') api.done(0); if (mita.size >= 2) api.done(1);
    }
    draw();
  });

  add('lockdur', (el, t, api) => {
    let gyou = 100, yari = 'alter', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['alter', t('alter')], ['kage', t('kage')]], yari, v => { yari = v; u = 1; draw(); }).el),
      slider(t('gyou'), 1, 500, 1, 100, v => v + t('man'), v => { gyou = +v; u = 1; draw(); }).el, view);
    function draw() {
      const byou = yari === 'alter' ? gyou * 0.6 : 2;
      const zen = yari === 'alter' ? gyou * 0.6 : gyou * 1.8;
      const g = svg(480, 150, { 'data-fit': 1, 'aria-label': t('aria') });
      const W = v => Math.min(400, Math.max(2, v / 300 * 400));
      g.append(txt(10, 24, t('teishi'), 's'), box(30, 32, W(byou), 30, byou > 10 ? 'bxr' : 'bxa'), txt(36 + W(byou), 52, fmt(byou), 's'),
        txt(10, 90, t('zentai'), 's'), box(30, 98, W(zen), 30, 'bx'), txt(36 + W(zen), 118, fmt(zen), 's'),
        txt(10, 146, t('setsumei'), 's'));
      function fmt(s) { return s < 60 ? s.toFixed(0) + t('byou') : (s / 60).toFixed(0) + t('fun'); }
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('yarikata'), t(yari)), rd(t('teishi'), fmt(byou), byou > 10 ? 'bad' : 'ok'), rd(t('zentai'), fmt(zen))),
        msg(t(yari === 'kage' ? 's_kage' : gyou >= 100 ? 's_nagai' : 's_alter')));
      view.dataset.v = [yari, gyou, byou.toFixed(0)].join(); if (!u) return;
      if (yari === 'kage') api.done(0); if (yari === 'alter' && gyou >= 100) api.done(1);
    }
    draw();
  });
})();
