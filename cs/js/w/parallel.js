/* 単元「並列計算」 */
(() => {
  const { add, h, s, svg, txt, box, line, btn, pick } = window.CS, C = ['a', 'b', 'g', 'k'];
  add('split', (el, t, api) => {
    const J = [3, 3, 6, 2, 8, 2, 3, 6, 12, 3], seen = new Set(); let W, sel, how;
    const pool = h('div', { class: 'row' }), lanes = h('div', { style: 'display:grid;gap:8px;margin:10px 0' }), read = h('div', { class: 'read' }), msg = h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.5em' });
    const auto = (ord, k) => { W = Array(10).fill(-1); const L = [0, 0, 0, 0]; ord.forEach(i => { const w = L.indexOf(Math.min(...L)); W[i] = w; L[w] += J[i]; }); how = k; seen.add(k); if (seen.size === 2) api.done(1); draw(); };
    const ids = J.map((_, i) => i);
    el.append(h('p', { class: 'lbl' }, t('pool')), pool, lanes, h('div', { class: 'row' }, btn(t('g1'), () => auto(ids, 'g1'), 'sm'), btn(t('g2'), () => auto([...ids].sort((a, b) => J[b] - J[a]), 'g2'), 'sm'), btn(t('reset'), () => init(), 'sm')), read, msg);
    function init() { W = Array(10).fill(-1); sel = 0; how = ''; draw(); }
    function draw() {
      const L = [0, 0, 0, 0]; W.forEach((w, i) => { if (w >= 0) L[w] += J[i]; }); const mx = Math.max(...L), sc = Math.max(18, mx), rest = ids.filter(i => W[i] < 0); if (!rest.includes(sel)) sel = rest[0];
      pool.replaceChildren(...(rest.length ? rest.map(i => { const b = btn(String(J[i]), () => { sel = i; draw(); }, 'sm' + (i === sel ? ' on' : '')); b.setAttribute('aria-pressed', String(i === sel)); return b; }) : [h('span', { class: 'lbl' }, '0')]));
      lanes.replaceChildren(...L.map((v, w) => { const b = btn(t('who', { n: 'ABCD'[w] }), () => { W[sel] = w; how = ''; draw(); }, 'sm'); b.disabled = !rest.length;
        return h('div', { style: 'display:grid;grid-template-columns:auto minmax(0,1fr) 46px;gap:8px;align-items:center' }, b, h('div', { style: 'display:flex;height:36px;background:var(--soft);border-radius:8px;overflow:hidden' }, ...ids.filter(i => W[i] === w).map(i => h('button', { type: 'button', class: 'cell ' + (v === mx ? 'a' : 'b'), style: `width:${J[i] / sc * 100}%;min-width:0;padding:0;border:0;border-right:2px solid var(--card);border-radius:0;font:600 14px var(--mono);cursor:pointer`, onclick: () => { W[i] = -1; sel = i; how = ''; draw(); } }, String(J[i])))), h('span', { class: 'lbl' }, t('sum', { n: v }))); }));
      read.replaceChildren(h('span', {}, t('end') + ' ', h('b', {}, String(mx)), ' ' + t('min')), h('span', {}, t('total') + ' ', h('b', {}, '48'), ' ' + t('min')));
      if (rest.length) { msg.innerHTML = t.html('left', { n: rest.length }); return; }
      msg.innerHTML = (how ? t.html('r_' + how) + '<br>' : '') + `<b class="${mx <= 14 ? 'ok' : ''}">${mx === 12 ? t('r_best') : t(mx <= 14 ? 'r_good' : 'r_bad', { n: mx })}</b>`;
      if (!how && mx <= 14) api.done(0); if (mx === 12) api.done(2);
    }
    init();
  });

  add('gather', (el, t, api) => {
    const A = [3, 1, 4, 1, 5, 9, 2, 6]; let m = 1, d = 0; const view = h('div'), read = h('p', { class: 'lbl', 'aria-live': 'polite' }), msg = h('p', { class: 'msg', 'aria-live': 'polite' });
    const b1 = btn(t('next'), () => { d++; draw(); }, 'primary'), sel = pick([[1, t('m1')], [2, t('m2')]], 1, v => { m = v; d = 0; draw(); });
    el.append(sel.el, view, h('div', { class: 'row' }, b1, btn(t('reset'), () => { d = 0; draw(); }, 'sm')), read, msg);
    function draw() {
      const max = m === 1 ? 7 : 3, X = i => 28 + i * 60, H = 40, R = m === 1 ? 38 : 80, g = svg(480, 330, { 'aria-label': t('aria', { d }) }), put = (x, y, v, on) => g.append(s('circle', { cx: x, cy: y, r: 15, class: on ? 'bx bxa' : 'bx' }), txt(x, y + 5, v, 'm mono b'));
      let n = 0; const Y = k => 24 + H + (k - 1) * R + 14;
      if (m === 1) { let sum = A[0], px = X(0), py = 24; for (let k = 1; k <= d; k++) { sum += A[k]; const x = X(k), y = Y(k); g.append(line(px, py, x, y, 'ln'), line(x, 24, x, y, 'ln')); px = x; py = y; n++; } sum = A[0]; for (let k = 1; k <= d; k++) { sum += A[k]; put(X(k), Y(k), sum, k === d); } }
      else { let cur = A.map((v, i) => ({ v, x: X(i), y: 24 })); const N = []; for (let k = 1; k <= d; k++) { const nx = []; for (let i = 0; i < cur.length; i += 2) { const a = cur[i], b = cur[i + 1], c = { v: a.v + b.v, x: (a.x + b.x) / 2, y: Y(k), on: k === d }; g.append(line(a.x, a.y, c.x, c.y, 'ln'), line(b.x, b.y, c.x, c.y, 'ln')); nx.push(c); N.push(c); n++; } cur = nx; } N.forEach(c => put(c.x, c.y, c.v, c.on)); }
      A.forEach((v, i) => g.append(box(X(i) - 17, 8, 34, 32, 'bx bxb'), txt(X(i), 29, v, 'm mono b')));
      view.replaceChildren(g); read.textContent = t('n0', { a: n, d }); msg.innerHTML = d === max ? `<b class="ok">${t.html('fin' + m)}</b>` : d ? '' : t.html('start'); b1.disabled = d >= max; if (d === max) api.done(m - 1);
    }
    draw();
  });

  add('simd', (el, t) => {
    const g = svg(480, 250, { 'aria-label': t('cap') }), W = 56, X = i => 20 + i * W, r = (y, k, wide) => {
      g.append(txt(20, y - 12, t(k), 'l b'));
      for (let i = 0; i < 8; i++) g.append(box(X(i), y, W - (wide ? 0 : 10), 30, 'bx bxb', wide ? 0 : 6), txt(X(i) + (W - (wide ? 0 : 10)) / 2, y + 20, `a${i}`, 'm mono'));
      if (wide) g.append(box(X(0), y + 38, W * 8, 30, 'bx bxa', 6), txt(X(0) + W * 4, y + 58, '× 1.2', 'm mono b'));
      else for (let i = 0; i < 8; i++) g.append(box(X(i), y + 38, W - 10, 30, 'bx bxa', 6), txt(X(i) + W / 2 - 5, y + 58, `×1.2`, 'm mono s'));
    };
    r(34, 'one'); r(158, 'all', true); el.append(g);
  });

  add('share', (el, t, api) => {
    let far = false, own, turn, w, tr, cnt, last; const view = h('div'), read = h('div', { class: 'read' }), msg = h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.5em' });
    const sel = pick([[false, t('near')], [true, t('far')]], false, v => { far = v; init(); });
    el.append(sel.el, view, h('div', { class: 'row' }, btn(t('next'), () => { step(); draw(); }, 'primary'), btn(t('ten'), () => { for (let i = 0; i < 40; i++) step(); draw(); }), btn(t('reset'), () => init(), 'sm')), read, msg);
    function init() { own = far ? [-1, -1, -1, -1] : [-1]; turn = w = tr = 0; cnt = [0, 0, 0, 0]; last = null; draw(); }
    function step() { const c = turn, l = far ? c : 0; last = own[l] === c ? { c, hit: 1 } : { c, from: own[l] }; if (own[l] !== c) { tr++; own[l] = c; } cnt[c]++; w++; turn = (turn + 1) % 4; if (w >= 40) api.done(far ? 1 : 0); }
    function draw() {
      const g = svg(480, 292, { 'aria-label': t('aria') });
      for (let c = 0; c < 4; c++) {
        const x = 4 + c % 2 * 240, z = (c >> 1) * 144, l = own.findIndex(o => o === c), hot = last && last.c === c; g.append(box(x, z + 6, 232, 134, hot ? 'bx bxa' : 'bx'), txt(x + 116, z + 32, t('core', { n: c + 1 }), 'm b'));
        if (l < 0) g.append(txt(x + 116, z + 84, t('none'), 'm s'));
        else for (let i = 0; i < 8; i++) { const who = far ? (i === 0 ? c : -1) : (i < 4 ? i : -1); g.append(box(x + 12 + i * 26, z + 60, 26, 34, who < 0 ? 'bx' : 'bx bx' + ['b', 'g', 'k', 'r'][who], 0)); if (who >= 0) g.append(txt(x + 25 + i * 26, z + 82, cnt[who], 'm mono s')); }
        g.append(s('rect', { x: x + 12 + (far ? 0 : c * 26), y: z + 104, width: 26, height: 5, class: ['fb', 'fg', 'fk', 'fr'][c] }), txt(x + 116, z + 128, String(cnt[c]), 'm mono b'));
      }
      view.replaceChildren(g); read.replaceChildren(h('span', {}, t('w') + ' ', h('b', {}, String(w))), h('span', {}, t('t') + ' ', h('b', {}, String(tr))));
      msg.innerHTML = !last ? t.html('start') : last.hit ? `<b class="ok">${t.html('hit', { n: last.c + 1 })}</b>` : t.html('get', { n: last.c + 1, w: last.from < 0 ? t('fromm') : t('fromc', { m: last.from + 1 }) });
    }
    init();
  });
})();
