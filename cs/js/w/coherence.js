/* 講座「写しをそろえる、ハードウェアの約束」：キャッシュコヒーレンス */
(() => {
  const { add, h, svg, txt, box, line, path, arrow, btn, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('mesi', (el, t, api) => {
    let j = ['I', 'I'], last = '', u = 0; const view = h('div'), mita = new Set();
    const sousa = (dare, kaku) => {
      const aite = 1 - dare;
      if (!kaku) { if (j[dare] === 'I') { j[dare] = ['M', 'E', 'S'].includes(j[aite]) ? 'S' : 'E'; if (j[aite] === 'M' || j[aite] === 'E') j[aite] = 'S'; } }
      else { j[dare] = 'M'; j[aite] = 'I'; }
      last = 'c' + dare + (kaku ? 'w' : 'r'); mita.add(j.join('')); u = 1; draw();
    };
    el.append(h('div', { class: 'row' }, btn(t('c0r'), () => sousa(0, false)), btn(t('c0w'), () => sousa(0, true)),
      btn(t('c1r'), () => sousa(1, false)), btn(t('c1w'), () => sousa(1, true))), view);
    function draw() {
      const g = svg(480, 190, { 'data-fit': 1, 'aria-label': t('aria') });
      [0, 1].forEach(i => { const x = 40 + i * 230, st = j[i];
        g.append(box(x, 24, 170, 34, 'bx'), txt(x + 85, 46, t('core') + i, 'm s'),
          box(x, 66, 170, 44, st === 'I' ? 'bxk' : st === 'M' ? 'bxr' : 'bxa'),
          txt(x + 85, 88, st + '：' + t('j' + st), 'm s' + (st === 'I' ? ' g' : '')),
          arrow(x + 85, 112, x + 85, 134, st === 'I' ? 'lng' : 'lna')); });
      g.append(box(40, 136, 400, 34, 'bx'), txt(240, 158, t('memory'), 'm s'),
        txt(10, 16, t('onaji'), 's'), txt(10, 186, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('core') + '0', j[0]), rd(t('core') + '1', j[1]), rd(t('mita'), mita.size + '/4')),
        msg(t(last ? 's_' + last : 's_hajime')));
      view.dataset.v = [j.join(''), last].join(); if (!u) return;
      if (j.join('') === 'SS') api.done(0); if (j.includes('M')) api.done(1);
    }
    draw();
  });

  add('falseshare', (el, t, api) => {
    let oki = 'onaji', u = 0; const view = h('div'), mita = new Set(['onaji']);
    el.append(h('div', { class: 'row' }, pick([['onaji', t('onaji2')], ['betsu', t('betsu')]], oki, v => { oki = v; u = 1; mita.add(v); draw(); }).el), view);
    function draw() {
      const onaji = oki === 'onaji', kaisuu = onaji ? 9 : 310;
      const g = svg(480, 196, { 'data-fit': 1, 'aria-label': t('aria') });
      /* キャッシュライン 64バイトの箱 */
      [0, 1].forEach(ln => { const x = 30, y = 26 + ln * 50;
        if (ln === 1 && onaji) return;
        g.append(box(x, y, 420, 48, 'bx'), txt(x + 6, y + 15, t('line') + (ln + 1) + '（64' + t('byte') + '）', 's'));
        const okiba = onaji ? [[0, 'a'], [1, 'b']] : ln === 0 ? [[0, 'a']] : [[0, 'b']];
        okiba.forEach(([k, na]) => g.append(box(x + 10 + k * 64, y + 23, 58, 18, na === 'a' ? 'bxa' : 'bxr'), txt(x + 39 + k * 64, y + 37, t('hensuu' + na), 'm s'))); });
      const y2 = onaji ? 92 : 142;
      g.append(txt(30, y2 + 10, t('core') + '0 → ' + t('hensuua') + '　' + t('core') + '1 → ' + t('hensuub'), 's'),
        txt(30, y2 + 34, t('kousin') + '：' + kaisuu + t('oku'), 's' + (onaji ? ' r' : ' ac')),
        txt(10, 192, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('okiba'), t(onaji ? 'onaji2' : 'betsu')), rd(t('kousin'), kaisuu + t('oku'), onaji ? 'bad' : 'ok'), rd(t('sa'), onaji ? '1×' : '34×', onaji ? 'bad' : 'ok')),
        msg(t('s_' + oki)));
      view.dataset.v = [oki, kaisuu].join(); if (!u) return;
      if (oki === 'betsu') api.done(0); if (mita.size >= 2) api.done(1);
    }
    draw();
  });

  add('scalecore', (el, t, api) => {
    let n = 2, u = 0; const view = h('div');
    el.append(slider(t('koa'), 2, 32, 1, 2, v => v + t('ko'), v => { n = +v; u = 1; draw(); }).el, view);
    function draw() {
      const tsuushin = n * (n - 1), seinou = n / (1 + (n - 1) * .09), kouritsu = seinou / n;
      const g = svg(480, 170, { 'data-fit': 1, 'aria-label': t('aria') });
      const X = v => 30 + v / 32 * 400, Y = v => 130 - v / 32 * 100;
      let p = '', q = '';
      for (let k = 2; k <= 32; k++) { p += (p ? 'L' : 'M') + X(k).toFixed(1) + ' ' + Y(k).toFixed(1);
        q += (q ? 'L' : 'M') + X(k).toFixed(1) + ' ' + Y(k / (1 + (k - 1) * .09)).toFixed(1); }
      g.append(line(30, 130, 440, 130, 'ln'), line(30, 30, 30, 130, 'ln'));
      g.append(txt(34, 24, t('risou'), 's g'), txt(300, 108, t('genjitsu'), 's ac'));
      g.append(path(p, 'lng', { style: 'fill:none' }), path(q, 'lna', { style: 'fill:none;stroke-width:2.2' }), box(X(n) - 4, Y(seinou) - 4, 8, 8, 'bxa'),
        txt(30, 148, '2', 's'), txt(440, 148, '32', 'e s'), txt(10, 166, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('koa'), n + t('ko')), rd(t('seinou'), seinou.toFixed(1) + t('bai'), kouritsu > .5 ? 'ok' : 'bad'), rd(t('tsuushin'), tsuushin + t('hon'), tsuushin > 200 ? 'bad' : '')),
        msg(t(n <= 4 ? 's_sukunai' : kouritsu < .4 ? 's_ooi' : 's_futsuu')));
      view.dataset.v = [n, seinou.toFixed(1)].join(); if (!u) return;
      if (n >= 24) api.done(0); if (n <= 4) api.done(1);
    }
    draw();
  });
})();
