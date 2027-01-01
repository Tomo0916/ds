/* 技術紹介「より合わせた線で、雑音を消す」 */
(() => {
  const { add, h, s, svg, txt, box, line, path, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('yoru', (el, t, api) => {
    let yotta = 1, noise = 40, u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['1', t('ari')], ['0', t('nashi')]], '1', v => { yotta = +v; u = 1; draw(); }).el),
      slider(t('noise'), 0, 80, 10, 40, v => v + ' %', v => { noise = +v; u = 1; draw(); }).el, view);
    function draw() {
      const r = rng(3), N = 160, a = [], b = [], d = [];
      for (let i = 0; i < N; i++) {
        const sig = i < N / 2 ? .5 : -.5;
        const n1 = (r() - .5) * noise / 50;
        const n2 = yotta ? n1 : (r() - .5) * noise / 50 * .2;
        a.push(sig + n1); b.push(-sig + n2); d.push((sig + n1) - (-sig + n2));
      }
      const hure = Math.max(...d.map(x => Math.abs(Math.abs(x) - 1)));
      const g = svg(480, 210, { 'data-fit': 1, 'aria-label': t('aria') });
      const X = i => 40 + i / N * 380;
      const mk = (arr, cy, sc) => { let p = ''; arr.forEach((v, i) => { p += (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + (cy - v * sc).toFixed(1); }); return p; };
      g.append(txt(20, 24, t('jiku'), 's'),
        txt(20, 52, t('sen1'), 's'), path(mk(a, 58, 16), 'lnb', { style: 'fill:none;stroke-width:1.4' }),
        txt(20, 100, t('sen2'), 's'), path(mk(b, 106, 16), 'lnb', { style: 'fill:none;stroke-width:1.4' }),
        txt(20, 150, t('sa'), 's'), path(mk(d, 160, 16), 'lna', { style: 'fill:none;stroke-width:2' }),
        txt(20, 200, t('hure') + '：' + Math.round(hure * 100) + ' %', 's' + (hure > .2 ? ' r' : ' ac')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('yori'), t(yotta ? 'ari' : 'nashi')), rd(t('hure'), Math.round(hure * 100) + ' %', hure > .2 ? 'bad' : 'ok')),
        msg(t(yotta ? (noise === 0 ? 's_nonoise' : 's_yotta') : 's_nashi')));
      view.dataset.v = [yotta, noise, Math.round(hure * 100)].join(); if (!u) return;
      if (!yotta && noise >= 40) api.done(0); if (yotta && noise >= 60) api.done(1);
    }
    draw();
  });

  add('kategori', (el, t, api) => {
    const C = { c5e: [100, 1, 100, 100], c6: [250, 10, 37, 100], c6a: [500, 10, 100, 100], c8: [2000, 40, 30, 30] };
    let cur = 'c6', nagasa = 60, u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick(Object.keys(C).map(k => [k, t(k)]), 'c6', v => { cur = v; u = 1; draw(); }).el),
      slider(t('nagasa'), 10, 100, 10, 60, v => v + ' m', v => { nagasa = +v; u = 1; draw(); }).el, view);
    function draw() {
      const [mhz, gbps, kyori, genkai] = C[cur];
      const todoku = nagasa <= genkai, hayai = nagasa <= kyori;
      const soku = !todoku ? 0 : hayai ? gbps : (cur === 'c6' ? 1 : gbps);
      const g = svg(480, 190, { 'data-fit': 1, 'aria-label': t('aria') });
      const X = m => 40 + m / 100 * 400;
      g.append(txt(20, 24, t('jiku2'), 's'), line(40, 80, 440, 80, 'ln'));
      [0, 25, 50, 75, 100].forEach(m => g.append(line(X(m), 76, X(m), 84, 'ln'), txt(X(m), 100, m + ' m', 'm s g')));
      g.append(box(40, 58, Math.max(2, X(kyori) - 40), 16, 'bxg', 2));
      if (genkai > kyori) g.append(box(X(kyori), 58, X(genkai) - X(kyori), 16, 'bxa', 2));
      g.append(txt(40, 52, t('hayai'), 's g'), kyori < genkai ? txt(X(kyori) + 4, 52, t('osoi'), 's g') : txt(0, 0, '', 's'));
      g.append(box(X(nagasa) - 3, 50, 6, 32, 'bxk', 2), txt(X(nagasa), 120, nagasa + ' m', 'm s'),
        txt(20, 146, t('taiiki') + '：' + (mhz >= 1000 ? (mhz / 1000) + ' GHz' : mhz + ' MHz') + '　' + t('deru') + '：' + (soku ? soku + ' Gbps' : t('todokanai')), 's' + (soku ? ' ac' : ' r')),
        txt(20, 172, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('taiiki'), mhz >= 1000 ? (mhz / 1000) + ' GHz' : mhz + ' MHz'), rd(t('deru'), soku ? soku + ' Gbps' : t('todokanai'), soku === gbps ? 'ok' : 'bad')),
        msg(t(!todoku ? 's_todokanai' : hayai ? 's_ok' : 's_ochiru')));
      view.dataset.v = [cur, nagasa, soku].join(); if (!u) return;
      if (!todoku) api.done(0); if (todoku && !hayai) api.done(1);
    }
    draw();
  });

  add('poe', (el, t, api) => {
    const TYPE = [['t1', 15.4, 13, 2], ['t2', 30, 25.5, 2], ['t3', 60, 51, 4], ['t4', 90, 71.3, 4]];
    const KIKI = [['denwa', 6.5], ['camera', 12], ['ap', 25], ['light', 50]];
    let ti = 1, ki = 2, u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick(TYPE.map(([k]) => [k, t(k)]), 't2', v => { ti = TYPE.findIndex(x => x[0] === v); u = 1; draw(); }).el),
      h('div', { class: 'row' }, pick(KIKI.map(([k]) => [k, t(k)]), 'ap', v => { ki = KIKI.findIndex(x => x[0] === v); u = 1; draw(); }).el), view);
    function draw() {
      const [tk, pse, pd, tsui] = TYPE[ti], [kk, hitsuyou] = KIKI[ki];
      const ok = pd >= hitsuyou;
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 24, t('jiku3'), 's'),
        box(24, 44, 110, 44, 'bxb', 5), txt(79, 62, t('kyuden'), 'm s'), txt(79, 80, pse + ' W', 'm s g'),
        line(136, 66, 300, 66, 'lna'), txt(218, 56, tsui + t('tsui'), 'm s'),
        txt(218, 86, t('ushinau') + ' ' + (pse - pd).toFixed(1) + ' W', 'm s g'),
        box(302, 44, 110, 44, ok ? 'bxg' : 'bxr', 5), txt(357, 62, t('juden'), 'm s'), txt(357, 80, pd + ' W', 'm s g'));
      g.append(txt(24, 124, t('kiki') + '：' + t(kk) + '（' + hitsuyou + ' W）', 's'),
        box(24, 136, Math.min(400, hitsuyou * 5), 16, 'bxs', 2), box(24, 158, Math.min(400, pd * 5), 16, ok ? 'bxg' : 'bxr', 2),
        txt(24, 196, t(ok ? 'tariru' : 'tarinai'), 's' + (ok ? ' ac' : ' r')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('juden'), pd + ' W', ok ? 'ok' : 'bad'), rd(t('tsuikazu'), tsui + t('tsui')), rd(t('kekka'), t(ok ? 'tariru2' : 'tarinai2'), ok ? 'ok' : 'bad')),
        msg(t(ok ? 's_ok2' : 's_ng')));
      view.dataset.v = [tk, kk, ok ? 1 : 0].join(); if (!u) return;
      if (!ok) api.done(0); if (tsui === 4 && ok) api.done(1);
    }
    draw();
  });
})();
