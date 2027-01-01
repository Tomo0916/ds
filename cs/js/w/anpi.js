/* 技術紹介「みんなが一度に、かけたら」 */
(() => {
  const { add, h, svg, txt, box, line, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);
  const SETSUBI = 300, HEIJOU = 100;

  add('ichidoni', (el, t, api) => {
    let bai = 1, u = 0; const view = h('div');
    el.append(slider(t('bairitsu'), 1, 60, 1, 1, v => v + ' ' + t('bai'), v => { bai = +v; u = 1; draw(); }).el, view);
    function draw() {
      const kokoromi = HEIJOU * bai, tooru = Math.min(kokoromi, SETSUBI), kisei = 1 - tooru / kokoromi;
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 18, t('jiku'), 's'));
      const X = 24, W = 420, sc = v => W * Math.min(v, 6000) / 6000;
      [[t('kokoromi'), kokoromi, 'bxb'], [t('tooru'), tooru, tooru < kokoromi ? 'bxr' : 'bxg']].forEach((r, i) => {
        const y = 34 + i * 48;
        g.append(txt(X, y + 12, r[0], 's g'), box(X, y + 18, Math.max(3, sc(r[1])), 18, r[2], 3),
          txt(464, y + 32, Math.round(r[1]) + ' ' + t('ken'), 's e'));
      });
      const lx = X + sc(SETSUBI);
      g.append(line(lx, 48, lx, 136, 'lns dash'), txt(lx + 6, 144, t('jougen'), 's g'));
      g.append(txt(20, 172, t('kisei') + '　' + Math.round(kisei * 100) + ' %', 's' + (kisei > 0.5 ? ' r' : ' g')),
        txt(20, 194, t('memo'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kokoromi'), kokoromi + ' ' + t('ken')), rd(t('kisei'), Math.round(kisei * 100) + ' %', kisei > 0.5 ? 'bad' : 'ok')),
        msg(t(kisei === 0 ? 's_zenbu' : kisei > 0.8 ? 's_hidoi' : 's_ippu')));
      view.dataset.v = [bai, Math.round(kisei * 100)].join(); if (!u) return;
      if (kisei > 0.8) api.done(0); if (kisei === 0 && bai > 1) api.done(1);
    }
    draw();
  });

  add('azukeru', (el, t, api) => {
    let byou = 180, u = 0; const view = h('div');
    el.append(slider(t('senyuu'), 5, 180, 5, 180, v => v + ' ' + t('byou'), v => { byou = +v; u = 1; draw(); }).el, view);
    function draw() {
      const sabakeru = SETSUBI * 180 / byou, bai = sabakeru / SETSUBI;
      const g = svg(480, 204, { 'data-fit': 1, 'aria-label': t('aria2') });
      g.append(txt(20, 18, t('jiku2'), 's'));
      const X = 24, W = 420, UNIT = W / 180;
      g.append(txt(X, 40, t('hitori'), 's g'));
      const n = Math.min(Math.floor(180 / byou), 36);
      for (let i = 0; i < n; i++) g.append(box(X + UNIT * byou * i + 1, 48, Math.max(2, UNIT * byou - 2), 18, i % 2 ? 'bxs' : 'bxa', 2));
      g.append(txt(X, 84, t('onaji'), 's g'), txt(464, 84, n + ' ' + t('nin'), 's e'));
      const bx = 24, bw = 300;
      g.append(box(bx, 96, bw * Math.min(sabakeru, 6000) / 6000, 18, sabakeru >= 5000 ? 'bxg' : sabakeru >= 1000 ? 'bxa' : 'bxr', 3),
        txt(bx, 130, t('sabakeru'), 's g'), txt(464, 130, Math.round(sabakeru) + ' ' + t('ken'), 's e'));
      g.append(txt(20, 158, t('nanbai') + '　' + bai.toFixed(1) + ' ' + t('bai'), 's ac'));
      g.append(txt(20, 180, t(byou >= 120 ? 'h_tsuuwa' : byou <= 20 ? 'h_dengon' : 'h_chuukan'), 's' + (byou <= 20 ? ' g' : byou >= 120 ? ' r' : '')),
        txt(20, 200, t('memo2'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('senyuu'), byou + ' ' + t('byou')), rd(t('sabakeru'), Math.round(sabakeru) + ' ' + t('ken'), sabakeru >= 5000 ? 'ok' : 'bad')),
        msg(t(byou >= 120 ? 's2_tsuuwa' : byou <= 20 ? 's2_dengon' : 's2_chuukan')));
      view.dataset.v = [byou, Math.round(sabakeru)].join(); if (!u) return;
      if (byou <= 20) api.done(0); if (byou >= 120) api.done(1);
    }
    draw();
  });

  add('hako', (el, t, api) => {
    let k = 'ari', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['ari', t('k_ari')], ['nashi', t('k_nashi')]], 'ari', v => { k = v; u = 1; draw(); }).el, view));
    function draw() {
      const ari = k === 'ari', ken = ari ? 20 : 54, hitsuyou = ari ? 20 : 'N';
      const g = svg(480, 212, { 'data-fit': 1, 'aria-label': t('aria3') });
      g.append(txt(20, 18, t('jiku3'), 's'));
      const X = 24, cw = 20, ch = 16, per = 20;
      for (let i = 0; i < Math.min(ken, 60); i++) {
        const r = Math.floor(i / per), c = i % per;
        const afure = !ari && i >= 20;
        g.append(box(X + cw * c + 1, 34 + r * (ch + 6), cw - 2, ch, afure ? 'bxr' : i >= ken - 3 ? 'bxa' : 'bxs', 2));
      }
      g.append(txt(X, 116, t('tamaru') + '　' + ken + ' ' + t('ken2'), 's' + (ari ? ' g' : ' r')));
      if (ari) g.append(txt(X, 138, t('furui'), 's ac'));
      else g.append(txt(X, 138, t('kagiri'), 's r'));
      const rows = [[t('ichiban'), ari ? '20' : '―'], [t('zentai'), ari ? t('yomeru') : t('yomenai')], [t('sonae'), ari ? t('dekiru') : t('dekinai')]];
      rows.forEach((r, i) => g.append(txt(X, 164 + i * 18, r[0], 's g'), txt(464, 164 + i * 18, r[1], 's e' + (ari ? ' ac' : ' r'))));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('ichiban'), ari ? '20 ' + t('ken2') : t('nashi2'), ari ? 'ok' : 'bad'), rd(t('sonae'), ari ? t('dekiru') : t('dekinai'), ari ? 'ok' : 'bad')),
        msg(t(ari ? 's3_ari' : 's3_nashi')));
      view.dataset.v = [k, ken].join(); if (!u) return;
      if (!ari) api.done(0); else api.done(1);
    }
    draw();
  });
})();
