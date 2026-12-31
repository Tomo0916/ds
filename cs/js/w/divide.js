/* 講座「割り算は、なぜ遅いのか」 */
(() => {
  const { add, h, s, svg, txt, line, btn, pick, slider } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, m);

  add('divstep', (el, t, api) => {
    const A = 217, B = 13, N = 8; let i = 0, rem = 0, q = [], u = 0; const view = h('div');
    const reset = () => { i = 0; rem = 0; q = []; };
    el.append(h('div', { class: 'row' }, btn(t('susumu'), () => { u = 1; if (i < N) { rem = rem * 2 + ((A >> (N - 1 - i)) & 1); if (rem >= B) { rem -= B; q.push(1); } else q.push(0); i++; } draw(); }),
      btn(t('saigo'), () => { u = 1; while (i < N) { rem = rem * 2 + ((A >> (N - 1 - i)) & 1); if (rem >= B) { rem -= B; q.push(1); } else q.push(0); i++; } draw(); }),
      btn(t('modosu'), () => { reset(); draw(); }, 'sub')), view);
    function draw() {
      const g = svg(480, 120, { 'data-fit': 1, 'aria-label': t('aria') });
      for (let k = 0; k < N; k++) { const bit = (A >> (N - 1 - k)) & 1, done = k < i;
        g.append(s('rect', { x: 60 + k * 44, y: 20, width: 36, height: 26, rx: 3, class: done ? 'fs' : 'bxs' }), txt(78 + k * 44, 38, bit, 'm s'),
          s('rect', { x: 60 + k * 44, y: 62, width: 36, height: 26, rx: 3, class: done ? (q[k] ? 'fg' : 'fs') : 'bxs' }), txt(78 + k * 44, 80, done ? q[k] : '', 'm s' + (done && q[k] ? ' inv' : ''))); }
      g.append(txt(54, 38, t('waru'), 'e s'), txt(54, 80, t('kotae'), 'e s'), txt(60, 108, t('setsumei', { b: B }), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kaisuu'), i + '/' + N + t('kai')), rd(t('amari'), rem), rd(t('shou'), q.length ? parseInt(q.join(''), 2) : 0)),
        msg(t(i === 0 ? 's_hajime' : i < N ? 's_tochuu' : 's_owari', { q: q.length ? parseInt(q.join(''), 2) : 0, r: rem })));
      view.dataset.v = [i, rem, q.join('')].join(); if (!u) return;
      if (i >= N) api.done(0); if (i >= 1 && i < N) api.done(1);
    }
    draw();
  });

  add('divmagic', (el, t, api) => {
    let sh = 14, ue = 1, u = 0; const view = h('div'), JOU = 65535;
    el.append(h('div', { class: 'row' }, pick([['1', t('kiriage')], ['0', t('kirisute')]], '1', v => { ue = +v; u = 1; draw(); }).el),
      slider(t('shift'), 12, 22, 1, 14, v => v + t('bit'), v => { sh = +v; u = 1; draw(); }).el, view);
    function draw() {
      const M = ue ? Math.ceil(Math.pow(2, sh) / 10) : Math.floor(Math.pow(2, sh) / 10);
      let chigau = 0, saisho = -1;
      for (let x = 0; x <= JOU; x++) { if (Math.floor(x * M / Math.pow(2, sh)) !== Math.floor(x / 10)) { chigau++; if (saisho < 0) saisho = x; } }
      const g = svg(480, 100, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(30, 30, t('shiki', { m: M, s: sh }), 's mono'), s('rect', { x: 30, y: 46, width: 420, height: 22, class: 'bxs' }),
        s('rect', { x: 30, y: 46, width: Math.max(2, 420 * (1 - chigau / (JOU + 1))), height: 22, class: chigau ? 'fa' : 'fg' }),
        txt(30, 88, chigau ? t('saisho', { x: saisho }) : t('zenbu'), 's' + (chigau ? '' : ' ok')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('bairitsu'), M), rd(t('chigau'), chigau.toLocaleString() + t('ko'), chigau ? 'bad' : 'ok')),
        msg(t(!chigau ? 's_seikai' : !ue ? 's_kirisute' : 's_tarinai')));
      view.dataset.v = [ue, sh, M, chigau].join(); if (!u) return;
      if (!chigau) api.done(0); if (!ue && chigau > 0) api.done(1);
    }
    draw();
  });

  add('divnewton', (el, t, api) => {
    const A = 7; let x = .1, kai = 0, u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, btn(t('susumu'), () => { u = 1; x = x * (2 - A * x); kai++; draw(); }), btn(t('modosu'), () => { x = .1; kai = 0; draw(); }, 'sub')), view);
    function draw() {
      const sei = 1 / A, gosa = Math.abs(x - sei), keta = gosa > 0 ? Math.max(0, Math.floor(-Math.log10(gosa / sei))) : 16;
      const g = svg(480, 110, { 'data-fit': 1, 'aria-label': t('aria') });
      for (let k = 0; k <= 16; k++) g.append(s('rect', { x: 30 + k * 25, y: 40, width: 20, height: 26, rx: 2, class: k < keta ? 'fg' : 'bxs' }));
      g.append(txt(30, 30, t('ketasuu'), 's'), txt(30, 90, t('shiki'), 's mono'), txt(30, 108, t('nibai'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kaisuu'), kai + t('kai')), rd(t('atai'), x.toFixed(12)), rd(t('keta'), keta + t('keta2'), keta >= 10 ? 'ok' : '')),
        msg(t(kai === 0 ? 's_hajime' : keta >= 15 ? 's_kanzen' : 's_fueru', { k: keta })));
      view.dataset.v = [kai, keta, x.toFixed(12)].join(); if (!u) return;
      if (kai >= 1 && keta >= 2) api.done(0); if (keta >= 10) api.done(1);
    }
    draw();
  });
})();
