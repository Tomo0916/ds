/* 技術の紹介「火災報知器」 */
(() => {
  const { add, h, s, svg, txt, line, path, arrow, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, m);

  add('smkbox', (el, t, api) => {
    /* 暗い箱。光は左から右へまっすぐ。受け取り口は下。粒に当たった光だけが曲がる */
    let n = 0, lid = 1; const r = rng(12), P = [...Array(60)].map(() => [130 + r() * 230, 70 + r() * 110]); const view = h('div');
    el.append(h('div', { class: 'row' }, slider(t('kemuri'), 0, 60, 5, n, v => t('tubu', { n: v }), v => { n = +v; draw(1); }).el, pick([[1, t('kurai')], [0, t('akarui')]], 1, v => { lid = +v; draw(1); }).el), view);
    function draw(u) {
      const g = svg(480, 262, { 'data-fit': 1, 'aria-label': t('aria') }), Q = P.slice(0, n), hit = Q.filter(p => Math.abs(p[1] - 122) < 16), v = hit.length + (lid ? 0 : 9), AL = 5;
      g.append(s('rect', { x: 96, y: 40, width: 290, height: 166, rx: 14, class: 'bx' })); if (!lid) for (let i = 0; i < 5; i++) g.append(path(`M${120 + i * 60} 40L${160 + i * 60 > 380 ? 380 : 160 + i * 60} 204`, 'lna dash'));
      g.append(s('rect', { x: 96, y: 106, width: 290, height: 32, class: 'fa', style: 'opacity:.28' })); Q.forEach(p => { const on = hit.includes(p); if (on) g.append(line(p[0], p[1], 241 + (p[0] - 241) * .12, 204, 'lna')); g.append(s('circle', { cx: p[0], cy: p[1], r: 5, class: on ? 'fa' : 'fs' })); });
      g.append(s('rect', { x: 20, y: 102, width: 72, height: 40, rx: 8, class: 'bxa' }), txt(56, 127, t('led'), 'm s b'), s('rect', { x: 196, y: 204, width: 90, height: 34, rx: 8, class: v >= AL ? 'bxr' : 'bxb' }), txt(241, 226, t('uke'), 'm s b'), txt(396, 118, t('nuke'), 's'), txt(396, 136, t('nuke2'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('hikari'), v + ''), rd(t('kyokai'), AL + ''), rd(t('oto'), t(v >= AL ? 'naru' : 'naranai'), v >= AL ? 'bad' : '')), msg(t(!lid && n < 5 ? 's_hiru' : !n ? 's0' : v >= AL ? 's_naru' : 's_mada'))); view.dataset.v = v;
      if (!u) return; if (lid && v >= AL) api.done(0); if (!lid && n === 0) api.done(1);
    }
    draw();
  });

  /* 4つの場面。毎分の煙（光の反射）と、温度 */
  const SC = { futon: [i => i < 8 ? i * .12 : Math.min(9, 1 + (i - 8) * .42), i => 22 + i * .12 + (i > 20 ? (i - 20) * 6 : 0)], abura: [i => i < 6 ? 0 : Math.min(9, (i - 6) * 1.1), i => 22 + (i < 5 ? i * .6 : 3 + (i - 5) ** 1.55 * 1.4)], yuge: [i => i > 9 && i < 15 ? Math.max(.4, 4.8 - Math.abs(i - 12.5) * 1.9) : .2, i => 22 + (i > 9 && i < 18 ? 4 : 0)], mushi: [i => i === 16 ? 7 : .15, () => 22] }, KEY = Object.keys(SC);
  add('smkkind', (el, t, api) => {
    let sc = 'futon', ty = 'k'; const seen = {}; const view = h('div'); el.append(h('div', { class: 'row' }, pick(KEY.map(k => [k, t(k)]), sc, v => { sc = v; draw(1); }).el), h('div', { class: 'row' }, pick(['k', 'n', 'c'].map(k => [k, t('ty_' + k)]), ty, v => { ty = v; draw(1); }).el), view);
    /* k 煙の濃さが3をこえる。n 65度をこえる。c 煙3が、3分続く */
    const when = (sc, ty) => { const [S, T] = SC[sc]; for (let i = 0; i <= 30; i++) { if (ty === 'k' && S(i) >= 3) return i; if (ty === 'n' && T(i) >= 65) return i; if (ty === 'c' && i >= 2 && [0, 1, 2].every(j => S(i - j) >= 3)) return i; } return -1; };
    function draw(u) {
      const [S, T] = SC[sc], g = svg(480, 236, { 'data-fit': 1, 'aria-label': t('aria') }), X = i => 34 + i * 14.4, Y = v => 200 - v * 19, YT = v => 200 - (Math.min(v, 112) - 20) * 1.9, w = when(sc, ty); g.append(line(34, 200, 468, 200, 'ln')); [0, 10, 20, 30].forEach(i => g.append(txt(X(i), 222, t('fun', { n: i }), (i === 30 ? 'e' : 'm') + ' s')));
      let a = '', b = ''; for (let i = 0; i <= 30; i++) { a += (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(S(i)).toFixed(1); b += (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + YT(T(i)).toFixed(1); } g.append(ty === 'n' ? line(34, YT(65), 468, YT(65), 'lnr dash') : line(34, Y(3), 468, Y(3), 'lnb dash'), path(a, 'lnb'), path(b, 'lnr')); if (w >= 0) g.append(line(X(w), 16, X(w), 200, 'lna'), txt(X(w) + (w > 24 ? -6 : 6), 26, t('naru'), (w > 24 ? 'e ' : '') + 's b'));
      const fire = sc === 'futon' || sc === 'abura', good = fire ? w >= 0 : w < 0; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kake'), w < 0 ? t('nashi') : t('fun', { n: w }), good ? 'ok' : 'bad')), msg(t(fire ? (w < 0 ? 'm_mi' : 'm_' + sc + '_' + ty) : w < 0 ? 'm_shizuka' : 'm_gohou'))); view.dataset.v = w; if (!u) return; seen[sc + ty] = 1; if (seen.futonk && seen.futonn) api.done(0); if (seen.yugek && seen.yugec && seen.mushic) api.done(1);
    }
    draw();
  });

  add('smktwo', (el, t, api) => {
    /* 青と赤外の反射。粒が小さいほど、青の割合が大きい。点は練習用に作った測定 */
    const r = rng(44), gs = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.2832 * r()), D = []; [[1, 40, 2.4, .34], [0, 40, 1.05, .15]].forEach(([k, n, m, sd]) => { for (let i = 0; i < n; i++) { const ir = 5 + r() * (k ? 42 : 62), q = Math.max(.7, m + gs() * sd); D.push([ir, Math.min(116 - r() * 6, ir * q), k]); } });
    let mo = 'ta', th = 60, k = 100; const view = h('div'), box = h('div', { class: 'row' }), A = slider(t('takasa'), 10, 115, 5, th, v => v + '', v => { th = +v; draw(1); }), B = slider(t('katamuki'), 60, 300, 10, k, v => (v / 100).toFixed(1), v => { k = +v; draw(1); }); el.append(h('div', { class: 'row' }, pick([['ta', t('hitotsu')], ['hi', t('futatsu')]], mo, v => { mo = v; draw(1); }).el), box, view);
    function draw(u) {
      box.replaceChildren(mo === 'ta' ? A.el : B.el); const f = d => mo === 'ta' ? d[1] >= th : d[1] >= d[0] * k / 100 && d[1] >= 8, g = svg(480, 266, { 'data-fit': 1, 'aria-label': t('aria') }), X = v => 44 + v * 6, Y = v => 232 - v * 1.85; g.append(line(44, 232, 470, 232, 'ln'), line(44, 12, 44, 232, 'ln'), txt(256, 256, t('jiku_i'), 'm s'), txt(50, 18, t('jiku_a'), 's')); if (mo === 'ta') g.append(line(44, Y(th), 470, Y(th), 'lng')); else { const e = Math.min(70, 118 / (k / 100)); g.append(line(X(0), Y(0), X(e), Y(e * k / 100), 'lng')); }
      let mi = 0, go = 0; D.forEach(d => { const a = f(d), bad = a !== !!d[2]; if (bad) d[2] ? mi++ : go++; g.append(d[2] ? s('circle', { cx: X(d[0]), cy: Y(d[1]), r: 5.5, class: 'fr', style: bad ? 'opacity:.4' : '' }) : s('rect', { x: X(d[0]) - 5, y: Y(d[1]) - 5, width: 10, height: 10, class: 'fb', style: bad ? '' : 'opacity:.4' })); });
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('minogasi'), t('kai', { n: mi }), mi ? 'bad' : 'ok'), rd(t('gohou'), t('kai', { n: go }), go ? 'bad' : 'ok')), msg(t(mo === 'ta' ? (mi > go * 2 ? 'a_ue' : go > mi * 2 ? 'a_shita' : 'a_naka') : mi + go <= 2 ? 'b_ok' : mi > go ? 'b_ue' : 'b_shita'))); view.dataset.v = [mi, go].join(); if (!u) return; if (mo === 'ta') { if (go <= 3) api.done(0); } else if (mi <= 1 && go <= 1) api.done(1);
    }
    draw();
  });
})();
