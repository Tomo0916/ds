/* 講座「書くときまで、コピーしない」 */
(() => {
  const { add, h, svg, txt, box, line, slider, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('cowfork', (el, t, api) => {
    const N = 8; let kaita = new Set(), u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, btn(t('modosu'), () => { kaita = new Set(); u = 1; draw(); }, 'sm')), view);
    function draw() {
      const k = kaita.size, jissai = N + k, zenbu = N * 2;
      const g = svg(480, 212, { 'data-fit': 1, 'aria-label': t('aria') });
      for (let i = 0; i < N; i++) { const x = 20 + i * 56, w = kaita.has(i);
        /* 親 */
        g.append(box(x, 40, 48, 30, 'bx'), txt(x + 24, 60, String(i), 'm s mono g'));
        /* 子 */
        g.append(box(x, 122, 48, 30, w ? 'bxa' : 'bxs'), txt(x + 24, 142, w ? String(i) + '′' : t('kyou'), 'm s mono' + (w ? ' ac' : ' g')));
        g.append(line(x + 24, 72, x + 24, 120, w ? 'lng' : 'lna', w ? { style: 'stroke-dasharray:3 3' } : {})); }
      g.append(txt(20, 32, t('oya'), 's'), txt(20, 168, t('ko'), 's'),
        txt(20, 190, t('setsumei'), 's'), txt(20, 206, t('setsumei2'), 's'));
      const btns = h('div', { style: 'display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:10px 0' },
        ...Array.from({ length: N }, (_, i) => h('button', { type: 'button', style: 'font:inherit;font-size:13px;padding:6px;border-radius:8px;border:1.5px solid var(--line);cursor:pointer;color:var(--ink);background:var(--card)', onclick: () => { kaita.add(i); u = 1; draw(); } }, t('kaku') + i)));
      view.replaceChildren(g, btns, h('div', { class: 'read' }, rd(t('kaita'), k + t('mai')), rd(t('jissai'), jissai + t('mai')), rd(t('setsuyaku'), Math.round((1 - jissai / zenbu) * 100) + '%', k >= N ? 'bad' : 'ok')),
        msg(t(k === 0 ? 's_zero' : k < N ? 's_ichibu' : 's_zenbu')));
      view.dataset.v = [k, jissai].join(); if (!u) return;
      if (k >= 1) api.done(0); if (k >= N) api.done(1);
    }
    draw();
  });

  add('snapshot', (el, t, api) => {
    const N = 10; let kaita = new Set(), toru = 1, u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['1', t('aru')], ['0', t('nai')]], '1', v => { toru = +v; u = 1; draw(); }).el,
      btn(t('kaku'), () => { const nokori = [...Array(N).keys()].filter(i => !kaita.has(i)); if (nokori.length) kaita.add(nokori[0]); u = 1; draw(); }, 'primary'),
      btn(t('modosu'), () => { kaita = new Set(); u = 1; draw(); }, 'sm')), view);
    function draw() {
      const k = kaita.size, you = toru ? N + k : N;
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria') });
      for (let i = 0; i < N; i++) { const x = 16 + i * 45, w = kaita.has(i);
        g.append(box(x, 44, 38, 28, w ? 'bxa' : 'bx'), txt(x + 19, 63, w ? t('shin') : t('moto'), 'm s' + (w ? ' ac' : ' g')));
        if (toru) { g.append(box(x, 110, 38, 28, 'bxs'), txt(x + 19, 129, t('moto'), 'm s g'),
          line(x + 19, 74, x + 19, 108, w ? 'lng' : 'lna', w ? { style: 'stroke-dasharray:3 3' } : {})); } }
      g.append(txt(16, 36, t('ima'), 's'), toru ? txt(16, 154, t('sunap'), 's') : txt(16, 154, t('nashi'), 's g'),
        txt(16, 176, t('setsumei'), 's'), txt(16, 194, t('setsumei2'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kaita'), k + t('ko')), rd(t('youryou'), you + t('ko')), rd(t('sunapyou'), toru ? k + t('ko') : t('nashi2'), toru && k > 5 ? 'bad' : 'ok')),
        msg(t(!toru ? 's_nai' : k === 0 ? 's_zero' : 's_ari')));
      view.dataset.v = [toru, k, you].join(); if (!u) return;
      if (toru && k >= 3) api.done(0); if (!toru) api.done(1);
    }
    draw();
  });

  add('cowcost', (el, t, api) => {
    let wari = 10, u = 0; const view = h('div');
    el.append(slider(t('wariai'), 0, 100, 5, 10, v => v + '%', v => { wari = +v; u = 1; draw(); }).el, view);
    function draw() {
      const N = 1000, kaku = Math.round(N * wari / 100);
      const setsu = Math.round((1 - (N + kaku) / (N * 2)) * 100);
      const osoi = kaku;  /* 書き込みのうち、コピーを伴う回数 */
      const g = svg(480, 180, { 'data-fit': 1, 'aria-label': t('aria') });
      const W = v => Math.max(2, v / 100 * 280);
      g.append(txt(16, 28, t('setsuyaku'), 's'), box(130, 14, W(setsu), 24, setsu > 25 ? 'bxa' : 'bxk'), txt(138 + W(setsu), 32, setsu + '%', 's'),
        txt(16, 72, t('copy'), 's'), box(130, 58, W(wari), 24, wari > 50 ? 'bxr' : 'bxk'), txt(138 + W(wari), 76, wari + '%', 's'),
        txt(16, 112, t('mukuchi'), 's'), txt(16, 140, t('setsumei'), 's'), txt(16, 164, t('setsumei2'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('wariai'), wari + '%'), rd(t('setsuyaku'), setsu + '%', setsu > 25 ? 'ok' : 'bad'), rd(t('copykai'), osoi + t('kai'), wari > 50 ? 'bad' : '')),
        msg(t(wari <= 10 ? 's_sukunai' : wari <= 50 ? 's_chuu' : 's_ooi')));
      view.dataset.v = [wari, setsu].join(); if (!u) return;
      if (wari >= 80) api.done(0); if (wari <= 5) api.done(1);
    }
    draw();
  });
})();
