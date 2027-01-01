/* 講座「お金を、どう持つか」 */
(() => {
  const { add, h, s, svg, txt, box, line, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('ukabu', (el, t, api) => {
    let n = 1000, mode = 'shousuu', u = 0; const view = h('div');
    el.append(slider(t('kaisuu'), 100, 5000, 100, 1000, v => v + t('kai'), v => { n = +v; u = 1; draw(); }).el,
      h('div', { class: 'row' }, pick([['shousuu', t('m_shousuu')], ['seisuu', t('m_seisuu')]], 'shousuu', v => { mode = v; u = 1; draw(); }).el), view);
    function draw() {
      let f = 0; for (let i = 0; i < n; i++) f += 0.01;
      const seikai = n / 100, atai = mode === 'shousuu' ? f : n / 100;
      const ok = atai === seikai;
      const sp = x => { const [a, b] = x.toFixed(16).split('.'); return [a, b]; };
      const [ia, da] = sp(seikai), [ib, db] = sp(atai);
      const w = Math.max(ia.length, ib.length);
      const A = ia.padStart(w) + '.' + da, B = ib.padStart(w) + '.' + db;
      let diff = -1; for (let i = 0; i < A.length; i++) if (A[i] !== B[i]) { diff = i; break; }
      const X0 = 150, CW = 9;
      const g = svg(480, 196, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 20, t('jiku'), 's'));
      const row = (y, lab, str, markFrom) => {
        g.append(txt(20, y, lab, 's g'));
        for (let i = 0; i < str.length; i++) {
          if (str[i] === ' ') continue;
          g.append(txt(X0 + i * CW, y, str[i], 's' + (markFrom >= 0 && i >= markFrom ? ' r' : '')));
        }
      };
      row(54, t('tadashii'), A, -1);
      row(80, t('keisan'), B, diff);
      if (diff >= 0) {
        g.append(txt(X0 + diff * CW, 100, '▲', 's r'), txt(X0 + diff * CW + 12, 102, t('koko'), 's r'));
      }
      g.append(txt(20, 136, t('hitoshii') + '：' + t(ok ? 'hai' : 'iie'), 's' + (ok ? ' ac' : ' r')),
        txt(20, 162, t('tani') + '：' + (ok ? '0' : Math.abs(atai - seikai).toExponential(1)) + t('en'), 's g'),
        txt(20, 188, t(ok ? 'h_seisuu' : 'h_shousuu'), 's' + (ok ? ' g' : ' r')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('motikata'), t('m_' + mode)), rd(t('hitoshii'), t(ok ? 'hai' : 'iie'), ok ? 'ok' : 'bad')),
        msg(t(ok ? 's_seisuu' : 's_shousuu')));
      view.dataset.v = [n, mode, ok].join(); if (!u) return;
      if (!ok) api.done(0); if (ok) api.done(1);
    }
    draw();
  });

  add('marume', (el, t, api) => {
    const M = ['sute', 'age', 'shisha', 'guusuu'];
    let k = 'shisha', n = 1000, u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick(M.map(x => [x, t('r_' + x)]), 'shisha', v => { k = v; u = 1; draw(); }).el),
      slider(t('kensuu'), 100, 2000, 100, 1000, v => v + t('ken'), v => { n = +v; u = 1; draw(); }).el, view);
    function draw() {
      const per = x => x === 'sute' ? -0.5 : x === 'age' ? 0.5 : x === 'shisha' ? 0.5 : 0;
      const zure = per(k) * n, katayoru = Math.abs(zure) > 0;
      const g = svg(480, 206, { 'data-fit': 1, 'aria-label': t('aria') });
      const W = 140, X = 280;
      g.append(txt(20, 20, t('jiku2'), 's'), line(X, 30, X, 126, 'lns'), txt(X, 140, '0', 'm s g'));
      M.forEach((x, i) => {
        const y = 34 + i * 23, z = per(x) * n, px = Math.min(W, Math.abs(z) / 1000 * W);
        g.append(txt(20, y + 13, t('r_' + x), 's' + (x === k ? ' ac' : ' g')));
        if (px > 0) g.append(box(z >= 0 ? X : X - px, y, px, 17, x === k ? 'bxa' : 'bxs', 3));
        else g.append(box(X - 2, y, 4, 17, x === k ? 'bxg' : 'bxs', 2));
        g.append(txt(470, y + 13, (z > 0 ? '+' : '') + z.toFixed(0), 's e' + (x === k ? '' : ' g')));
      });
      g.append(txt(20, 164, t('zure') + '：' + (zure >= 0 ? '+' : '') + zure.toFixed(0) + t('en'), 's' + (katayoru ? ' r' : ' ac')),
        txt(20, 186, t('h_' + k), 's g'), txt(20, 202, t('onaji'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('marumekata'), t('r_' + k)), rd(t('zure'), (zure >= 0 ? '+' : '') + zure.toFixed(0) + t('en'), katayoru ? 'bad' : 'ok')),
        msg(t('s_' + k)));
      view.dataset.v = [k, n, zure].join(); if (!u) return;
      if (k === 'shisha') api.done(0); if (k === 'guusuu') api.done(1);
    }
    draw();
  });

  add('wakeru', (el, t, api) => {
    let kin = 10000, nin = 3, how = 'sute', u = 0; const view = h('div');
    el.append(slider(t('kingaku'), 1000, 20000, 100, 10000, v => v.toLocaleString() + t('en'), v => { kin = +v; u = 1; draw(); }).el,
      slider(t('ninzu'), 2, 9, 1, 3, v => v + t('nin'), v => { nin = +v; u = 1; draw(); }).el,
      h('div', { class: 'row' }, pick([['sute', t('w_sute')], ['age', t('w_age')], ['kubaru', t('w_kubaru')]], 'sute', v => { how = v; u = 1; draw(); }).el), view);
    function draw() {
      const base = Math.floor(kin / nin), amari = kin - base * nin;
      const each = [];
      for (let i = 0; i < nin; i++) each.push(how === 'sute' ? base : how === 'age' ? Math.ceil(kin / nin) : base + (i < amari ? 1 : 0));
      const goukei = each.reduce((a, b) => a + b, 0), sa = goukei - kin;
      const g = svg(480, 186, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 20, t('jiku3'), 's'));
      each.forEach((v, i) => { const x = 28 + i * (420 / nin), w = 420 / nin - 6;
        g.append(box(x, 40, w, 30, v > base ? 'bxa' : 'bxs', 3), txt(x + w / 2, 60, v.toLocaleString(), 'm s')); });
      g.append(txt(28, 96, t('goukei') + '：' + goukei.toLocaleString() + t('en'), 's'),
        txt(28, 122, t('sa') + '：' + (sa > 0 ? '+' : '') + sa + t('en'), 's' + (sa === 0 ? ' ac' : ' r')),
        txt(28, 150, t(sa === 0 ? 'h_pittari' : sa > 0 ? 'h_ooi' : 'h_tarinai'), 's' + (sa === 0 ? ' g' : ' r')),
        txt(28, 172, t('amari') + '：' + amari + t('en'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('hitori'), base.toLocaleString() + t('en')), rd(t('sa'), (sa > 0 ? '+' : '') + sa + t('en'), sa === 0 ? 'ok' : 'bad')),
        msg(t('w_s_' + how)));
      view.dataset.v = [kin, nin, how, sa].join(); if (!u) return;
      if (how !== 'kubaru' && sa !== 0) api.done(0); if (how === 'kubaru') api.done(1);
    }
    draw();
  });
})();
