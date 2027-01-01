/* 技術紹介「止まっている人は、見えない」 */
(() => {
  const { add, h, s, svg, txt, box, line, arrow, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);
  const F0 = 24e9, C = 3e8, zure = v => 2 * v * F0 / C;

  add('chikazuku', (el, t, api) => {
    let v = 10, u = 0; const view = h('div');
    el.append(slider(t('hayasa'), 0, 50, 1, 10, x => (x / 10).toFixed(1) + t('ms'), x => { v = +x; u = 1; draw(); }).el, view);
    function draw() {
      const sp = v / 10, f = zure(sp);
      const g = svg(480, 196, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 18, t('jiku'), 's'));
      const SX = 60, PX = 340, Y = 72;
      g.append(box(SX - 30, Y - 16, 60, 32, 'bxb', 4), txt(SX, Y + 4, t('sensor'), 'm s'));
      g.append(s('circle', { cx: PX, cy: Y, r: 14, class: sp ? 'bxa' : 'bxs' }), txt(PX, Y + 5, t('hito'), 'm s'));
      if (sp > 0.2) g.append(arrow(PX - 22, Y, PX - 22 - Math.min(90, sp * 22), Y, 'lna'));
      else g.append(txt(PX, Y + 34, t('tomaru'), 'm s r'));
      for (let i = 0; i < 3; i++) g.append(s('path', { d: `M${SX + 40 + i * 22} ${Y - 14}Q${SX + 50 + i * 22} ${Y} ${SX + 40 + i * 22} ${Y + 14}`, class: 'lns', fill: 'none' }));
      const BX = 160, BW = 240;
      g.append(txt(20, 136, t('r_zure'), 's g'), box(BX, 122, Math.max(2, BW * f / 800), 18, f ? 'bxa' : 'bxs', 3), txt(470, 136, f.toFixed(0) + 'Hz', 's e ' + (f ? 'ac' : 'r')));
      g.append(txt(20, 166, t('shiki'), 's g'), txt(20, 192, t('memo'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('hayasa'), sp.toFixed(1) + t('ms')), rd(t('r_zure'), f.toFixed(0) + 'Hz', f ? 'ac' : 'r')),
        msg(t(sp <= 0.2 ? 's_tomaru' : sp <= 0.5 ? 's_osoi' : 's_futsuu')));
      view.dataset.v = [sp.toFixed(1), f.toFixed(0)].join(); if (!u) return;
      if (sp <= 0.2) api.done(0); if (sp >= 4) api.done(1);
    }
    draw();
  });

  add('yokogiru', (el, t, api) => {
    let d = 0, u = 0; const view = h('div');
    el.append(slider(t('kakudo'), 0, 90, 10, 0, x => x + t('do'), x => { d = +x; u = 1; draw(); }).el, view);
    function draw() {
      const r = d * Math.PI / 180, mikake = Math.cos(r), f = zure(mikake);
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria2') });
      g.append(txt(20, 18, t('jiku2'), 's'));
      const SX = 60, PX = 300, Y = 84, L = 80;
      g.append(box(SX - 30, Y - 16, 60, 32, 'bxb', 4), txt(SX, Y + 4, t('sensor'), 'm s'));
      g.append(line(SX + 32, Y, PX - 16, Y, 'lns'));
      g.append(s('circle', { cx: PX, cy: Y, r: 14, class: 'bxa' }), txt(PX, Y + 5, t('hito'), 'm s'));
      g.append(arrow(PX, Y, PX - L * Math.cos(r), Y - L * Math.sin(r), 'lna'));
      g.append(arrow(PX, Y + 26, PX - L * mikake, Y + 26, 'lnb'));
      g.append(txt(PX + 20, Y + 30, t('mikake'), 's g'));
      const BX = 160, BW = 240;
      g.append(txt(20, 150, t('r_zure'), 's g'), box(BX, 136, Math.max(2, BW * f / 200), 18, f > 5 ? 'bxa' : 'bxs', 3), txt(470, 150, f.toFixed(1) + 'Hz', 's e ' + (f > 5 ? 'ac' : 'r')));
      g.append(txt(20, 178, t('d_cos'), 's g'), txt(20, 198, t('memo2'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('r_mikake'), mikake.toFixed(3) + t('ms')), rd(t('r_zure'), f.toFixed(1) + 'Hz', f > 5 ? 'ac' : 'r')),
        msg(t(d === 0 ? 's2_mukau' : d >= 80 ? 's2_yoko' : 's2_naname')));
      view.dataset.v = [d, f.toFixed(1)].join(); if (!u) return;
      if (d >= 80) api.done(0); if (d > 0 && d <= 40) api.done(1);
    }
    draw();
  });

  add('mukisa', (el, t, api) => {
    const D = { chika: 1, too: -1, yoko: 0 };
    let k = 'chika', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick(Object.keys(D).map(x => [x, t('p_' + x)]), 'chika', v => { k = v; u = 1; draw(); }).el), view);
    function draw() {
      const sgn = D[k], f = zure(1) * sgn;
      const g = svg(480, 196, { 'data-fit': 1, 'aria-label': t('aria3') });
      g.append(txt(20, 18, t('jiku3'), 's'));
      const CX = 240, Y = 70, W = 300;
      g.append(line(CX - W / 2, Y, CX + W / 2, Y, 'lns'), line(CX, Y - 12, CX, Y + 12, 'lns'), txt(CX, Y + 30, t('deta'), 'm s g'));
      const PX = CX + (sgn ? sgn * 90 : 0);
      g.append(s('circle', { cx: PX, cy: Y, r: 7, class: sgn > 0 ? 'bxa' : sgn < 0 ? 'bxb' : 'bxs' }));
      g.append(txt(CX - W / 2, Y - 22, t('hikui'), 's g'), txt(CX + W / 2, Y - 22, t('takai'), 'e s g'));
      g.append(txt(20, 124, t('r_zure2') + ' ' + (sgn > 0 ? '+' : '') + f.toFixed(0) + 'Hz', 's ' + (sgn ? 'ac' : 'r')));
      g.append(txt(20, 150, t('d_' + k), 's g'), txt(20, 172, t('d_kumi'), 's g'), txt(20, 192, t('memo3'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('r_zure2'), (sgn > 0 ? '+' : '') + f.toFixed(0) + 'Hz', sgn ? 'ac' : 'r')),
        msg(t('s3_' + k)));
      view.dataset.v = [k, f.toFixed(0)].join(); if (!u) return;
      if (k === 'too') api.done(0); if (k === 'yoko') api.done(1);
    }
    draw();
  });
})();
