/* 単元「並べ替え」 */
(() => {
  const { add, h, s, svg, txt, box, line, btn, pick } = window.CS;
  add('quick', (el, t, api) => {
    const N = 15, SHUF = [7, 12, 3, 9, 14, 1, 5, 11, 2, 15, 8, 4, 13, 6, 10]; let inp = 'rand', pv = 'first', rows, segs, cmp; const view = h('div'), info = h('p', { class: 'read' }), msg = h('p', { class: 'msg ok', 'aria-live': 'polite' }), b1 = btn(t('step'), () => { step(); draw(); }, 'primary'), b2 = btn(t('all'), () => { while (segs.length) step(); draw(); });
    /* rows[k] = { a: 並び, fix: 決まった場所, piv: この段で使う基準の場所 } */
    function init() { const a = inp === 'rand' ? SHUF.slice() : Array.from({ length: N }, (_, i) => i + 1); rows = [{ a, fix: new Set(), piv: new Set() }]; segs = [[0, N]]; cmp = 0; draw(); }
    function step() {
      if (!segs.length) return; const cur = rows[rows.length - 1], a = cur.a.slice(), fix = new Set(cur.fix), nx = [];
      segs.forEach(([l, r]) => {
        if (r - l === 1) { fix.add(l); return; }
        const p = pv === 'first' ? l : l + Math.floor(Math.random() * (r - l)), v = cur.a[p], part = cur.a.slice(l, r).filter((_, i) => i + l !== p), lo = part.filter(x => x < v), hi = part.filter(x => x > v); cmp += r - l - 1; cur.piv.add(p);
        a.splice(l, r - l, ...lo, v, ...hi); fix.add(l + lo.length); if (lo.length) nx.push([l, l + lo.length]); if (hi.length) nx.push([l + lo.length + 1, r]);
      });
      segs = nx.filter(([l, r]) => { if (r - l === 1) { fix.add(l); return false; } return true; }); rows.push({ a, fix, piv: new Set() });
      if (!segs.length) { if (inp === 'rand' && pv === 'first') api.done(0); if (inp === 'sorted' && pv === 'first') api.done(1); if (inp === 'sorted' && pv === 'rnd' && cmp < 90) api.done(2); }
    }
    function draw() {
      const H = 30, g = svg(720, rows.length * H + 6, { 'aria-label': t('aria', { l: rows.length - 1, c: cmp }) });
      rows.forEach((R, y) => R.a.forEach((v, i) => { const f = R.fix.has(i), p = R.piv.has(i); g.append(box(4 + i * 47.4, 3 + y * H, 45, H - 5, p ? 'bxa' : f ? 'bxg' : 'bx', 3), txt(26.5 + i * 47.4, 20.5 + y * H, v, 'm mono s' + (p ? ' b' : ''))); }));
      view.replaceChildren(g); info.replaceChildren(h('span', {}, t('cmp'), h('b', {}, String(cmp))), h('span', {}, t('lev'), h('b', {}, String(rows.length - 1)))); b1.disabled = b2.disabled = !segs.length; msg.textContent = segs.length ? '' : t('done');
    }
    el.append(pick([['rand', t('rand')], ['sorted', t('sorted')]], inp, v => { inp = v; init(); }).el, pick([['first', t('first')], ['rnd', t('rnd')]], pv, v => { pv = v; init(); }).el, h('div', { class: 'row' }, b1, b2, btn(t('reset'), init, 'sm')), info, view, msg); init();
  });
  add('decide', (el, t, api) => {
    const L = ['A', 'B', 'C', 'D'], PM = []; (function go(a, r) { if (!r.length) return PM.push(a); r.forEach((x, i) => go([...a, x], r.filter((_, j) => j !== i))); })([], L);
    let S, k, over; const view = h('div'), info = h('p', { class: 'read' }), msg = h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }), bs = [];
    for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) bs.push(btn(t('q', { a: L[i], b: L[j] }), () => ask(L[i], L[j])));
    function init() { S = PM.slice(); k = 0; over = false; msg.className = 'msg'; msg.textContent = t('start'); draw(); }
    function ask(a, b) {
      if (over) return; const x = S.length, lt = S.filter(p => p.indexOf(a) < p.indexOf(b)), gt = S.filter(p => p.indexOf(a) > p.indexOf(b)); k++;
      if (!lt.length || !gt.length) { msg.className = 'msg ng'; msg.textContent = t('same', { y: x }); api.done(1); return draw(); }
      const one = lt.length > gt.length || (lt.length === gt.length && Math.random() < .5); S = one ? lt : gt; msg.className = 'msg'; msg.textContent = t('ans', { a: one ? a : b, b: one ? b : a, x, y: S.length });
      if (S.length === 1) { over = true; msg.className = 'msg ok'; msg.textContent += ' ' + t('fin', { o: S[0].join('、'), k }); if (k <= 5) api.done(0); else msg.textContent += t('hint'); } draw();
    }
    function draw() {
      const g = svg(720, 138, { 'aria-label': t('aria', { n: S.length }) }); PM.forEach((p, i) => { const on = S.includes(p), x = 4 + (i % 8) * 89.5, y = 4 + Math.floor(i / 8) * 45; g.append(box(x, y, 84, 38, on ? (S.length === 1 ? 'bxg' : 'bxb') : 'bxs', 4), txt(x + 42, y + 25, p.join(' '), 'm mono' + (on ? ' b' : ''), on ? {} : { opacity: .25 })); });
      view.replaceChildren(g); info.replaceChildren(h('span', {}, t('cnt'), h('b', {}, String(k))), h('span', {}, t('left'), h('b', {}, String(S.length)))); bs.forEach(b => { b.disabled = over; });
    }
    el.append(h('div', { class: 'row' }, ...bs), h('div', { class: 'row' }, btn(t('reset'), init, 'sm')), info, view, msg); init();
  });
  add('stable', (el, t, api) => {
    const NM = t('names').split(','), D0 = [[2, 70], [1, 85], [3, 60], [1, 55], [2, 95], [3, 90], [1, 75], [2, 80]].map(([c, p], i) => ({ n: NM[i], c, p })); let D, mode = 'st'; const view = h('div'), msg = h('p', { class: 'msg', 'aria-live': 'polite' });
    function init() { D = D0.slice(); draw(false); }
    /* 安定でない方法：選択ソート（いちばん前に来るものを探して、はなれた場所と入れかえる） */
    const sel = f => { for (let i = 0; i < D.length; i++) { let m = i; for (let j = i + 1; j < D.length; j++) if (f(D[j], D[m]) < 0) m = j; [D[i], D[m]] = [D[m], D[i]]; } };
    const run = f => { if (mode === 'st') D = D.slice().sort(f); else sel(f); draw(true); };
    function draw(u) {
      const g = svg(720, 34 + D.length * 30, { 'aria-label': t('aria', { l: D.map(d => d.n).join('、') }) }), C = ['', 'bxa', 'bxb', 'bxg']; g.append(txt(60, 20, t('cls'), 'm s'), txt(130, 20, t('name'), 's'), txt(260, 20, t('pt'), 's'));
      D.forEach((d, i) => { const y = 30 + i * 30; g.append(box(20, y, 80, 26, C[d.c], 4), txt(60, y + 18, d.c, 'm b mono'), txt(130, y + 18, d.n, 'b'), txt(290, y + 18, d.p, 'e mono b'), box(304, y + 3, d.p * 4, 20, C[d.c], 2)); });
      view.replaceChildren(g); if (!u) { msg.className = 'msg'; msg.textContent = ''; return; }
      const c = D.every((d, i) => !i || D[i - 1].c <= d.c), p = D.every((d, i) => !i || D[i - 1].c !== d.c || D[i - 1].p >= d.p); msg.className = 'msg ' + (c && p ? 'ok' : c ? 'ng' : ''); msg.textContent = t(c ? p ? 'ok' : 'ng' : 'no'); if (c && p && mode === 'st') api.done(0); if (c && !p && mode === 'un' && last === 'p') api.done(1);
    }
    let last = ''; const bp = btn(t('bp'), () => { last = 'p'; run((a, b) => b.p - a.p); }), bc = btn(t('bc'), () => run((a, b) => a.c - b.c));
    el.append(pick([['st', t('st')], ['un', t('un')]], mode, v => { mode = v; last = ''; init(); }).el, h('div', { class: 'row' }, bp, bc, btn(t('reset'), () => { last = ''; init(); }, 'sm')), view, msg); init();
  });
})();
