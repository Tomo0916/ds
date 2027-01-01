/* 講座「問いと、見出しと、中身」 */
(() => {
  const { add, h, svg, txt, box, line, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);
  const soft = a => { const m = Math.max(...a), e = a.map(x => Math.exp(x - m)), s = e.reduce((p, q) => p + q, 0); return e.map(x => x / s); };

  add('naiseki', (el, t, api) => {
    const K = [[0.9, 0.1], [0.1, 0.9], [0.55, 0.55], [0.2, 0.5]], V = [10, 4, 7, 2];
    let deg = 0, u = 0; const view = h('div');
    el.append(slider(t('toi'), 0, 90, 5, 0, v => v + '°', v => { deg = +v; u = 1; draw(); }).el, view);
    function draw() {
      const r = deg * Math.PI / 180, q = [Math.cos(r), Math.sin(r)];
      const sc = K.map(k => (q[0] * k[0] + q[1] * k[1]) * 6), p = soft(sc);
      const top = p.indexOf(Math.max(...p)), out = p.reduce((a, x, i) => a + x * V[i], 0);
      const mk = top <= 1 ? String(top) : 'naka';
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 20, t('jiku'), 's'));
      for (let i = 0; i < 4; i++) {
        const y = 34 + i * 30;
        g.append(txt(20, y + 14, t('w' + i), 's' + (i === top ? ' ac' : ' g')),
          txt(112, y + 14, sc[i].toFixed(1), 's e g'),
          box(122, y, Math.max(3, 230 * p[i]), 18, i === top ? 'bxa' : 'bxs', 3),
          txt(404, y + 14, Math.round(p[i] * 100) + '%', 's e'),
          txt(470, y + 14, t('v') + V[i], 's e g'));
      }
      g.append(txt(20, 172, t('mazeta') + '：' + out.toFixed(1), 's ac'),
        txt(20, 194, t('h_' + mk), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('ichiban'), t('w' + top)), rd(t('mazeta'), out.toFixed(1))),
        msg(t('s_' + mk)));
      view.dataset.v = [deg, top].join(); if (!u) return;
      if (top === 0) api.done(0); if (top === 1) api.done(1);
    }
    draw();
  });

  add('surudoi', (el, t, api) => {
    const D = [4, 16, 64, 256], B = [1.0, 0.7, 0.4, 0.0];
    let di = 0, wari = 1, u = 0; const view = h('div');
    el.append(slider(t('jigen'), 0, 3, 1, 0, v => D[v] + ' ' + t('ko'), v => { di = +v; u = 1; draw(); }).el,
      h('div', { class: 'row' }, pick([[1, t('waru')], [0, t('waranai')]], 1, v => { wari = v; u = 1; draw(); }).el), view);
    function draw() {
      const d = D[di], rt = Math.sqrt(d), raw = B.map(b => b * rt), used = wari ? B.slice() : raw;
      const p = soft(used), mx = Math.max(...p), mn = Math.min(...p), togaru = mx > 0.9;
      const g = svg(480, 192, { 'data-fit': 1, 'aria-label': t('aria2') });
      g.append(txt(20, 20, t('jiku2'), 's'));
      for (let i = 0; i < 4; i++) {
        const y = 34 + i * 28;
        g.append(txt(20, y + 13, t('k' + i), 's g'), txt(152, y + 13, used[i].toFixed(1), 's e g'),
          box(162, y, Math.max(3, 228 * p[i]), 17, i === 0 ? (togaru ? 'bxr' : 'bxa') : 'bxs', 3),
          txt(470, y + 13, (p[i] * 100).toFixed(1) + '%', 's e'));
      }
      g.append(txt(20, 166, t('saisho') + '：' + (mn * 100).toFixed(2) + '%', 's' + (togaru ? ' r' : ' ac')),
        txt(20, 188, t(togaru ? 'h_togaru' : 'h_nadaraka'), 's' + (togaru ? ' r' : ' g')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('ichiban2'), (mx * 100).toFixed(1) + '%', togaru ? 'bad' : 'ok'), rd(t('saisho'), (mn * 100).toFixed(2) + '%')),
        msg(t(togaru ? 's2_togaru' : wari ? 's2_waru' : 's2_chiisai')));
      view.dataset.v = [d, wari, togaru].join(); if (!u) return;
      if (togaru) api.done(0); if (wari && d >= 64) api.done(1);
    }
    draw();
  });

  add('nijou', (el, t, api) => {
    const DM = 512;
    let k = 3, u = 0; const view = h('div');
    el.append(slider(t('nagasa'), 3, 11, 1, 3, v => (1 << v) + ' ' + t('go'), v => { k = +v; u = 1; draw(); }).el, view);
    function draw() {
      const n = 1 << k, kumi = n * n, att = n * n * DM, rec = n * DM * DM, hi = att / rec;
      const takai = att > rec;
      const fm = v => v < 1e4 ? v.toLocaleString() : v < 1e8 ? (v / 1e4).toFixed(1) + ' 万' : v < 1e12 ? (v / 1e8).toFixed(1) + ' 億' : (v / 1e12).toFixed(1) + ' 兆';
      const g = svg(480, 212, { 'data-fit': 1, 'aria-label': t('aria3') });
      g.append(txt(20, 20, t('jiku3'), 's'));
      const mx = Math.max(att, rec);
      [[t('jiko'), att, takai ? 'bxr' : 'bxa'], [t('kurikaeshi'), rec, 'bxb']].forEach((r, i) => {
        const y = 38 + i * 34;
        g.append(txt(20, y + 14, r[0], 's g'), box(160, y, Math.max(3, 240 * r[1] / mx), 20, r[2], 3),
          txt(470, y + 14, fm(r[1]), 's e'));
      });
      g.append(txt(20, 126, t('kumiawase') + '：' + kumi.toLocaleString(), 's g'),
        txt(20, 150, t('hiritsu') + '：' + (hi >= 1 ? hi.toFixed(1) + ' 倍' : '1/' + (1 / hi).toFixed(1)), 's' + (takai ? ' r' : ' ac')),
        txt(20, 174, t('keiro'), 's g'), txt(20, 192, t('keiro2'), 's g'),
        txt(20, 210, t(takai ? 'h_takai' : 'h_yasui'), 's' + (takai ? ' r' : ' g')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('nagasa'), n + ' ' + t('go')), rd(t('hiritsu'), hi >= 1 ? hi.toFixed(1) + ' 倍' : '1/' + (1 / hi).toFixed(1), takai ? 'bad' : 'ok')),
        msg(t(takai ? 's3_takai' : 's3_yasui')));
      view.dataset.v = [n, takai].join(); if (!u) return;
      if (takai) api.done(0); else api.done(1);
    }
    draw();
  });
})();
