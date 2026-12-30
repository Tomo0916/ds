/* 単元「データベースの索引」 */
(() => {
  const { add, h, s, svg, txt, box, line, arrow, btn, pick, rng } = window.CS;
  /* B+木：1ページに入る数は3つまで。葉に全部の値、上の段は道しるべ */
  const MAX = 3;
  function ins(n, v) {
    if (n.leaf) { const i = n.k.findIndex(x => x >= v); if (n.k[i] === v) return null; n.k.splice(i < 0 ? n.k.length : i, 0, v); } else {
      const i = n.k.filter(x => x <= v).length, r = ins(n.c[i], v); if (!r) return null;
      if (r.up !== undefined) { n.k.splice(i, 0, r.up); n.c.splice(i + 1, 0, r.right); }
    }
    if (n.k.length <= MAX) return {};
    const m = 2; n.split = true;
    if (n.leaf) { const right = { leaf: true, k: n.k.splice(m) }; right.split = true; return { up: right.k[0], right }; }
    const up = n.k[m], right = { k: n.k.splice(m).slice(1), c: n.c.splice(m + 1) }; right.split = true; return { up, right };
  }
  const CS = window.CS; CS.btIns = ins;
  add('btree', (el, t, api) => {
    let root, n, path = [], found = null, r;
    const out = h('div'), msg = h('p', { class: 'msg', 'aria-live': 'polite' });
    const inp = h('input', { type: 'number', class: 'in', min: 1, max: 99, value: 50, 'aria-label': t('num') });
    const height = () => { let d = 1, x = root; while (!x.leaf) { x = x.c[0]; d++; } return d; };
    const leaves = () => { const o = []; (function w(x) { x.leaf ? o.push(x) : x.c.forEach(w); })(root); return o; };
    function clear() { path = []; found = null; (function w(x) { x.split = false; if (x.c) x.c.forEach(w); })(root); }
    function put1(v) {
      const x = ins(root, v); if (!x) return false; n++;
      if (x.up !== undefined) root = { k: [x.up], c: [root, x.right], split: true };
      return true;
    }
    function init() { r = rng(5); root = { leaf: true, k: [] }; n = 0; [20, 45, 70, 10, 60].forEach(put1); msg.textContent = ''; clear(); draw(); }
    const val = () => { const v = Math.round(+inp.value); return v >= 1 && v <= 99 ? v : null; };
    function insert(v) {
      clear(); if (n >= 24) { msg.textContent = t('full'); return draw(); } const lv = height(), lf = leaves().length;
      if (!put1(v)) msg.textContent = t('dup', { v }); else { const s2 = leaves().length > lf; msg.textContent = height() > lv ? t('grow', { v, d: height() }) : s2 ? t('split', { v }) : t('put', { v }); if (s2) api.done(0); if (height() >= 3) api.done(1); }
      draw();
    }
    function find() {
      const v = val(); if (v === null) { msg.textContent = t('range'); return; } clear(); let x = root; path = [x]; while (!x.leaf) { x = x.c[x.k.filter(k => k <= v).length]; path.push(x); }
      found = x.k.includes(v) ? v : null; msg.textContent = t(found === null ? 'no' : 'yes', { v, p: path.length, a: leaves().length }); if (found !== null) api.done(2); draw();
    }
    function draw() {
      const K = 30, G = 16, L = leaves(), W = Math.max(720, L.reduce((a, x) => a + Math.max(1, x.k.length) * K + G, 0) + 20), d = height(), H = d * 92, g = svg(W, H + 6, { 'aria-label': t('aria', { n, d }) });
      const tot = L.reduce((a, x) => a + Math.max(1, x.k.length) * K + G, 0) - G; let x0 = (W - tot) / 2;
      L.forEach(x => { x.w = Math.max(1, x.k.length) * K; x.x = x0; x.y = (d - 1) * 92 + 26; x0 += x.w + G; });
      (function pos(x, lv) { if (x.leaf) return; x.c.forEach(c => pos(c, lv + 1)); const a = x.c[0], b = x.c[x.c.length - 1]; x.w = x.k.length * K; x.x = (a.x + b.x + b.w) / 2 - x.w / 2; x.y = lv * 92 + 26; })(root, 0);
      (function dr(x) {
        if (!x.leaf) x.c.forEach((c, i) => { const on = path.includes(x) && path.includes(c); g.append(line(x.x + i * K, x.y + 32, c.x + c.w / 2, c.y, on ? 'lna' : 'lns')); dr(c); });
        const cls = path.includes(x) ? 'bxa' : x.split ? 'bxg' : x.leaf ? 'bx' : 'bxb';
        g.append(box(x.x, x.y, x.w, 32, cls, 5)); x.k.forEach((k, i) => { if (i) g.append(line(x.x + i * K, x.y, x.x + i * K, x.y + 32, 'lns')); if (x.leaf && k === found) g.append(box(x.x + i * K + 2, x.y + 2, K - 4, 28, 'bxk', 4)); g.append(txt(x.x + i * K + K / 2, x.y + 21, k, 'm mono s' + (x.leaf && k === found ? ' inv' : ''))); });
      })(root);
      for (let i = 0; i + 1 < L.length; i++) g.append(line(L[i].x + L[i].w, L[i].y + 16, L[i + 1].x, L[i + 1].y + 16, 'ln'));
      out.replaceChildren(g);
    }
    el.append(h('div', { class: 'row' }, inp, btn(t('add'), () => { const v = val(); if (v === null) msg.textContent = t('range'); else insert(v); }, 'primary'), btn(t('find'), find), btn(t('rnd'), () => { let v, c = 0; do v = 1 + Math.floor(r() * 99); while (leaves().some(x => x.k.includes(v)) && ++c < 300); inp.value = v; insert(v); }), btn(t('reset'), init, 'sm')), msg, out);
    init();
  });

  /* 2つの列の索引 */
  add('combo', (el, t, api) => {
    const r = rng(315), R = Array.from({ length: 24 }, (_, i) => ({ c: 'ABC'[i % 3], p: 40 + Math.floor(r() * 60) }));
    let ord = 'cp', q = 0; const out = h('div'), msg = h('p', { class: 'msg', 'aria-live': 'polite' });
    const Q = [x => x.c === 'B', x => x.p >= 80, x => x.c === 'B' && x.p >= 80];
    function draw() {
      const S = [...R].sort((a, b) => ord === 'cp' ? a.c.localeCompare(b.c) || a.p - b.p : a.p - b.p || a.c.localeCompare(b.c));
      /* 索引でとびこめる範囲：左の列から順に、= なら次の列も使える。範囲の条件で止まる */
      const seek = ord === 'cp' ? [x => x.c === 'B', () => true, x => x.c === 'B' && x.p >= 80][q] : [() => true, x => x.p >= 80, x => x.p >= 80][q];
      const rd = S.filter(seek).length, hit = S.filter(Q[q]).length;
      const g = svg(480, 252, { 'aria-label': t('res', { r: rd, h: hit, a: S.length }) }), w = 18, x0 = 42;
      g.append(txt(x0 - 6, 80, t(ord === 'cp' ? 'cls' : 'pt'), 'e s'), txt(x0 - 6, 108, t(ord === 'cp' ? 'pt' : 'cls'), 'e s'));
      S.forEach((x, i) => { const on = seek(x), ok = Q[q](x); g.append(box(x0 + i * w, 60, w - 2.5, 62, on ? (ok ? 'bxg' : 'bxa') : 'bxs', 4)); const a = [x.c, x.p]; if (ord === 'pc') a.reverse(); g.append(txt(x0 + i * w + 7.7, 80, a[0], 'm mono s', { style: 'font-size:11px' }), txt(x0 + i * w + 7.7, 108, a[1], 'm mono s', { style: 'font-size:11px' })); });
      const f = S.findIndex(seek), l = S.length - 1 - [...S].reverse().findIndex(seek);
      if (f >= 0) g.append(line(x0 + f * w, 142, x0 + l * w + w - 3, 142, 'lna'), txt((x0 * 2 + (f + l + 1) * w) / 2, 164, t('read', { n: rd }), 'm s b'));
      g.append(box(x0, 192, 16, 16, 'bxg', 3), txt(x0 + 22, 205, t('l1'), 's'), box(x0 + 210, 192, 16, 16, 'bxa', 3), txt(x0 + 232, 205, t('l2'), 's'), box(x0, 220, 16, 16, 'bxs', 3), txt(x0 + 22, 233, t('l3'), 's'));
      out.replaceChildren(g); msg.textContent = t('res', { r: rd, h: hit, a: S.length });
      if (rd === S.length) api.done(0); if (q === 2 && rd === hit) api.done(1);
    }
    el.append(h('p', { class: 'lbl' }, t('ix')), pick([['cp', t('cp')], ['pc', t('pc')]], ord, v => { ord = v; draw(); }).el, h('p', { class: 'lbl' }, t('wh')), pick([0, 1, 2].map(i => [i, '`' + t('q' + i) + '`']), q, v => { q = v; draw(); }).el, out, msg); draw();
  });
})();
