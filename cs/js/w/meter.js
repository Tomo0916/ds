/* 技術の紹介「電気の使い方から、見えること」：スマートメーター */
(() => {
  const { add, h, s, svg, txt, line, path, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);
  const FUN = 24 * 60;
  const reizo = t => (t % 20) < 10 ? 120 : 0, aircon = t => (t >= 780 && t < 1080) ? 600 : 0,
    renji = t => (t >= 730 && t < 733) ? 1200 : 0, shoumei = t => (t >= 1080 && t < 1380) ? 150 : 0,
    asa = t => (t >= 390 && t < 420) ? 900 : 0;      /* 朝6時半、ドライヤーなど */
  const nama = []; for (let t = 0; t < FUN; t++) nama.push(reizo(t) + aircon(t) + renji(t) + shoumei(t) + asa(t));
  const marume = k => { const o = []; for (let i = 0; i < FUN; i += k) { let s2 = 0; for (let j = i; j < i + k; j++) s2 += nama[j]; o.push(s2 / k); } return o; };

  add('nilm', (el, t, api) => {
    let ki = 0, u = 0; const view = h('div'), KAN = [1, 5, 15, 30];
    el.append(slider(t('kankaku'), 0, 3, 1, 0, v => KAN[+v] + t('fun'), v => { ki = +v; u = 1; draw(); }).el, view);
    function draw() {
      const k = KAN[ki], d = marume(k);
      const hiru = Math.max(...d.slice(Math.floor(720 / k), Math.floor(750 / k))), gozen = Math.max(...d.slice(Math.floor(540 / k), Math.floor(660 / k)));
      const yama = hiru - gozen, mieru = yama > 200;
      const g = svg(480, 140, { 'data-fit': 1, 'aria-label': t('aria') }), X = i => 30 + i / d.length * 420, Y = v => 112 - v / 1300 * 96;
      let p = ''; d.forEach((v, i) => { p += (p ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1); });
      g.append(path(p, 'lnb', { style: 'fill:none;stroke-width:1.8' }), line(30, 112, 450, 112, 'ln'),
        txt(30, 130, '0' + t('ji'), 's'), txt(450, 130, '24' + t('ji'), 'e s'), txt(30, 16, t('tate'), 's'),
        line(X(720 / k / 1), 20, X(720 / k), 112, 'lna', { style: 'stroke-dasharray:3 3' }), txt(X(720 / k), 16, t('hiru'), 'm s ac'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('saidai'), Math.round(Math.max(...d)) + ' W'), rd(t('yama'), '+' + Math.round(yama) + ' W', mieru ? 'bad' : 'ok'), rd(t('wakaru'), t(mieru ? 'mieru' : 'mienai'), mieru ? 'bad' : 'ok')),
        msg(t(k === 1 ? 's_komakai' : mieru ? 's_mada' : 's_mienai')));
      view.dataset.v = [k, Math.round(yama)].join(); if (!u) return;
      if (!mieru) api.done(0); if (k === 1) api.done(1);
    }
    draw();
  });

  add('seikatsu', (el, t, api) => {
    let mode = 'ari', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['ari', t('ari')], ['nashi', t('nashi')]], mode, v => { mode = v; u = 1; draw(); }).el), view);
    function draw() {
      const d = marume(30), rusu = mode === 'nashi';
      const d2 = d.map((v, i) => rusu && i >= 18 && i < 36 ? 120 : v);     /* 9時〜18時は冷蔵庫だけ */
      const g = svg(480, 150, { 'data-fit': 1, 'aria-label': t('aria') }), X = i => 30 + i / 48 * 420, Y = v => 108 - v / 900 * 88;
      let p = ''; d2.forEach((v, i) => p += (p ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1));
      g.append(path(p, 'lnb', { style: 'fill:none;stroke-width:2' }), line(30, 108, 450, 108, 'ln'));
      const mark = (i, lab) => g.append(line(X(i), 24, X(i), 108, 'lna', { style: 'stroke-dasharray:3 3' }), txt(X(i), 20, lab, 'm s ac'));
      mark(13, t('okita'));
      if (rusu) { mark(18, t('deta')); mark(36, t('kaetta')); } else mark(26, t('iru'));
      g.append(txt(30, 140, t('setsumei'), 's'), txt(30, 16, t('tate'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('wakaru2'), rusu ? t('rusu') : t('zaitaku'), rusu ? 'bad' : ''), rd(t('kiridashi'), '48' + t('ten'))),
        msg(t(rusu ? 's_rusu' : 's_zaitaku')));
      view.dataset.v = [mode].join(); if (!u) return;
      if (rusu) api.done(0); else api.done(1);
    }
    draw();
  });

  add('peakcut', (el, t, api) => {
    let sanka = 0, u = 0; const view = h('div'), KITEI = 1150, PEAK = 1400;
    el.append(slider(t('sanka'), 0, 100, 10, 0, v => v + '%', v => { sanka = +v; u = 1; draw(); }).el, view);
    function draw() {
      const sagaru = PEAK * .3 * (sanka / 100), ima = PEAK - sagaru, hitsuyou = Math.ceil(ima / 200);
      const g = svg(480, 130, { 'data-fit': 1, 'aria-label': t('aria') }), X = i => 40 + i / 24 * 400, Y = v => 100 - v / 1600 * 76;
      let p = ''; for (let i = 0; i <= 24; i++) { const base = 600 + 400 * Math.exp(-Math.pow(i - 14, 2) / 8) + 200 * Math.exp(-Math.pow(i - 19, 2) / 6);
        const v = i >= 13 && i <= 16 ? base - sagaru : base; p += (p ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1); }
      g.append(line(40, Y(KITEI), 440, Y(KITEI), 'lnr'), txt(444, Y(KITEI) + 4, t('genkai'), 'e s r'), path(p, 'lnb', { style: 'fill:none;stroke-width:2.2' }),
        line(40, 100, 440, 100, 'ln'), txt(40, 118, '0' + t('ji'), 's'), txt(440, 118, '24' + t('ji'), 'e s'), txt(40, 16, t('tate'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('peak'), Math.round(ima) + ' MW', ima > KITEI ? 'bad' : 'ok'), rd(t('hatsuden'), hitsuyou + t('ki'), ima > KITEI ? 'bad' : 'ok')),
        msg(t(ima > KITEI ? 's_koeru' : sanka >= 90 ? 's_juubun' : 's_osamatta')));
      view.dataset.v = [sanka, Math.round(ima)].join(); if (!u) return;
      if (ima <= KITEI) api.done(0); if (sanka === 0) api.done(1);
    }
    draw();
  });
})();
