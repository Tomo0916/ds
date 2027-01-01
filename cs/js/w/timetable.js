/* 技術紹介「時間割を、機械に組ませる」 */
(() => {
  const { add, h, svg, txt, box, line, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('waritsuke', (el, t, api) => {
    const P = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
    const B = [0, 1, 2], C = [1, 2, 0];
    let k = 0, u = 0; const view = h('div');
    el.append(slider(t('narabe'), 0, 5, 1, 0, v => (v + 1) + ' ' + t('banme'), v => { k = +v; u = 1; draw(); }).el, view);
    function draw() {
      const A = P[k], rows = [A, B, C];
      const bad = [[], [], []];
      for (let s = 0; s < 3; s++) {
        const seen = {};
        for (let r = 0; r < 3; r++) { const sub = rows[r][s]; (seen[sub] = seen[sub] || []).push(r); }
        for (const v of Object.values(seen)) if (v.length > 1) v.forEach(r => bad[r].push(s));
      }
      let n = 0;
      for (let s2 = 0; s2 < 3; s2++) {
        const c2 = {};
        for (let r = 0; r < 3; r++) c2[rows[r][s2]] = (c2[rows[r][s2]] || 0) + 1;
        for (const v of Object.values(c2)) if (v > 1) n += v - 1;
      }
      const g = svg(480, 194, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 20, t('jiku'), 's'));
      for (let s = 0; s < 3; s++) g.append(txt(150 + s * 110, 44, t('slot' + s), 'm s g'));
      for (let r = 0; r < 3; r++) {
        const y = 54 + r * 38;
        g.append(txt(20, y + 22, t('cls' + r), 's' + (r === 0 ? ' ac' : ' g')));
        for (let s = 0; s < 3; s++) {
          const ng = bad[r].includes(s);
          g.append(box(96 + s * 110, y, 104, 30, ng ? 'bxr' : 'bxg', 4),
            txt(148 + s * 110, y + 20, t('sub' + rows[r][s]), 'm s'));
        }
      }
      g.append(txt(20, 180, n ? t('h_ng').replace('N', n) : t('h_ok'), 's' + (n ? ' r' : ' ac')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kasanari'), n + ' ' + t('ken'), n ? 'bad' : 'ok')),
        msg(t(n ? 's_ng' : 's_ok')));
      view.dataset.v = [k, n].join(); if (!u) return;
      if (n) api.done(0); else api.done(1);
    }
    draw();
  });

  add('bakuhatsu', (el, t, api) => {
    let c = 4, s = 5, u = 0; const view = h('div');
    el.append(slider(t('kurasu'), 2, 8, 1, 4, v => v + ' ' + t('ku'), v => { c = +v; u = 1; draw(); }).el,
      slider(t('koma'), 3, 8, 1, 5, v => v + ' ' + t('ko'), v => { s = +v; u = 1; draw(); }).el, view);
    const fact = n => { let r = 1; for (let i = 2; i <= n; i++) r *= i; return r; };
    function draw() {
      const per = fact(s), log = c * Math.log10(per), byou = log - 8;
      const kumi = log < 4 ? Math.round(Math.pow(10, log)).toLocaleString() : log < 8 ? (Math.pow(10, log) / 1e4).toFixed(1) + ' 万' : log < 12 ? (Math.pow(10, log) / 1e8).toFixed(1) + ' 億' : log < 16 ? (Math.pow(10, log) / 1e12).toFixed(1) + ' 兆' : '10 の ' + log.toFixed(1) + ' 乗';
      const nen = byou - Math.log10(3.15e7);
      const muri = byou > Math.log10(86400);
      const jikan = byou < 0 ? t('isshun') : byou < Math.log10(60) ? Math.pow(10, byou).toFixed(1) + ' 秒'
        : byou < Math.log10(3600) ? Math.round(Math.pow(10, byou) / 60) + ' 分'
        : byou < Math.log10(86400) ? Math.round(Math.pow(10, byou) / 3600) + ' 時間'
        : nen < 0 ? Math.round(Math.pow(10, byou) / 86400).toLocaleString() + ' 日'
        : nen < 4 ? Math.round(Math.pow(10, nen)).toLocaleString() + ' 年' : '10 の ' + nen.toFixed(1) + ' 乗 年';
      const g = svg(480, 192, { 'data-fit': 1, 'aria-label': t('aria2') });
      g.append(txt(20, 20, t('jiku2'), 's'));
      g.append(txt(20, 52, t('hitotsu') + '：' + per.toLocaleString() + ' ' + t('toori'), 's g'),
        txt(20, 80, t('zentai') + '：' + kumi + ' ' + t('toori'), 's'),
        txt(20, 112, t('jikan') + '：' + jikan, 's' + (muri ? ' r' : ' ac')));
      const w = Math.max(3, Math.min(400, 400 * log / 40));
      g.append(box(20, 126, w, 16, muri ? 'bxr' : 'bxa', 3), txt(20, 160, t('memo'), 's g'),
        txt(20, 184, t(muri ? 'h_muri' : 'h_ikeru'), 's' + (muri ? ' r' : ' g')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('zentai'), kumi + ' ' + t('toori')), rd(t('jikan'), jikan, muri ? 'bad' : 'ok')),
        msg(t(muri ? 's2_muri' : 's2_ikeru')));
      view.dataset.v = [c, s, muri].join(); if (!u) return;
      if (muri) api.done(0); else api.done(1);
    }
    draw();
  });

  add('yawarakai', (el, t, api) => {
    let n = 2, u = 0; const view = h('div');
    el.append(slider(t('kibou'), 0, 4, 1, 2, v => v + ' ' + t('tsu'), v => { n = +v; u = 1; draw(); }).el, view);
    function draw() {
      const toke = n <= 3;
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria3') });
      g.append(txt(20, 20, t('jiku3'), 's'));
      g.append(box(20, 32, 440, 24, 'bxk', 4), txt(30, 49, t('hard'), 's'));
      for (let i = 0; i < 4; i++) {
        const y = 66 + i * 26, on = i < n;
        g.append(box(20, y, 440, 22, on ? (!toke && i === 3 ? 'bxr' : 'bxa') : 'bx', 4),
          txt(30, y + 16, (on ? '✓ ' : '　 ') + t('soft' + i), 's' + (on ? '' : ' g')));
      }
      g.append(txt(20, 186, toke ? t('h_toketa').replace('N', n) : t('h_token'), 's' + (toke ? ' ac' : ' r')));
      if (!toke) g.append(txt(20, 200, t('mujun'), 's r'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kibou'), n + ' ' + t('tsu')), rd(t('jotai'), t(toke ? 'j_ok' : 'j_ng'), toke ? 'ok' : 'bad')),
        msg(t(toke ? (n === 0 ? 's3_nashi' : 's3_ok') : 's3_ng')));
      view.dataset.v = [n, toke].join(); if (!u) return;
      if (!toke) api.done(0); else if (n >= 1) api.done(1);
    }
    draw();
  });
})();
