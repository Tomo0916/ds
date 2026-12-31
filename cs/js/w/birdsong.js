/* 技術の紹介「鳥の声を、聞き分ける」 */
(() => {
  const { add, h, s, svg, txt, line, path, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, m);
  let ac = null; const AC = () => { const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; ac = ac || new A(); if (ac.state === 'suspended') ac.resume(); return ac; };
  /* 声の設計図：[始まる秒, 終わる秒, 高さの折れ線 kHz]。本物の形をまねて作ったもの */
  const ug = [[.15, 1.15, [1.4, 1.4]], [1.22, 1.34, [2.4, 4.6]], [1.38, 1.5, [4.4, 2.2]], [1.54, 1.84, [3.2, 4.2, 2.4]]], sj = [0, 1, 2].flatMap(i => [[.15 + i * .85, .25 + i * .85, [6.4, 5.2]], [.31 + i * .85, .41 + i * .85, [6.4, 5.2]], [.48 + i * .85, .82 + i * .85, [4, 3.8]]]), kk = [0, 1].flatMap(i => [[.2 + i * 1.35, .42 + i * 1.35, [.78, .74]], [.56 + i * 1.35, .92 + i * 1.35, [.6, .58]]]), hb = [...Array(17)].map((_, i) => [.1 + i * .165, .22 + i * .165, [[2.6, 4.8], [5.2, 3], [3.4, 5.8, 3.6], [6, 4.2], [2.8, 3.6]][i * 3 % 5]]);
  const B = { ug, sj, kk, hb }, KEY = Object.keys(B), at = (f, q) => { const p = q * (f.length - 1), i = Math.min(f.length - 2, p | 0); return f[i] + (f[i + 1] - f[i]) * (p - i); };
  const play = (list, lo = 0, hi = 9) => { const c = AC(); if (!c) return; const t0 = c.currentTime + .05; list.forEach(([a, b, f]) => { if (!f.some(v => v >= lo && v <= hi)) return; const o = c.createOscillator(), g = c.createGain(), n = 12; o.type = 'sine'; for (let i = 0; i <= n; i++) o.frequency[i ? 'linearRampToValueAtTime' : 'setValueAtTime'](at(f, i / n) * 1000, t0 + a + (b - a) * i / n); g.gain.setValueAtTime(0, t0 + a); g.gain.linearRampToValueAtTime(.12, t0 + a + .015); g.gain.setValueAtTime(.12, t0 + b - .02); g.gain.linearRampToValueAtTime(0, t0 + b); o.connect(g).connect(c.destination); o.start(t0 + a); o.stop(t0 + b + .02); }); };
  const X = v => 40 + v * 143, Y = k => 196 - k * 22;
  const axes = (g, t) => { [0, 2, 4, 6, 8].forEach(k => g.append(line(40, Y(k), 470, Y(k), k ? 'ln dash' : 'ln', { style: k ? 'opacity:.35' : '' }), txt(35, Y(k) + 4, k + '', 'e s'))); g.append(txt(4, 12, t('khz'), 's')); [0, 1, 2, 3].forEach(v => g.append(txt(X(v), 214, t('byo', { n: v }), (v === 3 ? 'e' : 'm') + ' s'))); };
  const trace = (g, list, cls) => list.forEach(([a, b, f]) => { let d = ''; for (let i = 0; i <= 14; i++) d += (i ? 'L' : 'M') + X(a + (b - a) * i / 14).toFixed(1) + ' ' + Y(at(f, i / 14)).toFixed(1); g.append(path(d, cls, { 'stroke-width': 5, 'stroke-linecap': 'round' })); });

  add('brsee', (el, t, api) => {
    let k = 'ug', quiz = 0, q = 0, ok = 0, said = null; const seen = {}, view = h('div'), top = h('div', { class: 'row' }), order = ['sj', 'hb', 'kk', 'ug']; el.append(top, view);
    const heads = () => top.replaceChildren(...(quiz ? KEY.map(v => btn(t(v), () => { if (said) return; said = v; if (v === order[q]) ok++; draw(1); })) : [pick(KEY.map(v => [v, t(v)]), k, v => { k = v; draw(1); }).el]));
    function draw(u) {
      const cur = quiz ? order[q % 4] : k, g = svg(480, 220, { 'data-fit': 1, 'aria-label': t('aria') }); axes(g, t); trace(g, B[cur], 'lna'); if (!quiz) seen[k] = 1;
      const end = quiz && q === 3 && said; view.replaceChildren(g, h('div', { class: 'row' }, btn(t('kiku'), () => play(B[cur])), ...(quiz ? said ? [btn(t(end ? 'owari' : 'tsugi'), () => { if (end) { quiz = 0; } else q++; said = null; heads(); draw(1); })] : [] : [btn(t('kuizu'), () => { quiz = 1; q = ok = 0; said = null; heads(); draw(1); })])), ...(quiz ? [h('div', { class: 'read' }, rd(t('mon'), t('of', { n: q + 1 })), rd(t('atari'), t('ko', { n: ok })))] : []), msg(quiz ? said ? t(said === cur ? 'q_ok' : 'q_ng', { a: t(cur) }) : t('q_go') : t('m_' + k))); view.dataset.v = [cur, ok].join(); if (!u) return; if (KEY.every(v => seen[v])) api.done(0); if (end && ok >= 3) api.done(1);
    }
    heads(); draw();
  });

  add('brband', (el, t, api) => {
    /* 低い所に車の音、高い所に虫。間に鳥が2羽 */
    let lo = 0, hi = 9; const mix = [...sj.map(v => [...v, 'lna']), ...kk.map(v => [...v, 'lnb'])], r = rng(8), dots = []; for (let i = 0; i < 520; i++) { const car = i < 260; dots.push([r() * 3, car ? r() ** 1.6 * .5 : 7.1 + r() * 1.2]); } const view = h('div');
    const A = slider(t('sita'), 0, 8, .1, lo, v => t('k', { n: (+v).toFixed(1) }), v => { lo = +v; draw(1); }), C = slider(t('ue'), .2, 9, .1, hi, v => t('k', { n: (+v).toFixed(1) }), v => { hi = +v; draw(1); }); el.append(h('div', { class: 'row' }, A.el, C.el), view);
    function draw(u) {
      const g = svg(480, 220, { 'data-fit': 1, 'aria-label': t('aria') }), IN = v => v >= lo && v <= hi; axes(g, t); if (hi > lo) g.append(s('rect', { x: 40, y: Y(Math.min(8.6, hi)), width: 430, height: Math.max(0, (Math.min(8.6, hi) - lo) * 22), class: 'bxg', style: 'opacity:.55' })); dots.forEach(d => g.append(s('circle', { cx: X(d[0]), cy: Y(d[1]), r: 2, class: 'fk', style: `opacity:${IN(d[1]) ? .6 : .12}` }))); const vis = [0, 0], all = [0, 0]; mix.forEach(([a, b, f, c]) => { const w = c === 'lna' ? 0 : 1, m = f.every(IN); all[w]++; if (m) vis[w]++; const gg = s('g', { style: m ? '' : 'opacity:.18' }); trace(gg, [[a, b, f]], c); g.append(gg); });
      const nz = dots.filter(d => IN(d[1])).length / dots.length; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('sj'), Math.round(vis[0] / all[0] * 100) + '%'), rd(t('kk'), Math.round(vis[1] / all[1] * 100) + '%'), rd(t('zatsu'), Math.round(nz * 100) + '%', nz < .05 ? 'ok' : '')), msg(t(vis[0] === all[0] && !vis[1] && nz < .02 ? 's_sj' : vis[1] === all[1] && !vis[0] ? 's_kk' : nz > .4 ? 's0' : 's_mid')), h('div', { class: 'row' }, btn(t('kiku'), () => play([...sj, ...kk], lo, hi)))); view.dataset.v = [vis[0], vis[1], nz.toFixed(2)].join(); if (!u) return; if (vis[0] === all[0] && !vis[1] && nz < .02) api.done(0); if (vis[1] === all[1] && !vis[0] && nz < .25) api.done(1);
    }
    draw();
  });

  add('brplace', (el, t, api) => {
    /* AIの点数（声だけ）× その場所・時期にいる見こみ。練習用の数 */
    const S = { a: .62, b: .3, c: .08 }, P = { mori5: { a: .02, b: .7, c: .6 }, mayoi: { a: .02, b: .7, c: .6 }, kita6: { a: .55, b: .25, c: .05 } }; let p = 'none'; const seen = {}, view = h('div'); el.append(h('div', { class: 'row' }, pick(['none', 'mori5', 'kita6', 'mayoi'].map(k => [k, t(k)]), p, v => { p = v; draw(1); }).el), view);
    function draw(u) {
      const w = Object.keys(S).map(k => S[k] * (p === 'none' ? 1 : P[p][k])), T = w[0] + w[1] + w[2], g = svg(480, 190, { 'data-fit': 1, 'aria-label': t('aria') }), top = w.indexOf(Math.max(...w)); g.append(txt(110, 16, t('koe'), 's'), txt(238, 16, t('iru'), 's'), txt(356, 16, t('awase'), 's')); Object.keys(S).forEach((k, i) => { const y = 30 + i * 52; g.append(txt(100, y + 24, t('n_' + k), 'e' + (i === top ? ' b' : ''))); [[110, S[k], 'fb'], [238, p === 'none' ? null : P[p][k], 'fs'], [356, w[i] / T, i === top ? 'fa' : 'fs']].forEach(([x, v, c]) => { g.append(s('rect', { x, y, width: 112, height: 34, rx: 6, class: 'bx' })); if (v === null) { g.append(txt(x + 56, y + 22, '—', 'm s')); return; } g.append(s('rect', { x, y, width: 112 * v, height: 34, rx: 6, class: c }), txt(x + 106, y + 22, Math.round(v * 100) + '%', 'e s')); }); });
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kotae'), t('n_' + 'abc'[top]))), msg(t('s_' + p))); view.dataset.v = top + ',' + (w[top] / T).toFixed(2); if (!u) return; seen[p] = 1; if (seen.mori5 && seen.kita6) api.done(0); if (seen.mayoi) api.done(1);
    }
    draw();
  });
})();
