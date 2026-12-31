/* 技術の紹介「かな漢字変換」に足した体験：点数を、文章から作る */
(() => {
  const { add, h, s, svg, txt, slider, pick, btn } = window.CS;
  add('costcount', (el, t, api) => {
    /* 1万語の中に出てきた回数（説明のための例） */
    const W = { ko: ['公園', '講演', '公演', '後援'], ki: ['記者', '汽車', '帰社', '貴社'] }, D = { ko: [[8, 40, 12, 25], [60, 2, 5, 1], [3, 6, 80, 9]], ki: [[90, 6, 1, 1], [3, 30, 1, 1], [2, 2, 25, 60]] }; let k = 'ko', src = 0, me = [0, 0, 0, 0]; const view = h('div'), seen = new Set(), init0 = () => { me = [0, 0, 0, 0]; }, srcRow = h('div', { class: 'row' }); el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('w')), pick([['ko', t('w0')], ['ki', t('w1')]], k, v => { k = v; init0(); srcs(); draw(1); }).el), srcRow, view); const srcs = () => srcRow.replaceChildren(h('span', { class: 'lbl' }, t('src')), pick([0, 1, 2].map(i => [i, t(k + i)]), src, v => { src = v; draw(1); }).el); srcs();
    function draw(u) {
      const c = D[k][src].map((x, i) => x + me[i] * 20), sum = 1e4 + me.reduce((a, b) => a + b, 0) * 20, cost = c.map(x => -Math.log2(x / sum)), od = [0, 1, 2, 3].sort((a, b) => cost[a] - cost[b]), g = svg(480, 196, { 'aria-label': t('aria') }); g.append(txt(100, 16, t('h1'), 'e s'), txt(190, 16, t('h2'), 'e s'), txt(210, 16, t('h3'), 's')); od.forEach((i, r) => { const y = 26 + r * 42; g.append(s('rect', { x: 4, y, width: 472, height: 36, rx: 6, class: r ? 'bx' : 'bxa' }), txt(16, y + 24, W[k][i], 'b'), txt(100, y + 24, '', 'e'), txt(190, y + 24, t('kai', { n: c[i] }), 'e mono s'), s('rect', { x: 210, y: y + 10, width: cost[i] * 14, height: 16, class: r ? 'fb' : 'fa' }), txt(218 + cost[i] * 14, y + 24, cost[i].toFixed(1), 'mono s b')); });
      const o = od[0], first = [0, 1, 2, 3].reduce((a, b) => D[k][src][b] > D[k][src][a] ? b : a), ch = me.some(x => x) && o !== first; view.replaceChildren(g, h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('pickw')), ...W[k].map((w, i) => btn(w, () => { me[i]++; draw(1); view.querySelectorAll('button')[i].focus(); }, 'sm')), btn(t('re'), () => { init0(); draw(1); }, 'sm')), h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4em' }, t(ch ? 's2' : me.some(x => x) ? 's1' : 's0', { w: W[k][o] }))); if (!u) return; if (!me.some(x => x)) { seen.add(k + o); if ([...seen].filter(x => x.startsWith(k)).length >= 3) api.done(0); } if (ch) api.done(1);
    }
    draw();
  });
})();
