/* 技術の紹介「差しただけで、使えるようになる」 */
(() => {
  const { add, h, s, svg, txt, box, line, slider, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('usbenum', (el, t, api) => {
    const ST = ['k0', 'k1', 'k2', 'k3', 'k4', 'k5'];
    let k = -1, u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, btn(t('sasu'), () => { k = Math.min(5, k + 1); u = 1; draw(); if (k === 5) api.done(1); if (k >= 0) api.done(0); }, 'primary'),
      btn(t('nuku'), () => { k = -1; u = 1; draw(); }, 'sm')), view);
    function draw() {
      const g = svg(480, 206, { 'data-fit': 1, 'aria-label': t('aria') });
      ST.forEach((n, j) => { const y = 30 + j * 28, sumi = j <= k;
        g.append(box(20, y, 300, 22, sumi ? 'bxa' : 'bx'), txt(30, y + 16, t(n), 's' + (sumi ? '' : ' g')),
          txt(330, y + 16, sumi ? t('zumi') : '', 's ac')); });
      g.append(txt(20, 20, t('tejun'), 's'),
        txt(20, 216 - 16, k < 0 ? t('z_mae') : k < 5 ? t('z_tochuu') : t('z_owari'), 's' + (k === 5 ? ' ac' : '')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('dankai'), (k + 1) + '/6'), rd(t('jikan'), k < 0 ? '0' : Math.round((k + 1) * 30) + ' ' + t('ms')), rd(t('tsukaeru'), t(k === 5 ? 'hai' : 'mada'), k === 5 ? 'ok' : '')),
        msg(t(k < 0 ? 's_mae' : 's_' + ST[k])));
      view.dataset.v = String(k);
    }
    draw();
  });

  add('usbtree', (el, t, api) => {
    let hub = 1, u = 0; const view = h('div');
    el.append(slider(t('dan'), 1, 7, 1, 1, v => v + t('dan2'), v => { hub = +v; u = 1; draw(); }).el, view);
    function draw() {
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria') });
      const DY = Math.min(26, 150 / hub);
      g.append(box(200, 10, 80, 20, 'bxa'), txt(240, 25, t('host'), 'm s'));
      for (let i = 0; i < hub; i++) { const y = 36 + i * DY;
        g.append(line(240, y - 6, 240, y, 'lna'), box(200, y, 80, DY - 8, i < 5 ? 'bxb' : 'bxr'),
          txt(240, y + DY - 14, t('hub') + (i + 1), 'm s'),
          box(300, y, 70, DY - 8, 'bx'), txt(335, y + DY - 14, t('kiki'), 'm s g'), line(280, y + (DY - 8) / 2, 300, y + (DY - 8) / 2, 'ln'));
      }
      g.append(txt(20, 196, t(hub <= 5 ? 'z_ok' : 'z_over'), 's' + (hub > 5 ? ' r' : '')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('dan'), hub + t('dan2')), rd(t('sou'), (hub + 2) + t('sou2'), hub > 5 ? 'bad' : ''), rd(t('joubun'), t(hub <= 5 ? 'ok' : 'ng'), hub <= 5 ? 'ok' : 'bad')),
        msg(t(hub <= 2 ? 's_sukunai' : hub <= 5 ? 's_chuu' : 's_over')));
      view.dataset.v = [hub].join(); if (!u) return;
      if (hub >= 6) api.done(0); if (hub <= 2) api.done(1);
    }
    draw();
  });

  add('pdneg', (el, t, api) => {
    const D = [[5, 3], [9, 3], [15, 3], [20, 5]];
    let hoshii = 18, pd = 1, u = 0; const view = h('div');
    el.append(slider(t('hoshii'), 5, 120, 5, 18, v => v + ' W', v => { hoshii = +v; u = 1; draw(); }).el,
      h('div', { class: 'row' }, pick([['1', t('pdari')], ['0', t('pdnashi')]], '1', v => { pd = +v; u = 1; draw(); }).el), view);
    function draw() {
      const kouho = pd ? D : [D[0]];
      const ok = kouho.filter(([v, a]) => v * a >= hoshii);
      const [V, A] = ok.length ? ok.reduce((m, x) => x[0] * x[1] < m[0] * m[1] ? x : m) : kouho.reduce((m, x) => x[0] * x[1] > m[0] * m[1] ? x : m);
      const todoku = V * A >= hoshii;
      const g = svg(480, 190, { 'data-fit': 1, 'aria-label': t('aria') });
      D.forEach(([v, a], j) => { const x = 20 + j * 112, tsukau = pd ? (v === V && a === A) : j === 0, mieru = pd || j === 0;
        g.append(box(x, 40, 100, 44, tsukau ? 'bxa' : mieru ? 'bx' : 'bxk'),
          txt(x + 50, 60, v + 'V ' + a + 'A', 'm s' + (mieru ? '' : ' g')),
          txt(x + 50, 78, (v * a) + 'W', 'm s' + (tsukau ? ' ac' : ' g'))); });
      g.append(txt(20, 30, t('dekiru'), 's'),
        txt(20, 112, t('hoshii') + '：' + hoshii + ' W', 's'),
        txt(20, 134, t('kimatta') + '：' + V + 'V ' + A + 'A ＝ ' + (V * A) + ' W', 's' + (todoku ? ' ac' : ' r')),
        txt(20, 162, t('setsumei'), 's'), txt(20, 184, t('setsumei2'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('hoshii'), hoshii + ' W'), rd(t('kimatta'), V + 'V ' + A + 'A'), rd(t('kekka'), t(todoku ? 'tariru' : 'tarinai'), todoku ? 'ok' : 'bad')),
        msg(t(!pd ? 's_nashi' : todoku ? (V >= 15 ? 's_ookii' : 's_futsuu') : 's_tarinai')));
      view.dataset.v = [pd, hoshii, V, A].join(); if (!u) return;
      if (!pd) api.done(0); if (pd && hoshii > 100) api.done(1);
    }
    draw();
  });
})();
