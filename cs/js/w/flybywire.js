/* 技術の紹介「操縦かんは、もう、つながっていない」：フライ・バイ・ワイヤ */
(() => {
  const { add, h, s, svg, txt, line, path, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  /* 1. 指令と見はり：5台 × 2系統 */
  add('fbwlane', (el, t, api) => {
    const F = Array.from({ length: 5 }, () => [0, 0]); let u = 0; const view = h('div'), D = new Set(), NM = ['p1', 'p2', 'p3', 's1', 's2'];
    el.append(view);
    function draw() {
      const live = F.map(([a, b]) => !a && !b), fly = live.indexOf(true), g = svg(480, 150, { 'data-fit': 1, 'aria-label': t('aria') });
      F.forEach(([a, b], i) => { const x = 10 + i * 94, on = live[i], now = i === fly; g.append(s('rect', { x, y: 22, width: 84, height: 96, rx: 8, class: now ? 'bxa' : on ? 'bx' : 'bxr' }), txt(x + 42, 16, t(NM[i]), 'm s'), s('rect', { x: x + 8, y: 36, width: 68, height: 28, rx: 4, class: a ? 'fr' : 'fb', opacity: a ? .6 : .3 }), txt(x + 42, 55, t('shirei'), 'm s'), s('rect', { x: x + 8, y: 72, width: 68, height: 28, rx: 4, class: b ? 'fr' : 'fg', opacity: b ? .6 : .3 }), txt(x + 42, 91, t('miharu'), 'm s'), txt(x + 42, 113, now ? t('ugokasu') : on ? t('taiki') : t('teishi'), 'm s')); });
      view.replaceChildren(g, h('div', {}, ...[0, 1, 2, 3, 4].map(i => h('div', { class: 'row' }, h('span', { class: 'lbl' }, t(NM[i])), ...[0, 1].map(j => btn(t(F[i][j] ? 'naosu' : 'kowasu') + t(j ? 'miharu' : 'shirei'), () => { F[i][j] ^= 1; u = 1; draw(); }))))), h('div', { class: 'read' }, rd(t('ugoku'), fly < 0 ? t('nashi') : t(NM[fly]), fly < 0 ? 'bad' : 'ok'), rd(t('nokori'), live.filter(Boolean).length + ' / 5')), msg(t(fly < 0 ? 's_zenmetsu' : F.some(q => q[0] + q[1] === 1) ? 's_kowareta' : 's_zencho'))); view.dataset.v = [F.map(q => q.join('')).join('-'), fly].join(); if (!u) return; if (F[0][0] + F[0][1] === 1) D.add(1); if (live.filter(Boolean).length <= 2 && fly >= 0) D.add(2); if (D.size === 2) api.done(0); if (fly < 0) api.done(1);
    }
    draw();
  });

  /* 2. 同じ設計を何台並べても */
  add('fbwdiv', (el, t, api) => {
    let n = 3, bug = 1e-4, same = 1, u = 0; const view = h('div'), D = new Set(), HW = 1e-3;
    el.append(slider(t('daisu'), 1, 5, 1, 3, v => t('dai', { n: v }), v => { n = +v; u = 1; draw(); }).el, slider(t('setsukei'), 0, 5, 1, 2, v => ['0', '1/100万', '1/1万', '1/1000', '1/100', '1/10'][v], v => { bug = [0, 1e-6, 1e-4, 1e-3, 1e-2, .1][+v]; u = 1; draw(); }).el, h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('tsukuri')), pick([['1', t('onaji')], ['0', t('chigau')]], '1', v => { same = +v; u = 1; draw(); }).el), view);
    function draw() {
      /* こわれるのは、ばらばらの故障が全部重なるか、共通の設計ミスが出るか */
      const hw = Math.pow(HW, n), sw = same ? bug : Math.pow(bug, n), tot = hw + sw - hw * sw, g = svg(480, 120, { 'data-fit': 1, 'aria-label': t('aria') }), X = v => 30 + (Math.log10(Math.max(1e-12, v)) + 12) / 12 * 430;
      g.append(line(30, 70, 460, 70, 'ln')); [-9, -6, -3, 0].forEach(e => g.append(line(X(10 ** e), 64, X(10 ** e), 76, 'ln'), txt(X(10 ** e), 92, e === 0 ? '1' : '10^' + e, 'm s')));
      g.append(s('rect', { x: X(1e-12), y: 40, width: X(1e-9) - X(1e-12), height: 22, class: 'fg', opacity: .2 }), txt(X(3e-11), 34, t('mokuhyou'), 'm s'), s('circle', { cx: X(hw), cy: 70, r: 7, class: 'fb' }), txt(X(hw), 112, t('koshou'), 'm s'), s('circle', { cx: X(sw), cy: 70, r: 7, class: 'fr' }), txt(X(sw), 24, t('sekkei'), 'm s'), s('circle', { cx: X(tot), cy: 70, r: 11, style: 'fill:none;stroke:var(--on);stroke-width:2.5' }));
      const ok = tot < 1e-9; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('zentai'), tot.toExponential(1), ok ? 'ok' : 'bad')), msg(t(same && bug > 0 ? 's_onaji' : !same && bug > 0 ? 's_chigau' : 's_nashi'))); view.dataset.v = [n, bug, same, tot.toExponential(1)].join(); if (!u) return; if (same && n >= 3 && bug >= 1e-4) D.add(1); if (!same && ok) D.add(2); if (D.size === 2) api.done(0);
    }
    draw();
  });

  /* 3. 操縦の限界 */
  add('fbwlimit', (el, t, api) => {
    let stick = .4, prot = 1, u = 0; const view = h('div'), D = new Set();
    el.append(slider(t('hiku'), 0, 1, .05, .4, v => Math.round(v * 100) + '%', v => { stick = +v; u = 1; draw(); }).el, h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('mamori')), pick([['1', t('ari')], ['0', t('nashi')]], '1', v => { prot = +v; u = 1; draw(); }).el), view);
    function draw() {
      const N = 90, A = []; let a = 2, v = 0; for (let i = 0; i < N; i++) { const want = stick * 22, cmd = prot ? Math.min(want, 12) : want; v += (cmd - a) * .22; v *= .72; a += v; if (!prot && a > 16) a += (a - 16) * .22; A.push(a); }
      const mx = Math.max(...A), stall = mx > 16, g = svg(480, 150, { 'data-fit': 1, 'aria-label': t('aria') }), X = i => 30 + i / N * 430, Y = q => 128 - q * 5.6;
      g.append(s('rect', { x: 30, y: Y(22), width: 430, height: Y(16) - Y(22), class: 'fr', opacity: .16 }), line(30, Y(16), 460, Y(16), 'lnr'), txt(34, Y(16) - 6, t('shissoku'), 's'), line(30, Y(12), 460, Y(12), 'dash'));
      let d = ''; A.forEach((q, i) => d += (d ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(Math.min(22, q)).toFixed(1)); g.append(path(d, stall ? 'lnr' : 'lnb', { style: 'fill:none;stroke-width:2.5' }), txt(30, 20, t('kakudo'), 's'), txt(30, 146, t('jikan'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('saidai'), mx.toFixed(1) + '°', stall ? 'bad' : 'ok'), rd(t('kekka'), t(stall ? 'ochiru' : 'anzen'), stall ? 'bad' : 'ok')), msg(t(prot ? (stick > .75 ? 's_mamotta' : 's_futsuu') : stall ? 's_shissoku' : 's_nashi2'))); view.dataset.v = [stick, prot, mx.toFixed(1), stall].join(); if (!u) return; if (prot && stick >= .9 && !stall) D.add(1); if (!prot && stall) D.add(2); if (D.size === 2) api.done(0);
    }
    draw();
  });
})();
