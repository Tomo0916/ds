/* 講座「住所の、どこまでが町名か」 */
(() => {
  const { add, h, s, svg, txt, box, line, slider, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);
  const ten = n => [24, 16, 8, 0].map(sh => (n >>> sh) & 255).join('.');
  const b8 = n => [24, 16, 8, 0].map(sh => (((n >>> sh) & 255) + 256).toString(2).slice(1));

  add('mask', (el, t, api) => {
    const A = (192 << 24 | 168 << 16 | 10 << 8 | 130) >>> 0;
    let pre = 24, u = 0; const view = h('div');
    el.append(slider(t('pre'), 16, 30, 1, 24, v => '/' + v, v => { pre = +v; u = 1; draw(); }).el, view);
    function draw() {
      const m = (0xFFFFFFFF << (32 - pre)) >>> 0, net = (A & m) >>> 0, bro = (net | (~m >>> 0)) >>> 0, dai = Math.pow(2, 32 - pre) - 2;
      const g = svg(480, 180, { 'data-fit': 1, 'aria-label': t('aria') });
      const BA = b8(A), W = 13.4;
      BA.forEach((oct, o) => oct.split('').forEach((c, i) => {
        const k = o * 8 + i, x = 20 + k * W + o * 4, net2 = k < pre;
        g.append(box(x, 34, W - 1.5, 20, net2 ? 'bxa' : 'bxb', 2), txt(x + (W - 1.5) / 2, 49, c, 'm s'));
      }));
      g.append(txt(20, 28, t('adr') + '　' + ten(A), 's'),
        line(20 + pre * W + Math.floor(pre / 8) * 4 - 2, 28, 20 + pre * W + Math.floor(pre / 8) * 4 - 2, 60, 'lnr'),
        txt(20, 76, t('netbu') + '（' + pre + t('bit') + '）', 's ac'), txt(260, 76, t('hostbu') + '（' + (32 - pre) + t('bit') + '）', 's bl'),
        txt(20, 104, t('mask') + '　' + ten(m), 's'),
        txt(20, 126, t('saisho') + '　' + ten(net), 's'),
        txt(20, 148, t('saigo') + '　' + ten(bro), 's'),
        txt(20, 174, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('pre'), '/' + pre), rd(t('mask'), ten(m)), rd(t('dai'), dai + t('dai2'), dai < 10 ? 'bad' : 'ok')),
        msg(t(pre <= 20 ? 's_ooi' : pre <= 26 ? 's_chuu' : 's_sukunai')));
      view.dataset.v = [pre, dai].join(); if (!u) return;
      if (pre >= 29) api.done(0); if (pre <= 20) api.done(1);
    }
    draw();
  });

  add('samenet', (el, t, api) => {
    const P = [['p0', 10, 10, 24], ['p1', 11, 5, 24], ['p2', 10, 130, 25]];
    let k = 0, u = 0; const view = h('div'), mita = new Set([0]);
    const A = (192 << 24 | 168 << 16 | 10 << 8 | 20) >>> 0, MA = (0xFFFFFFFF << 8) >>> 0;
    el.append(h('div', { class: 'row' }, pick(P.map((x, j) => [String(j), t(x[0])]), '0', v => { k = +v; u = 1; mita.add(k); draw(); }).el), view);
    function draw() {
      const [na, dai3, last, pre] = P[k];
      const B = (192 << 24 | 168 << 16 | dai3 << 8 | last) >>> 0, MB = (0xFFFFFFFF << (32 - pre)) >>> 0;
      const ab = ((A & MA) >>> 0) === ((B & MA) >>> 0), ba = ((A & MB) >>> 0) === ((B & MB) >>> 0);
      const g = svg(480, 186, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(box(20, 30, 190, 30, 'bxa', 3), txt(115, 50, ten(A) + '/24', 'm s'),
        box(270, 30, 190, 30, 'bxb', 3), txt(365, 50, ten(B) + '/' + pre, 'm s'),
        txt(115, 78, 'A', 'm s g'), txt(365, 78, 'B', 'm s g'),
        txt(20, 110, 'A → B：' + t(ab ? 'chokusetsu' : 'router'), 's' + (ab ? ' ac' : ' r')),
        txt(20, 134, 'B → A：' + t(ba ? 'chokusetsu' : 'router'), 's' + (ba ? ' ac' : ' r')),
        txt(20, 162, t(ab === ba ? 'soroi' : 'katamichi'), 's' + (ab === ba ? '' : ' r')),
        txt(20, 184, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('jokyou'), t(na)), rd('A → B', t(ab ? 'chokusetsu' : 'router'), ab ? 'ok' : ''), rd('B → A', t(ba ? 'chokusetsu' : 'router'), ab === ba ? '' : 'bad')),
        msg(t('s_' + na)));
      view.dataset.v = [na, ab ? 1 : 0, ba ? 1 : 0].join(); if (!u) return;
      if (k === 2) api.done(0); if (mita.size >= 3) api.done(1);
    }
    draw();
  });

  add('bunkatsu', (el, t, api) => {
    let pre = 24, u = 0; const view = h('div');
    el.append(slider(t('wakeru'), 24, 29, 1, 24, v => '/' + v, v => { pre = +v; u = 1; draw(); }).el, view);
    function draw() {
      const kazu = Math.pow(2, pre - 24), dai = Math.pow(2, 32 - pre) - 2, goukei = kazu * dai, muda = 254 - goukei;
      const g = svg(480, 170, { 'data-fit': 1, 'aria-label': t('aria') });
      const W = 440 / kazu;
      for (let i = 0; i < kazu; i++) g.append(box(20 + i * W, 36, Math.max(2, W - 2), 30, 'bxa', 3));
      if (kazu <= 8) for (let i = 0; i < kazu; i++) g.append(txt(20 + i * W + W / 2, 56, String(dai), 'm s'));
      g.append(txt(20, 30, t('ichimai') + '（/24、254' + t('dai2') + '）→ /' + pre + ' × ' + kazu, 's'),
        txt(20, 92, t('kazu') + '：' + kazu + t('ko') + '　' + t('hitotsu') + '：' + dai + t('dai2'), 's'),
        txt(20, 116, t('goukei') + '：' + goukei + t('dai2') + '　' + t('muda') + '：' + muda + t('dai2'), 's' + (muda > 60 ? ' r' : '')),
        txt(20, 144, t('setsumei'), 's'), txt(20, 166, t('setsumei2'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kazu'), kazu + t('ko')), rd(t('hitotsu'), dai + t('dai2')), rd(t('muda'), muda + t('dai2'), muda > 60 ? 'bad' : '')),
        msg(t(pre === 24 ? 's_ichi' : pre <= 26 ? 's_chuu' : 's_komakai')));
      view.dataset.v = [pre, kazu, dai].join(); if (!u) return;
      if (pre >= 28) api.done(0); if (pre === 24) api.done(1);
    }
    draw();
  });
})();
