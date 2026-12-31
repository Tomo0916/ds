/* 講座「無料ではなく、条件つきの許可」：ソフトウェアのライセンス */
(() => {
  const { add, h, svg, txt, box, line, arrow, pick, slider } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('licpick', (el, t, api) => {
    const L = ['mit', 'apache', 'lgpl', 'gpl', 'agpl'];
    const GIMU = { mit: ['hyouji'], apache: ['hyouji', 'henkou'], lgpl: ['hyouji', 'henkou', 'bubun'], gpl: ['hyouji', 'henkou', 'zenbu'], agpl: ['hyouji', 'henkou', 'zenbu', 'network'] };
    let sel = 'mit', u = 0; const view = h('div'), mita = new Set(['mit']);
    el.append(h('div', { class: 'row' }, pick(L.map(k => [k, t(k)]), sel, v => { sel = v; u = 1; mita.add(v); draw(); }).el), view);
    function draw() {
      const g = GIMU[sel], tsuyosa = g.length;
      const sv = svg(480, 190, { 'data-fit': 1, 'aria-label': t('aria') });
      const ALL = ['hyouji', 'henkou', 'bubun', 'zenbu', 'network'];
      ALL.forEach((k, i) => { const y = 26 + i * 30, aru = g.includes(k);
        sv.append(box(30, y, 410, 24, aru ? 'bxa' : 'bxk'), txt(40, y + 17, (aru ? '● ' : '○ ') + t('g_' + k), 's' + (aru ? '' : ' g'))); });
      sv.append(txt(30, 18, t('gimu'), 's'), txt(30, 186, t('setsumei'), 's'));
      view.replaceChildren(sv, h('div', { class: 'read' }, rd(t('raisensu'), t(sel)), rd(t('kazu'), tsuyosa + t('ko')), rd(t('mita'), mita.size + '/5')),
        msg(t('s_' + sel)));
      view.dataset.v = [sel, tsuyosa].join(); if (!u) return;
      if (sel === 'agpl') api.done(0); if (mita.size >= 5) api.done(1);
    }
    draw();
  });

  add('distrib', (el, t, api) => {
    let lic = 'gpl', kata = 'shanai', u = 0; const view = h('div'), mita = new Set();
    el.append(h('div', { class: 'row' }, pick([['mit', t('mit')], ['gpl', t('gpl')], ['agpl', t('agpl')]], lic, v => { lic = v; u = 1; draw(); }).el),
      h('div', { class: 'row' }, pick([['shanai', t('shanai')], ['haifu', t('haifu')], ['saas', t('saas')]], kata, v => { kata = v; u = 1; draw(); }).el), view);
    function draw() {
      const kaiji = lic === 'mit' ? false : lic === 'gpl' ? kata === 'haifu' : (kata === 'haifu' || kata === 'saas');
      const hyouji = lic === 'mit' ? kata !== 'shanai' : kaiji;
      const g = svg(480, 170, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(box(30, 30, 130, 40, 'bxa'), txt(95, 55, t('jibun'), 'm s'),
        arrow(164, 50, 236, 50, kata === 'shanai' ? 'lng' : 'lna'),
        box(240, 30, 200, 40, kata === 'shanai' ? 'bxk' : 'bx'), txt(340, 55, t('aite_' + kata), 'm s'));
      g.append(txt(30, 100, t('kaiji') + '：' + t(kaiji ? 'hitsuyou' : 'fuyou'), 's' + (kaiji ? ' r' : ' ac')),
        txt(30, 126, t('hyouji2') + '：' + t(hyouji ? 'hitsuyou' : 'fuyou'), 's'),
        txt(30, 164, t('setsumei'), 's'));
      mita.add(lic + kata);
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('raisensu'), t(lic)), rd(t('kata'), t(kata)), rd(t('kaiji'), t(kaiji ? 'hitsuyou' : 'fuyou'), kaiji ? 'bad' : 'ok')),
        msg(t('s_' + lic + '_' + kata)));
      view.dataset.v = [lic, kata, kaiji].join(); if (!u) return;
      if (lic === 'agpl' && kata === 'saas' && kaiji) api.done(0);
      if (lic === 'gpl' && kata === 'shanai' && !kaiji) api.done(1);
    }
    draw();
  });

  add('licdep', (el, t, api) => {
    let fukasa = 0, u = 0; const view = h('div');
    const KO = { web: ['http', 'log', 'type'], img: ['zip', 'num'], http: ['async', 'log'], num: ['par'], log: [], type: [], zip: [], async: [], par: [] };
    const LIC = { web: 'MIT', img: 'Apache-2.0', http: 'MIT', log: 'MIT', type: 'Apache-2.0', zip: 'BSD-3', num: 'BSD-3', async: 'MIT', par: 'LGPL-3.0' };
    el.append(slider(t('fukasa'), 0, 3, 1, 0, v => t('dan') + v, v => { fukasa = +v; u = 1; draw(); }).el, view);
    function draw() {
      const sou = [['web', 'img']];
      for (let d = 0; d < fukasa; d++) { const next = [];
        sou[d].forEach(n => (KO[n] || []).forEach(k => { if (!sou.flat().includes(k) && !next.includes(k)) next.push(k); }));
        sou.push(next); }
      const zenbu = sou.flat(), shurui = new Set(zenbu.map(n => LIC[n]));
      const g = svg(480, 180, { 'data-fit': 1, 'aria-label': t('aria') });
      sou.forEach((row, d) => { const y = 24 + d * 40;
        row.forEach((n, i) => { const w = Math.min(100, 440 / Math.max(1, row.length)) - 6, x = 20 + i * (w + 6);
          g.append(box(x, y, w, 30, d === 0 ? 'bxa' : LIC[n] === 'LGPL-3.0' ? 'bxr' : 'bx'),
            txt(x + w / 2, y + 14, t('n_' + n), 'm s'), txt(x + w / 2, y + 26, LIC[n], 'm s g')); }); });
      g.append(txt(10, 176, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('buhin'), zenbu.length + t('ko'), zenbu.length > 6 ? 'bad' : ''), rd(t('shurui'), shurui.size + t('shu'), shurui.size >= 4 ? 'bad' : ''), rd(t('fukasa'), t('dan') + fukasa)),
        msg(t(fukasa === 0 ? 's_d0' : fukasa >= 3 ? 's_d3' : 's_d1')));
      view.dataset.v = [fukasa, zenbu.length, shurui.size].join(); if (!u) return;
      if (fukasa >= 3) api.done(0); if (shurui.size >= 4) api.done(1);
    }
    draw();
  });
})();
