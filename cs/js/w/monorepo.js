/* 技術紹介「全部を、1つの置き場に入れる」 */
(() => {
  const { add, h, s, svg, txt, box, line, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('tenome', (el, t, api) => {
    let n = 5, u = 0; const view = h('div');
    el.append(slider(t('kaeta'), 1, 20, 1, 5, v => v + t('ko'), v => { n = +v; u = 1; draw(); }).el, view);
    function draw() {
      const zen = 1000000000, bai = n ? zen / n : 0;
      const g = svg(480, 196, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 18, t('jiku'), 's'));
      const X = 30, W = 190;
      g.append(box(X, 32, W, 74, 'bxb', 4), txt(X + W / 2, 56, t('mieru'), 'm s'), txt(X + W / 2, 78, t('okuoku'), 'm s'), txt(X + W / 2, 98, t('zenbu'), 'm s g'));
      g.append(box(X + W + 40, 32, W, 74, 'bxa', 4), txt(X + W + 40 + W / 2, 56, t('motsu'), 'm s'), txt(X + W + 40 + W / 2, 80, n + t('ko'), 'm s'));
      for (let i = 0; i < Math.min(n, 20); i++) g.append(box(X + W + 46 + (i % 10) * 17, 112 + Math.floor(i / 10) * 12, 14, 9, 'bxa', 2));
      g.append(txt(20, 152, t('r_sa') + ' ' + Math.round(bai).toLocaleString() + t('hyaku'), 's ac'));
      g.append(txt(20, 176, t('d_heikin'), 's g'), txt(20, 194, t('memo'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('r_motsu'), n + t('ko')), rd(t('r_mieru'), t('okuoku'))),
        msg(t(n <= 3 ? 's_zero' : n >= 15 ? 's_ooi' : 's_futsuu')));
      view.dataset.v = [n].join(); if (!u) return;
      if (n <= 3) api.done(0); if (n >= 15) api.done(1);
    }
    draw();
  });

  add('hitotsu', (el, t, api) => {
    let k = 'wakeru', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['wakeru', t('p_wakeru')], ['soroeru', t('p_soroeru')]], 'wakeru', v => { k = v; u = 1; draw(); }).el), view);
    function draw() {
      const wa = k === 'wakeru';
      const g = svg(480, 212, { 'data-fit': 1, 'aria-label': t('aria2') });
      g.append(txt(20, 18, t('jiku2'), 's'));
      const CX = 240;
      g.append(box(CX - 45, 32, 90, 26, 'bxk', 3), txt(CX, 50, t('apuri'), 'm s'));
      g.append(box(70, 92, 90, 26, 'bxb', 3), txt(115, 110, 'A', 'm s'));
      g.append(box(320, 92, 90, 26, 'bxb', 3), txt(365, 110, 'B', 'm s'));
      g.append(line(CX - 20, 58, 125, 92, 'ln'), line(CX + 20, 58, 355, 92, 'ln'));
      if (wa) {
        g.append(box(40, 152, 110, 26, 'bxr', 3), txt(95, 170, t('c1'), 'm s'));
        g.append(box(330, 152, 110, 26, 'bxr', 3), txt(385, 170, t('c2'), 'm s'));
        g.append(line(115, 118, 95, 152, 'ln'), line(365, 118, 385, 152, 'ln'));
        g.append(txt(240, 172, t('butsukaru'), 'm s r'));
      } else {
        g.append(box(185, 152, 110, 26, 'bxg', 3), txt(240, 170, t('c0'), 'm s'));
        g.append(line(115, 118, 210, 152, 'ln'), line(365, 118, 270, 152, 'ln'));
      }
      g.append(txt(20, 200, t(wa ? 'd_wakeru' : 'd_soroeru'), 's ' + (wa ? 'r' : 'ac')), txt(300, 200, t('memo2'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('r_ban'), t(wa ? 'futatsu' : 'hitotsu2'), wa ? 'r' : 'ac')),
        msg(t('s2_' + k)));
      view.dataset.v = [k].join(); if (!u) return;
      if (k === 'soroeru') api.done(0); if (k === 'wakeru') api.done(1);
    }
    draw();
  });

  add('yomu', (el, t, api) => {
    const D = { byou: [1, 's_byou'], fun: [60, 's_fun'], jikan: [3600, 's_jikan'], nichi: [86400, 's_nichi'] };
    let k = 'byou', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick(Object.keys(D).map(x => [x, t('p_' + x)]), 'byou', v => { k = v; u = 1; draw(); }).el), view);
    function draw() {
      const [byou] = D[k], yomu = 500000 * byou, kaki = 40000 / 86400 * byou;
      const g = svg(480, 192, { 'data-fit': 1, 'aria-label': t('aria3') });
      g.append(txt(20, 18, t('jiku3'), 's'));
      const X = 150, W = 300, lg = v => Math.min(1, Math.log10(Math.max(1, v)) / 11);
      g.append(txt(20, 52, t('r_yomu'), 's g'), box(X, 38, Math.max(3, W * lg(yomu)), 20, 'bxa', 3), txt(470, 52, Math.round(yomu).toLocaleString(), 's e ac'));
      g.append(txt(20, 92, t('r_kaki'), 's g'), box(X, 78, Math.max(3, W * lg(kaki)), 20, 'bxb', 3), txt(470, 92, (kaki < 10 ? kaki.toFixed(1) : Math.round(kaki).toLocaleString()), 's e'));
      for (let i = 0; i <= 11; i += 2) g.append(line(X + W * i / 11, 100, X + W * i / 11, 105, 'lns'), txt(X + W * i / 11, 118, i + '', 'm s g'));
      g.append(txt(20, 150, t('d_dare'), 's g'), txt(20, 172, t('d_sa'), 's ac'), txt(20, 190, t('memo3'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('r_yomu'), Math.round(yomu).toLocaleString(), 'ac'), rd(t('r_kaki'), kaki < 10 ? kaki.toFixed(1) : Math.round(kaki).toLocaleString())),
        msg(t(D[k][1])));
      view.dataset.v = [k, Math.round(yomu)].join(); if (!u) return;
      if (k === 'nichi') api.done(0); if (k === 'fun' || k === 'jikan') api.done(1);
    }
    draw();
  });
})();
