/* 技術の紹介「血液を、むだなく届ける」 */
(() => {
  const { add, h, s, svg, txt, line, slider, pick, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, m);
  const KATA = [['O', 30], ['A', 40], ['B', 20], ['AB', 10]];
  const OK = { O: ['O'], A: ['O', 'A'], B: ['O', 'B'], AB: ['O', 'A', 'B', 'AB'] };   /* 赤血球：患者 → もらえる型 */

  add('bloodmatch', (el, t, api) => {
    let kanja = 'O', u = 0; const view = h('div'), mita = new Set(['O']);
    el.append(h('div', { class: 'row' }, pick(KATA.map(q => [q[0], q[0]]), kanja, v => { kanja = v; u = 1; mita.add(v); draw(); }).el), view);
    function draw() {
      const tsukaeru = OK[kanja], wari = KATA.filter(q => tsukaeru.includes(q[0])).reduce((a, q) => a + q[1], 0);
      const g = svg(480, 130, { 'data-fit': 1, 'aria-label': t('aria') });
      KATA.forEach((q, i) => { const x = 40 + i * 108, ok = tsukaeru.includes(q[0]);
        g.append(s('rect', { x, y: 34, width: 88, height: 44, rx: 5, class: ok ? 'fg' : 'bxs' }), txt(x + 44, 56, q[0], 'm b' + (ok ? ' inv' : '')), txt(x + 44, 72, q[1] + '%', 'm s' + (ok ? ' inv' : '')),
          txt(x + 44, 98, ok ? t('tsukaeru') : t('dame'), 'm s' + (ok ? '' : ' r'))); });
      g.append(txt(40, 24, t('donor'), 's'), txt(40, 122, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kanja'), kanja + t('gata')), rd(t('wariai'), wari + '%', wari >= 70 ? 'ok' : 'bad')),
        msg(t(kanja === 'O' ? 's_o' : kanja === 'AB' ? 's_ab' : 's_futsuu', { n: wari })));
      view.dataset.v = [kanja, wari].join(); if (!u) return;
      if (mita.has('O') && mita.has('AB')) api.done(0); if (mita.size >= 3) api.done(1);
    }
    draw();
  });

  add('bloodstock', (el, t, api) => {
    let nissuu = 2, kigen = 28, u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['28', t('sekkekkyuu')], ['4', t('kesshouban')]], '28', v => { kigen = +v; u = 1; draw(); }).el),
      slider(t('mokuhyou'), .5, 6, .5, 2, v => (+v).toFixed(1) + t('nichi'), v => { nissuu = +v; u = 1; draw(); }).el, view);
    function sim() {
      const r = rng(3), zaiko = new Array(kigen).fill(0); let chuumon = Math.round(100 * nissuu), haiki = 0, ketsu = 0, zen = 0; const rireki = [];
      for (let d = 0; d < 180; d++) {
        zaiko[kigen - 1] += chuumon;
        const juyou = Math.max(0, Math.round(100 + 35 * Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.28319 * r())));
        zen += juyou; let nokori = juyou;
        for (let i = 0; i < kigen && nokori > 0; i++) { const tsu = Math.min(zaiko[i], nokori); zaiko[i] -= tsu; nokori -= tsu; }
        ketsu += nokori; haiki += zaiko[0]; zaiko.shift(); zaiko.push(0);
        const ima = zaiko.reduce((a, b) => a + b, 0); chuumon = Math.max(0, Math.round(100 * nissuu) - ima); rireki.push(ima);
      }
      return { haiki: haiki / zen, ketsu: ketsu / zen, rireki };
    }
    function draw() {
      const r = sim(), g = svg(480, 120, { 'data-fit': 1, 'aria-label': t('aria') }), X = i => 30 + i / 179 * 420, Y = v => 96 - Math.min(700, v) / 700 * 76;
      let d = ''; r.rireki.forEach((v, i) => d += (d ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1));
      g.append(s('path', { d, class: 'lnb', style: 'fill:none;stroke-width:1.8' }), line(30, 96, 450, 96, 'ln'), txt(30, 16, t('tate'), 's'), txt(30, 114, t('hangetsu'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('haiki'), (r.haiki * 100).toFixed(1) + '%', r.haiki > .02 ? 'bad' : 'ok'), rd(t('ketsu'), (r.ketsu * 100).toFixed(1) + '%', r.ketsu > .01 ? 'bad' : 'ok')),
        msg(t(r.ketsu > .01 ? 's_tarinai' : r.haiki > .02 ? 's_suteru' : 's_yoi')));
      view.dataset.v = [kigen, nissuu, (r.haiki * 100).toFixed(1), (r.ketsu * 100).toFixed(1)].join(); if (!u) return;
      if (r.ketsu > .05) api.done(0); if (kigen === 4 && r.haiki > .1) api.done(1);
    }
    draw();
  });

  add('bloodpool', (el, t, api) => {
    let n = 4, matome = 0, u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['0', t('betsu')], ['1', t('matome')]], '0', v => { matome = +v; u = 1; draw(); }).el),
      slider(t('kazu'), 2, 8, 1, 4, v => v + t('ko'), v => { n = +v; u = 1; draw(); }).el, view);
    function draw() {
      const mu = 50, sd = 20, z = 2;                       /* 1病院あたり 平均50、ばらつき20 */
      const anzen = matome ? z * sd * Math.sqrt(n) : n * z * sd, zaiko = n * mu + anzen;
      const g = svg(480, 130, { 'data-fit': 1, 'aria-label': t('aria') }), W = v => v / (n * mu + n * z * sd) * 400;
      g.append(s('rect', { x: 30, y: 40, width: W(n * mu), height: 28, class: 'fa' }), txt(30 + W(n * mu) / 2, 59, t('heikin'), 'm s inv'),
        s('rect', { x: 30 + W(n * mu), y: 40, width: Math.max(2, W(anzen)), height: 28, class: matome ? 'fg' : 'fr' }), txt(30 + W(n * mu) + W(anzen) / 2, 59, t('yobi'), 'm s inv'),
        txt(30, 30, t('tate'), 's'), txt(30, 92, matome ? t('setsu1') : t('setsu2'), 's'), txt(30, 114, t('setsu3', { n: (Math.sqrt(n)).toFixed(1) }), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('yobizaiko'), Math.round(anzen) + t('tan'), matome ? 'ok' : 'bad'), rd(t('goukei'), Math.round(zaiko) + t('tan'))),
        msg(t(matome ? 's_matome' : 's_betsu')));
      view.dataset.v = [matome, n, Math.round(anzen)].join(); if (!u) return;
      if (!matome && n >= 6) api.done(0); if (matome && n >= 6) api.done(1);
    }
    draw();
  });
})();
