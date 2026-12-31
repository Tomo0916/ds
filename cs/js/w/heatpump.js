/* 技術の紹介「熱は、作るより運ぶほうが安い」 */
(() => {
  const { add, h, s, svg, txt, box, line, path, slider, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);
  const K = c => c + 273.15, WARI = 0.25;
  const carnot = (soto, naka = 20) => K(naka) / (K(naka) - K(soto));

  add('cop', (el, t, api) => {
    let soto = 7, u = 0; const view = h('div');
    el.append(slider(t('soto'), -15, 15, 1, 7, v => v + ' ℃', v => { soto = +v; u = 1; draw(); }).el, view);
    function draw() {
      const c = carnot(soto), jissai = Math.max(1, c * WARI);
      const g = svg(480, 180, { 'data-fit': 1, 'aria-label': t('aria') });
      const W = v => Math.max(4, Math.min(300, v / 8 * 300));
      g.append(txt(20, 42, t('stove'), 's'), box(150, 28, W(1), 24, 'bxk'), txt(158 + W(1), 46, '1.0', 's'),
        txt(20, 92, t('hp'), 's'), box(150, 78, W(jissai), 24, jissai > 3 ? 'bxa' : 'bxr'), txt(158 + W(jissai), 96, jissai.toFixed(1), 's'),
        txt(20, 128, t('riron') + '：' + c.toFixed(1), 's g'),
        txt(20, 156, t('setsumei'), 's'), txt(20, 174, t('setsumei2'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('soto'), soto + ' ℃'), rd(t('cop2'), jissai.toFixed(1), jissai > 3 ? 'ok' : 'bad'), rd(t('riron'), c.toFixed(1))),
        msg(t(soto >= 10 ? 's_atatakai' : soto >= 0 ? 's_chuu' : 's_samui')));
      view.dataset.v = [soto, jissai.toFixed(1)].join(); if (!u) return;
      if (soto <= -10) api.done(0); if (soto >= 12) api.done(1);
    }
    draw();
  });

  add('cycle', (el, t, api) => {
    const ST = [['asshuku', 80, 'high', 'kitai'], ['hounetsu', 40, 'high', 'ekitai'], ['bouchou', 0, 'low', 'ekitai'], ['kyuunetsu', 5, 'low', 'kitai']];
    let k = 0, u = 0; const view = h('div'), mita = new Set([0]);
    el.append(h('div', { class: 'row' }, btn(t('susumu'), () => { k = (k + 1) % 4; u = 1; mita.add(k); draw(); if (mita.size >= 4) api.done(1); }, 'primary'),
      btn(t('modosu'), () => { k = 0; u = 1; draw(); }, 'sm')), view);
    function draw() {
      const [na, ondo, atsu, jotai] = ST[k];
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria') });
      const P = [[120, 50], [360, 50], [360, 130], [120, 130]];
      P.forEach(([x, y], i) => { const ima = i === k;
        g.append(box(x - 60, y - 20, 120, 40, ima ? 'bxa' : 'bx'), txt(x, y + 5, t(ST[i][0]), 'm s' + (ima ? ' ac' : ' g'))); });
      g.append(line(180, 50, 300, 50, 'lna'), line(360, 70, 360, 110, 'lna'), line(300, 130, 180, 130, 'lna'), line(120, 110, 120, 70, 'lna'),
        txt(240, 36, t('naka2'), 'm s g'), txt(240, 150, t('soto2'), 'm s g'),
        txt(20, 174, t('ondo') + '：' + ondo + '℃　' + t('atsuryoku') + '：' + t(atsu) + '　' + t('jotai') + '：' + t(jotai), 's ac'),
        txt(20, 196, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('dankai'), t(na)), rd(t('ondo'), ondo + ' ℃'), rd(t('jotai'), t(jotai))),
        msg(t('s_' + na)));
      view.dataset.v = [na, ondo].join(); if (!u) return;
      if (k === 2) api.done(0);
    }
    draw();
  });

  add('invctl', (el, t, api) => {
    let inv = 0, u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['0', t('onoff')], ['1', t('inv')]], '0', v => { inv = +v; u = 1; draw(); }).el), view);
    function draw() {
      const N = 120, MOKUHYOU = 22; let temp = 18, denryoku = 0, on = 1; const log = [], plog = [];
      for (let i = 0; i < N; i++) {
        let p;
        if (inv) { p = Math.max(0, Math.min(1, (MOKUHYOU - temp) * 0.8 + 0.25)); }
        else { if (temp > MOKUHYOU + 1.5) on = 0; if (temp < MOKUHYOU - 1.5) on = 1; p = on; }
        const kouritsu = inv ? 1.15 - p * 0.15 : 1.0;   /* 弱運転のほうが効率がよい */
        temp += (p * 0.5 - (temp - 5) * 0.012);
        denryoku += p / kouritsu;
        log.push(temp); plog.push(p);
      }
      const yure = Math.max(...log.slice(40)) - Math.min(...log.slice(40));
      const g = svg(480, 180, { 'data-fit': 1, 'aria-label': t('aria') });
      const X = i => 30 + i * 3.6, Y = v => 120 - (v - 16) / 10 * 80;
      let p1 = '', p2 = ''; log.forEach((v, i) => { p1 += (p1 ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1); });
      plog.forEach((v, i) => { p2 += (p2 ? 'L' : 'M') + X(i).toFixed(1) + ' ' + (170 - v * 30).toFixed(1); });
      g.append(line(30, Y(MOKUHYOU), 460, Y(MOKUHYOU), 'lng', { style: 'stroke-dasharray:4 3' }), txt(26, Y(MOKUHYOU) + 4, MOKUHYOU + '℃', 'e s g'),
        path(p1, 'lna', { style: 'fill:none;stroke-width:2' }), path(p2, 'lnb', { style: 'fill:none;stroke-width:2' }),
        txt(30, 24, t('shitsuon'), 's ac'), txt(30, 146, t('shutsuryoku'), 's bl'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('seigyo'), t(inv ? 'inv' : 'onoff')), rd(t('yure'), yure.toFixed(1) + ' ℃', yure > 1 ? 'bad' : 'ok'), rd(t('denryoku'), Math.round(denryoku) + t('tani'), inv ? 'ok' : 'bad')),
        msg(t(inv ? 's_inv' : 's_onoff')));
      view.dataset.v = [inv, yure.toFixed(1), Math.round(denryoku)].join(); if (!u) return;
      if (!inv) api.done(0); if (inv) api.done(1);
    }
    draw();
  });
})();
