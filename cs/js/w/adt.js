/* 講座「ありえない組み合わせを、作れなくする」 */
(() => {
  const { add, h, s, svg, txt, box, line, slider, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('flagstate', (el, t, api) => {
    let n = 3, u = 0; const view = h('div');
    const imi = s2 => !(s2[0] && (s2[1] || s2[2])) && !(s2[1] && s2[2]);
    el.append(slider(t('kazu'), 2, 6, 1, 3, v => v + t('ko'), v => { n = +v; u = 1; draw(); }).el, view);
    function draw() {
      const zen = Math.pow(2, n), ok = n === 2 ? 3 : 4, dame = zen - ok;
      const g = svg(480, 180, { 'data-fit': 1, 'aria-label': t('aria') });
      const W = Math.min(36, 440 / Math.min(zen, 32));
      for (let i = 0; i < Math.min(zen, 32); i++) { const x = 20 + (i % 16) * W, y = 44 + Math.floor(i / 16) * 32;
        const good = i < ok;
        g.append(box(x, y, W - 3, 26, good ? 'bxa' : 'bxr')); }
      g.append(txt(20, 36, t('kumi'), 's'), zen > 32 ? txt(460, 36, t('ichibu'), 'e s g') : txt(460, 36, '', 's'),
        txt(20, 122, t('zenbu') + '：' + zen + t('toori'), 's'),
        txt(20, 144, t('arienai') + '：' + dame + t('toori'), 's r'),
        txt(20, 172, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kazu'), n + t('ko')), rd(t('zenbu'), zen + t('toori')), rd(t('arienai'), dame + t('toori'), dame > 4 ? 'bad' : '')),
        msg(t(n <= 2 ? 's_chiisai' : n <= 4 ? 's_chuu' : 's_ooi')));
      view.dataset.v = [n, zen, dame].join(); if (!u) return;
      if (n >= 5) api.done(0); if (n === 2) api.done(1);
    }
    draw();
  });

  add('sumtype', (el, t, api) => {
    const S = [['matsu', []], ['chuu', ['susumi']], ['seikou', ['deta']], ['shippai', ['riyuu']]];
    let i = 0, u = 0; const view = h('div'), mita = new Set([0]);
    el.append(h('div', { class: 'row' }, pick(S.map((x, j) => [String(j), t(x[0])]), '0', v => { i = +v; u = 1; mita.add(i); draw(); }).el), view);
    function draw() {
      const [na, mochi] = S[i];
      const g = svg(480, 190, { 'data-fit': 1, 'aria-label': t('aria') });
      S.forEach(([k, m], j) => { const y = 34 + j * 36, ima = j === i;
        g.append(box(20, y, 150, 28, ima ? 'bxa' : 'bx'), txt(95, y + 19, t(k), 'm s' + (ima ? ' ac' : ' g')),
          txt(186, y + 19, m.length ? t(m[0]) : t('nashi'), 's' + (ima ? '' : ' g'))); });
      g.append(txt(20, 26, t('joutai'), 's'), txt(186, 26, t('motsu'), 's'),
        txt(20, 186, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('joutai'), t(na)), rd(t('motsu'), mochi.length ? t(mochi[0]) : t('nashi')), rd(t('arienai2'), '0' + t('toori'), 'ok')),
        msg(t('s_' + na)));
      view.dataset.v = [na].join(); if (!u) return;
      if (i === 3) api.done(0); if (mita.size >= 4) api.done(1);
    }
    draw();
  });

  add('exhaust', (el, t, api) => {
    let chk = 1, fueta = 0, u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['1', t('ari')], ['0', t('nashi')]], '1', v => { chk = +v; u = 1; draw(); }).el,
      btn(t('fuyasu'), () => { fueta = 1; u = 1; draw(); if (chk) api.done(0); else api.done(1); }, 'primary'),
      btn(t('modosu'), () => { fueta = 0; u = 1; draw(); }, 'sm')), view);
    function draw() {
      const BA = ['ba1', 'ba2', 'ba3'];
      const g = svg(480, 190, { 'data-fit': 1, 'aria-label': t('aria') });
      BA.forEach((b, j) => { const y = 34 + j * 40, more2 = fueta;
        g.append(box(20, y, 440, 32, more2 ? (chk ? 'bxr' : 'bxk') : 'bxa'),
          txt(30, y + 20, t(b), 's'), txt(450, y + 20, t(more2 ? (chk ? 'shiteki' : 'kizukanai') : 'mondai_nashi'), 'e s' + (more2 && chk ? ' r' : more2 ? ' g' : ''))); });
      g.append(txt(20, 26, t('bunki'), 's'),
        txt(20, 166, t(fueta ? (chk ? 'z_ari' : 'z_nashi') : 'z_mae'), 's' + (fueta && !chk ? ' r' : fueta ? ' ac' : '')),
        txt(20, 186, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kensa'), t(chk ? 'ari' : 'nashi')), rd(t('joutai2'), fueta ? '5' : '4'), rd(t('kizuku'), t(!fueta ? 'mada' : chk ? 'konpairu' : 'honban'), fueta && !chk ? 'bad' : 'ok')),
        msg(t(!fueta ? 's_mae' : chk ? 's_ari' : 's_nashi')));
      view.dataset.v = [chk, fueta].join();
    }
    draw();
  });
})();
