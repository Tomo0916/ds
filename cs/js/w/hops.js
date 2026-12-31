/* 荷物の行き先：スイッチの学習、いちばん長く合う行、うわさで決まる道、住所の書きかえ */
(() => {
  const { h, s, svg, txt, box, line, btn, slider, pick } = window.CS;
  const read = (l, v) => h('span', { class: 'read' }, l, h('b', { class: 'mono' }, v));

  /* 1. スイッチは、だれがどこにいるかを覚える */
  window.CS.add('switchlearn', (el, t, api) => {
    const P = [[70, 50], [410, 50], [70, 210], [410, 210]], N = 'ABCD'; let tab = {}, from = 0, to = 1, last = null, waste = 0, n = 0; const view = h('div');
    function send() { const flood = !(to in tab); tab[from] = from; const out = flood ? [0, 1, 2, 3].filter(i => i !== from) : [to]; waste += out.length - 1; n++; last = { from, to, flood, out }; if (!flood) api.done(0); if (Object.keys(tab).length === 4) api.done(1); draw(); }
    function draw() {
      const v = svg(480, 262, { 'aria-label': t('aria'), 'data-fit': 1 });
      P.forEach(([x, y], i) => { const on = last && (last.from === i || last.out.includes(i)); v.append(line(x < 240 ? x + 34 : x - 34, y, x < 240 ? 190 : 290, y < 130 ? 112 : 148, on ? (last.from === i ? 'lna' : i === last.to ? 'lng' : 'lnr dash') : 'lns')); });
      v.append(box(186, 100, 108, 60, 'bx bxs'), txt(240, 126, t('sw'), 'm s'), txt(240, 146, Object.keys(tab).length ? Object.keys(tab).map(k => N[k]).join(' ') : '—', 'm mono s'));
      P.forEach(([x, y], i) => { const me = last && last.from === i, hit = last && last.out.includes(i); v.append(box(x - 34, y - 22, 68, 44, 'bx' + (me ? ' bxa' : hit ? (i === last.to ? ' bxg' : ' bxr') : '')), txt(x, y + 6, N[i], 'm b')); v.append(txt(x, y + 40, me ? t('okuru') : hit ? (i === last.to ? t('uke') : t('suteru')) : '', 'm s')); });
      view.replaceChildren(v, h('div', { class: 'reads' }, read(t('kai'), n), read(t('muda'), waste)), h('p', { class: 'msg' }, !last ? t('s0') : last.flood ? t('s_flood', { a: N[last.from], b: N[last.to] }) : t('s_dir', { b: N[last.to] })));
    }
    const fx = pick([0, 1, 2, 3].map(i => [i, t('kara', { a: N[i] })]), from, v => { from = v; if (to === from) { to = (from + 1) % 4; tx.set(to); } }), tx = pick([0, 1, 2, 3].map(i => [i, t('he', { a: N[i] })]), to, v => { if (v === from) { tx.set(to); return; } to = v; });
    el.append(fx.el, tx.el, h('div', { class: 'row' }, btn(t('go'), send), btn(t('wasure'), () => { tab = {}; last = null; waste = n = 0; draw(); })), view); draw();
  });

  /* 2. いちばん長く合う行 */
  window.CS.add('longmatch', (el, t, api) => {
    const T = [['0.0.0.0', 0, 'a'], ['203.0.0.0', 8, 'b'], ['203.0.112.0', 20, 'c'], ['203.0.113.0', 24, 'd'], ['198.51.100.0', 24, 'b']];
    const Q = ['203.0.113.7', '203.0.120.9', '198.51.100.20', '203.9.9.9', '192.0.2.55', '203.0.112.1'];
    const num = a => a.split('.').reduce((x, y) => x * 256 + +y, 0), hit = (q, r) => Math.floor(num(q) / 2 ** (32 - r[1])) === Math.floor(num(r[0]) / 2 ** (32 - r[1])), bits = a => num(a).toString(2).padStart(32, '0');
    let i = 0, ans = null, ok = 0, open = false; const view = h('div');
    function draw() {
      const q = Q[i], m = T.map(r => hit(q, r)), best = T.reduce((b, r, k) => m[k] && (b < 0 || r[1] > T[b][1]) ? k : b, -1);
      const v = svg(480, 214, { 'aria-label': t('aria'), 'data-fit': 1 }), cw = 9.4, x0 = 172;
      const row = (y, b, n, f, lab, c) => { v.append(txt(166, y + 12, lab, 'e mono s')); [...b].forEach((d, k) => { v.append(s('rect', { x: x0 + k * cw, y, width: cw - .8, height: 17, class: k < n ? c : 'fs', opacity: k < n ? .85 : .18 }), txt(x0 + k * cw + 4, y + 13, k < n ? d : '·', 'm mono', { style: 'font-size:9px' })); }); };
      row(6, bits(q), 32, 0, q, 'fa'); T.forEach((r, k) => row(44 + k * 32, bits(r[0]), r[1], 0, `${r[0]}/${r[1]}`, open ? (k === best ? 'fg' : m[k] ? 'fb' : 'fs') : 'fb'));
      const exits = ['a', 'b', 'c', 'd'];
      view.replaceChildren(v, h('div', { class: 'scroll' }, h('table', {}, ...T.map((r, k) => h('tr', { style: open && k === best ? 'font-weight:700' : '' }, h('td', { class: 'mono' }, `${r[0]}/${r[1]}`), h('td', {}, t('e_' + r[2])), h('td', {}, open ? (k === best ? t('kore') : m[k] ? t('au') : '') : ''))))),
        h('p', {}, t('toi', { q })), h('div', { class: 'row' }, ...exits.map(x => btn(t('e_' + x), () => { if (open) return; ans = x; open = true; if (x === T[best][2]) ok++; api.done(0); if (i === Q.length - 1 || ok >= 4) api.done(1); draw(); }, 'sm' + (ans === x ? ' on' : '')))),
        ...(open && i < Q.length - 1 ? [h('div', { class: 'row' }, btn(t('tsugi'), () => { i++; ans = null; open = false; draw(); }))] : []), h('div', { class: 'reads' }, read(t('ro'), `${i + 1} / ${Q.length}`), read(t('ok'), ok)), h('p', { class: 'msg' }, !open ? t('s_q') : ans === T[best][2] ? t('s_ok', { n: m.filter(Boolean).length, b: T[best][1] }) : t('s_no', { b: T[best][1] })));
    }
    el.append(view); draw();
  });

  /* 3. うわさで決まる道のり */
  window.CS.add('dvroute', (el, t, api) => {
    const P = { A: [60, 130], B: [170, 50], C: [290, 50], D: [410, 130], E: [230, 220] }, E0 = [['A', 'B'], ['B', 'C'], ['C', 'D'], ['A', 'E'], ['E', 'D']], K = Object.keys(P), INF = 16;
    let E, D, V, n, cut, split = false; const view = h('div');
    const nb = x => E.filter(e => e.includes(x)).map(e => e[0] === x ? e[1] : e[0]);
    const init = () => { E = [...E0]; n = 0; cut = 0; D = {}; V = {}; K.forEach(k => { D[k] = k === 'D' ? 0 : INF; V[k] = null; }); };
    function step() {
      const o = { ...D }, ov = { ...V }; n++;
      K.forEach(k => { if (k === 'D') return; let b = INF, w = null; nb(k).forEach(j => { const say = split && ov[j] === k ? INF : o[j]; if (say + 1 < b) { b = say + 1; w = j; } }); D[k] = Math.min(INF, b); V[k] = b >= INF ? null : w; });
      const same = K.every(k => D[k] === o[k]); if (same && cut === 0) api.done(0); if (cut === 3 && !split && D.A >= 9) api.done(1); draw(same);
    }
    function draw(same) {
      const v = svg(480, 262, { 'aria-label': t('aria'), 'data-fit': 1 });
      E0.forEach(([a, b]) => { const on = E.some(e => e[0] === a && e[1] === b); v.append(line(...P[a], ...P[b], on ? 'ln' : 'lnr dash')); });
      K.forEach(k => { if (V[k]) { const [x, y] = P[k], [a, b] = P[V[k]], d = Math.hypot(a - x, b - y); v.append(window.CS.arrow(x + (a - x) / d * 28, y + (b - y) / d * 28, x + (a - x) / d * 62, y + (b - y) / d * 62, 'lna', 'fa')); } });
      K.forEach(k => { const [x, y] = P[k]; v.append(s('circle', { cx: x, cy: y, r: 25, class: 'bx ' + (k === 'D' ? 'bxg' : 'bxb') }), txt(x, y - 2, k, 'm b'), txt(x, y + 15, D[k] >= INF ? t('fumei') : D[k], 'm mono s')); });
      const c3 = cut === 3, big = Math.max(...K.map(k => D[k]).filter(x => x < INF));
      view.replaceChildren(v, h('div', { class: 'reads' }, read(t('kaisu'), n), read(t('aden'), D.A >= INF ? t('fumei') : D.A)), h('p', { class: 'msg' }, n === 0 ? t('s0') : c3 && !split ? (K.every(k => k === 'D' || D[k] >= INF) ? t('s_inf16') : big > 5 ? t('s_loop') : t('s_cut2')) : c3 ? (K.every(k => k === 'D' || D[k] >= INF) ? t('s_split') : t('s_cut2')) : same ? (cut ? t('s_heal') : t('s_done')) : t('s_go')));
    }
    init();
    el.append(h('div', { class: 'row' }, btn(t('uwasa'), () => step()), btn(t('kiru1'), () => { if (cut !== 0) return; E = E.filter(e => !(e[0] === 'E' && e[1] === 'D')); cut = 1; draw(false); }), btn(t('kiru2'), () => { E = E.filter(e => !e.includes('D')); cut = 3; draw(false); }), btn(t('hajime'), () => { init(); draw(false); })), pick([[false, t('p0')], [true, t('p1')]], split, v => { split = v; init(); draw(false); }).el, view); draw(false);
  });

  /* 4. 家の住所と、外の住所 */
  window.CS.add('nattable', (el, t, api) => {
    const DV = [['192.168.1.10', 'd0'], ['192.168.1.11', 'd1'], ['192.168.1.12', 'd2']]; let tab = [], port = 40001, msg = 's0', pk = null; const view = h('div');
    function draw() {
      const v = svg(480, 250, { 'aria-label': t('aria'), 'data-fit': 1 });
      DV.forEach(([a, n], i) => { const y = 14 + i * 78, on = pk && pk.i === i; v.append(box(8, y, 132, 58, 'bx' + (on ? ' bxa' : '')), txt(74, y + 24, t(n), 'm s'), txt(74, y + 44, a, 'm mono s'), line(140, y + 29, 196, 122, on ? 'lna' : 'lns')); });
      v.append(box(196, 88, 96, 70, 'bx bxs'), txt(244, 116, t('ru'), 'm s'), txt(244, 138, '203.0.113.5', 'm mono s'), line(292, 122, 356, 122, pk ? (pk.i < 0 ? 'lnr' : 'lna') : 'lns'), box(356, 92, 116, 62, 'bx bxb'), txt(414, 118, t('sv'), 'm s'), txt(414, 138, '198.51.100.9', 'm mono s'));
      const tb = h('div', { class: 'scroll' }, h('table', {}, h('tr', {}, h('th', {}, t('naka')), h('th', {}, t('soto'))), ...(tab.length ? tab.map(r => h('tr', {}, h('td', { class: 'mono' }, `${DV[r.i][0]}:${r.s}`), h('td', { class: 'mono' }, `203.0.113.5:${r.p}`))) : [h('tr', {}, h('td', {}, '—'), h('td', {}, '—'))])));
      view.replaceChildren(v, tb, h('p', { class: 'msg' }, t(msg, pk || {})));
    }
    const out = i => { let r = tab.find(q => q.i === i); if (!r) { r = { i, s: 50000, p: port++ }; tab.push(r); } pk = { i, n: r.p, a: DV[i][0] }; msg = 's_out'; if (new Set(tab.map(q => q.i)).size >= 2) api.done(0); draw(); };
    el.append(h('div', { class: 'row' }, ...DV.map(([, n], i) => btn(t('kara_' + n), () => out(i), 'sm'))), h('div', { class: 'row' }, btn(t('henji'), () => { if (!tab.length) { msg = 's_none'; draw(); return; } const r = tab[tab.length - 1]; pk = { i: r.i, n: r.p, a: DV[r.i][0] }; msg = 's_in'; draw(); }, 'sm'), btn(t('ikinari'), () => { pk = { i: -1 }; msg = 's_ng'; api.done(1); draw(); }, 'sm')), view); draw();
  });
})();
