/* 単元「仮想メモリ」 */
(() => {
  const { add, h, s, svg, txt, box, line, path, btn, pick, slider, rng } = window.CS;
  add('translate', (el, t, api) => {
    const M = [{ 0: 5, 1: 2, 2: 9, 4: 11, 7: 3 }, { 0: 8, 1: 6, 2: 1, 4: 11, 6: 10 }]; let k = 0, a = 9000; const view = h('div'), last = {};
    el.append(pick([[0, t('p1')], [1, t('p2')]], k, v => { k = v; draw(true); }).el, slider(t('addr'), 0, 32767, 1, a, v => String(v), v => { a = v; draw(true); }).el, view);
    function draw(u) {
      const p = a >> 12, o = a & 4095, f = M[k][p], g = svg(480, 372, { 'aria-label': `${t('page', { n: p })} → ${f === undefined ? '—' : t('page', { n: f })}` }), Y = i => 34 + i * 41, Z = i => 34 + i * 27.6;
      g.append(txt(4, 18, t('virt'), 'b', { style: 'font-size:12.5px' }), txt(401, 18, t('phys'), 'm b'));
      Object.entries(M[k]).forEach(([v, r]) => { if (+v !== p) g.append(path(`M154 ${Y(+v) + 17}C226 ${Y(+v) + 17} 254 ${Z(r) + 12} 324 ${Z(r) + 12}`, 'lns')); });
      for (let i = 0; i < 8; i++) { const has = M[k][i] !== undefined, on = i === p; g.append(box(4, Y(i), 150, 34, on ? (has ? 'bxa' : 'bxr') : has ? 'bxb' : 'bxs', 6), txt(79, Y(i) + 22, t('page', { n: i }) + (has ? '' : '　×'), 'm ' + (on ? 'b' : has ? '' : 's'))); if (on) g.append(s('rect', { x: 6 + o / 4096 * 142, y: Y(i) + 2, width: 4, height: 30, class: 'fk' })); }
      for (let i = 0; i < 12; i++) { const on = i === f, w = [0, 1].filter(q => Object.values(M[q]).includes(i)); g.append(box(326, Z(i), 150, 23, on ? 'bxa' : w.includes(k) ? 'bxb' : 'bxs', 5), txt(401, Z(i) + 16, t('page', { n: i }), 'm ' + (on ? 'b' : 's'), { style: 'font-size:12px' })); if (on) g.append(s('rect', { x: 328 + o / 4096 * 142, y: Z(i) + 2, width: 4, height: 19, class: 'fk' })); }
      if (f !== undefined) g.append(path(`M154 ${Y(p) + 17}C226 ${Y(p) + 17} 254 ${Z(f) + 12} 324 ${Z(f) + 12}`, 'lna'));
      view.replaceChildren(g, h('p', { class: 'msg mono' }, t('calc', { a, p, o })), h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, f === undefined ? h('b', { class: 'ng' }, t('ng', { p })) : t('ok', { p, f, o, r: f * 4096 + o }), f === 11 ? ' ' + t('share') : ''));
      last[k] = a; if (!u) return; if (last[0] === last[1] && f !== undefined && f !== 11 && M[1 - k][p] !== undefined) api.done(0); if (f === undefined) api.done(1); if (f === 11) api.done(2);
    }
    draw();
  });
  add('paging', (el, t, api) => {
    const S = { near: [1, 2, 1, 2, 3, 1, 2, 3, 3, 4, 5, 4, 5, 3, 4, 5, 4, 5], seq: [1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5] }; let m = 'near', n = 3, alg = 'FIFO'; const view = h('div'), seen = new Set(), b = new Set();
    el.append(pick([['near', t('near')], ['seq', t('seq')]], m, v => { m = v; draw(true); }).el, h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('alg')), pick([['FIFO', 'FIFO'], ['LRU', 'LRU']], alg, v => { alg = v; draw(true); }).el), slider(t('frames'), 1, 5, 1, n, v => String(v), v => { n = Math.round(v); draw(true); }).el, view);
    function draw(u) {
      const R = S[m], W = 472 / R.length, g = svg(480, 60 + n * 40, { 'aria-label': '' }); let q = [], slot = Array(n).fill(null), F = 0;
      R.forEach((x, i) => {
        const hit = slot.includes(x), X = 4 + i * W;
        if (hit) { if (alg === 'LRU') { q.splice(q.indexOf(x), 1); q.push(x); } } else { F++; let k = slot.indexOf(null); if (k < 0) k = slot.indexOf(q.shift()); slot[k] = x; q.push(x); }
        g.append(box(X + 1, 4, W - 4, 34, hit ? 'bxs' : 'bxr', 6), txt(X + W / 2, 27, x, 'm b mono l'));
        slot.forEach((v, k) => { const on = v === x; g.append(box(X + 1, 52 + k * 40, W - 4, 34, v === null ? 'bxs' : on ? (hit ? 'bxg' : 'bxr') : 'bx', 6)); if (v !== null) g.append(txt(X + W / 2, 75 + k * 40, v, 'm mono' + (on ? ' b' : ''))); });
      });
      const f1 = v => v >= 10 ? Math.round(v).toLocaleString('en') : v.toFixed(1); g.setAttribute('aria-label', t('res', { n: R.length, f: F }).replace(/<[^>]+>/g, ''));
      view.replaceChildren(g, h('p', { class: 'msg', html: '<b>' + t.html('res', { n: R.length, f: F }) + '</b>' }), h('p', { class: 'lbl' }, t('time', { t: f1(R.length * .1 + F * 80), m: f1(R.length * .1) })));
      if (!u) return; if (m === 'near') { seen.add(n); if (seen.size === 5) api.done(0); } if (m === 'seq' && alg === 'FIFO') { b.add(n); if (b.has(3) && b.has(4)) api.done(1); }
    }
    draw(); seen.add(n);
  });
})();
