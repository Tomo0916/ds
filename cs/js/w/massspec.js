/* 技術紹介「重さを、飛ぶ時間で測る」 */
(() => {
  const { add, h, s, svg, txt, box, line, arrow, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);
  const U = 1.66054e-27, E = 1.602177e-19, L = 1.0;
  const jikan = (mu, z, v) => L * Math.sqrt(mu * U / (2 * z * E * v)) * 1e6;

  add('tobu', (el, t, api) => {
    let e = 2, u = 0; const view = h('div');
    el.append(slider(t('omosa'), 1, 4, 1, 2, v => Math.pow(10, +v).toLocaleString() + t('ko'), v => { e = +v; u = 1; draw(); }).el, view);
    function draw() {
      const mu = Math.pow(10, e), tt = jikan(mu, 1, 4000);
      const g = svg(480, 196, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 18, t('jiku'), 's'));
      const X = 40, W = 380, Y = 56;
      g.append(box(X, Y, 44, 28, 'bxb', 3), txt(X + 22, Y + 19, t('deru'), 'm s'));
      g.append(line(X + 50, Y + 14, X + W - 50, Y + 14, 'lns'));
      g.append(box(X + W - 44, Y, 44, 28, 'bxb', 3), txt(X + W - 22, Y + 19, t('tsuku'), 'm s'));
      const px = X + 50 + (W - 110) * Math.min(1, tt / 120);
      g.append(s('circle', { cx: px, cy: Y + 14, r: 8, class: 'bxa' }));
      g.append(txt(X + 50, Y + 44, t('hayai'), 's g'), txt(X + W - 50, Y + 44, t('osoi'), 'e s g'));
      const BX = 170, BW = 260;
      g.append(txt(20, 136, t('r_jikan'), 's g'), box(BX, 122, BW * Math.min(1, tt / 120), 18, 'bxa', 3), txt(470, 136, tt.toFixed(2) + t('us'), 's e ac'));
      g.append(txt(20, 166, t('d_ruto'), 's g'), txt(20, 192, t('memo'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('omosa'), mu.toLocaleString() + t('ko')), rd(t('r_jikan'), tt.toFixed(2) + t('us'), 'ac')),
        msg(t(e >= 4 ? 's_omoi' : e <= 1 ? 's_karui' : 's_futsuu')));
      view.dataset.v = [mu, tt.toFixed(2)].join(); if (!u) return;
      if (e >= 4) api.done(0); if (e <= 1) api.done(1);
    }
    draw();
  });

  add('kasoku', (el, t, api) => {
    let v = 4000, u = 0; const view = h('div');
    el.append(slider(t('denatsu'), 1000, 16000, 1000, 4000, x => (+x).toLocaleString() + 'V', x => { v = +x; u = 1; draw(); }).el, view);
    function draw() {
      const tt = jikan(100, 1, v), kijun = jikan(100, 1, 4000);
      const g = svg(480, 196, { 'data-fit': 1, 'aria-label': t('aria2') });
      g.append(txt(20, 18, t('jiku2'), 's'));
      const BX = 170, BW = 260;
      g.append(txt(20, 56, t('r_denatsu'), 's g'), box(BX, 42, BW * v / 16000, 18, 'bxb', 3), txt(470, 56, v.toLocaleString() + 'V', 's e'));
      g.append(txt(20, 96, t('r_jikan2'), 's g'), box(BX, 82, BW * Math.min(1, tt / 24), 18, 'bxa', 3), txt(470, 96, tt.toFixed(2) + t('us'), 's e ac'));
      g.append(txt(20, 128, t('r_hi') + ' ' + (tt / kijun).toFixed(3) + t('bai'), 's ac'));
      g.append(txt(20, 156, t('d_hanpi'), 's g'), txt(20, 178, t('d_kekka'), 's g'), txt(20, 194, t('memo2'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('r_denatsu'), v.toLocaleString() + 'V'), rd(t('r_jikan2'), tt.toFixed(2) + t('us'), 'ac')),
        msg(t(v >= 14000 ? 's2_takai' : v <= 2000 ? 's2_hikui' : 's2_futsuu')));
      view.dataset.v = [v, tt.toFixed(2)].join(); if (!u) return;
      if (v >= 14000) api.done(0); if (v <= 2000) api.done(1);
    }
    draw();
  });

  add('denka', (el, t, api) => {
    const D = { ar1: [40, 1], ar2: [40, 2], ne1: [20, 1] };
    let k = 'ar1', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick(Object.keys(D).map(x => [x, t('p_' + x)]), 'ar1', v => { k = v; u = 1; draw(); }).el), view);
    function draw() {
      const [mu, z] = D[k], mz = mu / z, tt = jikan(mu, z, 4000);
      const g = svg(480, 204, { 'data-fit': 1, 'aria-label': t('aria3') });
      g.append(txt(20, 18, t('jiku3'), 's'));
      const X = 50, W = 380, Y = 86;
      g.append(line(X, Y, X + W, Y, 'lns'));
      for (let i = 0; i <= 8; i += 2) g.append(line(X + W * i / 8, Y, X + W * i / 8, Y + 6, 'lns'), txt(X + W * i / 8, Y + 24, i + '', 'm s g'));
      const px = X + W * tt / 8;
      g.append(line(px, Y, px, Y - 44, 'lna'), s('circle', { cx: px, cy: Y - 48, r: 7, class: 'bxa' }));
      g.append(txt(px, Y - 62, tt.toFixed(2) + t('us'), 'm s ac'));
      g.append(txt(X, Y + 44, t('jikujiku'), 's g'));
      g.append(txt(20, 158, t('r_mz') + ' ' + mz, 's ac'), txt(250, 158, t('r_omosa2') + ' ' + mu + t('ko'), 's g'));
      g.append(txt(20, 180, t('d_' + k), 's g'), txt(20, 202, t('memo3'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('r_mz'), mz + ''), rd(t('r_jikan'), tt.toFixed(2) + t('us'), 'ac')),
        msg(t('s3_' + k)));
      view.dataset.v = [k, mz, tt.toFixed(2)].join(); if (!u) return;
      if (k === 'ar2') api.done(0); if (k === 'ne1') api.done(1);
    }
    draw();
  });
})();
