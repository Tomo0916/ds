/* 単元「木」 */
(() => {
  const { add, h, s, svg, txt, line, arrow, btn, rng } = window.CS;
  const ht = n => n ? n.h : 0, up = n => { n.h = 1 + Math.max(ht(n.l), ht(n.r)); return n; };
  const rotR = y => { const x = y.l; y.l = x.r; x.r = y; up(y); return up(x); }, rotL = x => { const y = x.r; x.r = y.l; y.l = x; up(x); return up(y); };
  function insert(n, v, bal) { if (!n) return { v, h: 1 }; if (v < n.v) n.l = insert(n.l, v, bal); else n.r = insert(n.r, v, bal); up(n); if (!bal) return n; const b = ht(n.l) - ht(n.r); if (b > 1) { if (ht(n.l.l) < ht(n.l.r)) n.l = rotL(n.l); return rotR(n); } if (b < -1) { if (ht(n.r.r) < ht(n.r.l)) n.r = rotR(n.r); return rotL(n); } return n; }
  const node = (g, x, y, v, c, r) => g.append(s('circle', { cx: x, cy: y, r: r || 17, class: c || 'bx' }), txt(x, y + 5, v, 'm b mono', { style: `font-size:${r && r < 13 ? 10.5 : 14}px` }));
  add('treeparts', (el, t) => {
    const g = svg(720, 236, { 'aria-label': `${t('root')} / ${t('node')} / ${t('leaf')}` }), P = { a: [300, 36], b: [180, 116], c: [420, 116], d: [110, 200], e: [250, 200], f: [420, 200] };
    [['a', 'b'], ['a', 'c'], ['b', 'd'], ['b', 'e'], ['c', 'f']].forEach(([x, y]) => g.append(line(...P[x], ...P[y], 'ln'))); Object.entries(P).forEach(([k, [x, y]]) => g.append(s('circle', { cx: x, cy: y, r: 19, class: k === 'a' ? 'bxa' : 'def'.includes(k) ? 'bxg' : 'bxb' })));
    g.append(txt(330, 34, t('root'), 'b'), txt(450, 121, t('node'), 'b'), txt(450, 205, t('leaf'), 'b'), txt(384, 74, t('edge'), 's'), line(650, 36, 650, 200, 'lna'), line(640, 36, 660, 36, 'lna'), line(640, 200, 660, 200, 'lna'), txt(666, 122, t('h') + ' 3', 'b ac')); el.append(g);
  });
  add('rotate', (el, t) => {
    const g = svg(720, 210, { 'aria-label': `${t('bf')} → ${t('af')}` }), L = (a, b) => g.append(line(...a, ...b, 'ln'));
    g.append(txt(150, 18, t('bf'), 'm b'), txt(560, 18, t('af'), 'm b')); L([90, 60], [150, 115]); L([150, 115], [210, 170]); node(g, 90, 60, 10, 'bxb'); node(g, 150, 115, 20, 'bxa'); node(g, 210, 170, 30, 'bxb'); g.append(arrow(300, 115, 410, 115, 'lna', 'fa')); L([560, 75], [490, 145]); L([560, 75], [630, 145]); node(g, 560, 75, 20, 'bxa'); node(g, 490, 145, 10, 'bxb'); node(g, 630, 145, 30, 'bxb'); el.append(g);
  });
  add('bst', (el, t, api) => {
    let R = null, n = 0, bal = false, msg = '', pth = []; const view = h('div'), m = h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:1.8em' }), inp = h('input', { type: 'number', class: 'in', value: 42, min: 1, max: 99, 'aria-label': t('num') }), ck = h('input', { type: 'checkbox', onchange: () => { bal = ck.checked; clear(); } });
    el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('num')), inp, btn(t('ins'), () => one(+inp.value), 'primary'), btn(t('find'), find)), h('div', { class: 'row' }, btn(t('rand'), () => { fill(rand()); }, 'sm'), btn(t('seq'), () => { fill(Array.from({ length: 15 }, (_, i) => (i + 1) * 5)); api.done(bal ? 1 : 0); }, 'sm'), btn(t('clear'), clear, 'sm')), h('label', { class: 'sl', style: 'grid-template-columns:auto 1fr' }, ck, t('bal')), m, view);
    let sd = 5; const rand = () => { const r = rng(sd++), a = Array.from({ length: 99 }, (_, i) => i + 1); for (let i = 98; i; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a.slice(0, 15); };
    const walk = v => { const P = []; let x = R; while (x) { P.push(x.v); if (x.v === v) return [P, true]; x = v < x.v ? x.l : x.r; } return [P, false]; };
    function clear() { R = null; n = 0; msg = ''; pth = []; draw(); }
    function fill(a) { R = null; n = 0; a.forEach(v => { R = insert(R, v, bal); n++; }); msg = ''; pth = []; draw(); }
    function one(v) { v = Math.round(v); if (!(v >= 1 && v <= 99)) return; const [P, ok] = walk(v); if (ok) { msg = t.html('dup', { v }); pth = P; return draw(); } if (n >= 31) { msg = t.html('full'); return draw(); } R = insert(R, v, bal); n++; pth = [...P, v]; msg = t.html('added', { v, k: P.length }); draw(); }
    function find() { const v = Math.round(+inp.value); if (!R || !(v >= 1 && v <= 99)) return; const [P, ok] = walk(v); pth = P; msg = ok ? `<b class="ok">${t.html('hit', { v, k: P.length })}</b>` : t.html('miss', { v, k: P.length }); api.done(2); draw(); }
    function draw() {
      m.innerHTML = msg; if (!R) return view.replaceChildren(h('p', { class: 'lbl' }, t('empty')));
      const H = ht(R), pos = []; let i = 0, sum = 0; (function go(x, d) { if (!x) return; go(x.l, d + 1); x.x = i++; x.d = d; sum += d + 1; pos.push(x); go(x.r, d + 1); })(R, 0);
      const dy = Math.max(26, Math.min(62, 420 / H)), W = 690 / Math.max(1, n), r = Math.max(10, Math.min(17, W * .48, dy * .5)), X = x => 15 + W * (x.x + .5), Y = x => 22 + x.d * dy, g = svg(720, 44 + (H - 1) * dy, { 'aria-label': t('info', { n, h: H, a: (sum / n).toFixed(1) }) });
      pos.forEach(x => [x.l, x.r].forEach(c => c && g.append(line(X(x), Y(x), X(c), Y(c), pth.includes(x.v) && pth.includes(c.v) ? 'lna' : 'ln')))); pos.forEach(x => node(g, X(x), Y(x), x.v, pth.includes(x.v) ? 'bxa' : 'bx', r));
      view.replaceChildren(h('p', { class: 'msg', html: '<b>' + t.html('info', { n, h: H, a: (sum / n).toFixed(1) }) + '</b>' }), g);
    }
    fill(rand());
  });
})();
