/* 技術紹介「流すか、注文を待つか」 */
(() => {
  const { add, h, svg, txt, box, line, path, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);
  const SHURUI = 12, FUN = 900, KYAKU = 4, ITSUKU = 6, TODOKU = 4;
  const NINKI = []; for (let i = 0; i < SHURUI; i++) NINKI.push(1 / (i + 1));
  const GOUKEI = NINKI.reduce((a, b) => a + b, 0);

  function sim(nagasu, hinmoku, jikan) {
    let s = 20260101;
    const rnd = () => (s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
    const lane = []; for (let i = 0; i < hinmoku; i++) lane.push([]);
    let toreta = 0, haiki = 0, hoshi = 0;
    for (let t = 0; t < FUN; t++) {
      for (let i = 0; i < hinmoku; i++) while (lane[i].length && t - lane[i][0] >= jikan) { lane[i].shift(); haiki++; }
      for (let k = 0; k < ITSUKU; k++) {
        let best = -1, gap = 0;
        for (let i = 0; i < hinmoku; i++) { const g2 = nagasu - lane[i].length; if (g2 > gap) { gap = g2; best = i; } }
        if (best < 0) break; lane[best].push(t);
      }
      for (let c = 0; c < KYAKU; c++) {
        let x = rnd() * GOUKEI, i = SHURUI - 1;
        for (let j = 0; j < SHURUI; j++) { x -= NINKI[j]; if (x < 0) { i = j; break; } }
        hoshi++;
        if (i < hinmoku && lane[i].length) { lane[i].shift(); toreta++; }
      }
    }
    const sugu = toreta / hoshi;
    return { sugu, sute: haiki / Math.max(toreta + haiki, 1), machi: (1 - sugu) * TODOKU };
  }

  add('nagasu', (el, t, api) => {
    let n = 3, u = 0; const view = h('div');
    el.append(slider(t('saraosu'), 1, 8, 1, 3, v => v + ' ' + t('sara'), v => { n = +v; u = 1; draw(); }).el, view);
    function draw() {
      const r = sim(n, SHURUI, 30);
      const g = svg(480, 222, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 18, t('jiku'), 's'));
      const X = 150, W = 250;
      [[t('sugu'), r.sugu, 'bxg'], [t('sute'), r.sute, r.sute > 0.1 ? 'bxr' : r.sute > 0.03 ? 'bxa' : 'bxg']].forEach((row, i) => {
        const y = 32 + i * 38;
        g.append(txt(20, y + 14, row[0], 's g'), box(X, y, Math.max(2, W * row[1]), 18, row[2], 3),
          txt(470, y + 14, (row[1] * 100).toFixed(1) + ' %', 's e'));
      });
      const Y = 126, H = 48;
      let d = '';
      for (let k = 1; k <= 8; k++) { const rr = sim(k, SHURUI, 30);
        d += (k === 1 ? 'M ' : ' L ') + (X + W * (k - 1) / 7).toFixed(1) + ' ' + (Y + H - H * rr.sute / 0.25).toFixed(1); }
      g.append(txt(20, 114, t('kyokusen'), 's g'));
      g.append(path(d, 'lnr'), line(X, Y + H, X + W, Y + H, 'ln'),
        box(X + W * (n - 1) / 7 - 3, Y + H - H * Math.min(r.sute, 0.25) / 0.25 - 3, 6, 6, 'bxa', 3),
        txt(X, Y + H + 16, '1', 'm s g'), txt(X + W, Y + H + 16, '8', 'm s g'));
      g.append(txt(20, 218, t(n <= 1 ? 'h_sukunai' : n >= 5 ? 'h_ooi' : 'h_choudo'), 's' + (n >= 5 ? ' r' : n <= 1 ? ' ac' : ' g')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('sugu'), (r.sugu * 100).toFixed(1) + ' %', r.sugu > 0.95 ? 'ok' : 'bad'), rd(t('sute'), (r.sute * 100).toFixed(1) + ' %', r.sute > 0.1 ? 'bad' : 'ok')),
        msg(t(n <= 1 ? 's_sukunai' : n >= 5 ? 's_ooi' : 's_choudo')));
      view.dataset.v = [n, (r.sugu * 100).toFixed(1), (r.sute * 100).toFixed(1)].join(); if (!u) return;
      if (n >= 5) api.done(0); if (n <= 1) api.done(1);
    }
    draw();
  });

  add('seigen', (el, t, api) => {
    let j = 30, u = 0; const view = h('div');
    el.append(slider(t('seigen2'), 10, 60, 5, 30, v => v + ' ' + t('fun'), v => { j = +v; u = 1; draw(); }).el, view);
    function draw() {
      const r = sim(3, SHURUI, j);
      const g = svg(480, 196, { 'data-fit': 1, 'aria-label': t('aria2') });
      g.append(txt(20, 18, t('jiku2'), 's'));
      const X = 40, W = 400, Y = 32, H = 80;
      let d = '';
      for (let k = 10; k <= 60; k += 5) { const rr = sim(3, SHURUI, k);
        d += (k === 10 ? 'M ' : ' L ') + (X + W * (k - 10) / 50).toFixed(1) + ' ' + (Y + H - H * Math.min(rr.sute, 0.2) / 0.2).toFixed(1); }
      g.append(path(d, 'lnr'), line(X, Y + H, X + W, Y + H, 'ln'));
      g.append(line(X + W * (j - 10) / 50, Y, X + W * (j - 10) / 50, Y + H, 'lnb'),
        box(X + W * (j - 10) / 50 - 3, Y + H - H * Math.min(r.sute, 0.2) / 0.2 - 3, 6, 6, 'bxa', 3));
      [10, 30, 60].forEach(k => g.append(txt(X + W * (k - 10) / 50, Y + H + 16, k + t('fun'), 'm s g')));
      g.append(txt(20, 146, t('sute') + '　' + (r.sute * 100).toFixed(1) + ' %', 's' + (r.sute > 0.06 ? ' r' : ' ac')),
        txt(20, 168, t(j <= 15 ? 'h_mijikai' : j >= 50 ? 'h_nagai' : 'h_futsuu'), 's'),
        txt(20, 190, t('memo2'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('seigen2'), j + ' ' + t('fun')), rd(t('sute'), (r.sute * 100).toFixed(1) + ' %', r.sute > 0.06 ? 'bad' : 'ok')),
        msg(t(j <= 15 ? 's2_mijikai' : j >= 50 ? 's2_nagai' : 's2_futsuu')));
      view.dataset.v = [j, (r.sute * 100).toFixed(1)].join(); if (!u) return;
      if (j <= 15) api.done(0); if (j >= 50) api.done(1);
    }
    draw();
  });

  add('yarikata', (el, t, api) => {
    const K = ['zenbu', 'ninki', 'chuumon2'];
    const HIN = { zenbu: 12, ninki: 4, chuumon2: 0 };
    let k = 'zenbu', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick(K.map(x => [x, t('y_' + x)]), 'zenbu', v => { k = v; u = 1; draw(); }).el), view);
    function draw() {
      const r = sim(3, HIN[k], 30);
      const g = svg(480, 212, { 'data-fit': 1, 'aria-label': t('aria3') });
      g.append(txt(20, 18, t('jiku3'), 's'));
      K.forEach((x, i) => {
        const rr = sim(3, HIN[x], 30), y = 32 + i * 54, on = x === k;
        g.append(txt(20, y + 12, t('y_' + x), 's' + (on ? '' : ' g')));
        [[rr.sugu, 300, 'bxg', (rr.sugu * 100).toFixed(0) + '%'], [rr.sute / 0.25, 380, 'bxr', (rr.sute * 100).toFixed(1) + '%'], [rr.machi / 4, 460, 'bxa', rr.machi.toFixed(1)]]
          .forEach(b => g.append(box(b[1] - 70, y + 18, Math.max(2, 64 * Math.min(b[0], 1)), 14, on ? b[2] : 'bxs', 2),
            txt(b[1] - 70, y + 44, b[3], 's' + (on ? '' : ' g'))));
      });
      [[300, 'c_sugu'], [380, 'c_sute'], [460, 'c_machi']].forEach(c => g.append(txt(c[0] - 70, 26, t(c[1]), 's g')));
      g.append(txt(20, 208, t('memo3'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('c_sugu'), (r.sugu * 100).toFixed(0) + ' %'), rd(t('c_sute'), (r.sute * 100).toFixed(1) + ' %', r.sute > 0.03 ? 'bad' : 'ok'), rd(t('c_machi'), r.machi.toFixed(1) + ' ' + t('fun'), r.machi > 2 ? 'bad' : 'ok')),
        msg(t('s3_' + k)));
      view.dataset.v = [k].join(); if (!u) return;
      if (k === 'ninki') api.done(0); if (k === 'chuumon2') api.done(1);
    }
    draw();
  });
})();
