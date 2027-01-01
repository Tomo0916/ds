/* 講座「どこで切れているかを、調べる」 */
(() => {
  const { add, h, s, svg, txt, box, line, arrow, btn, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);
  const HOP = ['r1', 'r2', 'r3', 'r4', 'r5'];

  add('nobasu', (el, t, api) => {
    let ttl = 0, u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, btn(t('susumu'), () => { if (ttl < 6) { ttl++; u = 1; draw(); } }, 'p'), btn(t('saigo'), () => { ttl = 6; u = 1; draw(); }), btn(t('hajime'), () => { ttl = 0; u = 1; draw(); })), view);
    function draw() {
      const g = svg(480, 210, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 20, t('jiku'), 's'));
      const xs = [24, 90, 156, 222, 288, 354, 420];
      xs.forEach((x, i) => { const tsuu = ttl > i, cl = i === 0 ? 'bxk' : i === 6 ? 'bxb' : tsuu ? 'bxs' : 'bx';
        g.append(box(x - 20, 36, 40, 26, ttl === i + 1 && i < 6 ? 'bxa' : cl, 4), txt(x, 53, i === 0 ? t('jibun') : i === 6 ? t('aite') : 'R' + i, 'm s')); });
      for (let i = 0; i < 6; i++) g.append(line(xs[i] + 20, 49, xs[i + 1] - 20, 49, ttl > i ? 'lna' : 'ln'));
      g.append(txt(20, 84, t('ttl') + '：' + (ttl || '-'), 's' + (ttl ? ' ac' : ' g')));
      const res = [];
      for (let i = 1; i <= Math.min(ttl, 6); i++) res.push(i === 3 ? '*' : i === 6 ? t('aite') + '（' + t('touchaku') + '）' : 'R' + i + '（' + t('jumyou') + '）');
      res.forEach((r, i) => g.append(txt(28, 106 + i * 17, (i + 1) + '　' + r, 's' + (r === '*' ? ' g' : ''))));
      if (!ttl) g.append(txt(28, 112, t('mada'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('ttl'), String(ttl || 0)), rd(t('wakatta'), res.filter(r => r !== '*').length + t('ko'))),
        msg(t(ttl === 0 ? 's0' : ttl < 3 ? 's1' : ttl === 3 ? 's3' : ttl < 6 ? 's4' : 's6')));
      view.dataset.v = [ttl, res.length].join(); if (!u) return;
      if (ttl >= 3) api.done(0); if (ttl >= 6) api.done(1);
    }
    draw();
  });

  add('haneru', (el, t, api) => {
    const KUKAN = [2, 3, 5, 4, 3, 4];
    let mode = 'ato', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['ato', t('m_ato')], ['hontou', t('m_hontou')], ['nashi', t('m_nashi')]], 'ato', v => { mode = v; u = 1; draw(); }).el), view);
    function draw() {
      const val = []; let r = 0;
      KUKAN.forEach((k, i) => { r += (mode === 'hontou' && i >= 2 ? k + 40 : k) * 2;
        val.push(mode === 'ato' && i === 2 ? r + 58 : mode === 'nashi' && i === 2 ? null : r); });
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 20, t('jiku2'), 's'));
      val.forEach((v, i) => { const y = 32 + i * 26;
        g.append(txt(24, y + 15, (i + 1), 's g'),
          v === null ? txt(46, y + 15, '*', 's g') : box(46, y + 2, Math.max(3, v * 1.6), 16, (mode === 'ato' && i === 2) ? 'bxa' : (mode === 'hontou' && i >= 2) ? 'bxr' : 'bxg', 3),
          txt(v === null ? 70 : 52 + Math.max(3, (v || 0) * 1.6), y + 15, v === null ? t('henjinashi') : v + ' ms', 's'));
      });
      g.append(txt(20, 194, t('h_' + mode), 's' + (mode === 'hontou' ? ' r' : mode === 'ato' ? ' ac' : ' g')));
      const hantei = t('k_' + mode);
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('katachi'), t('m_' + mode)), rd(t('hantei'), hantei, mode === 'hontou' ? 'bad' : 'ok')),
        msg(t('s_' + mode)));
      view.dataset.v = [mode, val.join('/')].join(); if (!u) return;
      if (mode === 'ato') api.done(0); if (mode === 'hontou') api.done(1);
    }
    draw();
  });

  add('doko', (el, t, api) => {
    const ST = [['sen', [0, 0, 0]], ['dns', [0, 1, 1]], ['ping', [1, 0, 1]], ['app', [1, 1, 0]], ['ok', [1, 1, 1]]];
    let si = 0, u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick(ST.map(([k]) => [k, t('st_' + k)]), 'sen', v => { si = ST.findIndex(x => x[0] === v); u = 1; draw(); }).el), view);
    function draw() {
      const [key, r] = ST[si], TEST = ['t_name', 't_ping', 't_port'];
      const g = svg(480, 180, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 22, t('jiku3'), 's'));
      TEST.forEach((k, i) => { const y = 36 + i * 34;
        g.append(txt(28, y + 17, t(k), 's'), box(230, y, 70, 24, r[i] ? 'bxg' : 'bxr', 4), txt(265, y + 17, t(r[i] ? 'ok' : 'ng'), 'm s'),
          txt(316, y + 17, t(r[i] ? 'tooru' : 'tooranai'), 's g')); });
      g.append(txt(20, 172, t('d_' + key), 's' + (key === 'ok' ? ' ac' : ' r')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('jitai'), t('st_' + key)), rd(t('doko2'), t('d2_' + key), key === 'ok' ? 'ok' : 'bad')),
        msg(t('s_' + key)));
      view.dataset.v = [key, r.join('')].join(); if (!u) return;
      if (key === 'ping') api.done(0); if (key === 'dns') api.done(1);
    }
    draw();
  });
})();
