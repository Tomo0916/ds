/* 講座「メモリは、勝手に化ける」 */
(() => {
  const { add, h, svg, txt, box, line, path, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('softrate', (el, t, api) => {
    const B = [['chijou', 1], ['kouchi', 3], ['hikouki', 120]];
    let gb = 8, b = 0, u = 0; const view = h('div'), mita = new Set([0]);
    el.append(slider(t('youryou'), 0, 6, 1, 3, v => (1 << +v) + ' GB', v => { gb = 1 << +v; u = 1; draw(); }).el,
      h('div', { class: 'row' }, pick(B.map((x, i) => [String(i), t(x[0])]), '0', v => { b = +v; u = 1; mita.add(b); draw(); }).el), view);
    function draw() {
      const bai = B[b][1], nen = gb * bai, hi = 365 / nen;
      const g = svg(480, 170, { 'data-fit': 1, 'aria-label': t('aria') });
      /* 高さで中性子の多さ */
      B.forEach(([k, v], i) => { const y = 112 - i * 40, ima = i === b;
        g.append(box(20, y, 150, 30, ima ? 'bxa' : 'bx'), txt(95, y + 20, t(k), 'm s' + (ima ? ' ac' : ' g')),
          txt(180, y + 20, '×' + v, 's' + (ima ? ' ac' : ' g')));
        for (let j = 0; j < Math.min(14, v); j++) g.append(line(230 + j * 16, y + 4, 226 + j * 16, y + 26, ima ? 'lna' : 'lng'));
        if (v > 14) g.append(txt(458, y + 20, t('motto'), 'e s g')); });
      g.append(txt(20, 20, t('chuuseishi'), 's'), txt(20, 162, t('katei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('youryou'), gb + ' GB'), rd(t('nenkan'), Math.round(nen) + t('kai')), rd(t('kankaku'), hi >= 1 ? hi.toFixed(1) + t('nichi') : (hi * 24).toFixed(1) + t('jikan'), nen > 300 ? 'bad' : 'ok')),
        msg(t(nen >= 2000 ? 's_ooi' : nen >= 100 ? 's_chuu' : 's_sukunai')));
      view.dataset.v = [gb, bai, Math.round(nen)].join(); if (!u) return;
      if (gb >= 64 && b === 2) api.done(0); if (mita.size >= 3) api.done(1);
    }
    draw();
  });

  add('secded', (el, t, api) => {
    let n = 0, u = 0; const view = h('div'), mita = new Set([0]);
    el.append(h('div', { class: 'row' }, pick([['0', t('b0')], ['1', t('b1')], ['2', t('b2')], ['3', t('b3')]], '0', v => { n = +v; u = 1; mita.add(n); draw(); }).el), view);
    function draw() {
      const kekka = n === 0 ? 'sonomama' : n === 1 ? 'teisei' : n === 2 ? 'kenshutsu' : 'minogashi';
      const g = svg(480, 180, { 'data-fit': 1, 'aria-label': t('aria') });
      /* 64ビットのデータ＋8ビットの検査 */
      for (let i = 0; i < 16; i++) { const x = 20 + i * 24, warui = i < n;
        g.append(box(x, 40, 20, 26, warui ? 'bxr' : 'bxb'), txt(x + 10, 58, warui ? '1' : '0', 'm s mono' + (warui ? ' r' : ''))); }
      for (let i = 0; i < 4; i++) { const x = 404 + i * 18;
        g.append(box(x, 40, 14, 26, 'bxg')); }
      g.append(txt(20, 32, t('data'), 's'), txt(404, 32, t('kensa'), 's g'),
        box(20, 96, 440, 34, kekka === 'minogashi' ? 'bxr' : kekka === 'kenshutsu' ? 'bxk' : 'bxa'),
        txt(240, 118, t('k_' + kekka), 'm' + (kekka === 'minogashi' ? ' r' : '')),
        txt(20, 150, t('setsumei'), 's'), txt(20, 168, t('setsumei2'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('hanten'), n + t('bit')), rd(t('kekka'), t('k_' + kekka), kekka === 'minogashi' ? 'bad' : kekka === 'teisei' ? 'ok' : '')),
        msg(t('s_' + kekka)));
      view.dataset.v = [n, kekka].join(); if (!u) return;
      if (n === 3) api.done(0); if (mita.size >= 4) api.done(1);
    }
    draw();
  });

  add('scrub', (el, t, api) => {
    let kan = 14, suru = 1, u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['1', t('suru')], ['0', t('shinai')]], '1', v => { suru = +v; u = 1; draw(); }).el),
      slider(t('kankaku'), 1, 30, 1, 14, v => v + t('nichi'), v => { kan = +v; u = 1; draw(); }).el, view);
    function draw() {
      const kank = suru ? kan : 0;
      /* 1000日、1日に0.2回の割合で反転。語は4096個とする */
      const r = rng(7), HI = 1000, GO = 2048; let moti = new Map(), minogashi = 0, saidai = 0, rireki = [];
      for (let d = 1; d <= HI; d++) {
        if (r() < 0.2) { const w = Math.floor(r() * GO), ima = (moti.get(w) || 0) + 1;
          if (ima >= 2) { minogashi++; moti.delete(w); } else moti.set(w, 1); }
        if (kank > 0 && d % kank === 0) moti.clear();
        saidai = Math.max(saidai, moti.size); if (d % 20 === 0) rireki.push(moti.size);
      }
      const g = svg(480, 170, { 'data-fit': 1, 'aria-label': t('aria') });
      const X = i => 24 + i * 9, Y = v => 120 - Math.min(v, 12) * 8;
      let p = ''; rireki.forEach((v, i) => { p += (p ? 'L' : 'M') + X(i) + ' ' + Y(v); });
      g.append(line(24, 120, 470, 120, 'ln'), path(p, 'lna', { style: 'fill:none;stroke-width:2' }),
        txt(24, 24, t('tamatta'), 's'), txt(24, 136, t('jikan'), 's'),
        txt(24, 158, t(kank === 0 ? 'z_nashi' : 'z_ari'), 's' + (kank === 0 ? ' r' : ' g')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kankaku'), kank === 0 ? t('shinai') : kan + t('nichi')), rd(t('saidai'), saidai + t('ko')), rd(t('minogashi'), minogashi + t('kai'), minogashi === 0 ? 'ok' : 'bad')),
        msg(t(kank === 0 ? 's_nashi' : 's_zero')));
      view.dataset.v = [kank, saidai, minogashi].join(); if (!u) return;
      if (kank === 0) api.done(0); if (kank > 0 && kank <= 7) api.done(1);
    }
    draw();
  });
})();
