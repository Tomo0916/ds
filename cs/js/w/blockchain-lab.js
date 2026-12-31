/* 技術：ブロックチェーンの、追加の体験。むずかしさを、自動で直す */
(() => {
  const { h, s, svg, txt, line, path, slider, btn, rng } = window.CS;
  const read = (a, b) => h('div', { class: 'read' }, h('span', {}, a), h('b', {}, b));

  window.CS.add('diffadj', (el, t, api) => {
    let pw = 4, auto = true, u = false; const N = 24, CH = 8, view = h('div'), ticks = [.25, .5, 1, 2, 4, 8];
    /* 1期 = 2,016個。計算の力が、8期めに変わる。むずかしさは、1期ごとに「前の期にかかった時間」で直す（4倍まで） */
    function draw() {
      const W = [.25, .5, 1, 2, 4, 8][pw], R = rng(31), D = [], M = []; let d = 1;
      for (let i = 0; i < N; i++) { const p = i < CH ? 1 : W, m = 10 * d / p * (1 + (R() - .5) * .05); D.push(d); M.push(m); if (auto) d *= Math.max(.25, Math.min(4, 10 / m)); }
      const g = svg(480, 268, { 'data-fit': 1, 'aria-label': t('aria') }), X = i => 52 + i * 17.4, Y = v => 66 - Math.log2(v / 10) * 16, Y2 = v => 204 - Math.log2(v) * 12;
      for (const v of [2.5, 10, 40]) g.append(line(52, Y(v), 470, Y(v), v === 10 ? 'lng dash' : 'ln dash'), txt(46, Y(v) + 4, v, 'e s')); g.append(txt(52, 14, t('kan'), 's'), txt(52, 142, t('muz'), 's'));
      const cl = v => Math.max(1.3, Math.min(80, v)); M.forEach((v, i) => g.append(s('circle', { cx: X(i) + 8, cy: Y(cl(v)), r: 4, class: v > 14 || v < 7 ? 'fr' : 'fb' })));
      g.append(path(D.map((v, i) => `${i ? 'L' : 'M'}${X(i)},${Y2(v).toFixed(1)} L${X(i + 1)},${Y2(v).toFixed(1)}`).join(' '), 'lna', { 'stroke-width': 3 }), line(X(CH), 20, X(CH), 246, 'ln'), txt(X(CH) + 4, 258, t('kawaru'), 's'));
      const last = M[N - 1], n = M.slice(CH).filter(v => v > 14 || v < 7).length;
      view.replaceChildren(g, h('div', { class: 'reads' }, read(t('saigo'), t('fun', { n: last < 9.5 ? last.toFixed(1) : Math.round(last) })), read(t('zureta'), t('ki', { n }))), h('p', { class: 'msg' }, t(W === 1 ? 's_same' : auto ? (W > 1 ? 's_up' : 's_down') : (W > 1 ? 's_nup' : 's_ndown'))));
      if (u && auto && W >= 4) api.done(0); if (u && auto && W <= .5) api.done(1); if (u && !auto && W !== 1) api.done(2);
    }
    const sw = btn(t('auto'), () => { u = true; auto = !auto; sw.classList.toggle('on', auto); sw.setAttribute('aria-pressed', String(auto)); draw(); }, 'sm on');
    el.append(slider(t('chikara'), 0, 5, 1, pw, v => t('bai', { n: ticks[v] }), v => { u = true; pw = v; draw(); }).el, h('div', { class: 'row' }, sw), view); draw();
  });
})();
