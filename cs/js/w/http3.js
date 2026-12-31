/* 講座「1本の線で、同時に運ぶ」 */
(() => {
  const { add, h, s, svg, txt, box, line, slider, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('multiplex', (el, t, api) => {
    const V = [['v11', 6], ['v2', 99]];
    let i = 0, n = 12, u = 0; const view = h('div'), mita = new Set([0]);
    el.append(h('div', { class: 'row' }, pick(V.map((v, j) => [String(j), t(v[0])]), '0', v => { i = +v; u = 1; mita.add(i); draw(); }).el),
      slider(t('kosuu'), 3, 24, 3, 12, v => v + t('ko'), v => { n = +v; u = 1; draw(); }).el, view);
    function draw() {
      const [na, heiretsu] = V[i], nami = Math.ceil(n / Math.min(heiretsu, n)), ms = nami * 50;
      const g = svg(480, 190, { 'data-fit': 1, 'aria-label': t('aria') });
      const sen = Math.min(heiretsu, n), W = Math.min(60, 420 / sen);
      for (let s2 = 0; s2 < sen; s2++) { const x = 20 + s2 * W;
        for (let w = 0; w < nami; w++) { const idx = w * sen + s2; if (idx >= n) continue;
          g.append(box(x, 40 + w * 26, W - 4, 22, 'bxa'), txt(x + W / 2 - 2, 56 + w * 26, String(idx + 1), 'm s')); } }
      g.append(txt(20, 32, t(na === 'v11' ? 'z11' : 'z2'), 's'),
        txt(20, 150, t('nami') + '：' + nami + t('kai'), 's'), txt(20, 172, t('jikan') + '：' + ms + ' ms', 's' + (ms > 100 ? ' r' : ' ac')),
        txt(20, 188, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('houshiki'), t(na)), rd(t('nami'), nami + t('kai')), rd(t('jikan'), ms + ' ms', ms > 100 ? 'bad' : 'ok')),
        msg(t('s_' + na)));
      view.dataset.v = [na, n, ms].join(); if (!u) return;
      if (i === 1) api.done(0); if (n >= 21) api.done(1);
    }
    draw();
  });

  add('holblock', (el, t, api) => {
    const V = [['tcp', 1], ['quic', 0]];
    let i = 0, u = 0; const view = h('div'), mita = new Set([0]);
    el.append(h('div', { class: 'row' }, pick(V.map((v, j) => [String(j), t(v[0])]), '0', v => { i = +v; u = 1; mita.add(i); draw(); }).el), view);
    function draw() {
      const [na, zenbu] = V[i];
      const g = svg(480, 190, { 'data-fit': 1, 'aria-label': t('aria') });
      for (let s2 = 0; s2 < 3; s2++) { const y = 40 + s2 * 44, tomaru = zenbu || s2 === 1;
        g.append(txt(20, y + 20, t('st') + (s2 + 1), 's'));
        for (let p = 0; p < 6; p++) { const x = 90 + p * 62, ochita = s2 === 1 && p === 2, machi = tomaru && p > 2;
          g.append(box(x, y, 56, 28, ochita ? 'bxr' : machi ? 'bxk' : 'bxa'),
            txt(x + 28, y + 19, ochita ? t('ochita') : machi ? t('machi') : t('todoita'), 'm s' + (ochita ? ' r' : machi ? ' g' : ''))); } }
      g.append(txt(20, 32, t('stream'), 's'), txt(20, 178, t(na === 'tcp' ? 'z_tcp' : 'z_quic'), 's' + (na === 'tcp' ? ' r' : ' g')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('ue'), t(na)), rd(t('tomaru2'), zenbu ? '3' : '1', zenbu ? 'bad' : 'ok'), rd(t('eikyou'), t(zenbu ? 'zenbu' : 'ippon'), zenbu ? 'bad' : 'ok')),
        msg(t('s_' + na)));
      view.dataset.v = [na, zenbu].join(); if (!u) return;
      if (i === 1) api.done(0); if (mita.size >= 2) api.done(1);
    }
    draw();
  });

  add('handshake', (el, t, api) => {
    const V = [['tls12', 3], ['tls13', 2], ['quic', 1], ['zerortt', 0]];
    let i = 0, rtt = 50, u = 0; const view = h('div'), mita = new Set([0]);
    el.append(h('div', { class: 'row' }, pick(V.map((v, j) => [String(j), t(v[0])]), '0', v => { i = +v; u = 1; mita.add(i); draw(); }).el),
      slider(t('kyori'), 10, 200, 10, 50, v => v + ' ms', v => { rtt = +v; u = 1; draw(); }).el, view);
    function draw() {
      const [na, ou] = V[i], ms = ou * rtt;
      const g = svg(480, 206, { 'data-fit': 1, 'aria-label': t('aria') });
      const YB = 52 + ou * 26;
      g.append(line(60, 30, 60, YB, 'lng'), line(420, 30, 420, YB, 'lng'), txt(60, 24, t('anata'), 'm s'), txt(420, 24, t('server'), 'm s'));
      for (let k = 0; k < ou; k++) { const y = 46 + k * 26;
        g.append(line(60, y, 420, y, 'lna', { style: 'stroke-width:2' }), line(420, y + 13, 60, y + 13, 'lnb', { style: 'stroke-width:2' })); }
      g.append(box(60, YB + 6, 360, 22, 'bxg'), txt(240, YB + 22, t('deta'), 'm s g'),
        txt(20, 174, t('oufuku') + '：' + ou + t('kai') + '　' + t('machi') + '：' + ms + ' ms', 's' + (ms > 100 ? ' r' : '')),
        txt(20, 196, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('houshiki'), t(na)), rd(t('oufuku'), ou + t('kai')), rd(t('machi'), ms + ' ms', ms > 100 ? 'bad' : 'ok')),
        msg(t('s_' + na)));
      view.dataset.v = [na, ou, ms].join(); if (!u) return;
      if (i >= 2) api.done(0); if (mita.size >= 4) api.done(1);
    }
    draw();
  });
})();
