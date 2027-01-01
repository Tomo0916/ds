/* 講座「同じ組かどうかを、すぐ答える」 */
(() => {
  const { add, h, svg, txt, box, line, path, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('tsunagu', (el, t, api) => {
    const N = 6, ORD = [[0, 1], [2, 3], [1, 2], [4, 5], [3, 4]];
    let k = 0, u = 0; const view = h('div');
    el.append(slider(t('kaisuu'), 0, ORD.length, 1, 0, v => v + ' ' + t('kai'), v => { k = +v; u = 1; draw(); }).el, view);
    function build(n) {
      const oya = [...Array(N).keys()], sz = Array(N).fill(1);
      const find = x => { while (oya[x] !== x) x = oya[x]; return x; };
      for (let i = 0; i < n; i++) { let [a, b] = ORD[i].map(find); if (a === b) continue;
        if (sz[a] > sz[b]) [a, b] = [b, a]; oya[a] = b; sz[b] += sz[a]; }
      return { oya, find };
    }
    function draw() {
      const { oya, find } = build(k);
      const gr = new Set([...Array(N).keys()].map(find)).size;
      const same = find(0) === find(5);
      const g = svg(480, 192, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 20, t('jiku'), 's'));
      const X = 50, D = 76, Y = 100;
      for (let i = 0; i < N; i++) {
        const r = find(i), root = oya[i] === i;
        g.append(box(X + i * D - 20, Y, 40, 28, root ? 'bxk' : 'bxa', 5), txt(X + i * D, Y + 19, String(i), 'm s'));
        if (!root) { const j = oya[i];
          g.append(path(`M ${X + i * D} ${Y} C ${X + i * D} ${Y - 40} ${X + j * D} ${Y - 40} ${X + j * D} ${Y}`, 'lna arr')); }
      }
      g.append(txt(20, 150, t('kumi') + '：' + gr + '　' + t('daihyou') + '：' + [...Array(N).keys()].map(find).join(' '), 's g'));
      g.append(txt(20, 172, t('toi') + '：' + t(same ? 'hai' : 'iie'), 's' + (same ? ' ac' : '')));
      g.append(txt(20, 190, t(same ? 'h_tsunagatta' : 'h_mada'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kumi'), String(gr)), rd(t('toi'), t(same ? 'hai' : 'iie'), same ? 'ok' : '')),
        msg(t(same ? 's_zenbu' : k === 0 ? 's_hajime' : 's_tochuu')));
      view.dataset.v = [k, gr, same].join(); if (!u) return;
      if (k > 0 && !same) api.done(0); if (same) api.done(1);
    }
    draw();
  });

  add('kufuu', (el, t, api) => {
    const K = ['nashi', 'size', 'asshuku', 'ryouhou'];
    let k = 'nashi', n = 64, u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick(K.map(x => [x, t('f_' + x)]), 'nashi', v => { k = v; u = 1; draw(); }).el),
      slider(t('kosuu'), 8, 128, 8, 64, v => v + ' ' + t('ko'), v => { n = +v; u = 1; draw(); }).el, view);
    function sim(n, cs, ka) {
      const oya = [...Array(n).keys()], sz = Array(n).fill(1); let c = 0;
      const find = x => { let p = x; while (oya[p] !== p) { c++; p = oya[p]; }
        if (ka) { while (oya[x] !== p) { const nx = oya[x]; oya[x] = p; x = nx; } } return p; };
      for (let i = 0; i < n - 1; i++) { let a = find(i), b = find(i + 1); if (a === b) continue;
        if (cs && sz[a] > sz[b]) { const z = a; a = b; b = z; } oya[a] = b; sz[b] += sz[a]; }
      const dep = x => { let d = 0; while (oya[x] !== x) { x = oya[x]; d++; } return d; };
      let mx = 0; for (let i = 0; i < n; i++) mx = Math.max(mx, dep(i));
      c = 0; for (let i = 0; i < n; i++) find(i); const a1 = c;
      c = 0; for (let i = 0; i < n; i++) find(i); const a2 = c;
      return [mx, a1, a2];
    }
    function draw() {
      const cs = k === 'size' || k === 'ryouhou', ka = k === 'asshuku' || k === 'ryouhou';
      const [mx, a1, a2] = sim(n, cs, ka), base = sim(n, false, false);
      const g = svg(480, 196, { 'data-fit': 1, 'aria-label': t('aria2') });
      g.append(txt(20, 20, t('jiku2'), 's'));
      const rows = [[t('fukasa'), mx, base[0]], [t('ikkaime'), a1, base[1]], [t('nikaime'), a2, base[1]]];
      rows.forEach((r, i) => {
        const y = 40 + i * 38, w = Math.max(3, 250 * r[1] / Math.max(1, r[2]));
        g.append(txt(20, y + 14, r[0], 's g'), box(170, y, w, 20, r[1] <= r[2] / 4 ? 'bxg' : r[1] >= r[2] ? 'bxr' : 'bxa', 3),
          txt(470, y + 14, r[1].toLocaleString(), 's e'));
      });
      g.append(txt(20, 170, t('kurabe') + '：' + t('f_nashi') + ' ' + base[1].toLocaleString() + ' → ' + a1.toLocaleString(), 's g'),
        txt(20, 192, t('h_' + k), 's' + (k === 'nashi' ? ' r' : ' ac')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('fukasa'), String(mx), mx <= 2 ? 'ok' : 'bad'), rd(t('nikaime'), a2.toLocaleString())),
        msg(t('s2_' + k)));
      view.dataset.v = [k, n, mx, a1, a2].join(); if (!u) return;
      if (k === 'nashi') api.done(0); if (k === 'ryouhou') api.done(1);
    }
    draw();
  });

  add('rensetsu', (el, t, api) => {
    const N = 9, E = [[0, 1], [3, 4], [6, 7], [1, 2], [4, 5], [7, 8], [0, 3], [5, 8], [2, 6]];
    let k = 3, u = 0; const view = h('div');
    el.append(slider(t('hen'), 0, E.length, 1, 3, v => v + ' ' + t('hon'), v => { k = +v; u = 1; draw(); }).el, view);
    function draw() {
      const oya = [...Array(N).keys()], sz = Array(N).fill(1);
      const find = x => { while (oya[x] !== x) x = oya[x]; return x; };
      for (let i = 0; i < k; i++) { let [a, b] = E[i].map(find); if (a === b) continue;
        if (sz[a] > sz[b]) { const z = a; a = b; b = z; } oya[a] = b; sz[b] += sz[a]; }
      const gr = new Set([...Array(N).keys()].map(find)).size, same = find(0) === find(8);
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria3') });
      g.append(txt(20, 20, t('jiku3'), 's'));
      const X = 150, D = 60, Y = 44;
      const col = ['bxa', 'bxb', 'bxg', 'bxk', 'bxs'];
      const roots = [...new Set([...Array(N).keys()].map(find))];
      for (let i = 0; i < k; i++) { const [a, b] = E[i];
        g.append(line(X + (a % 3) * D, Y + Math.floor(a / 3) * D, X + (b % 3) * D, Y + Math.floor(b / 3) * D, 'lna')); }
      for (let i = 0; i < N; i++) {
        const cx = X + (i % 3) * D, cy = Y + Math.floor(i / 3) * D, ci = roots.indexOf(find(i)) % col.length;
        g.append(box(cx - 17, cy - 14, 34, 28, col[ci], 14), txt(cx, cy + 5, String(i), 'm s'));
      }
      g.append(txt(20, 60, t('kumi') + '：' + gr, 's'), txt(20, 86, t('toi3') + '：' + t(same ? 'hai' : 'iie'), 's' + (same ? ' ac' : '')));
      g.append(txt(20, 196, t(same ? 'h_tsuita' : 'h_betsu'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kumi'), String(gr)), rd(t('toi3'), t(same ? 'hai' : 'iie'), same ? 'ok' : '')),
        msg(t(same ? 's3_tsuita' : 's3_betsu')));
      view.dataset.v = [k, gr, same].join(); if (!u) return;
      if (!same) api.done(0); else api.done(1);
    }
    draw();
  });
})();
