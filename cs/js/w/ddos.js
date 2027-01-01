/* 技術紹介「少ない手で、大きな波を起こす」 */
(() => {
  const { add, h, s, svg, txt, box, line, slider, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);
  const tani = m => m >= 1e6 ? (m / 1e6).toFixed(1) + ' Tbps' : m >= 1000 ? (m / 1000).toFixed(1) + ' Gbps' : m.toFixed(0) + ' Mbps';

  add('zoufuku', (el, t, api) => {
    const S = { dns: 28, ssdp: 30.8, chargen: 358.8, ntp: 556.9, memcached: 51000 };
    let k = 'dns', mbps = 10, u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick(Object.keys(S).map(x => [x, t('s_' + x)]), 'dns', v => { k = v; u = 1; draw(); }).el),
      slider(t('kaisen'), 1, 100, 1, 10, v => v + ' Mbps', v => { mbps = +v; u = 1; draw(); }).el, view);
    function draw() {
      const out = mbps * S[k], ookii = out >= 10000;
      const g = svg(480, 170, { 'data-fit': 1, 'aria-label': t('aria') });
      const w = v => Math.max(3, Math.min(380, Math.log10(Math.max(1, v)) / 7 * 380));
      g.append(txt(20, 20, t('jiku'), 's'),
        txt(28, 50, t('okuru'), 's'), box(120, 36, w(mbps), 20, 'bxb', 3), txt(126 + w(mbps), 50, mbps + ' Mbps', 's'),
        txt(28, 94, t('bairitsu') + '：' + S[k] + t('bai'), 's ac'),
        txt(28, 134, t('todoku'), 's'), box(120, 120, w(out), 20, ookii ? 'bxr' : 'bxa', 3), txt(126 + w(out), 134, tani(out), 's' + (ookii ? ' r' : '')),
        txt(28, 164, t(ookii ? 'h_ooi' : 'h_futsuu'), 's' + (ookii ? ' r' : ' g')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('bairitsu'), S[k] + t('bai')), rd(t('todoku'), tani(out), ookii ? 'bad' : '')),
        msg(t(k === 'memcached' ? 'm_memcached' : k === 'ntp' ? 'm_ntp' : 'm_futsuu')));
      view.dataset.v = [k, mbps, Math.round(out)].join(); if (!u) return;
      if (k === 'memcached') api.done(0); if (out >= 1000 && k !== 'memcached') api.done(1);
    }
    draw();
  });

  add('nisemono', (el, t, api) => {
    let p = 'udp', st = 0, u = 0; const MAX = 3; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['udp', t('p_udp')], ['tcp', t('p_tcp')]], 'udp', v => { p = v; st = 0; u = 1; draw(); }).el,
      btn(t('susumu'), () => { if (st < MAX) { st++; u = 1; draw(); } }, 'p'), btn(t('saigo'), () => { st = MAX; u = 1; draw(); }), btn(t('hajime'), () => { st = 0; u = 1; draw(); })), view);
    function draw() {
      const todoku = p === 'udp' && st >= 3;
      const g = svg(480, 180, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 20, t('jiku2'), 's'));
      [[t('kougeki'), 70], [t('fumidai'), 240], [t('higai'), 410]].forEach(([nm, x]) => {
        g.append(box(x - 58, 34, 116, 26, nm === t('higai') && todoku ? 'bxr' : 'bx', 4), txt(x, 52, nm, 'm s')); });
      if (st >= 1) g.append(line(128, 47, 178, 47, 'lna'), txt(153, 32, t('youkyuu'), 'm s ac'));
      if (st >= 2) { if (p === 'udp') g.append(line(298, 47, 348, 47, 'lnr'), txt(323, 32, t('henji'), 'm s r'));
        else g.append(line(298, 47, 348, 47, 'lna'), txt(323, 32, t('akushu'), 'm s ac')); }
      if (st >= 3 && p === 'tcp') g.append(txt(323, 76, t('kaeranai'), 'm s g'));
      const LOG = [t('l0'), t('l1'), p === 'udp' ? t('l2udp') : t('l2tcp'), p === 'udp' ? t('l3udp') : t('l3tcp')];
      for (let i = 1; i <= st; i++) g.append(txt(28, 94 + i * 20, i + '　' + LOG[i], 's' + (i === st ? '' : ' g')));
      if (!st) g.append(txt(28, 114, LOG[0], 's g'));
      g.append(txt(28, 178, t(st < MAX ? 'h_tochuu' : p === 'udp' ? 'h_udp' : 'h_tcp'), 's' + (todoku ? ' r' : ' g')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kata'), t('p_' + p)), rd(t('kekka'), st < MAX ? '-' : t(todoku ? 'todoita' : 'todokanai'), st < MAX ? '' : todoku ? 'bad' : 'ok')),
        msg(t(st === 0 ? 'q0' : st < MAX ? 'q_tochuu' : 'q_' + p)));
      view.dataset.v = [p, st, todoku].join(); if (!u) return;
      if (p === 'udp' && st >= MAX) api.done(0); if (p === 'tcp' && st >= MAX) api.done(1);
    }
    draw();
  });

  add('fusegu', (el, t, api) => {
    const M = ['deguchi', 'tojiru', 'bunsan'];
    let k = 'deguchi', wariai = 50, u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick(M.map(x => [x, t('m_' + x)]), 'deguchi', v => { k = v; u = 1; draw(); }).el),
      slider(t('wariai'), 0, 100, 10, 50, v => v + '%', v => { wariai = +v; u = 1; draw(); }).el, view);
    function draw() {
      const kouka = k === 'deguchi' ? wariai : k === 'tojiru' ? wariai : 100;
      const jibun = k === 'bunsan';
      const g = svg(480, 180, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 20, t('jiku3'), 's'),
        txt(28, 52, t('yarikata') + '：' + t('m_' + k), 's'),
        txt(28, 84, t('dare') + '：' + t('d_' + k), 's' + (jibun ? ' ac' : ' r')),
        txt(28, 116, t('kouka') + '：' + kouka + '%', 's'),
        box(28, 124, Math.max(3, kouka / 100 * 400), 20, kouka >= 100 ? 'bxg' : 'bxa', 3),
        txt(28, 168, t('h_' + k), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('dare'), t('d_' + k), jibun ? 'ok' : 'bad'), rd(t('kouka'), kouka + '%', kouka >= 100 ? 'ok' : '')),
        msg(t('f_' + k)));
      view.dataset.v = [k, wariai, kouka].join(); if (!u) return;
      if (k === 'deguchi') api.done(0); if (k === 'bunsan') api.done(1);
    }
    draw();
  });
})();
