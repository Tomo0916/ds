/* 講座「表を分ける：正規化」 */
(() => {
  const { add, h, slider, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x);
  /* 小さな表。mark(行番号, 列番号) が 'ok' 'ng' 'acc' を返したマスに色をつける */
  const tbl = (cap, H, R, mark) => h('div', { class: 't', style: 'overflow-x:auto;margin:8px 0' }, h('table', { class: 't', style: 'min-width:0' }, h('caption', {}, cap), h('thead', {}, h('tr', {}, ...H.map(x => h('th', { scope: 'col' }, x)))), h('tbody', {}, ...R.map((r, i) => h('tr', {}, ...r.map((v, j) => { const k = mark && mark(i, j); return h('td', { style: k ? `background:var(${{ ok: '--okbg', ng: '--ngbg', acc: '--accsoft' }[k]});font-weight:700` : '' }, v); }))))));

  add('bigtable', (el, t, api) => {
    const N = t('names').split('/'), I = t('items').split('/'), TEL = ['111', '222'], O = [[101, 0, 0], [102, 0, 1], [103, 1, 0], [104, 0, 2]]; let k = 0, a = '', seen = [new Set(), new Set()]; const view = h('div');
    const B = ['a', 'b', 'c'].map(x => btn(t(x), () => { a = x; seen[k].add(x); if (seen[0].size === 3) api.done(0); if (seen[0].size === 3 && seen[1].size === 3) api.done(1); draw(); }, 'sm'));
    el.append(row(t('k'), pick([[0, t('k0')], [1, t('k1')]], 0, v => { k = +v; a = ''; draw(); }).el), h('div', { class: 'row' }, ...B), view);
    function draw() {
      B.forEach((b, i) => { const on = a === 'abc'[i]; b.setAttribute('aria-pressed', String(on)); b.classList.toggle('pri', on); });
      const tel = a === 'a' ? ['999', '222'] : TEL, T = []; let n = 0;
      if (!k) {
        const R = O.filter(o => !(a === 'b' && o[0] === 103)).map(o => [o[0], N[o[1]], tel[o[1]], I[o[2]]]); if (a === 'c') R.push(['', N[2], '333', '']); n = a === 'a' ? 3 : a ? 1 : 0;
        T.push(tbl(t('t0'), [t('no'), t('nm'), t('ph'), t('it')], R, (i, j) => a === 'a' && O[i][1] === 0 && j === 2 ? 'acc' : a === 'c' && i === 4 ? (j === 0 || j === 3 ? 'ng' : 'acc') : ''));
      } else {
        const R = O.filter(o => !(a === 'b' && o[0] === 103)).map(o => [o[0], o[1] + 1, I[o[2]]]), C = [[1, N[0], tel[0]], [2, N[1], tel[1]]]; if (a === 'c') C.push([3, N[2], '333']); n = a ? 1 : 0;
        T.push(tbl(t('t0'), [t('no'), t('id'), t('it')], R), tbl(t('t1'), [t('id'), t('nm'), t('ph')], C, (i, j) => (a === 'a' && i === 0 && j === 2) || (a === 'c' && i === 2) ? 'acc' : a === 'b' && i === 1 ? 'ok' : ''));
      }
      view.replaceChildren(h('div', { role: 'group', 'aria-label': t('aria'), style: 'display:flex;flex-wrap:wrap;gap:4px 28px;align-items:flex-start;min-height:236px' }, ...T), h('div', { class: 'read' }, rd(t('ch'), t('ko', { n }), a === 'a' ? (k ? 'ok' : 'ng') : '')), msg(t(a ? a + k : 'm')));
    }
    draw();
  });

  add('fdcheck', (el, t, api) => {
    const N = t('names').split('/'), I = t('items').split('/'), P = [120, 200, 250], D = [[101, 1, 0, 0, 2], [102, 1, 0, 1, 1], [103, 2, 1, 0, 1], [104, 4, 0, 2, 1], [105, 2, 1, 1, 3], [106, 1, 0, 0, 1]].map(r => [r[0], r[1], N[r[2]], I[r[3]], P[r[3]], r[4]]), C = [0, 1, 2, 3, 4, 5].map(i => [i, t('c' + i)]); let a = 3, b = 5, seen = new Set(); const view = h('div');
    el.append(row(t('l'), pick(C, a, v => { a = +v; draw(1); }).el), row(t('r'), pick(C, b, v => { b = +v; draw(1); }).el), view);
    function draw(u) {
      const G = {}; D.forEach((r, i) => (G[r[a]] = G[r[a]] || []).push(i)); const pairs = Object.values(G).filter(g => g.length > 1), bad = new Set(pairs.filter(g => new Set(g.map(i => D[i][b])).size > 1).flat()), S = a === b ? 's' : !pairs.length ? 2 : bad.size ? 1 : 0, good = new Set(S === 0 ? pairs.flat() : []);
      view.replaceChildren(tbl(t('aria'), C.map(c => c[1]), D, (i, j) => S === 's' || (j !== a && j !== b) ? '' : bad.has(i) ? 'ng' : good.has(i) ? 'ok' : ''), h('div', { class: 'read' }, rd(t('res'), S === 0 ? t('y') : S === 1 ? t('n') : '–', S === 0 ? 'ok' : S === 1 ? 'ng' : '')), msg(t('m' + S, { a: C[a][1], b: C[b][1] })));
      if (!u) return; if (a === 1 && b === 2) seen.add(1); if (a === 2 && b === 1) seen.add(2); if (seen.has(1) && seen.has(2)) api.done(0); if (S === 0 && !(a === 1 && b === 2)) api.done(1);
    }
    draw();
  });

  add('splitjoin', (el, t, api) => {
    const N = t('names').split('/'), I = t('items').split('/'), D = [[101, 1, 0], [102, 1, 1], [103, 2, 0], [104, 3, 2]]; let k = 0; const view = h('div'), uniq = R => [...new Map(R.map(r => [r.join(), r])).values()];
    el.append(row(t('k'), pick([[0, t('k0')], [1, t('k1')]], 0, v => { k = +v; draw(); if (k) api.done(0); else api.done(1); }).el), view);
    function draw() {
      const o = r => [r[0], r[1], N[r[1] - 1], I[r[2]]], J = [], H = [t('no'), t('id'), t('nm'), t('it')];
      const L = k ? [[H[0], H[3]], D.map(r => [r[0], I[r[2]]])] : [[H[0], H[1], H[3]], D.map(r => [r[0], r[1], I[r[2]]])], R = k ? [[H[3], H[1], H[2]], uniq(D.map(r => [I[r[2]], r[1], N[r[1] - 1]]))] : [[H[1], H[2]], uniq(D.map(r => [r[1], N[r[1] - 1]]))];
      D.forEach(r => (k ? uniq(D.filter(q => q[2] === r[2]).map(q => [q[1]])) : [[r[1]]]).forEach(([c]) => J.push([r[0], c, r[2], c !== r[1]]))); const F = J.filter(j => j[3]).length, fl = 'display:flex;flex-wrap:wrap;gap:4px 28px;align-items:flex-start';
      view.replaceChildren(tbl(t('o'), H, D.map(o)), h('div', { style: fl }, tbl(t('p1'), L[0], L[1], (i, j) => L[0][j] === H[k ? 3 : 1] ? 'acc' : ''), tbl(t('p2'), R[0], R[1], (i, j) => j === 0 ? 'acc' : '')), tbl(t('j'), H, J.map(o), i => J[i][3] ? 'ng' : ''), h('div', { class: 'read' }, rd(t('o'), t('ko', { n: D.length })), rd(t('j'), t('ko', { n: J.length })), rd(t('f'), t('ko', { n: F }), F ? 'ng' : 'ok')), msg(t('m' + k)));
    }
    draw();
  });

  add('dupcost', (el, t, api) => {
    const V = [0, 1, 3, 10, 30, 100, 300, 1000, 3000, 10000], f = n => n.toLocaleString('en'); let r = 4, w = 4, c = 10; const view = h('div'), go = () => draw(1);
    el.append(slider(t('r'), 0, 9, 1, r, v => t('kai', { n: f(V[v]) }), v => { r = +v; go(); }).el, slider(t('w'), 0, 9, 1, w, v => t('kai', { n: f(V[v]) }), v => { w = +v; go(); }).el, slider(t('c'), 1, 50, 1, c, v => t('ken', { n: v }), v => { c = +v; go(); }).el, view);
    function draw(u) {
      const a = V[r] * 2 + V[w], b = V[r] + V[w] * c, M = Math.max(a, b, 1), d = Math.abs(a - b) <= M * .1 ? 2 : b < a ? 1 : 0, bar = (l, v, best) => h('div', { style: 'margin:10px 0' }, h('div', { style: 'display:flex;justify-content:space-between' }, h('span', { class: 'lbl' }, l), h('b', { class: 'mono ' + (best ? 'ok' : '') }, f(v))), h('div', { style: 'height:22px;border-radius:6px;background:var(--soft);overflow:hidden' }, h('div', { style: `height:100%;width:${v / M * 100}%;background:var(${best ? '--ok' : '--blue'})` })));
      view.replaceChildren(h('div', { role: 'img', 'aria-label': t('aria') }, bar(t('a'), a, d === 0), bar(t('b'), b, d === 1)), msg(t('m' + d))); if (!u) return; if (d === 1) api.done(0); if (d === 0) api.done(1);
    }
    draw();
  });
})();
