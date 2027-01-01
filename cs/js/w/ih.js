/* 技術紹介「鍋そのものを、発熱させる」 */
(() => {
  const { add, h, s, svg, txt, box, line, path, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('eddyheat', (el, t, api) => {
    const Z = { tetsu: [1.0e-7, 500], sus: [6.0e-7, 500], alu: [2.7e-8, 1], dou: [1.7e-8, 1] };
    let zai = 'tetsu', khz = 25, u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['tetsu', t('tetsu')], ['sus', t('sus')], ['alu', t('alu')], ['dou', t('dou')]], 'tetsu', v => { zai = v; u = 1; draw(); }).el),
      slider(t('shuuha'), 20, 90, 5, 25, v => v + ' kHz', v => { khz = +v; u = 1; draw(); }).el, view);
    function draw() {
      const [rho, mur] = Z[zai], f = khz * 1000, MU0 = 4 * Math.PI * 1e-7;
      const d = Math.sqrt(rho / (Math.PI * f * MU0 * mur)) * 1000, Rs = rho / (d / 1000) * 1000;
      const tetsu = Math.sqrt(1.0e-7 / (Math.PI * f * MU0 * 500)) * 1000;
      const RsT = 1.0e-7 / (tetsu / 1000) * 1000, hiritsu = Rs / RsT;
      const g = svg(480, 236, { 'data-fit': 1, 'aria-label': t('aria') });
      const Y = 70, H = 90, D = Math.min(H, Math.max(2, d * 110));
      g.append(txt(20, 30, t('nabesoko'), 's'), box(60, Y, 300, H, 'bxs', 0),
        box(60, Y, 300, D, 'bxa', 0), txt(370, Y + 14, t('denryuu'), 's ac'),
        txt(370, Y + D + 14, d.toFixed(2) + ' mm', 's ac'),
        line(366, Y, 366, Y + D, 'arr'),
        txt(20, Y + H + 34, t('fukasa') + '：' + d.toFixed(2) + ' mm', 's'),
        txt(20, Y + H + 58, t('teikou') + '：' + Rs.toFixed(2) + ' mΩ', 's ac'),
        txt(20, 228, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('fukasa'), d.toFixed(2) + ' mm'), rd(t('teikou'), Rs.toFixed(2) + ' mΩ', hiritsu < 0.2 ? 'bad' : 'ok'), rd(t('hiritsu'), hiritsu >= 1 ? '×' + hiritsu.toFixed(1) : '×' + hiritsu.toFixed(2), hiritsu < 0.2 ? 'bad' : 'ok')),
        msg(t(mur === 1 ? 's_hijisei' : khz >= 60 ? 's_takai' : 's_jisei')));
      view.dataset.v = [zai, khz, d.toFixed(2)].join(); if (!u) return;
      if (mur === 1) api.done(0); if (zai === 'tetsu' && khz >= 60) api.done(1);
    }
    draw();
  });

  add('potcheck', (el, t, api) => {
    const N = { ok: [1, 0], chiisai: [0.35, 0], zure: [0.7, 1], kara: [0.02, 0], spoon: [0.06, 0] };
    let n = 'ok', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['ok', t('ok')], ['chiisai', t('chiisai')], ['zure', t('zure')], ['spoon', t('spoon')], ['kara', t('kara')]], 'ok', v => { n = v; u = 1; draw(); }).el), view);
    function draw() {
      const [fuka, more] = N[n], ugoku = fuka >= 0.3;
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria') });
      const cx = n === 'zure' ? 300 : 240, w = n === 'chiisai' ? 70 : n === 'spoon' ? 30 : 180;
      g.append(txt(20, 26, t('ue'), 's'), box(120, 74, 240, 14, 'bxs', 3), txt(370, 86, t('tenban'), 's'),
        txt(240, 66, '', 's'));
      if (n !== 'kara') g.append(box(cx - w / 2, 42, w, 28, ugoku ? 'bxa' : 'bxk', 4), txt(cx, 62, t(n === 'spoon' ? 'spoon' : 'nabe'), 'm s' + (ugoku ? '' : ' g')));
      for (let i = 0; i < 5; i++) g.append(line(160 + i * 40, 92, 160 + i * 40, 104, 'arr'));
      g.append(box(140, 106, 200, 16, 'bxb', 3), txt(240, 118, t('coil'), 'm s'),
        txt(20, 146, t('fukaritsu') + '：' + Math.round(fuka * 100) + '%', 's' + (ugoku ? ' ac' : ' r')),
        txt(20, 170, t(ugoku ? (more ? 'z_zure' : 'z_ugoku') : 'z_tomaru'), 's' + (ugoku ? '' : ' r')),
        txt(20, 194, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('fukaritsu'), Math.round(fuka * 100) + '%', ugoku ? 'ok' : 'bad'), rd(t('kekka'), t(ugoku ? 'kanetsu' : 'teishi'), ugoku ? 'ok' : 'bad'), rd(t('moreba'), t(more ? 'ooi' : 'sukunai'), more ? 'bad' : 'ok')),
        msg(t('s_' + n)));
      view.dataset.v = [n, fuka].join(); if (!u) return;
      if (!ugoku) api.done(0); if (n === 'zure') api.done(1);
    }
    draw();
  });

  add('lowpower', (el, t, api) => {
    let houhou = 'kan', wari = 30, u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['kan', t('kan')], ['ren', t('ren')]], 'kan', v => { houhou = v; u = 1; draw(); }).el),
      slider(t('shutsuryoku'), 10, 100, 10, 30, v => v + '%', v => { wari = +v; u = 1; draw(); }).el, view);
    function draw() {
      const kan = houhou === 'kan', T = 16, P = 8, on = Math.max(1, Math.round(P * wari / 100));
      const g = svg(480, 212, { 'data-fit': 1, 'aria-label': t('aria') });
      const X = i => 40 + i * 26, Y0 = 80;
      let d = '', temp = 50, hi = -99, lo = 999;
      for (let i = 0; i < T; i++) {
        const ireru = kan ? (i % P) < on : true, netsu = kan ? (ireru ? 2.6 : 0) : wari / 100 * 2.6;
        temp += netsu - (temp - 50) * 0.18;
        if (i >= 8) { hi = Math.max(hi, temp); lo = Math.min(lo, temp); }
        d += (i ? 'L' : 'M') + X(i) + ' ' + (Y0 + 60 - (temp - 50) * 3.4);
        g.append(box(X(i) - 9, 30, 18, 14, ireru ? 'bxa' : 'bxk', 2));
      }
      const haba = Math.round((hi - lo) * 10) / 10;
      g.append(txt(20, 24, t('denryuu2'), 's'), path(d, 'lna', { style: 'fill:none;stroke-width:2.6' }),
        txt(20, 160, t('nabeondo'), 's'),
        txt(20, 182, t('hure') + '：' + (kan ? haba.toFixed(1) : '0.0') + ' ' + t('do'), 's' + (kan && haba > 3 ? ' r' : ' ac')),
        txt(260, 182, t('heikin') + '：' + t('onaji'), 's'),
        txt(20, 200, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('houhou'), t(houhou)), rd(t('shutsuryoku'), wari + '%'), rd(t('hure'), (kan ? haba.toFixed(1) : '0.0') + t('do'), kan && haba > 3 ? 'bad' : 'ok')),
        msg(t(!kan ? 's_ren' : wari <= 20 ? 's_yowai' : 's_kan')));
      view.dataset.v = [houhou, wari, haba.toFixed(1)].join(); if (!u) return;
      if (kan && wari <= 20) api.done(0); if (!kan) api.done(1);
    }
    draw();
  });
})();
