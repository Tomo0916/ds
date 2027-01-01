/* 講座「メモリに載らないものを、並べる」 */
(() => {
  const { add, h, s, svg, txt, box, line, slider, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('ranmake', (el, t, api) => {
    let zen = 100, mem = 8, u = 0; const view = h('div');
    el.append(slider(t('zen'), 20, 200, 20, 100, v => v + ' GB', v => { zen = +v; u = 1; draw(); }).el,
      slider(t('mem'), 2, 20, 2, 8, v => v + ' GB', v => { mem = +v; u = 1; draw(); }).el, view);
    function draw() {
      const run = Math.ceil(zen / mem);
      const g = svg(480, 190, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 26, t('jiku'), 's'), box(20, 38, 440, 22, 'bxs', 3), txt(240, 54, zen + ' GB', 'm s'));
      const n = Math.min(run, 10), w = Math.min(42, 440 / n - 4);
      for (let i = 0; i < n; i++) g.append(box(20 + i * (w + 4), 86, w, 30, 'bxa', 4));
      g.append(txt(20, 78, t('wake'), 's'),
        run > 10 ? txt(20 + 10 * (w + 4) + 6, 106, '…', 's g') : txt(0, 0, '', 's'),
        txt(20, 140, t('honsuu') + '：' + run + t('hon') + '　' + t('ippon') + '：' + (zen / run).toFixed(1) + ' GB', 's ac'),
        txt(20, 164, t('setsumei'), 's'), txt(20, 184, t('setsumei2'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('honsuu'), run + t('hon'), run > 20 ? 'bad' : 'ok'), rd(t('ippon'), (zen / run).toFixed(1) + ' GB')),
        msg(t(run <= 5 ? 's_sukunai' : run >= 20 ? 's_ooi' : 's_futsuu')));
      view.dataset.v = [zen, mem, run].join(); if (!u) return;
      if (run <= 5) api.done(0); if (run >= 20) api.done(1);
    }
    draw();
  });

  add('gouryuu', (el, t, api) => {
    const MOTO = [[3, 9, 14, 21], [1, 5, 12, 25], [7, 8, 17, 19], [2, 6, 11, 30]];
    let ptr = [0, 0, 0, 0], out = [], u = 0; const view = h('div');
    el.append(h('div', { class: 'row' },
      btn(t('toru'), () => { const i = pick1(); if (i < 0) return; out.push(MOTO[i][ptr[i]]); ptr[i]++; u = 1; draw(); }, 'sm'),
      btn(t('zenbu'), () => { for (let k = 0; k < 40; k++) { const i = pick1(); if (i < 0) break; out.push(MOTO[i][ptr[i]]); ptr[i]++; } u = 1; draw(); }, 'sm'),
      btn(t('modosu'), () => { ptr = [0, 0, 0, 0]; out = []; u = 1; draw(); }, 'sm')), view);
    function pick1() { let b = -1, bv = Infinity;
      MOTO.forEach((r, i) => { if (ptr[i] < r.length && r[ptr[i]] < bv) { bv = r[ptr[i]]; b = i; } });
      return b; }
    function draw() {
      const tsugi = pick1();
      const g = svg(480, 220, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 26, t('jiku2'), 's'));
      MOTO.forEach((r, i) => { const y = 38 + i * 30;
        g.append(txt(20, y + 16, t('ran') + (i + 1), 's'));
        r.forEach((v, j) => { const x = 86 + j * 56, sumi = j < ptr[i], saki = j === ptr[i];
          g.append(box(x, y, 48, 22, sumi ? 'bxs' : saki ? (i === tsugi ? 'bxg' : 'bxb') : 'bxs', 3),
            txt(x + 24, y + 16, v + '', 'm s' + (sumi ? ' g' : i === tsugi && saki ? ' ac' : ''))); }); });
      g.append(txt(20, 176, t('deta') + '：' + (out.length ? out.join(' ') : t('mada')), 's ac'),
        txt(20, 200, t(tsugi < 0 ? 'owari' : 'tsugi'), 's'), txt(20, 218, t('setsumei3'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('deta2'), out.length + ' / 16'), rd(t('miteru'), (4 - ptr.filter((p, i) => p >= MOTO[i].length).length) + t('ko'))),
        msg(t(out.length === 0 ? 's_hajime' : tsugi < 0 ? 's_owari' : 's_tochuu')));
      view.dataset.v = [out.join(','), ptr.join('')].join('/'); if (!u) return;
      if (out.length >= 5) api.done(0); if (tsugi < 0) api.done(1);
    }
    draw();
  });

  add('dansuu', (el, t, api) => {
    const K = [2, 4, 13, 100, 1000], ZEN = 100 * 1024, MEM = 8 * 1024, SOKU = 200, SEEK = .005;
    const RUN = Math.ceil(ZEN / MEM);
    let idx = 0, u = 0; const view = h('div');
    el.append(slider(t('k'), 0, 4, 1, 0, v => K[+v] + t('hon'), v => { idx = +v; u = 1; draw(); }).el, view);
    function calc(k) {
      const dan = Math.ceil(Math.log(RUN) / Math.log(k));
      const io = 2 * ZEN * (dan + 1), buf = MEM / (k + 1);
      return [dan, io, buf, io / SOKU + io / buf * SEEK];
    }
    function draw() {
      const k = K[idx], [dan, io, buf, byou] = calc(k);
      const all = K.map(x => calc(x)[3]), mx = Math.max(...all);
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 26, t('jiku3'), 's'));
      K.forEach((x, i) => { const y = 40 + i * 26, w = Math.max(4, 300 * all[i] / mx);
        g.append(txt(20, y + 15, x + t('hon'), 's' + (i === idx ? ' ac' : ' g')),
          box(96, y, w, 18, i === idx ? 'bxa' : 'bxs', 3),
          txt(102 + w, y + 15, (all[i] / 60).toFixed(1) + t('fun'), 's' + (i === idx ? '' : ' g'))); });
      g.append(txt(20, 186, t('dan') + '：' + dan + '　' + t('io') + '：' + Math.round(io / 1024) + ' GB　' + t('buf') + '：' + buf.toFixed(1) + ' MB', 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('dan'), dan + t('dankai'), dan > 1 ? 'bad' : 'ok'), rd(t('io'), Math.round(io / 1024) + ' GB'), rd(t('jikan'), (byou / 60).toFixed(1) + t('fun'), byou === Math.min(...all) ? 'ok' : '')),
        msg(t(k === 2 ? 's_k2' : dan === 1 && buf < 10 ? 's_ookisugi' : dan === 1 ? 's_yoi' : 's_futsuu')));
      view.dataset.v = [k, dan, Math.round(io / 1024), buf.toFixed(1)].join(); if (!u) return;
      if (k === 1000) api.done(0); if (dan === 1 && buf > 100) api.done(1);
    }
    draw();
  });
})();
