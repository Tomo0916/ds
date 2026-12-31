/* 技術の紹介「金型の中を、計算で見る」：射出成形のシミュレーション */
(() => {
  const { add, h, svg, txt, box, line, path, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('fillsim', (el, t, api) => {
    /* 板に穴が1つ。ゲート（樹脂の入口）の位置で、合流線の場所が変わる */
    const GA = { hidari: [[70, 110]], mannaka: [[240, 110]], futatsu: [[110, 110], [370, 110]] };
    let g0 = 'hidari', toki = 10, u = 0; const view = h('div'), mita = new Set(['hidari']);
    el.append(h('div', { class: 'row' }, pick([['hidari', t('hidari')], ['mannaka', t('mannaka')], ['futatsu', t('futatsu')]], g0, v => { g0 = v; u = 1; mita.add(g0); draw(); }).el),
      slider(t('toki'), 0, 10, 1, 10, v => (v * 10) + '%', v => { toki = +v; u = 1; draw(); }).el, view);
    function draw() {
      const ge = GA[g0], ana = [240, 110, 34];                /* 穴の中心と半径 */
      const g = svg(480, 190, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(box(40, 50, 400, 120, 'bx'));
      /* 流れの先端：各ゲートからの距離（穴をよけて回り込む） */
      const kyori = (x, y) => Math.min(...ge.map(([gx, gy]) => {
        const d = Math.hypot(x - gx, y - gy);
        const mawaru = (gx < ana[0]) === (x > ana[0]) && Math.abs(y - ana[1]) < ana[2];
        return mawaru ? d * 1.45 : d;                          /* 穴の裏は遠回り */
      }));
      const maxd = 420;
      for (let x = 44; x < 438; x += 7) for (let y = 54; y < 168; y += 7) {
        if (Math.hypot(x - ana[0], y - ana[1]) < ana[2]) continue;
        if (kyori(x, y) < maxd * toki / 10) g.append(box(x, y, 6, 6, 'bxa'));
      }
      g.append(box(ana[0] - ana[2], ana[1] - ana[2], ana[2] * 2, ana[2] * 2, 'bx'), txt(ana[0], ana[1] + 5, t('ana'), 'm s g'));
      ge.forEach(([x, y]) => g.append(box(x - 8, y - 8, 16, 16, 'bxr'), txt(x, y + 24, t('gate'), 'm s r')));
      /* 合流線の位置 */
      let goryuu = null;
      if (g0 === 'futatsu') goryuu = 240; else goryuu = ana[0] + (g0 === 'hidari' ? 60 : 62);
      const deru = toki >= 9;
      if (deru) g.append(line(goryuu, 54, goryuu, 166, 'lnr', { style: 'stroke-width:2.2' }), txt(goryuu + 6, 48, t('sen'), 's r'));
      g.append(txt(40, 186, t('shita'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('gate2'), t(g0)), rd(t('jikan'), (toki * 10) + '%'), rd(t('sen'), deru ? (g0 === 'futatsu' ? t('mannakani') : t('anaura')) : t('mada'), deru ? 'bad' : '')),
        msg(t(!deru ? 's_tochuu' : g0 === 'futatsu' ? 's_futatsu' : 's_hitotsu')));
      view.dataset.v = [g0, toki].join(); if (!u) return;
      if (toki >= 9) api.done(0); if (mita.size >= 3) api.done(1);
    }
    draw();
  });

  add('meshsize', (el, t, api) => {
    const H = [2, 1, .5, .25, .125]; let k = 1, u = 0; const view = h('div');
    el.append(slider(t('masu'), 0, 4, 1, 1, i => H[+i] + ' mm', i => { k = +i; u = 1; draw(); }).el, view);
    function draw() {
      const h0 = H[k], kazu = (100 / h0) * (60 / h0) * (2 / h0), rib = 0.8 / h0, byou = kazu * (1 / h0) * 2e-6;
      const tariru = rib >= 3;
      const g = svg(480, 150, { 'data-fit': 1, 'aria-label': t('aria') });
      /* リブの断面（0.8mm）を、マス目で区切って見せる */
      const W = 300, x0 = 90;
      g.append(box(x0, 40, W, 50, 'bx'), txt(x0 + W / 2, 30, t('rib'), 'm s'));
      const n = Math.max(1, Math.round(rib));
      for (let i = 1; i < n; i++) g.append(line(x0, 40 + i * 50 / n, x0 + W, 40 + i * 50 / n, 'lng'));
      g.append(txt(x0 - 6, 70, n + t('ko'), 'e b' + (tariru ? ' ac' : ' r')), txt(x0 + W + 6, 70, tariru ? t('tariru') : t('tarinai'), 's' + (tariru ? ' ac' : ' r')),
        txt(90, 130, t('setsumei'), 's'));
      const comma = x => Math.round(x).toLocaleString('ja-JP');
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kazu'), comma(kazu) + t('ko')), rd(t('ribko'), rib.toFixed(1) + t('ko'), tariru ? 'ok' : 'bad'), rd(t('jikan2'), byou < 1 ? '1' + t('byou') + t('miman') : comma(byou) + t('byou'))),
        msg(t(tariru ? (h0 <= .125 ? 's_komakasugi' : 's_tariru') : 's_tarinai')));
      view.dataset.v = [h0, comma(kazu)].join(); if (!u) return;
      if (tariru) api.done(0); if (h0 >= 2) api.done(1);
    }
    draw();
  });

  add('hikesori', (el, t, api) => {
    let hoatsu = 20, u = 0; const view = h('div');
    el.append(slider(t('hoatsu'), 0, 100, 10, 20, v => v + ' MPa', v => { hoatsu = +v; u = 1; draw(); }).el, view);
    function draw() {
      const hike = Math.max(0, 7 - hoatsu * .1);             /* % 相当の深さ指標 */
      const sori = Math.max(0, (hoatsu - 70) * .06);           /* 高すぎると反る */
      const jikan = 8 + hoatsu * .06;                          /* 1個あたりの秒 */
      const yoi = hike <= 1.5 && sori <= 1.5;
      const g = svg(480, 160, { 'data-fit': 1, 'aria-label': t('aria') });
      /* 部品の断面：上面にひけ、全体に反り */
      const y0 = 70, soriPx = sori * 7, hikePx = hike * 5;
      let p = '';
      for (let i = 0; i <= 40; i++) { const x = 60 + i * 9, u2 = i / 40;
        const y = y0 + Math.sin(u2 * Math.PI) * -soriPx + (Math.abs(u2 - .5) < .18 ? hikePx * (1 - Math.abs(u2 - .5) / .18) : 0);
        p += (p ? 'L' : 'M') + x + ' ' + y.toFixed(1); }
      g.append(line(60, 112, 420, 112, 'lng', { style: 'stroke-dasharray:4 4' }), txt(424, 116, t('kata'), 's g'),
        path(p + 'L420 112L60 112Z', hikePx > 7 || soriPx > 7 ? 'bxr' : 'bxa', { style: 'stroke-width:2' }),
        txt(240, 40, hike > 1.5 ? t('hikeari') : sori > 1.5 ? t('soriari') : t('kirei'), 'm b' + (yoi ? ' ac' : ' r')),
        txt(60, 140, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('hike'), hike.toFixed(1), hike > 1.5 ? 'bad' : 'ok'), rd(t('sori'), sori.toFixed(1), sori > 1.5 ? 'bad' : 'ok'), rd(t('byou2'), jikan.toFixed(1) + t('byou'))),
        msg(t(hike > 1.5 ? 's_hike' : sori > 1.5 ? 's_sori' : 's_yoi')));
      view.dataset.v = [hoatsu, hike.toFixed(1), sori.toFixed(1)].join(); if (!u) return;
      if (yoi) api.done(0); if (sori > 1.5) api.done(1);
    }
    draw();
  });
})();
