/* 講座「わずかなものが、ほとんどを占める」（べき乗則） */
(() => {
  const { add, h, s, svg, txt, line, path, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, m);
  /* この講座の全記事（337本）に出てくる言葉を数えた本物のデータ。[順位, 回数, そこまでの合計（千分率）, 言葉] */
  const D = [[1,26546,48,"の"],[2,17466,80,"を"],[3,12619,103,"が"],[4,11914,125,"は"],[5,10131,143,"に"],[6,7194,156,"で"],[8,4875,174,"見"],[11,3737,197,"い"],[14,3047,215,"る"],[19,2399,239,"回"],[25,2123,263,"決"],[32,1904,288,"動"],[42,1564,319,"時間"],[55,1280,353,"所"],[71,1030,387,"機械"],[93,845,425,"組"],[121,700,463,"プログラム"],[157,597,506,"割合"],[204,435,550,"量"],[266,318,592,"文"],[346,241,632,"以上"],[449,174,670,"ちがう"],[584,120,705,"進数"],[760,85,737,"りに"],[988,61,767,"されています"],[1284,43,794,"中央値"],[1670,30,819,"ちょうどよい"],[2171,21,842,"衝突"],[2822,15,863,"くらべた"],[3669,10,882,""],[4770,7,898,""],[6201,5,913,""],[8061,3,927,""],[10479,2,939,""],[13623,2,951,""],[17711,1,961,""],[23024,1,970,""],[29931,1,983,""],[38911,1,999,""],[39313,1,1000,""]], N = D[D.length - 1][0];

  add('pwword', (el, t, api) => {
    let m = 'fu', i = 8; const view = h('div'); el.append(h('div', { class: 'row' }, pick([['fu', t('fu')], ['ta', t('ta')]], m, v => { m = v; draw(1); }).el), slider(t('made'), 0, D.length - 1, 1, i, v => t('i', { n: D[v][0].toLocaleString() }), v => { i = +v; draw(1); }).el, view);
    function draw(u) {
      const g = svg(480, 272, { 'data-fit': 1, 'aria-label': t('aria') }), L = Math.log10, X = r => m === 'fu' ? 62 + (r - 1) / N * 400 : 62 + L(r) / 4.7 * 400, Y = c => m === 'fu' ? 226 - c / 27000 * 206 : 226 - L(c) / 4.6 * 206; (m === 'fu' ? [[0, '0'], [10000, t('man', { n: 1 })], [20000, t('man', { n: 2 })]] : [[1, '1'], [10, '10'], [100, '100'], [1000, '1,000'], [10000, t('man', { n: 1 })]]).forEach(([v, a]) => g.append(line(56, Y(v), 466, Y(v), 'ln', { style: 'opacity:.3' }), txt(52, Y(v) + 4, a, 'e s'))); (m === 'fu' ? [[1, '1'], [20000, t('man', { n: 2 })]] : [[1, '1'], [10, '10'], [100, '100'], [1000, '1,000'], [10000, t('man', { n: 1 })]]).forEach(([v, a]) => g.append(txt(X(v), 244, a, 'm s'))); g.append(txt(466, 264, t('jiku'), 'e s'), txt(4, 12, t('kai'), 's'));
      let d = ''; D.forEach((p, k) => { d += (k ? 'L' : 'M') + X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1); }); g.append(path(d, 'lnb', { 'stroke-width': 2 })); D.forEach((p, k) => g.append(s('circle', { cx: X(p[0]), cy: Y(p[1]), r: k === i ? 7 : 3, class: k === i ? 'fa' : 'fb' }))); const p = D[i]; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kotoba'), p[3] ? '「' + p[3] + '」' : t('iroiro')), rd(t('kaisu'), t('k', { n: p[1].toLocaleString() })), rd(t('goukei'), (p[2] / 10).toFixed(1) + '%')), msg(t(m === 'fu' ? 's_fu' : p[1] === 1 ? 's_1' : 's_ta'))); view.dataset.v = [m, i].join(); if (!u) return; if (m === 'ta') api.done(0); if (p[2] >= 500 && p[0] < 300) api.done(1);
    }
    draw();
  });

  add('pwavg', (el, t, api) => {
    let m = 'se', V = [], r = rng(3); const view = h('div'), gs = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.2832 * r()), one = () => m === 'se' ? 165 + gs() * 9 : 1.2 / (1 - r()) ** (1 / .95); const push = n => { for (let i = 0; i < n; i++) V.push(one()); draw(1); }; push.q = 0; el.append(h('div', { class: 'row' }, pick([['se', t('se')], ['fa', t('fa')]], m, v => { m = v; V = []; r = rng(v === 'se' ? 3 : 16); draw(1); }).el), h('div', { class: 'row' }, btn(t('b10'), () => push(10)), btn(t('b500'), () => push(500))), view);
    function draw(u) {
      const g = svg(480, 214, { 'data-fit': 1, 'aria-label': t('aria') }), n = V.length; let sum = 0, mx = 0, R = []; V.forEach((v, i) => { sum += v; mx = Math.max(mx, v); R.push(sum / (i + 1)); }); const top = Math.max(...R, m === 'se' ? 200 : 5) * 1.1, Y = v => 184 - v / top * 164, X = i => 54 + i / Math.max(20, n - 1) * 410; g.append(line(54, 184, 468, 184, 'ln'), line(54, 14, 54, 184, 'ln'), txt(50, 188, '0', 'e s'), txt(50, 24, Math.round(top / 1.1).toLocaleString(), 'e s'), txt(468, 206, t('ko', { n: n.toLocaleString() }), 'e s')); if (n) { const st = Math.max(1, Math.floor(n / 400)); let d = ''; R.forEach((v, i) => { if (i % st === 0 || i === n - 1) d += (d ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1); }); g.append(path(d, 'lna', { 'stroke-width': 2.5 })); }
      const so = [...V].sort((a, b) => a - b), f = v => n ? t(m === 'se' ? 'cm' : 'kb', { n: (v < 10 ? v.toFixed(1) : Math.round(v).toLocaleString()) }) : '—'; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('heikin'), f(n ? sum / n : 0)), rd(t('naka'), f(n ? so[n >> 1] : 0)), rd(t('ichi'), n ? (mx / sum * 100).toFixed(mx / sum < .01 ? 2 : 0) + '%' : '—')), msg(t(!n ? 's0' : m === 'se' ? 's_se' : 's_fa'))); view.dataset.v = [n, mx].join(); if (!u) return; if (m === 'se' && n >= 1000) api.done(0); if (m === 'fa' && n >= 2000) api.done(1);
    }
    draw();
  });

  add('pwfirst', (el, t, api) => {
    const S = { fail: [29.6, 17.5, 13.3, 9.5, 9.1, 6.6, 5.4, 4.6, 4.6], ni: [30.1, 17.6, 12.5, 9.7, 7.9, 6.9, 5.6, 5.2, 4.5], sin: [99.6, 0, 0, 0, 0, 0, 0, .1, .3], ban: [11.1, 11.1, 11.1, 11.1, 11.1, 11.1, 11.1, 11.1, 11.2], tyo: [13, 14, 12, 11, 15, 10, 11, 8, 6] }; let k = 'fail'; const seen = {}, view = h('div'); el.append(h('div', { class: 'row' }, pick(Object.keys(S).map(q => [q, t(q)]), k, v => { k = v; draw(1); }).el), view);
    function draw(u) {
      const g = svg(480, 226, { 'data-fit': 1, 'aria-label': t('aria') }), Y = v => 194 - Math.min(40, v) * 4.3; g.append(line(24, 194, 470, 194, 'ln')); S[k].forEach((v, i) => { const x = 32 + i * 48.5; g.append(s('rect', { x, y: Y(v), width: 36, height: 194 - Y(v), class: 'fb' }), txt(x + 18, 216, i + 1, 'm b'), txt(x + 18, Math.max(16, Y(Math.max(v, Math.log10(1 + 1 / (i + 1)) * 100)) - 12), v.toFixed(0) + '%', 'm s')); }); let d = ''; for (let i = 0; i < 9; i++) d += (i ? 'L' : 'M') + (50 + i * 48.5) + ' ' + Y(Math.log10(1 + 1 / (i + 1)) * 100); g.append(path(d, 'lna', { 'stroke-width': 2.5 })); for (let i = 0; i < 9; i++) g.append(s('circle', { cx: 50 + i * 48.5, cy: Y(Math.log10(1 + 1 / (i + 1)) * 100), r: 4, class: 'fa' }));
      view.replaceChildren(g, msg(t('s_' + k))); view.dataset.v = k; if (!u) return; seen[k] = 1; if (seen.ni && seen.sin) api.done(0); if (Object.keys(S).every(q => q === 'fail' || seen[q])) api.done(1);
    }
    draw();
  });
})();
