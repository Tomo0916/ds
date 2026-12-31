/* 技術の紹介「こわれる前に、音でわかる」：予知保全 */
(() => {
  const { add, h, s, svg, txt, line, path, slider, pick, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m), gs = r => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.28319 * r());
  const N = 256, FS = 2560; /* 1秒に2560回、0.1秒ぶん */
  add('pmspec', (el, t, api) => {
    let kizu = 0, zatsu = 1, u = 0; const view = h('div'), D = new Set();
    el.append(slider(t('kizu'), 0, 10, 1, 0, v => v ? t('lv', { n: v }) : t('nashi'), v => { kizu = +v; u = 1; draw(); }).el, slider(t('zatsu'), 0, 10, 1, 1, v => v, v => { zatsu = +v; u = 1; draw(); }).el, view);
    function draw() {
      const r = rng(11 + kizu * 3 + zatsu), x = []; const F0 = 30, FB = 160, KY = 900; /* 軸30Hz、傷の周期160Hz、機械が鳴る音900Hz */
      for (let i = 0; i < N; i++) { const tt = i / FS; let v = 1.6 * Math.sin(6.28319 * F0 * tt) + .6 * Math.sin(6.28319 * 2 * F0 * tt + 1); if (kizu) { const ph = (tt * FB) % 1; v += kizu * .3 * Math.exp(-ph * 6) * Math.sin(6.28319 * KY * tt); } v += zatsu * .28 * gs(r); x.push(v); }
      const re = [], im = []; for (let k = 0; k < N / 2; k++) { let a = 0, b = 0; for (let i = 0; i < N; i++) { const w = 6.28319 * k * i / N; a += x[i] * Math.cos(w); b -= x[i] * Math.sin(w); } re.push(2 * Math.sqrt(a * a + b * b) / N); im.push(k * FS / N); }
      const env = []; for (let i = 0; i < N; i++) env.push(Math.abs(x[i]));
      const g = svg(480, 210, { 'data-fit': 1, 'aria-label': t('aria') }), X1 = i => 20 + i / N * 440, Y1 = v => 46 - Math.max(-3.4, Math.min(3.4, v)) * 10;
      let d = ''; x.forEach((v, i) => d += (d ? 'L' : 'M') + X1(i).toFixed(1) + ' ' + Y1(v).toFixed(1)); g.append(path(d, 'lnb', { style: 'fill:none;stroke-width:1.2' }), txt(20, 14, t('nama'), 's'));
      const mx = Math.max(...re.filter((v, k) => im[k] >= 300)) * 1.15, X2 = f => 20 + f / (FS / 2) * 440, Y2 = v => Math.max(100, 190 - v / mx * 84);
      re.forEach((v, k) => { if (k < 2) return; const f = im[k], near = kizu && [-2, -1, 0, 1, 2].some(z => Math.abs(f - (KY + z * FB)) < 6); g.append(line(X2(f), 190, X2(f), Y2(v), near ? 'lnr' : 'lnb', { style: 'stroke-width:' + (near ? 2.4 : 1.4) })); });
      g.append(line(20, 190, 460, 190, 'ln'), txt(20, 206, '0', 's'), txt(460, 206, '1280 Hz', 'e s'), txt(20, 104, t('shuuha'), 's'), txt(X2(KY), 100, kizu ? t('kizuno') : '', 'm s r'));
      const inb = re.map((v, k) => [v, im[k]]).filter(q => q[1] >= 560 && q[1] <= 1240), isc = q => [-2, -1, 0, 1, 2].some(z => Math.abs(q[1] - (KY + z * FB)) < 6), comb = inb.filter(isc), oth = inb.filter(q => !isc(q)), base = oth.reduce((a, b) => a + b[0], 0) / oth.length, ratio = comb.reduce((a, b) => a + b[0], 0) / comb.length / base;
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('yama'), ratio > 2.5 ? FB + ' Hz' : '—'), rd(t('takasa'), ratio.toFixed(1) + t('bai'), ratio > 2.5 ? 'bad' : 'ok')), msg(t(!kizu ? 's_nashi' : ratio > 2.5 ? 's_mieru' : 's_umoreru'))); view.dataset.v = [kizu, zatsu, ratio.toFixed(2)].join(); if (!u) return; if (kizu >= 4 && ratio > 2.5) api.done(0); if (kizu >= 4 && zatsu >= 8 && ratio < 2.5) api.done(1); void D;
    }
    draw();
  });

  add('pmrul', (el, t, api) => {
    let day = 40, zatsu = 3, u = 0; const view = h('div'), D = new Set(), LIM = 10, T0 = 100;
    el.append(slider(t('kyou'), 10, 90, 5, 40, v => t('nichi', { n: v }), v => { day = +v; u = 1; draw(); }).el, slider(t('bara'), 0, 8, 1, 3, v => v, v => { zatsu = +v; u = 1; draw(); }).el, view);
    function draw() {
      const r = rng(7 + zatsu), Y = []; for (let i = 0; i <= 100; i++) { const base = 1 + 9 * Math.pow(i / T0, 2.2); Y.push(base + zatsu * .22 * gs(r)); }
      const X = Y.slice(0, day + 1); let sx = 0, sy = 0, sxy = 0, sxx = 0; const nn = X.length;
      X.forEach((v, i) => { const lv = Math.log(Math.max(.4, v)); sx += i; sy += lv; sxy += i * lv; sxx += i * i; });
      const b = (nn * sxy - sx * sy) / (nn * sxx - sx * sx), a = (sy - b * sx) / nn, pred = b > 1e-4 ? (Math.log(LIM) - a) / b : 999;
      const g = svg(480, 170, { 'data-fit': 1, 'aria-label': t('aria') }), PX = i => 24 + i / 110 * 430, PY = v => 140 - Math.min(13, v) * 9.6;
      g.append(line(24, PY(LIM), 460, PY(LIM), 'lnr'), txt(28, PY(LIM) - 6, t('genkai'), 's r'));
      let d = ''; X.forEach((v, i) => d += (d ? 'L' : 'M') + PX(i).toFixed(1) + ' ' + PY(v).toFixed(1)); g.append(path(d, 'lnb', { style: 'fill:none;stroke-width:1.8' }));
      let p2 = ''; for (let i = day; i <= 110; i++) { const v = Math.exp(a + b * i); p2 += (p2 ? 'L' : 'M') + PX(i).toFixed(1) + ' ' + PY(v).toFixed(1); if (v > 13) break; } g.append(path(p2, 'lng', { style: 'fill:none;stroke-width:2;stroke-dasharray:4 3' }));
      g.append(line(PX(day), 20, PX(day), 146, 'lna'), txt(PX(day), 16, t('kyou2'), 'm s'), txt(PX(T0), 162, t('nichi', { n: T0 }), 'm s'), s('circle', { cx: PX(Math.min(110, pred)), cy: PY(LIM), r: 6, class: 'fg' }));
      const err = pred - T0;
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('yosou'), pred > 110 ? t('tooi') : t('nichi', { n: Math.round(pred) })), rd(t('zure'), Math.abs(err) > 90 ? '—' : (err > 0 ? '+' : '') + Math.round(err) + t('niti'), Math.abs(err) < 10 ? 'ok' : 'bad'), rd(t('nokori'), pred > 110 ? '—' : t('nichi', { n: Math.max(0, Math.round(pred - day)) }))), msg(t(day < 30 ? 's_hayai' : Math.abs(err) < 10 ? 's_yoi' : 's_zure'))); view.dataset.v = [day, zatsu, Math.round(pred)].join(); if (!u) return; if (day <= 25) api.done(0); if (day >= 70 && Math.abs(err) < 10) api.done(1); void D;
    }
    draw();
  });

  add('pmcost', (el, t, api) => {
    let k = 70, m = 'teiki', u = 0; const view = h('div'), D = new Set();
    el.append(h('div', { class: 'row' }, pick([['teiki', t('teiki')], ['yochi', t('yochi')]], m, v => { m = v; u = 1; draw(); }).el), slider(t('itsu'), 30, 130, 5, 70, v => t('nichi', { n: v }), v => { k = +v; u = 1; draw(); }).el, view);
    const CF = 500, CP = 60; /* 故障したときの損 / 計画して止めるときの費用 */
    function draw() {
      /* 寿命は、平均100日、ばらつき15日。k日で交換すると… */
      const nrm = z => { const q = 1 / (1 + .2316419 * Math.abs(z)), d = .3989423 * Math.exp(-z * z / 2), p = d * q * (1.330274 * q * q * q * q - 1.821256 * q * q * q + 1.781478 * q * q - .356538 * q + .3193815); return z > 0 ? 1 - p : p; };
      const pf = m === 'teiki' ? nrm((k - 100) / 15) : nrm((k - 100) / 4), cost = (pf * CF + (1 - pf) * CP) / (pf * 100 + (1 - pf) * k) * 100;
      const g = svg(480, 160, { 'data-fit': 1, 'aria-label': t('aria') }), PX = q => 24 + (q - 30) / 100 * 430;
      let d1 = '', d2 = ''; for (let q = 30; q <= 130; q += 2) { const p1 = nrm((q - 100) / 15), c1 = (p1 * CF + (1 - p1) * CP) / (p1 * 100 + (1 - p1) * q) * 100; const p2 = nrm((q - 100) / 4), c2 = (p2 * CF + (1 - p2) * CP) / (p2 * 100 + (1 - p2) * q) * 100; d1 += (d1 ? 'L' : 'M') + PX(q).toFixed(1) + ' ' + (140 - Math.min(300, c1) * .42).toFixed(1); d2 += (d2 ? 'L' : 'M') + PX(q).toFixed(1) + ' ' + (140 - Math.min(300, c2) * .42).toFixed(1); }
      g.append(path(d1, m === 'teiki' ? 'lnb' : 'ln', { style: 'fill:none;stroke-width:' + (m === 'teiki' ? 2.4 : 1.2) + ';opacity:' + (m === 'teiki' ? 1 : .4) }), path(d2, m === 'yochi' ? 'lng' : 'ln', { style: 'fill:none;stroke-width:' + (m === 'yochi' ? 2.4 : 1.2) + ';opacity:' + (m === 'yochi' ? 1 : .4) }), line(24, 140, 460, 140, 'ln'), s('circle', { cx: PX(k), cy: 140 - Math.min(300, cost) * .42, r: 6, class: 'fa' }), txt(24, 156, t('nichi', { n: 30 }), 's'), txt(460, 156, t('nichi', { n: 130 }), 'e s'), txt(24, 18, t('tate'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('koshou'), (pf * 100).toFixed(0) + '%', pf > .2 ? 'bad' : 'ok'), rd(t('hiyou'), cost.toFixed(0), cost < 90 ? 'ok' : '')), msg(t(pf > .3 ? 's_osoi' : m === 'yochi' ? (cost < 97 ? 's_yochi' : 's_hayai') : (cost < 112 ? 's_teiki' : 's_hayai')))); view.dataset.v = [m, k, (pf * 100).toFixed(0), cost.toFixed(2)].join(); if (!u) return; if (m === 'teiki' && cost < 102) api.done(0); if (m === 'yochi' && cost < 76) api.done(1); void D;
    }
    draw();
  });
})();
