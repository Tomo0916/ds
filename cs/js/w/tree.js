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

/* 範囲で探す、枝の数と段の数 */
(() => {
  const { add, h, s, svg, txt, line, slider } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, m);
  add('rangetree', (el, t, api) => {
    const V = Array.from({ length: 31 }, (_, i) => 3 + i * 3); let lo = 30, hi = 45; const view = h('div'); const a = slider(t('lo'), 0, 99, 1, lo, v => String(v), v => { lo = v; if (hi < v) { hi = v; b.set(v); } draw(); }), b = slider(t('hi'), 0, 99, 1, hi, v => String(v), v => { hi = v; if (lo > v) { lo = v; a.set(v); } draw(); }); el.append(a.el, b.el, view);
    function draw() {
      const S = svg(720, 250, { 'aria-label': t('aria') }), st = {}, pos = {}; (function lay(l, r, d) { if (l > r) return; const m = (l + r) >> 1; pos[m] = [18 + m * 22.8, 26 + d * 50]; lay(l, m - 1, d + 1); lay(m + 1, r, d + 1); })(0, 30, 0);
      (function go(l, r, on) { if (l > r) return; const m = (l + r) >> 1, v = V[m]; st[m] = !on ? 0 : v >= lo && v <= hi ? 2 : 1; const L = on && v >= lo, R = on && v <= hi; [[l, m - 1, L], [m + 1, r, R]].forEach(([x, y, o]) => { if (x > y) return; const c = (x + y) >> 1, e = line(...pos[m], ...pos[c], 'ln' + (o ? ' lnb' : ' lns')); S.append(e); go(x, y, o); }); })(0, 30, true);
      Object.keys(pos).forEach(m => { const [x, y] = pos[m], q = st[m]; S.append(s('circle', { cx: x, cy: y, r: 13, style: `fill:var(${['--card', '--bluesoft', '--ok'][q]});stroke:var(${['--line', '--blue', '--ok'][q]});stroke-width:1.5${q ? '' : ';opacity:.55'}` }), txt(x, y + 5, V[m], 'm s mono' + (q === 2 ? ' b' : ''), q === 2 ? { style: 'fill:var(--card)' } : q ? {} : { style: 'opacity:.55' })); });
      const got = Object.values(st).filter(x => x === 2).length, vis = Object.values(st).filter(Boolean).length; if (got >= 5 && vis <= 14 && !(lo === 30 && hi === 45)) api.done(0); if (!got) api.done(1);
      view.replaceChildren(h('div', { class: 'read' }, rd(t('got'), t('k', { n: got }), 'ok'), rd(t('vis'), `${vis} / 31`)), S, msg(t(got ? got > 25 ? 's2' : 's0' : 's1')));
    }
    draw();
  });
  add('btreefan', (el, t, api) => {
    const FF = [2, 5, 10, 50, 100, 500, 1000], NN = [1e3, 1e4, 1e5, 1e6, 1e7, 1e8, 1e9]; let i = 0, j = 3, u = false; const view = h('div'), nf = v => v.toLocaleString('ja-JP');
    el.append(slider(t('f'), 0, 6, 1, 0, v => t('fk', { n: nf(FF[v]) }), v => { i = v; u = true; draw(); }).el, slider(t('n'), 0, 6, 1, 3, v => t('nk', { n: nf(NN[v]) }), v => { j = v; u = true; draw(); }).el, view);
    function draw() {
      const f = FF[i], N = NN[j]; let d = 1, c = f; while (c < N) { c *= f; d++; } const S = svg(480, 236, { 'aria-label': t('aria') }), show = Math.min(d, 6), hh = 210 / show; for (let k = 0; k < show; k++) { const last = k === show - 1, cnt = last ? f ** d : f ** (k + 1), w = 150 + 310 * Math.log(Math.min(cnt, N) + 1) / Math.log(1e9), y = 4 + k * hh; if (last && d > 6) S.append(txt(240, y - 1, '⋮', 'm b')); S.append(s('rect', { x: 240 - w / 2, y: y + 4, width: w, height: Math.min(30, hh - 8), rx: 5, style: `fill:var(${last ? '--accsoft' : '--bluesoft'});stroke:var(${last ? '--acc' : '--blue'})` }), txt(240, y + 4 + Math.min(30, hh - 8) / 2 + 5, t('lv', { d: last ? d : k + 1, n: nf(Math.min(cnt, N)) }), 'm s mono')); }
      if (u && N >= 1e6 && f === 2) api.done(0); if (u && N >= 1e9 && d <= 4) api.done(1);
      view.replaceChildren(h('div', { class: 'read' }, rd(t('d'), t('dk', { n: d }), d > 8 ? 'ng' : 'ok'), rd(t('tm'), t('us', { n: nf(d * 80) }), d > 8 ? 'ng' : 'ok')), S, msg(t(f === 2 ? 's0' : d <= 4 ? 's2' : 's1')));
    }
    draw();
  });
})();
