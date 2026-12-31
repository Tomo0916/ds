/* 講座「読む人は何人でも、書く人は1人」 */
(() => {
  const { add, h, s, svg, txt, line, arrow, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, m);

  /* 部屋に入る人の予定。[来る時刻, 種類(0読む 1書く), かかる時間] */
  const run = (jobs, mode) => { /* mode: 'one' 1人ずつ, 'read' 読む人優先, 'write' 書く人が待っていたら新しい読む人は入れない */
    const Q = jobs.map((j, i) => ({ i, t: j[0], w: j[1], d: j[2], s: -1, e: -1 })); for (let c = 0; c < 200 && Q.some(q => q.s < 0); c++) { const inn = Q.filter(q => q.s >= 0 && q.e > c), wait = Q.filter(q => q.s < 0 && q.t <= c); for (const q of wait) { const now = Q.filter(x => x.s >= 0 && x.e > c); let ok; if (mode === 'one') ok = !now.length; else if (q.w) ok = !now.length && (mode === 'write' || !wait.some(x => !x.w && x.s < 0 && x.t < q.t)); else ok = !now.some(x => x.w) && (mode === 'read' || !wait.some(x => x.w && x.s < 0 && x.t < q.t)); if (ok) { q.s = c; q.e = c + q.d; } } } return Q; };

  add('rwroom', (el, t, api) => {
    const J = [[0, 0, 4], [0, 0, 5], [1, 0, 4], [2, 1, 2], [3, 0, 3], [5, 0, 4], [7, 0, 4], [9, 0, 4], [11, 0, 4], [13, 0, 3]]; let m = 'one'; const seen = {}, view = h('div'); el.append(h('div', { class: 'row' }, pick(['one', 'read', 'write'].map(k => [k, t(k)]), m, v => { m = v; draw(1); }).el), view);
    function draw(u) {
      const Q = run(J, m), end = Math.max(...Q.map(q => q.e)), M = 40, g = svg(480, 276, { 'data-fit': 1, 'aria-label': t('aria') }), X = v => 66 + v * 10.2; [0, 10, 20, 30, 40].forEach(v => g.append(line(X(v), 6, X(v), 250, 'ln', { style: 'opacity:.25' }), txt(X(v), 268, v + '', 'm s'))); Q.forEach((q, i) => { const y = 8 + i * 24; g.append(txt(4, y + 15, t(q.w ? 'kaku' : 'yomu'), 's' + (q.w ? ' b' : '')), s('rect', { x: X(q.t), y: y + 7, width: X(q.s) - X(q.t), height: 5, class: 'fs' }), s('rect', { x: X(q.s), y, width: X(q.e) - X(q.s) - 1, height: 19, rx: 4, class: q.w ? 'fa' : 'fb' })); });
      const wq = Q.find(q => q.w), av = Q.filter(q => !q.w).reduce((a, q) => a + q.s - q.t, 0) / 9; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('owari'), t('n', { n: end })), rd(t('wmati'), t('n', { n: wq.s - wq.t }), wq.s - wq.t > 9 ? 'bad' : ''), rd(t('rmati'), t('n', { n: av.toFixed(1) }))), msg(t('s_' + m))); view.dataset.v = [end, wq.s - wq.t, av.toFixed(1)].join(); if (!u) return; seen[m] = 1; if (seen.read) api.done(0); if (seen.one && seen.read && seen.write || seen.read && seen.write) api.done(1);
    }
    draw();
  });

  add('rwver', (el, t, api) => {
    /* 書く人は写しを作って直し、番号札（矢印）を付けかえる。前から読んでいる人が全員出たら、古いほうを捨てる */
    let vers = [{ id: 1, r: 0 }], cur = 1, draft = null, log = 's0', stale = 0, thrown = 0; const view = h('div'), row = h('div', { class: 'row' }); el.append(row, view);
    const act = { yomi: () => { vers.find(v => v.id === cur).r++; log = 's_yomi'; }, deru: id => { const v = vers.find(q => q.id === id); v.r--; log = v.id !== cur && !v.r ? 's_kara' : 's_deru'; }, kopi: () => { draft = cur + 1; log = 's_kopi'; }, kae: () => { vers.push({ id: draft, r: 0 }); if (vers.find(v => v.id === cur).r) stale = 1; cur = draft; draft = null; log = 's_kae'; }, sute: id => { const v = vers.find(q => q.id === id); if (v.r) { log = 's_abunai'; return; } vers = vers.filter(q => q.id !== id); thrown++; log = 's_sute'; if (stale) api.done(1); } };
    const go = (k, a) => { act[k](a); if (stale && vers.length > 1 && vers[0].r && vers.find(v => v.id === cur).r) api.done(0); draw(); };
    function draw() {
      row.replaceChildren(btn(t('b_yomi'), () => go('yomi')), draft ? btn(t('b_kae'), () => go('kae')) : btn(t('b_kopi'), () => { if (vers.length >= 3) { log = 's_ippai'; draw(); return; } go('kopi'); }));
      const g = svg(480, 206, { 'data-fit': 1, 'aria-label': t('aria', { n: cur }) }), all = [...vers.map(v => ({ ...v })), ...(draft ? [{ id: draft, dr: 1, r: 0 }] : [])], W = 148; all.forEach((v, i) => { const x = 8 + i * 158, on = v.id === cur; if (on) { g.append(txt(x + W / 2, 18, t('ima'), 'm s b'), arrow(x + W / 2, 24, x + W / 2, 50, 'lna')); } g.append(s('rect', { x, y: 54, width: W, height: 62, rx: 10, class: v.dr ? 'bx' : on ? 'bxa' : 'bxs', 'stroke-dasharray': v.dr ? '5 4' : 'none' }), txt(x + W / 2, 80, t('han', { n: v.id }), 'm b'), txt(x + W / 2, 102, t('nedan', { n: 100 + v.id * 20 }), 'm s')); for (let k = 0; k < Math.min(7, v.r); k++) g.append(s('circle', { cx: x + 14 + k * 20, cy: 138, r: 8, class: 'fb' })); g.append(txt(x + W / 2, 172, v.dr ? t('syori') : t('nin', { n: v.r }), 'm s')); });
      const act2 = h('div', { class: 'row' }, ...vers.flatMap(v => [...(v.r ? [btn(t('b_deru', { n: v.id }), () => go('deru', v.id))] : []), ...(v.id !== cur ? [btn(t('b_sute', { n: v.id }), () => go('sute', v.id))] : [])])); view.replaceChildren(g, act2, h('div', { class: 'read' }, rd(t('nokori'), t('ko', { n: vers.length })), rd(t('suteta'), t('ko', { n: thrown }))), msg(t(log))); view.dataset.v = [cur, vers.length, thrown].join();
    }
    draw();
  });

  add('rwtry', (el, t, api) => {
    /* 番号を見て、計算して、番号が変わっていなければ書く。人数と、ぶつかりやすさ */
    let n = 2, spot = 50; const memo = {}; const sim = (n, spot, lock) => { const r = rng(n * 97 + spot), T = 4000, W = 6; let done = 0, waste = 0; if (lock) { /* 全体を1つのロックで */ return [Math.floor(T / (W + 1)), 0]; } const st = [...Array(n)].map(() => ({ k: 0, p: r() * W | 0, v: 0 })), ver = Array(spot).fill(0); st.forEach(q => { q.k = r() * spot | 0; }); for (let c = 0; c < T; c++) for (const q of st) { if (++q.p < W) continue; if (ver[q.k] === q.v) { ver[q.k]++; done++; q.k = r() * spot | 0; } else waste++; q.v = ver[q.k]; q.p = 0; } return [done, waste]; };
    const view = h('div'); el.append(h('div', { class: 'row' }, slider(t('nin'), 1, 16, 1, n, v => t('ri', { n: v }), v => { n = +v; draw(1); }).el), h('div', { class: 'row' }, pick([[50, t('b50')], [1, t('b1')]], 50, v => { spot = +v; draw(1); }).el), view);
    function draw(u) {
      const g = svg(480, 226, { 'data-fit': 1, 'aria-label': t('aria') }), get = k => memo[k + '_' + spot] = memo[k + '_' + spot] || sim(k, spot), mx = spot === 50 ? 11000 : 2200, X = k => 50 + (k - 1) * 27, Y = v => 188 - v / mx * 168, L = sim(1, 1, 1)[0]; g.append(line(44, 188, 470, 188, 'ln')); let d = ''; for (let k = 1; k <= 16; k++) { const [a, w] = get(k); g.append(s('rect', { x: X(k) - 9, y: Y(a), width: 18, height: 188 - Y(a), class: k === n ? 'fa' : 'fb' })); const top = Math.min(168, w / mx * 168); g.append(s('rect', { x: X(k) - 9, y: Math.max(20, Y(a) - top), width: 18, height: Math.min(top, Y(a) - 20), class: 'fs', style: 'opacity:.5' })); if (k % 3 === 1) g.append(txt(X(k), 208, t('ri', { n: k }), 'm s')); } g.append(line(44, Y(L), 470, Y(L), 'lnr dash'), line(50, 12, 74, 12, 'lnr dash'), txt(80, 16, t('hitori'), 's'));
      const [a, w] = get(n); view.replaceChildren(g, h('div', { class: 'read' }, rd(t('deki'), t('kai', { n: a.toLocaleString() })), rd(t('muda'), Math.round(w / (a + w) * 100) + '%', w > a ? 'bad' : '')), msg(t(n === 1 ? 's_1' : spot === 50 ? 's_barabara' : n < 6 ? 's_onaji' : 's_kenka'))); view.dataset.v = [a, w].join(); if (!u) return; if (spot === 50 && n >= 8) api.done(0); if (spot === 1 && w > a * 2) api.done(1);
    }
    draw();
  });
})();
