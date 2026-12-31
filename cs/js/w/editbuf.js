/* 講座「巨大なファイルの、まん中に書き込む」 */
(() => {
  const { add, h, s, svg, txt, box, line, slider, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('gapbuf', (el, t, api) => {
    const MOJI = 'あいうえおかきくけこ'.split('');
    let cur = 3, gap = 3, ireta = [], u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, btn('←', () => { cur = Math.max(0, cur - 1); u = 1; draw(); }, 'sm'), btn('→', () => { cur = Math.min(MOJI.length + ireta.length, cur + 1); u = 1; draw(); }, 'sm'),
      btn(t('utsu'), () => { ireta.push('×'); gap = cur; u = 1; draw(); if (ireta.length >= 3) api.done(1); }, 'primary'),
      btn(t('modosu'), () => { cur = 3; gap = 3; ireta = []; u = 1; draw(); }, 'sm')), view);
    function draw() {
      const ido = Math.abs(gap - cur), hidari = MOJI.slice(0, Math.min(cur, MOJI.length)), migi = MOJI.slice(Math.min(cur, MOJI.length));
      const g = svg(480, 170, { 'data-fit': 1, 'aria-label': t('aria') });
      const W = 34; let x = 20;
      hidari.forEach(c => { g.append(box(x, 50, W - 3, 30, 'bxa'), txt(x + W / 2 - 2, 70, c, 'm s')); x += W; });
      ireta.forEach(() => { g.append(box(x, 50, W - 3, 30, 'bxb'), txt(x + W / 2 - 2, 70, '×', 'm s')); x += W; });
      const gw = Math.max(1, 4 - ireta.length) * W;
      g.append(box(x, 50, gw - 3, 30, 'bxk'), txt(x + gw / 2, 70, t('sukima'), 'm s g')); x += gw;
      migi.forEach(c => { g.append(box(x, 50, W - 3, 30, 'bxa'), txt(x + W / 2 - 2, 70, c, 'm s')); x += W; });
      g.append(txt(20, 42, t('buffer'), 's'), txt(20, 104, t('cursor') + '：' + cur, 's ac'),
        txt(20, 126, t('ido') + '：' + ido + t('moji'), 's' + (ido > 0 ? ' r' : '')),
        txt(20, 150, t('setsumei'), 's'), txt(20, 166, t('setsumei2'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('cursor'), String(cur)), rd(t('ido'), ido + t('moji'), ido > 0 ? 'bad' : 'ok'), rd(t('ireta'), ireta.length + t('moji'))),
        msg(t(ido > 0 ? 's_hanareta' : ireta.length ? 's_uchi' : 's_soko')));
      view.dataset.v = [cur, gap, ireta.length].join(); if (!u) return;
      if (ido >= 2) api.done(0);
    }
    draw();
  });

  add('piece', (el, t, api) => {
    let step = 0, u = 0; const view = h('div');
    const MOTO = 'こんにちは世界';
    const ST = [[['moto', 0, 7]], [['moto', 0, 5], ['tsuika', 0, 2], ['moto', 5, 7]], [['moto', 0, 5], ['tsuika', 0, 2], ['moto', 5, 6], ['tsuika', 2, 4], ['moto', 6, 7]]];
    const TSUIKA = 'みなさん！！';
    el.append(h('div', { class: 'row' }, btn(t('susumu'), () => { step = Math.min(2, step + 1); u = 1; draw(); if (step === 2) api.done(0); }, 'primary'),
      btn(t('modosu'), () => { step = 0; u = 1; draw(); }, 'sm')), view);
    function draw() {
      const danpen = ST[step];
      const bun = danpen.map(([b, s2, e]) => (b === 'moto' ? MOTO : TSUIKA).slice(s2, e)).join('');
      const g = svg(480, 202, { 'data-fit': 1, 'aria-label': t('aria') });
      /* 2つのバッファ */
      g.append(txt(20, 30, t('motoB'), 's'), box(130, 16, 200, 24, 'bxa'), txt(230, 33, MOTO, 'm s'),
        txt(20, 68, t('tsuikaB'), 's'), box(130, 54, 200, 24, 'bxb'), txt(230, 71, TSUIKA.slice(0, step * 2), 'm s'));
      /* 断片の並び */
      let x = 20; danpen.forEach(([b, s2, e]) => { const w = (e - s2) * 30 + 20;
        g.append(box(x, 100, w - 4, 30, b === 'moto' ? 'bxa' : 'bxb'), txt(x + w / 2 - 2, 120, (b === 'moto' ? MOTO : TSUIKA).slice(s2, e), 'm s')); x += w; });
      g.append(txt(20, 94, t('narabi'), 's'), txt(20, 152, t('mieru') + '：' + bun, 's ac'),
        txt(20, 176, t('setsumei'), 's'), txt(20, 190, t('setsumei2'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('danpen'), danpen.length + t('ko')), rd(t('kakikae'), t('nashi'), 'ok'), rd(t('mieru'), bun)),
        msg(t('s_' + step)));
      view.dataset.v = [step, danpen.length].join(); if (!u) return;
      if (step >= 1) api.done(1);
    }
    draw();
  });

  add('insertcost', (el, t, api) => {
    const K = [['soboku', 0], ['gap', 1], ['piece2', 2]];
    let i = 0, ichi = 50, u = 0; const view = h('div'), mita = new Set([0]);
    el.append(h('div', { class: 'row' }, pick(K.map((k, j) => [String(j), t(k[0])]), '0', v => { i = +v; u = 1; mita.add(i); draw(); }).el),
      slider(t('ichi'), 0, 100, 10, 50, v => v + '%', v => { ichi = +v; u = 1; draw(); }).el, view);
    function draw() {
      const N = 1000000, pos = Math.round(N * ichi / 100);
      const [na] = K[i];
      const te = na === 'soboku' ? N - pos : na === 'gap' ? (ichi === 50 ? 1 : Math.abs(N / 2 - pos) + 1) : 3;
      const g = svg(480, 170, { 'data-fit': 1, 'aria-label': t('aria') });
      const W = Math.max(3, Math.min(400, Math.log10(Math.max(te, 1)) / 6 * 400));
      g.append(box(20, 40, 440, 26, 'bx'), box(20 + 440 * ichi / 100 - 2, 34, 4, 38, 'bxr'),
        txt(20, 32, t('file'), 's'), txt(20 + 440 * ichi / 100, 86, t('koko'), 'm s r'),
        txt(20, 116, t('tema'), 's'), box(20, 124, W, 24, te > 1000 ? 'bxr' : 'bxa'), txt(28 + W, 142, te.toLocaleString() + t('moji'), 's'),
        txt(20, 168, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('houshiki'), t(na)), rd(t('ichi'), ichi + '%'), rd(t('tema'), te.toLocaleString() + t('moji'), te > 1000 ? 'bad' : 'ok')),
        msg(t('s_' + na)));
      view.dataset.v = [na, ichi, te].join(); if (!u) return;
      if (i === 2) api.done(0); if (mita.size >= 3) api.done(1);
    }
    draw();
  });
})();
