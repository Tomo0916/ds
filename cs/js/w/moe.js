/* 技術の紹介「全部は使わない、専門家を選ぶ」 */
(() => {
  const { add, h, s, svg, txt, box, line, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);
  const E = 8;

  add('moeroute', (el, t, api) => {
    const GO = ['w1', 'w2', 'w3', 'w4'];
    let wi = 0, k = 2, u = 0; const view = h('div'), mita = new Set([0]);
    const ten = (w, e) => { const r = rng(w * 97 + e * 13 + 7); return r() * 0.6 + r() * 0.4; };
    el.append(h('div', { class: 'row' }, pick(GO.map((g, i) => [String(i), t(g)]), '0', v => { wi = +v; u = 1; mita.add(wi); draw(); }).el),
      slider(t('erabu'), 1, 4, 1, 2, v => v + t('nin'), v => { k = +v; u = 1; draw(); }).el, view);
    function draw() {
      const sc = Array.from({ length: E }, (_, e) => [e, ten(wi, e)]).sort((a, b) => b[1] - a[1]);
      const erabu = new Set(sc.slice(0, k).map(x => x[0]));
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(box(180, 20, 120, 28, 'bxb'), txt(240, 39, t(GO[wi]), 'm s'), txt(20, 39, t('token'), 's'));
      for (let e = 0; e < E; e++) { const x = 20 + e * 56, sel = erabu.has(e), sco = ten(wi, e);
        g.append(line(240, 50, x + 24, 86, sel ? 'lna' : 'lng', sel ? { style: 'stroke-width:2' } : { style: 'stroke-dasharray:2 3' }),
          box(x, 88, 48, 46, sel ? 'bxa' : 'bx'), txt(x + 24, 106, t('e') + (e + 1), 'm s' + (sel ? ' ac' : ' g')),
          txt(x + 24, 124, sco.toFixed(2), 'm s mono' + (sel ? ' ac' : ' g'))); }
      g.append(txt(20, 150, t('senmonka'), 's'), txt(20, 172, t('ruuta'), 's'), txt(20, 192, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('erabu'), k + t('nin')), rd(t('tsukau'), [...erabu].map(e => t('e') + (e + 1)).join(', ')), rd(t('wariai'), Math.round(k / E * 100) + '%', k <= 2 ? 'ok' : 'bad')),
        msg(t(k === 1 ? 's_k1' : k === 2 ? 's_k2' : 's_kooi')));
      view.dataset.v = [wi, k, [...erabu].join('-')].join(); if (!u) return;
      if (mita.size >= 3) api.done(0); if (k >= 4) api.done(1);
    }
    draw();
  });

  add('moecost', (el, t, api) => {
    const KA = 6, KYO = 5;
    let k = 2, e2 = 8, u = 0; const view = h('div');
    el.append(slider(t('ninzuu'), 4, 64, 4, 8, v => v + t('nin'), v => { e2 = +v; u = 1; draw(); }).el,
      slider(t('erabu'), 1, 4, 1, 2, v => v + t('nin'), v => { k = +v; u = 1; draw(); }).el, view);
    function draw() {
      const zen = KYO + KA * e2, tsu = KYO + KA * Math.min(k, e2), wari = tsu / zen * 100;
      const g = svg(480, 170, { 'data-fit': 1, 'aria-label': t('aria') });
      const W = v => Math.max(3, v / (KYO + KA * 64) * 420);
      g.append(txt(20, 32, t('motsu'), 's'), box(20, 40, W(zen), 28, 'bxk'), txt(28 + W(zen), 60, zen + t('oku'), 's'),
        txt(20, 92, t('tsukau2'), 's'), box(20, 100, W(tsu), 28, 'bxa'), txt(28 + W(tsu), 120, tsu + t('oku'), 's'),
        txt(20, 152, t('setsumei'), 's'), txt(20, 168, t('setsumei2'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('motsu'), zen + t('oku')), rd(t('tsukau2'), tsu + t('oku')), rd(t('wariai'), Math.round(wari) + '%', wari < 40 ? 'ok' : 'bad')),
        msg(t(wari < 20 ? 's_chiisai' : wari < 60 ? 's_chuu' : 's_ookii')));
      view.dataset.v = [e2, k, zen, tsu].join(); if (!u) return;
      if (e2 >= 32) api.done(0); if (wari >= 60) api.done(1);
    }
    draw();
  });

  add('moebal', (el, t, api) => {
    let hojo = 0, u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['0', t('nashi')], ['1', t('ari')]], '0', v => { hojo = +v; u = 1; draw(); }).el), view);
    function draw() {
      const r = rng(11), N = 400, cnt = new Array(E).fill(0);
      for (let i = 0; i < N; i++) {
        if (hojo) cnt[Math.floor(r() * E)]++;
        else { const x = r(); const e = x < 0.45 ? 0 : x < 0.75 ? 1 : x < 0.9 ? 2 : Math.floor(3 + r() * 5); cnt[Math.min(E - 1, e)]++; }
      }
      const max = Math.max(...cnt), tsukawarenai = cnt.filter(c => c < N / E / 4).length;
      const g = svg(480, 180, { 'data-fit': 1, 'aria-label': t('aria') });
      cnt.forEach((c, e) => { const x = 20 + e * 56, hh = c / max * 90;
        g.append(box(x, 120 - hh, 48, hh, c > N / E * 2 ? 'bxr' : c < N / E / 4 ? 'bxk' : 'bxa'),
          txt(x + 24, 136, t('e') + (e + 1), 'm s g'), txt(x + 24, 114 - hh, String(c), 'm s')); });
      g.append(txt(20, 26, t('kaisuu'), 's'), line(20, 120, 460, 120, 'ln'),
        txt(20, 158, t(hojo ? 'z_ari' : 'z_nashi'), 's' + (hojo ? ' g' : ' r')), txt(20, 176, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('hojo'), t(hojo ? 'ari' : 'nashi')), rd(t('saidai'), max + t('kai')), rd(t('asobi'), tsukawarenai + t('nin'), tsukawarenai ? 'bad' : 'ok')),
        msg(t(hojo ? 's_ari' : 's_nashi')));
      view.dataset.v = [hojo, max, tsukawarenai].join(); if (!u) return;
      if (!hojo) api.done(0); if (hojo) api.done(1);
    }
    draw();
  });
})();
