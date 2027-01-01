/* 技術の紹介「熱が、速さを決めている」 */
(() => {
  const { add, h, svg, txt, box, line, path, slider, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);
  const SHUUI = 25, JOUGEN = 100;

  add('thermr', (el, t, api) => {
    let w = 15, sink = 2.2, u = 0; const view = h('div');
    el.append(slider(t('denryoku'), 5, 40, 5, 15, v => v + ' W', v => { w = +v; u = 1; draw(); }).el,
      slider(t('sink'), 0.4, 3, 0.2, 2.2, v => (+v).toFixed(1) + ' K/W', v => { sink = +v; u = 1; draw(); }).el, view);
    function draw() {
      const K = [['dai', 0.3], ['tim', 0.5], ['sink2', sink]];
      let temp = SHUUI; const dan = K.map(([k, r]) => { temp += w * r; return [k, r, temp]; });
      const owari = temp;
      const g = svg(480, 190, { 'data-fit': 1, 'aria-label': t('aria') });
      const Y = v => 150 - Math.min(1, (v - SHUUI) / 120) * 110;
      g.append(line(70, 150, 460, 150, 'ln'), txt(16, 154, SHUUI + '℃', 's g'),
        line(70, Y(JOUGEN), 460, Y(JOUGEN), 'lnr', { style: 'stroke-dasharray:4 3' }), txt(16, Y(JOUGEN) + 4, JOUGEN + '℃', 's r'));
      let x = 80, py = 150;
      dan.forEach(([k, r, tp], i) => { const y = Y(tp);
        g.append(line(x, py, x + 26, y, 'lna', { style: 'stroke-width:2' }), box(x + 26, y - 10, 94, 20, tp > JOUGEN ? 'bxr' : 'bxa'),
          txt(x + 73, y + 5, t(k), 'm s' + (tp > JOUGEN ? ' r' : '')), txt(x + 73, y - 15, Math.round(tp) + '℃', 'm s'));
        x += 120; py = y; });
      g.append(txt(16, 24, t('ondo'), 's'), txt(16, 176, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('denryoku'), w + ' W'), rd(t('saidai'), Math.round(owari) + '℃', owari > JOUGEN ? 'bad' : 'ok'), rd(t('nokori'), Math.round(JOUGEN - owari) + '℃', owari > JOUGEN ? 'bad' : 'ok')),
        msg(t(owari > JOUGEN ? 's_koeru' : owari > 80 ? 's_girigiri' : 's_yoyuu')));
      view.dataset.v = [w, sink.toFixed(1), Math.round(owari)].join(); if (!u) return;
      if (owari > JOUGEN) api.done(0); if (w >= 30 && owari <= JOUGEN) api.done(1);
    }
    draw();
  });

  add('throttle', (el, t, api) => {
    let sink = 2.2, u = 0; const view = h('div');
    el.append(slider(t('hiyasu'), 0.6, 7, 0.4, 2.2, v => (+v).toFixed(1) + ' K/W', v => { sink = +v; u = 1; draw(); }).el, view);
    function draw() {
      /* 周波数3.0GHzで25W、周波数の2乗に比例して電力が増えるとする */
      const N = 160; let temp = SHUUI, f = 3.0; const C = 6, R = 0.8 + sink; const rireki = [], frire = [];
      for (let i = 0; i < N; i++) {
        const p = 25 * Math.pow(f / 3, 2);
        temp += (p - (temp - SHUUI) / R) / C;
        if (temp > JOUGEN) f = Math.max(1.2, f - 0.06); else if (f < 3 && temp < JOUGEN - 4) f = Math.min(3, f + 0.02);
        rireki.push(temp); frire.push(f);
      }
      const jizoku = frire[N - 1];
      const g = svg(480, 190, { 'data-fit': 1, 'aria-label': t('aria') });
      const X = i => 40 + i * 2.6, YT = v => 120 - Math.min(1, (v - SHUUI) / 100) * 86, YF = v => 170 - (v / 3.2) * 36;
      let pt = '', pf = ''; rireki.forEach((v, i) => { pt += (pt ? 'L' : 'M') + X(i).toFixed(1) + ' ' + YT(v).toFixed(1); });
      frire.forEach((v, i) => { pf += (pf ? 'L' : 'M') + X(i).toFixed(1) + ' ' + YF(v).toFixed(1); });
      g.append(line(40, YT(JOUGEN), 460, YT(JOUGEN), 'lnr', { style: 'stroke-dasharray:4 3' }), txt(36, YT(JOUGEN) + 4, JOUGEN + '℃', 'e s r'),
        path(pt, 'lna', { style: 'fill:none;stroke-width:2' }), path(pf, 'lnb', { style: 'fill:none;stroke-width:2' }),
        txt(40, 24, t('ondo2'), 's ac'), txt(40, 160, t('shuuhasuu'), 's bl'), txt(40, 186, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('hajime'), '3.0 GHz'), rd(t('jizoku'), jizoku.toFixed(1) + ' GHz', jizoku < 2.5 ? 'bad' : 'ok'), rd(t('saikou'), Math.round(Math.max(...rireki)) + '℃')),
        msg(t(jizoku >= 2.95 ? 's_yoyuu' : jizoku >= 2.2 ? 's_sagaru' : 's_ochiru')));
      view.dataset.v = [sink.toFixed(1), jizoku.toFixed(1)].join(); if (!u) return;
      if (jizoku < 2.2) api.done(0); if (jizoku >= 2.95) api.done(1);
    }
    draw();
  });

  add('hotspot', (el, t, api) => {
    let men = 100, u = 0; const view = h('div');  /* mm2 */
    el.append(slider(t('menseki'), 10, 200, 10, 100, v => v + ' mm²', v => { men = +v; u = 1; draw(); }).el, view);
    function draw() {
      const W = 15, mitsudo = W / (men / 100);  /* W/cm2 */
      const agaru = mitsudo * 1.6, saigo = SHUUI + 30 + agaru;
      const g = svg(480, 180, { 'data-fit': 1, 'aria-label': t('aria') });
      const px = Math.sqrt(men) * 7.2;
      g.append(box(40, 30, 150, 110, 'bx'), txt(115, 24, t('hikaku'), 'm s g'),
        box(260, 30 + (110 - Math.min(110, px)) / 2, Math.min(150, px), Math.min(110, px), mitsudo > 25 ? 'bxr' : 'bxa'),
        txt(335, 24, t('ima'), 'm s'),
        txt(115, 92, '100 mm²', 'm s g'), txt(335, 158, men + ' mm²', 'm s'),
        txt(40, 160, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('menseki'), men + ' mm²'), rd(t('mitsudo'), mitsudo.toFixed(1) + ' W/cm²', mitsudo > 25 ? 'bad' : 'ok'), rd(t('ondo3'), Math.round(saigo) + '℃', saigo > JOUGEN ? 'bad' : 'ok')),
        msg(t(mitsudo > 40 ? 's_atsui' : mitsudo > 15 ? 's_chuu' : 's_hirosa')));
      view.dataset.v = [men, mitsudo.toFixed(1)].join(); if (!u) return;
      if (men <= 30) api.done(0); if (men >= 180) api.done(1);
    }
    draw();
  });

  add('sawaru', (el, t, api) => {
    const LIM = { kinzoku: [[48, 'ts_zutto'], [51, 'ts_fun'], [60, 'ts_byou'], [70, 'ts_isshun']],
                  jushi:   [[48, 'ts_zutto'], [60, 'ts_fun'], [77, 'ts_byou'], [94, 'ts_isshun']] };
    let m = 'kinzoku', T = 45, u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['kinzoku', t('m_kinzoku')], ['jushi', t('m_jushi')]], 'kinzoku', v => { m = v; u = 1; draw(); }).el),
      slider(t('hyoumen'), 35, 100, 1, 45, v => v + ' ℃', v => { T = +v; u = 1; draw(); }).el, view);
    function draw() {
      const L = LIM[m];
      let k = 'ts_dame'; for (const [lim, key] of L) if (T <= lim) { k = key; break; }
      const g = svg(480, 196, { 'data-fit': 1, 'aria-label': t('aria4') });
      g.append(txt(20, 20, t('jiku4'), 's'));
      const X = 150, W = 290, LO = 35, HI = 100;
      const px = v => X + W * (v - LO) / (HI - LO);
      L.forEach(([lim, key], i) => {
        const y = 34 + i * 26;
        g.append(txt(20, y + 13, t(key), 's' + (k === key ? ' ac' : ' g')),
          box(X, y, Math.max(3, px(lim) - X), 17, k === key ? 'bxa' : 'bxs', 3),
          txt(470, y + 13, lim + ' ℃', 's e' + (k === key ? '' : ' g')));
      });
      const y4 = 34 + 4 * 26;
      g.append(txt(20, y4 + 13, t('ts_dame'), 's' + (k === 'ts_dame' ? ' r' : ' g')),
        box(X, y4, W, 17, k === 'ts_dame' ? 'bxr' : 'bxs', 3));
      g.append(line(px(T), 28, px(T), y4 + 24, 'lnr'), txt(px(T), y4 + 42, T + ' ℃', 'm s r'));
      g.append(txt(20, 190, t('h_' + (k === 'ts_zutto' ? 'mote' : k === 'ts_dame' ? 'dame' : 'mijikai')), 's' + (k === 'ts_zutto' ? ' ac' : ' r')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('zairyou'), t('m_' + m)), rd(t('sawareru'), t(k), k === 'ts_zutto' ? 'ok' : 'bad')),
        msg(t('s4_' + (k === 'ts_zutto' ? 'mote' : k === 'ts_dame' ? 'dame' : 'mijikai'))));
      view.dataset.v = [m, T, k].join(); if (!u) return;
      if (k !== 'ts_zutto') api.done(0); else api.done(1);
    }
    draw();
  });
})();
