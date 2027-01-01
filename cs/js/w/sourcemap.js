/* 技術紹介「読めなくしてから送り、読めるように戻す」 */
(() => {
  const { add, h, s, svg, txt, box, line, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);
  const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

  add('chijimeru', (el, t, api) => {
    const D = { moto: [100, 'moto'], mini: [42, 'mini'], atsu: [14, 'atsu'] };
    let k = 'moto', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick(Object.keys(D).map(x => [x, t('p_' + x)]), 'moto', v => { k = v; u = 1; draw(); }).el), view);
    function draw() {
      const [pct] = D[k];
      const g = svg(480, 188, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 18, t('jiku'), 's'));
      const X = 150, W = 280;
      g.append(txt(20, 52, t('r_ookisa'), 's g'), box(X, 38, W * pct / 100, 20, k === 'moto' ? 'bxb' : 'bxa', 3), txt(470, 52, pct + '%', 's e ' + (k === 'moto' ? '' : 'ac')));
      g.append(txt(20, 92, t('r_yomeru'), 's g'), txt(X, 92, t(k === 'moto' ? 'yes' : 'no'), 's ' + (k === 'moto' ? 'ac' : 'r')));
      g.append(txt(20, 124, t('d_' + k), 's g'), txt(20, 150, t('d2_' + k), 's g'));
      g.append(txt(20, 184, t('memo'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('r_ookisa'), pct + '%', k === 'moto' ? '' : 'ac'), rd(t('r_yomeru'), t(k === 'moto' ? 'yes' : 'no'))),
        msg(t('s_' + k)));
      view.dataset.v = [k, pct].join(); if (!u) return;
      if (k === 'atsu') api.done(0); if (k === 'mini') api.done(1);
    }
    draw();
  });

  add('vlq', (el, t, api) => {
    const D = { b: 'B', ib: 'iB', v: 'V', saq: 'S' };
    let k = 'b', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick(Object.keys(D).map(x => [x, D[x]]), 'b', v => { k = v; u = 1; draw(); }).el), view);
    function draw() {
      const str = D[k];
      let val = 0, shift = 0, res = null;
      const rows = [];
      for (const ch of str) { const d = B64.indexOf(ch); rows.push([ch, d, (d & 32) ? 1 : 0, d & 31]);
        val += (d & 31) << shift; shift += 5; if (!(d & 32)) { res = (val & 1) ? -(val >> 1) : (val >> 1); } }
      const g = svg(480, 196, { 'data-fit': 1, 'aria-label': t('aria2') });
      g.append(txt(20, 18, t('jiku2'), 's'));
      const X = 30, CW = 104;
      g.append(txt(X, 44, t('h_moji'), 's g'), txt(X + CW, 44, t('h_ban'), 's g'), txt(X + CW * 2, 44, t('h_tsuzuki'), 's g'), txt(X + CW * 3, 44, t('h_atai'), 's g'));
      rows.forEach((r, i) => { const y = 70 + i * 28;
        g.append(txt(X, y, r[0], 's ac'), txt(X + CW, y, r[1] + '', 's'), txt(X + CW * 2, y, r[2] ? t('ari') : t('nashi'), 's ' + (r[2] ? 'r' : 'g')), txt(X + CW * 3, y, r[3] + '', 's')); });
      const y2 = 70 + rows.length * 28 + 16;
      g.append(line(X, y2 - 22, 450, y2 - 22, 'lns'));
      g.append(txt(X, y2, t('r_kekka') + ' ' + res, 's ac'), txt(X, y2 + 24, t('shiki'), 's g'));
      g.append(txt(20, 194, t('memo2'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('r_moji'), str), rd(t('r_kekka'), res + '', 'ac')),
        msg(t('s2_' + k)));
      view.dataset.v = [str, res].join(); if (!u) return;
      if (k === 'v') api.done(0); if (k === 'ib' || k === 'saq') api.done(1);
    }
    draw();
  });

  add('modosu', (el, t, api) => {
    const SEG = [[0, 0, 0], [9, 0, 9], [17, 1, 2]];
    let i = 0, u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick(SEG.map((x, j) => [j + '', x[0] + t('keta')]), '0', v => { i = +v; u = 1; draw(); }).el), view);
    function draw() {
      const [gc, sl, sc] = SEG[i];
      const g = svg(480, 196, { 'data-fit': 1, 'aria-label': t('aria3') });
      g.append(txt(20, 18, t('jiku3'), 's'));
      const X = 40, W = 400;
      g.append(txt(20, 48, t('h_shutsu'), 's g'));
      g.append(box(X, 56, W, 24, 'bxs', 3));
      g.append(box(X + W * gc / 42, 56, 9, 24, 'bxa', 2));
      g.append(txt(X, 96, t('h_moto'), 's g'));
      for (let r = 0; r < 3; r++) g.append(box(X, 104 + r * 26, W * 0.6, 22, r === sl ? 'bxa' : 'bxs', 3), txt(X - 14, 120 + r * 26, r + '', 'e s g'));
      g.append(txt(X + W * 0.6 + 16, 120 + sl * 26, sc + t('keta'), 's ac'));
      g.append(txt(20, 192, t('memo3'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('r_shutsu'), gc + t('keta')), rd(t('r_moto'), sl + t('gyou') + sc + t('keta'), 'ac')),
        msg(t('s3_' + i)));
      view.dataset.v = [gc, sl, sc].join(); if (!u) return;
      if (i === 2) api.done(0); if (i === 1) api.done(1);
    }
    draw();
  });
})();
