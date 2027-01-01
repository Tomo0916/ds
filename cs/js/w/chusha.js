/* 技術紹介「そこに車がいるか、どうやって知るか」 */
(() => {
  const { add, h, svg, txt, box, line, path, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('shikii', (el, t, api) => {
    const K = ['futsuu', 'suv', 'kenin', 'tonari'];
    const D = { futsuu: [95, 1], suv: [22, 1], kenin: [18, 1], tonari: [34, 0] };
    const S = 30;
    let k = 'futsuu', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick(K.map(x => [x, t('b_' + x)]), 'futsuu', v => { k = v; u = 1; draw(); }).el), view);
    function draw() {
      const [v, seikai] = D[k], handan = v > S ? 1 : 0, au = handan === seikai;
      const g = svg(480, 206, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 18, t('jiku'), 's'));
      const X = 150, W = 300, sc = x => W * Math.min(x, 120) / 120;
      K.forEach((x, i) => {
        const y = 32 + i * 30, on = x === k, [vv, sk] = D[x], hj = vv > S ? 1 : 0;
        g.append(txt(20, y + 13, t('n_' + x), 's' + (on ? '' : ' g')),
          box(X, y, Math.max(3, sc(vv)), 16, on ? (hj === sk ? 'bxg' : 'bxr') : 'bxs', 3),
          txt(470, y + 13, String(vv), 's e' + (on ? '' : ' g')));
      });
      const lx = X + sc(S);
      g.append(line(lx, 26, lx, 150, 'lna dash'), txt(lx, 166, t('sen') + ' ' + S, 'm s ac'));
      g.append(txt(20, 190, t(au ? 'h_au' : handan ? 'h_gokenchi' : 'h_minogashi'), 's' + (au ? ' g' : ' r')),
        txt(20, 204, t('memo'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('henka'), String(v)), rd(t('kekka'), t(handan ? 'iru' : 'inai'), au ? 'ok' : 'bad')),
        msg(t('s_' + k)));
      view.dataset.v = [k, v, handan].join(); if (!u) return;
      if (k === 'suv' || k === 'kenin') api.done(0); if (k === 'tonari') api.done(1);
    }
    draw();
  });

  add('futatsu', (el, t, api) => {
    const IN = 60, OUT = 20;
    let v = 95, now = 1, u = 0; const view = h('div');
    el.append(slider(t('henka'), 0, 120, 5, 95, x => String(x), x => { v = +x; u = 1; draw(); }).el, view);
    function draw() {
      const joutai = v >= IN ? 1 : v <= OUT ? 0 : -1;
      if (joutai >= 0) now = joutai;
      const g = svg(480, 204, { 'data-fit': 1, 'aria-label': t('aria2') });
      g.append(txt(20, 18, t('jiku2'), 's'));
      const X = 40, W = 400, sc = x => X + W * x / 120, Y = 40;
      g.append(box(X, Y, sc(OUT) - X, 22, 'bxg', 3), box(sc(OUT), Y, sc(IN) - sc(OUT), 22, 'bxs', 3), box(sc(IN), Y, X + W - sc(IN), 22, 'bxa', 3));
      g.append(txt((X + sc(OUT)) / 2, Y + 15, t('kara'), 'm s'), txt((sc(OUT) + sc(IN)) / 2, Y + 15, t('docchi'), 'm s g'), txt((sc(IN) + X + W) / 2, Y + 15, t('iru'), 'm s'));
      const cx = sc(v);
      g.append(line(cx, Y - 10, cx, Y + 32, 'lnb'), box(cx - 4, Y - 16, 8, 8, 'bxb', 4));
      [OUT, IN].forEach(r => g.append(txt(sc(r), Y + 52, String(r), 'm s g')));
      g.append(txt(20, Y + 78, t('setsu').replace('A', String(OUT)).replace('B', String(IN)), 's g'));
      g.append(txt(20, 152, t('ima') + '　' + t(now ? 'iru' : 'kara'), 's' + (now ? ' ac' : ' g')),
        txt(20, 174, t(joutai < 0 ? 'h_hoji' : 'h_kimaru'), 's' + (joutai < 0 ? ' ac' : ' g')),
        txt(20, 196, t('memo2'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('henka'), String(v)), rd(t('ima'), t(now ? 'iru' : 'kara'), now ? '' : 'ok')),
        msg(t(joutai < 0 ? 's2_aida' : joutai ? 's2_iru' : 's2_kara')));
      view.dataset.v = [v, joutai, now].join(); if (!u) return;
      if (joutai < 0) api.done(0); if (joutai === 0) api.done(1);
    }
    draw();
  });

  add('enjin', (el, t, api) => {
    const K = ['mae', 'back', 'nuke'];
    let k = 'mae', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick(K.map(x => [x, t('p_' + x)]), 'mae', v => { k = v; u = 1; draw(); }).el), view);
    function draw() {
      // 時間に沿った変化量。エンジンが真上を通ると大きな山が出る
      const f = x => {
        if (k === 'mae') return x < 14 ? 0 : x < 24 ? 110 * Math.exp(-Math.pow((x - 19) / 3.4, 2)) + 70 * (x - 14) / 10 : 70;
        if (k === 'back') return x < 14 ? 0 : x < 26 ? 62 * (x - 14) / 12 + 30 * Math.exp(-Math.pow((x - 24) / 2.6, 2)) : 72;
        return x < 12 ? 0 : x < 30 ? 115 * Math.exp(-Math.pow((x - 20) / 4.2, 2)) : 0;
      };
      const tomaru = k !== 'nuke';
      const g = svg(480, 204, { 'data-fit': 1, 'aria-label': t('aria3') });
      g.append(txt(20, 18, t('jiku3'), 's'));
      const X = 40, W = 400, Y = 30, H = 86, px = x => X + W * x / 48, py = v => Y + H - H * Math.min(v, 130) / 130;
      let d = '';
      for (let x = 0; x <= 48; x += 0.5) d += (x ? ' L ' : 'M ') + px(x).toFixed(1) + ' ' + py(f(x)).toFixed(1);
      g.append(path(d, 'lna'), line(X, Y + H, X + W, Y + H, 'ln'));
      [[60, 'l_in2', 'lnr'], [20, 'l_out2', 'lns']].forEach(r => {
        g.append(line(X, py(r[0]), X + W, py(r[0]), r[2] + ' dash'), txt(X + 4, py(r[0]) - 6, t(r[1]), 's g'));
      });
      const yama = k === 'back' ? 24 : 20;
      g.append(line(px(yama), Y, px(yama), Y + H, 'lnb'), txt(px(yama), Y + H + 16, t('toori'), 'm s'));
      g.append(txt(20, 150, t(tomaru ? 'h_tomaru' : 'h_nukeru'), 's' + (tomaru ? ' ac' : ' g')),
        txt(20, 172, t('kekka2') + '　' + t(tomaru ? 'iru' : 'kara'), 's' + (tomaru ? ' ac' : '')),
        txt(20, 196, t('memo3'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kekka2'), t(tomaru ? 'iru' : 'kara'), tomaru ? '' : 'ok')),
        msg(t('s3_' + k)));
      view.dataset.v = [k, tomaru ? 1 : 0].join(); if (!u) return;
      if (k === 'nuke') api.done(0); if (k === 'back') api.done(1);
    }
    draw();
  });
})();
