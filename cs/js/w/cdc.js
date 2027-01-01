/* 講座「0でも1でもない、短いあいだ」 */
(() => {
  const { add, h, svg, txt, box, line, path, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('mayou', (el, t, api) => {
    const SU = 0.3, HO = 0.1;
    let d = -1.0, u = 0; const view = h('div');
    el.append(slider(t('itsu'), -20, 20, 1, -10, v => (v / 10).toFixed(1) + ' ns', v => { d = v / 10; u = 1; draw(); }).el, view);
    function draw() {
      const inw = d > -SU && d < HO, k = inw ? 'mayou' : d <= -SU ? 'atarashii' : 'furui';
      const g = svg(480, 196, { 'data-fit': 1, 'aria-label': t('aria') });
      const X = 40, W = 400, E = X + W / 2, px = v => E + v * (W / 2) / 2.2;
      g.append(txt(20, 20, t('jiku'), 's'));
      g.append(box(px(-SU), 36, px(HO) - px(-SU), 78, 'bxr', 2));
      g.append(txt(px(-SU / 2 + HO / 2), 30, t('mado'), 'm s r'));
      g.append(line(E, 36, E, 132, 'lna'), txt(E, 148, t('aizu'), 'm s ac'));
      g.append(line(X, 60, X + W, 60, 'lns'), txt(20, 64, t('nyuuryoku'), 's g'));
      g.append(line(px(d), 48, px(d), 72, 'lnb'), txt(px(d), 44, '↓', 'm s'));
      g.append(txt(px(-2.0), 96, t('mae'), 's g'), txt(px(1.2), 96, t('ato'), 's g'));
      g.append(txt(20, 172, t('kekka') + '：' + t('k_' + k), 's' + (inw ? ' r' : ' ac')));
      g.append(txt(20, 192, t('h_' + k), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('itsu'), d.toFixed(1) + ' ns'), rd(t('kekka'), t('k_' + k), inw ? 'bad' : 'ok')),
        msg(t('s_' + k)));
      view.dataset.v = [d, k].join(); if (!u) return;
      if (inw) api.done(0); else api.done(1);
    }
    draw();
  });

  add('nidan', (el, t, api) => {
    const C2 = 0.03, C1 = 20e-12, DLY = 0.9;
    let fc = 600, n = 1, u = 0; const view = h('div');
    el.append(slider(t('shuuhasuu'), 200, 1000, 50, 600, v => v + ' MHz', v => { fc = +v; u = 1; draw(); }).el,
      h('div', { class: 'row' }, pick([[1, t('d1')], [2, t('d2')], [3, t('d3')]], 1, v => { n = v; u = 1; draw(); }).el), view);
    const fmt = s => {
      if (s > 3e17) return t('jijitsujou');
      if (s < 60) return s < 1 ? t('byouika') : Math.round(s) + ' 秒';
      if (s < 3600) return Math.round(s / 60) + ' 分';
      if (s < 86400) return Math.round(s / 3600) + ' 時間';
      if (s < 3.15e7) return Math.round(s / 86400) + ' 日';
      if (s < 3.15e11) return Math.round(s / 3.15e7).toLocaleString() + ' 年';
      return Math.round(s / 3.15e11).toLocaleString() + ' 万年';
    };
    function draw() {
      const T = 1000 / fc, slack = Math.max(0, T - DLY), fd = fc / 20 * 1e6;
      const den = fd * fc * 1e6 * C1, mt = Math.exp(n * slack / C2) / den;
      const warui = mt < 3.15e7;
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria2') });
      g.append(txt(20, 20, t('jiku2'), 's'));
      for (let i = 0; i < n; i++) {
        const x = 60 + i * 110;
        g.append(box(x, 38, 74, 38, 'bxb', 4), txt(x + 37, 62, 'FF', 'm s'));
        if (i) g.append(line(x - 36, 57, x - 4, 57, 'ln arr'));
      }
      g.append(line(20, 57, 56, 57, 'ln arr'), line(60 + (n - 1) * 110 + 78, 57, 60 + (n - 1) * 110 + 110, 57, 'ln arr'));
      g.append(txt(20, 100, t('shuuki') + '：' + T.toFixed(2) + ' ns', 's g'),
        txt(20, 122, t('yoyuu') + '：' + (n * slack).toFixed(2) + ' ns', 's g'),
        txt(20, 150, t('mtbf') + '：' + fmt(mt), 's' + (warui ? ' r' : ' ac')));
      const bw = Math.min(380, Math.max(3, 380 * Math.min(1, Math.log10(Math.max(mt, 1e-6)) + 6) / 24));
      g.append(box(20, 160, Math.max(3, 380 * Math.min(1, (Math.log10(Math.max(mt, 1e-6)) + 6) / 24)), 14, warui ? 'bxr' : 'bxg', 3));
      g.append(txt(20, 196, t(warui ? 'h_warui' : 'h_yoi'), 's' + (warui ? ' r' : ' g')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('dansuu'), t('d' + n)), rd(t('mtbf'), fmt(mt), warui ? 'bad' : 'ok')),
        msg(t(warui ? 's2_warui' : n === 1 ? 's2_ichidan' : 's2_yoi')));
      view.dataset.v = [fc, n, warui].join(); if (!u) return;
      if (warui) api.done(0); else if (n >= 2) api.done(1);
    }
    draw();
  });

  add('barabara', (el, t, api) => {
    const bin = v => v.toString(2).padStart(4, '0');
    const gray = v => v ^ (v >> 1);
    const ungray = g => { let v = 0; for (let b = g; b; b >>= 1) v ^= b; return v; };
    let how = 'sonomama', k = 2, order = 'ue', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['sonomama', t('h_sonomama')], ['gray', t('h_gray')], ['shake', t('h_shake')]], 'sonomama', v => { how = v; u = 1; draw(); }).el),
      slider(t('ochitsuita'), 0, 4, 1, 2, v => v + ' ' + t('bit'), v => { k = +v; u = 1; draw(); }).el,
      h('div', { class: 'row' }, pick([['ue', t('o_ue')], ['shita', t('o_shita')]], 'ue', v => { order = v; u = 1; draw(); }).el), view);
    function draw() {
      const OLD = 7, NEW = 8;
      const ob = how === 'gray' ? bin(gray(OLD)) : bin(OLD), nb = how === 'gray' ? bin(gray(NEW)) : bin(NEW);
      let cur = '';
      if (how === 'shake') cur = k >= 2 ? nb : ob;
      else { const idx = [...Array(4).keys()].filter(i => ob[i] !== nb[i]);
        const take = order === 'ue' ? idx.slice(0, k) : idx.slice(Math.max(0, idx.length - k));
        cur = ob.split('').map((c, i) => take.includes(i) ? nb[i] : c).join(''); }
      const raw = parseInt(cur, 2), val = how === 'gray' ? ungray(raw) : raw;
      const ok = val === OLD || val === NEW;
      const g = svg(480, 196, { 'data-fit': 1, 'aria-label': t('aria3') });
      g.append(txt(20, 20, t('jiku3'), 's'));
      const row = (y, lab, str, cls) => {
        g.append(txt(20, y + 14, lab, 's g'));
        for (let i = 0; i < 4; i++) g.append(box(150 + i * 42, y, 36, 22, cls, 3), txt(168 + i * 42, y + 16, str[i], 'm s'));
      };
      row(34, t('mae2'), ob, 'bxs');
      row(66, t('ima'), cur, ok ? 'bxg' : 'bxr');
      row(98, t('ato2'), nb, 'bxs');
      g.append(txt(330, 50, t('kara') + ' ' + OLD, 's g'), txt(330, 114, t('e') + ' ' + NEW, 's g'));
      g.append(txt(20, 150, t('yometa') + '：' + val, 's' + (ok ? ' ac' : ' r')),
        txt(20, 174, t(ok ? 'hb_ok' : 'hb_ng'), 's' + (ok ? ' g' : ' r')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('watashikata'), t('h_' + how)), rd(t('yometa'), String(val), ok ? 'ok' : 'bad')),
        msg(t('sb_' + (how === 'sonomama' ? (ok ? 'sonomama_ok' : 'sonomama_ng') : how))));
      view.dataset.v = [how, k, order, val].join(); if (!u) return;
      if (!ok) api.done(0); if (how !== 'sonomama') api.done(1);
    }
    draw();
  });
})();
