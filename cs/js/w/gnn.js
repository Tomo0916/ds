/* 講座「つながりから学ぶAI：グラフニューラルネット」 辺は Zachary の空手クラブ（34人、78本） */
(() => {
  const { add, h, s, svg, txt, line, path, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, m);
  const E = '0 1|0 2|0 3|0 4|0 5|0 6|0 7|0 8|0 10|0 11|0 12|0 13|0 17|0 19|0 21|0 31|1 2|1 3|1 7|1 13|1 17|1 19|1 21|1 30|2 3|2 7|2 8|2 9|2 13|2 27|2 28|2 32|3 7|3 12|3 13|4 6|4 10|5 6|5 10|5 16|6 16|8 30|8 32|8 33|9 33|13 33|14 32|14 33|15 32|15 33|18 32|18 33|19 33|20 32|20 33|22 32|22 33|23 25|23 27|23 29|23 32|23 33|24 25|24 27|24 31|25 31|26 29|26 33|27 33|28 31|28 33|29 32|29 33|30 32|30 33|31 32|31 33|32 33'.split('|').map(x => x.split(' ').map(Number)), P = '189 153|234 184|288 129|216 129|115 123|82 159|84 132|218 156|298 164|333 157|113 160|121 213|165 96|263 171|415 195|421 99|20 142|194 227|431 176|263 145|435 147|172 209|391 205|387 83|321 21|355 29|461 120|339 74|329 104|424 120|321 192|303 92|390 165|357 132'.split('|').map(x => x.split(' ').map(Number)), Y = [...'0000000001000011001010111111111111'].map(Number), N = 34, NB = P.map(() => []); E.forEach(([a, b]) => { NB[a].push(b); NB[b].push(a); });
  const net = (al, col, lab, hot) => { const g = svg(480, 250, { 'data-fit': 1, 'aria-label': al }); E.forEach(([a, b]) => { const o = hot != null && (a === hot || b === hot); g.append(line(P[a][0], P[a][1], P[b][0], P[b][1], o ? 'lna' : 'ln', { 'stroke-width': o ? 2.5 : 1, opacity: o ? 1 : .5 })); }); P.forEach(([x, y], i) => { const [c, op, ring] = col(i); g.append(s('circle', { cx: x, cy: y, r: 10, style: 'fill:var(--card)' }), s('circle', { cx: x, cy: y, r: 10, class: c, opacity: op }), s('circle', { cx: x, cy: y, r: ring ? 12 : 10, class: 'ln', style: 'fill:none;stroke-width:' + (ring ? 3 : 1) }), txt(x, y + 4, String(lab(i)), 'm b', { style: 'font-size:10px' })); }); return g; };

  add('gnnkarate', (el, t, api) => {
    const SD = { oya: [0, 33], hasi: [16, 26], hitori: [16, 11] }; let k = 'oya', f, r, show = 0, u = 0; const view = h('div'); el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('siru')), pick(Object.keys(SD).map(q => [q, t(q)]), k, v => { k = v; reset(); }).el), view);
    function reset() { f = Array(N).fill(0); const [a, b] = SD[k]; f[a] = -1; f[b] = 1; r = 0; show = 0; draw(); }
    function step() { const g = f.map((_, i) => NB[i].reduce((q, j) => q + f[j], 0) / NB[i].length), [a, b] = SD[k]; g[a] = -1; g[b] = 1; f = g; r++; u = 1; draw(); }
    function draw() {
      const kn = f.filter(v => Math.abs(v) > 1e-9).length, [a, b] = SD[k], bad = i => show && Math.abs(f[i]) > 1e-9 && (f[i] > 0) !== (Y[i] === 1), ng = f.filter((_, i) => bad(i)).length, g = net(t('aria'), i => [f[i] < 0 ? 'fa' : f[i] > 0 ? 'fb' : 'fs', f[i] ? .3 + .7 * Math.min(1, Math.abs(f[i]) * 2) : .25, i === a || i === b], i => i + 1); if (show) P.forEach(([x, y], i) => { if (bad(i)) g.append(line(x - 13, y - 13, x + 13, y + 13, 'lnr', { 'stroke-width': 4 }), line(x - 13, y + 13, x + 13, y - 13, 'lnr', { 'stroke-width': 4 })); });
      view.replaceChildren(g, h('div', { class: 'row' }, btn(t('kiku'), step, 'pri'), ...(kn === N ? [btn(t('kotae'), () => { show = 1; draw(); })] : []), btn(t('hajime'), reset)), h('div', { class: 'read' }, rd(t('kaisu'), t('kai', { n: r })), rd(t('kimatta'), t('nin', { n: kn }) + ' / 34'), rd(t('atari'), show ? t('nin', { n: N - ng }) : '？')), msg(t(show ? ng <= 1 ? 's_1' : 's_ng' : !r ? 's_0' : kn < N ? 's_naka' : 's_zen'))); view.dataset.v = [k, r, kn, ng].join(); if (!u || !show) return; if (k === 'oya') api.done(0); else api.done(1);
    }
    reset();
  });

  add('gnnagg', (el, t, api) => {
    const PR = { a: [[3, 3], [3, 3, 3]], b: [[1, 5], [1, 1, 5, 5]], c: [[2, 6], [4, 4]], d: [[1, 2, 6], [3, 3, 3]] }, AG = { max: L => Math.max(...L), ave: L => L.reduce((x, y) => x + y) / L.length, sum: L => L.reduce((x, y) => x + y) }; let k = 'a', m = 'max', u = 0; const view = h('div'), seen = {}; el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('kumi')), pick(Object.keys(PR).map((q, i) => [q, String(i + 1)]), k, v => { k = v; u = 1; draw(); }).el), h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('matome')), pick(Object.keys(AG).map(q => [q, t(q)]), m, v => { m = v; u = 1; draw(); }).el), view);
    function draw() {
      const g = svg(480, 190, { 'data-fit': 1, 'aria-label': t('aria') }), R = PR[k].map(AG[m]), same = R[0] === R[1]; PR[k].forEach((L, q) => { const cx = 120 + q * 240, cy = 96; L.forEach((v, i) => { const a = -Math.PI / 2 + i / L.length * 2 * Math.PI + (L.length === 2 ? Math.PI / 2 : 0), x = cx + 74 * Math.cos(a), y = cy + 68 * Math.sin(a); g.append(line(cx, cy, x, y, 'ln')); g.append(s('circle', { cx: x, cy: y, r: 17, class: 'bxb' }), txt(x, y + 5, String(v), 'm b')); }); g.append(s('circle', { cx, cy, r: 24, class: same ? 'bxr' : 'bxg' }), txt(cx, cy + 5, String(R[q]), 'm b')); }); g.append(txt(240, 101, same ? '＝' : '≠', 'm xl'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kubetu'), t(same ? 'dekinai' : 'dekiru'), same ? 'bad' : 'ok')), msg(t(same ? 's_onaji' : 's_tigau'))); view.dataset.v = [k, m, R.join('/')].join(); if (!u) return; seen[k + m] = same; if (same) api.done(0); if (seen.csum === true) api.done(1);
    }
    draw();
  });

  add('gnnsmooth', (el, t, api) => {
    const r0 = rng(12), X0 = P.map(() => r0() * 2 - 1); let L = 0, u = 0, me = 16; const view = h('div'); el.append(slider(t('sou'), 0, 40, 1, L, x => t('so', { n: x }), x => { L = +x; u = 1; draw(); }).el, h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('miru')), pick([[16, '17'], [0, '1'], [26, '27']], me, v => { me = +v; u = 1; draw(); }).el), view);
    function draw() {
      let X = X0, S = new Set([me]); for (let l = 0; l < L; l++) { X = X.map((v, i) => (v + NB[i].reduce((q, j) => q + X[j], 0)) / (NB[i].length + 1)); const Q = new Set(S); S.forEach(i => NB[i].forEach(j => Q.add(j))); S = Q; } const mx = Math.max(...X), mn = Math.min(...X), sp = (mx - mn) / (Math.max(...X0) - Math.min(...X0)), g = net(t('aria'), i => [X[i] < 0 ? 'fa' : 'fb', .12 + .88 * Math.min(1, Math.abs(X[i])), S.has(i)], i => i + 1);
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('todoku', { n: me + 1 }), t('nin', { n: S.size })), rd(t('tigai'), Math.round(sp * 100) + '%', sp < .05 ? 'bad' : '')), msg(t(!L ? 's_0' : sp < .05 ? 's_onaji' : S.size < N ? 's_tikaku' : 's_zen'))); view.dataset.v = [L, me, S.size, sp.toFixed(3)].join(); if (!u) return; if (L && S.size === N && sp > .08) api.done(0); if (sp < .05) api.done(1);
    }
    draw();
  });
})();
