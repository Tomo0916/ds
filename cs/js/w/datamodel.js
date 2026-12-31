/* 講座：何を、どう表にするか。データの設計 */
(() => {
  const { h, s, svg, txt, line, btn, pick } = window.CS;
  const read = (a, b) => h('div', { class: 'read' }, h('span', {}, a), h('b', {}, b));
  const tbl = (cap, head, rows) => h('div', { style: 'flex:1 1 150px;min-width:140px' }, h('p', { class: 's', style: 'margin:6px 0 2px' }, h('b', {}, cap)), h('table', { class: 't' }, h('thead', {}, h('tr', {}, ...head.map(x => h('th', {}, x)))), h('tbody', {}, ...rows.map(r => h('tr', {}, ...r.map(c => h('td', {}, c)))))));
  const flex = (...k) => h('div', { style: 'display:flex;flex-wrap:wrap;gap:12px;align-items:flex-start' }, ...k);

  /* 1. 1つか、いくつもか。答えで、表の形が決まる */
  window.CS.add('dmcard', (el, t, api) => {
    let sc = 0, L = 1, R = 0, u = false; const seen = new Set(), view = h('div');
    /* 右1つにつく左の数（L）、左1つにつく右の数（R）。0=1つ、1=いくつも */
    const EDGE = { '10': [[0, 0], [1, 0], [2, 1], [3, 2]], '11': [[0, 0], [0, 1], [1, 0], [2, 1], [2, 2], [3, 2]], '00': [[0, 0], [1, 1], [2, 2]], '01': [[0, 0], [0, 1], [1, 2]] }, TRUE = [[1, 1], [1, 0], [0, 0]];
    function draw() {
      const A = t('a' + sc).split('/'), B = t('b' + sc).split('/'), an = t('an' + sc), bn = t('bn' + sc), E = EDGE['' + L + R], g = svg(480, 176, { 'data-fit': 1, 'aria-label': t('aria') }), YA = i => 30 + i * 38, YB = i => 40 + i * 48;
      for (const [a, b] of E) g.append(line(150, YA(a), 330, YB(b), 'lna'));
      A.forEach((x, i) => g.append(s('circle', { cx: 150, cy: YA(i), r: 6, class: 'fb' }), txt(138, YA(i) + 5, x, 'e'))); B.forEach((x, i) => g.append(s('circle', { cx: 330, cy: YB(i), r: 6, class: 'fg' }), txt(342, YB(i) + 5, x, '')));
      let T; const no = t('no'), ta = i => String(i + 1), tb = i => 'ABC'[i];
      if (L && R) T = flex(tbl(an, [no, t('na')], A.map((x, i) => [ta(i), x])), tbl(t('naka' + sc), [an, bn], E.map(([a, b]) => [ta(a), tb(b)])), tbl(bn, [no, t('na')], B.map((x, i) => [tb(i), x])));
      else if (L || !R) T = flex(tbl(an, [no, t('na'), bn], A.map((x, i) => { const e = E.find(q => q[0] === i); return [ta(i), x, e ? tb(e[1]) : '—']; })), tbl(bn, [no, t('na')], B.map((x, i) => [tb(i), x])));
      else T = flex(tbl(an, [no, t('na')], A.map((x, i) => [ta(i), x])), tbl(bn, [no, t('na'), an], B.map((x, i) => { const e = E.find(q => q[1] === i); return [tb(i), x, e ? ta(e[0]) : '—']; })));
      const good = L === TRUE[sc][0] && R === TRUE[sc][1]; if (u && good) seen.add(sc);
      view.replaceChildren(h('p', {}, t('q1' + sc)), pick([[0, t('hito')], [1, t('iku')]], R, v => { u = true; R = v; draw(); }).el, h('p', {}, t('q2' + sc)), pick([[0, t('hito')], [1, t('iku')]], L, v => { u = true; L = v; draw(); }).el, g, T, h('p', { class: 'msg' }, t(L && R ? 's_nn' : L || R ? 's_1n' : 's_11') + (good ? '' : t('chigau' + sc))));
      if (u && L && R) api.done(0); if (seen.size === 3) api.done(1);
    }
    el.append(pick([0, 1, 2].map(i => [i, t('sc' + i)]), sc, v => { u = true; sc = v; L = 1; R = 0; draw(); }).el, view); draw();
  });

  /* 2. 値段が変わると、昔のレシートまで変わる */
  window.CS.add('dmhist', (el, t, api) => {
    let P = [150, 200], copy = false, O = [[1, 0, 2, 150], [2, 1, 1, 200]], u = 0; const view = h('div'), ORIG = [300, 200];
    function draw() {
      const nm = [t('g0'), t('g1')], pr = o => copy ? o[3] : P[o[1]], sum = O.slice(0, 2).map(o => pr(o) * o[2]), bad = sum.some((v, i) => v !== ORIG[i]);
      view.replaceChildren(flex(tbl(t('shohin'), [t('na'), t('ima')], nm.map((x, i) => [x, t('en', { n: P[i] })])), tbl(t('chumon'), copy ? [t('no'), t('na'), t('kosu'), t('toki')] : [t('no'), t('na'), t('kosu')], O.map(o => copy ? [o[0], nm[o[1]], o[2], t('en', { n: o[3] })] : [o[0], nm[o[1]], o[2]]))), h('div', { class: 'reads' }, ...O.slice(0, 2).map((o, i) => read(t('rec', { n: o[0] }), t('en', { n: sum[i] })))), h('p', { class: 'msg' }, t(u === 0 ? 's0' : bad ? 's_bad' : copy ? 's_ok' : 's0')));
      if (u && bad) api.done(0); if (u && copy && P[0] !== 150) api.done(1);
    }
    el.append(pick([[false, t('sansho')], [true, t('utsushi')]], copy, v => { copy = v; draw(); }).el, view, h('div', { class: 'row' }, btn(t('neage'), () => { u++; P = P.map(p => p + 30); draw(); }, 'main'), btn(t('uru'), () => { if (O.length < 6) O.push([O.length + 1, O.length % 2, 1, P[O.length % 2]]); draw(); }), btn(t('reset'), () => { P = [150, 200]; O = O.slice(0, 2); u = 0; draw(); }, 'sm'))); draw();
  });

  /* 3. 何を、目じるしにするか */
  window.CS.add('dmkey', (el, t, api) => {
    let k = 0; const done = [new Set(), new Set(), new Set()], view = h('div'); let ev = -1;
    function draw() {
      const R = [['佐藤 はな', '090-1', '1'], ['鈴木 りく', '080-2', '2']]; if (ev === 0) R.push(['佐藤 はな', '070-3', '3']); if (ev === 1) R[1] = [t('kai'), '070-9', '2']; if (ev === 2) R.push([t('kodomo'), '090-1', '3']);
      const col = k; const vals = R.map(r => r[col]), dup = vals.some((v, i) => vals.indexOf(v) !== i), refs = [['佐藤 はな', '090-1', '1'][col], ['鈴木 りく', '080-2', '2'][col]], lost = refs.map(v => !vals.includes(v));
      view.replaceChildren(flex(tbl(t('kaiin'), [t('h0'), t('h1'), t('h2')], R), tbl(t('kashi'), [t('hon'), t('k' + k)], [[t('b0'), refs[0]], [t('b1'), refs[1]]])), h('p', { class: 'msg' }, ev < 0 ? t('s0') : t('r' + k + ev)));
      if (ev >= 0) { done[k].add(ev); if (dup || lost.some(Boolean)) api.done(0); if (done[2].size === 3) api.done(1); }
    }
    el.append(h('p', {}, t('mejirushi')), pick([0, 1, 2].map(i => [i, t('k' + i)]), k, v => { k = v; ev = -1; draw(); }).el, view, h('div', { class: 'row' }, ...[0, 1, 2].map(i => btn(t('e' + i), () => { ev = i; draw(); }, 'sm')))); draw();
  });
})();
