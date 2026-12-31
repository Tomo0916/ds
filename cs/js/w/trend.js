/* 技術紹介「急上昇」：何が、話題なのか */
(() => {
  const { add, h, s, svg, txt, line, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = (m, c) => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, c ? h('b', { class: c }, m) : m), pa = P => P.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('');

  add('burstup', (el, t, api) => {
    /* [ふだんの1時間の数, いまの1時間の数] */
    const D = [['tenki', 9000, 9600], ['ohayo', 7000, 7100], ['jishin', 40, 5200], ['kashu', 900, 4200], ['neko', 2500, 2450], ['nazo', 1, 9], ['ame', 1500, 2100], ['shima', 2, 11]]; let m = 'n', mn = 0; const view = h('div'), seen = {}, SC = { n: d => d[2], r: d => d[2] / d[1], z: d => (d[2] - d[1]) / Math.sqrt(d[1]) }; el.append(h('div', { class: 'row' }, pick([['n', t('mn')], ['r', t('mr')], ['z', t('mz')]], 'n', v => { m = v; draw(1); }).el), view);
    function draw(u) { const L = D.map(d => [...d, SC[m](d)]).sort((a, b) => b[3] - a[3]), mx = L[0][3], g = svg(480, 284, { 'data-fit': 1, 'aria-label': t('aria', { a: t('w_' + L[0][0]) }) }); L.forEach((d, i) => { const y = 4 + i * 35, w = Math.max(2, d[3] / mx * 150); g.append(txt(14, y + 20, i + 1, 's b'), txt(34, y + 20, t('w_' + d[0]), 'b'), txt(150, y + 20, d[1].toLocaleString() + ' → ' + d[2].toLocaleString(), 's'), s('rect', { x: 262, y: y + 3, width: w, height: 24, class: i < 3 ? 'fa' : 'fb' }), txt(270 + w, y + 20, m === 'n' ? '' : m === 'r' ? t('bai', { n: d[3] < 10 ? d[3].toFixed(1) : Math.round(d[3]) }) : d[3].toFixed(0), 's')); }); view.replaceChildren(g, msg(t('s_' + m))); if (!u) return; seen[m] = 1; if (seen.r) api.done(0); if (seen.r && seen.z) api.done(1); }
    draw();
  });

  add('gravrank', (el, t, api) => {
    /* 点 = 票 / (時間+2)^G */
    const P = [['a', 400, 24, 90], ['b', 120, 6, 30], ['c', 40, 1.5, 14], ['d', 900, 72, 60], ['e', 15, .3, 6]]; let G = 0; const view = h('div'); el.append(slider(t('g'), 0, 30, 1, 0, v => (v / 10).toFixed(1), v => { G = +v / 10; draw(1); }).el, view);
    function draw(u) { const L = P.map(p => [...p, p[1] / (p[2] + 2) ** G]).sort((a, b) => b[4] - a[4]), mx = L[0][4], g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria', { a: t('n_' + L[0][0]) }) }); L.forEach((p, i) => { const y = 4 + i * 39, w = Math.max(2, p[4] / mx * 160); g.append(txt(12, y + 23, i + 1, 'b'), txt(32, y + 15, t('n_' + p[0]), 's b'), txt(32, y + 31, t('inf', { v: p[1], h: p[2] < 1 ? t('mi', { n: Math.round(p[2] * 60) }) : t('ji', { n: p[2] }) }), 's'), s('rect', { x: 262, y: y + 4, width: w, height: 26, class: i ? 'fb' : 'fa' })); }); view.replaceChildren(g, h('div', { class: 'read' }, rd(t('top'), t('n_' + L[0][0]))), msg(t(L[0][0] === 'd' ? 's0' : L[0][0] === 'a' ? 's1' : L[0][0] === 'b' || L[0][0] === 'c' ? 's2' : 's3'))); if (!u) return; if (L[0][0] === 'b' || L[0][0] === 'c') api.done(0); if (L[0][0] === 'e') api.done(1); }
    draw();
  });

  add('usual', (el, t, api) => {
    /* 「ふだん」を、どれだけ昔まで見て決めるか。3つの話題の1週間 */
    const r = rng(5), n = 168, S = { day: [...Array(n)].map((_, i) => 100 + 80 * Math.sin((i % 24 - 9) / 24 * 6.283) + r() * 12), hit: [...Array(n)].map((_, i) => 20 + r() * 6 + (i >= 96 ? 220 * Math.exp(-(i - 96) / 60) : 0)) }; let w = 6, k = 'day', cy = 0; const view = h('div'), seen = {}; el.append(h('div', { class: 'row' }, pick([['day', t('kd')], ['hit', t('kh')]], 'day', v => { k = v; draw(1); }).el), h('div', { class: 'row' }, pick([['6', t('w6')], ['24', t('w24')], ['wk', t('wk')]], '6', v => { w = v === 'wk' ? 'wk' : +v; draw(1); }).el), view);
    function draw(u) { const V = S[k], B = V.map((_, i) => { if (w === 'wk') { let a = 0, c = 0; for (let j = i - 24; j >= 0 && c < 3; j -= 24) { a += V[j]; c++; } return c ? a / c : null; } if (i < w) return null; let a = 0; for (let j = i - w; j < i; j++) a += V[j]; return a / w; }), F = V.map((v, i) => B[i] !== null && v > B[i] * 1.6), g = svg(480, 210, { 'data-fit': 1, 'aria-label': t('aria') }), X = i => 10 + i * 2.76, Y = v => 180 - v * .66; for (let d = 0; d <= 7; d++) g.append(line(X(d * 24), 6, X(d * 24), 180, 'ln dash')); F.forEach((f, i) => f && g.append(s('rect', { x: X(i) - 1.4, y: 6, width: 2.9, height: 174, class: 'fr', style: 'opacity:.35' }))); g.append(s('path', { d: pa(V.map((v, i) => [X(i), Y(v)])), class: 'lnb', style: 'fill:none;stroke-width:2.4' })); const b = B.map((v, i) => [X(i), v === null ? null : Y(v)]).filter(p => p[1] !== null); g.append(s('path', { d: pa(b), class: 'lna', style: 'fill:none;stroke-width:1.8' }), txt(10, 202, t('a0'), 's'), txt(470, 202, t('a1'), 'e s')); const c = F.filter(Boolean).length; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('ct'), t('hr', { n: c }))), msg(t(k + '_' + w))); if (!u) return; if (k === 'day' && c === 0) api.done(0); if (k === 'hit') seen[w] = 1; if (Object.keys(seen).length >= 2) api.done(1); }
    draw();
  });
})();
