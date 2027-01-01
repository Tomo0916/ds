/* 講座「押した1回を、1回にする」 */
(() => {
  const { add, h, s, svg, txt, box, line, path, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  const HA = (len, kai) => { // 跳ねの波形：0.1ms きざみで 0/1 の列
    const r = rng(11), N = 400, a = new Array(N).fill(0);
    const edges = [];
    for (let i = 0; i < kai * 2; i++) edges.push(2 + r() * len * 10);
    edges.sort((x, y) => x - y);
    let v = 0, e = 0;
    for (let i = 0; i < N; i++) { while (e < edges.length && i >= edges[e]) { v ^= 1; e++; } a[i] = i < 2 ? 0 : (e >= edges.length ? 1 : v); }
    return a;
  };

  add('bounce', (el, t, api) => {
    let len = 6, kai = 3, u = 0; const view = h('div');
    el.append(slider(t('len'), 0, 20, 2, 6, v => v + ' ms', v => { len = +v; u = 1; draw(); }).el,
      slider(t('kai'), 0, 6, 1, 3, v => v + t('kaime'), v => { kai = +v; u = 1; draw(); }).el, view);
    function draw() {
      const a = HA(len, kai);
      let cnt = 0;
      for (let i = 1; i < a.length; i++) if (a[i] && !a[i - 1]) cnt++;
      const g = svg(480, 180, { 'data-fit': 1, 'aria-label': t('aria') });
      const X = i => 30 + i / a.length * 420, Y = v => v ? 60 : 110;
      let d = 'M' + X(0) + ' ' + Y(0);
      for (let i = 1; i < a.length; i++) { if (a[i] !== a[i - 1]) d += 'L' + X(i).toFixed(1) + ' ' + Y(a[i - 1]); d += 'L' + X(i).toFixed(1) + ' ' + Y(a[i]); }
      g.append(txt(20, 26, t('jiku'), 's'), txt(14, 64, '1', 's g'), txt(14, 114, '0', 's g'),
        path(d, 'lna', { style: 'fill:none;stroke-width:2.2' }),
        line(30, 134, 450, 134, 'ln'), txt(30, 150, '0 ms', 's g'), txt(450, 150, '40 ms', 'e s g'),
        txt(20, 172, t('kazoeta') + '：' + cnt + t('kaime') + '（' + t('oshita') + '）', 's' + (cnt > 1 ? ' r' : ' ac')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('len'), len + ' ms'), rd(t('kazoeta'), cnt + t('kaime'), cnt > 1 ? 'bad' : 'ok')),
        msg(t(cnt > 1 ? 's_ooi' : len === 0 || kai === 0 ? 's_nashi' : 's_ichi')));
      view.dataset.v = [len, kai, cnt].join(); if (!u) return;
      if (cnt >= 3) api.done(0); if (cnt === 1) api.done(1);
    }
    draw();
  });

  add('hyst', (el, t, api) => {
    let hb = 0, noise = 30, u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['0', t('ichidan')], ['1', t('nidan')]], '0', v => { hb = +v; u = 1; draw(); }).el),
      slider(t('noise'), 0, 60, 10, 30, v => v + ' %', v => { noise = +v; u = 1; draw(); }).el, view);
    function draw() {
      const r = rng(5), N = 200, sig = [], out = [];
      let o = 0;
      for (let i = 0; i < N; i++) {
        const base = i < 70 ? .1 : i < 130 ? .1 + (i - 70) / 60 * .8 : .9;
        const v = Math.max(0, Math.min(1, base + (r() - .5) * noise / 100));
        sig.push(v);
        if (hb) { if (v > .65) o = 1; else if (v < .35) o = 0; } else o = v > .5 ? 1 : 0;
        out.push(o);
      }
      let han = 0;
      for (let i = 1; i < N; i++) if (out[i] !== out[i - 1]) han++;
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria') });
      const X = i => 30 + i / N * 420, Y = v => 110 - v * 70;
      let d = '', e = '';
      sig.forEach((v, i) => { d += (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1); });
      out.forEach((v, i) => { e += (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + (v ? 150 : 180); });
      g.append(txt(20, 24, t('jiku2'), 's'), path(d, 'lnb', { style: 'fill:none;stroke-width:1.4' }));
      if (hb) g.append(line(30, Y(.65), 450, Y(.65), 'dash'), line(30, Y(.35), 450, Y(.35), 'dash'), txt(454, Y(.65) + 4, t('ue'), 'e s g'), txt(454, Y(.35) + 4, t('shita'), 'e s g'));
      else g.append(line(30, Y(.5), 450, Y(.5), 'dash'), txt(454, Y(.5) + 4, t('shikii'), 'e s g'));
      g.append(path(e, 'lna', { style: 'fill:none;stroke-width:2.4' }), txt(20, 168, t('deru'), 's'),
        txt(20, 198, t('hanten') + '：' + han + t('kaime') + (han > 1 ? '　' + t('chatter') : ''), 's' + (han > 1 ? ' r' : ' ac')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('hanten'), han + t('kaime'), han > 1 ? 'bad' : 'ok'), rd(t('shikiikazu'), hb ? '2' : '1')),
        msg(t(hb ? (han > 1 ? 's_h_ooi' : 's_h_yoi') : han > 1 ? 's_i_ooi' : 's_i_yoi')));
      view.dataset.v = [hb, noise, han].join(); if (!u) return;
      if (!hb && han > 1) api.done(0); if (hb && han === 1) api.done(1);
    }
    draw();
  });

  add('matsu', (el, t, api) => {
    const B = [['heikin', 1.6], ['saidai', 6.2], ['reigai', 11.3], ['hazure', 157]];
    let machi = 5, renda = 4, u = 0; const view = h('div');
    el.append(slider(t('machi'), 1, 120, 1, 5, v => v + ' ms', v => { machi = +v; u = 1; draw(); }).el,
      slider(t('renda'), 2, 12, 1, 4, v => v + t('kaibyou'), v => { renda = +v; u = 1; draw(); }).el, view);
    function draw() {
      const kankaku = 1000 / renda / 2;
      const torikoboshi = machi > kankaku;
      const fusegeru = B.filter(([, ms]) => machi >= ms).length;
      const osoi = machi >= 100;
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 24, t('jiku3'), 's'));
      B.forEach(([k, ms], i) => { const y = 38 + i * 28, ok = machi >= ms;
        g.append(txt(24, y + 16, t(k) + '（' + ms + ' ms）', 's'),
          box(300, y, 40, 22, ok ? 'bxg' : 'bxr', 4), txt(320, y + 16, ok ? '○' : '×', 'm s' + (ok ? ' ac' : ' r'))); });
      g.append(txt(20, 168, t('renda2') + '：' + kankaku.toFixed(0) + ' ms　' + t(torikoboshi ? 'nukeru' : 'hirou'), 's' + (torikoboshi ? ' r' : ' ac')),
        txt(20, 192, t(osoi ? 'osoi' : 'sokuza'), 's' + (osoi ? ' r' : ' g')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('machi'), machi + ' ms'), rd(t('fusegu'), fusegeru + ' / 4', fusegeru >= 3 ? 'ok' : 'bad'), rd(t('renda2'), t(torikoboshi ? 'nukeru' : 'hirou'), torikoboshi ? 'bad' : 'ok')),
        msg(t(machi < 5 ? 's_mijikai' : torikoboshi ? 's_nagasugi' : osoi ? 's_osoi' : 's_yoi')));
      view.dataset.v = [machi, renda, fusegeru, torikoboshi ? 1 : 0].join(); if (!u) return;
      if (torikoboshi) api.done(0); if (machi >= 20 && !torikoboshi) api.done(1);
    }
    draw();
  });
})();
