/* 技術の紹介「共同編集」。OT も CRDT（RGA）も、1文字ずつ本当に計算する */
(() => {
  const { add, h, btn, pick } = window.CS;
  /* 前後の文章から、1文字ずつの操作の列を作る（最長共通部分列）。{ k:'i'|'d', p:位置, c:文字 } */
  function diff(a, b) {
    a = [...a]; b = [...b]; const n = a.length, m = b.length, L = Array.from({ length: n + 1 }, () => Array(m + 1).fill(0));
    for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = a[i] === b[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    const O = []; let i = 0, j = 0, p = 0; while (i < n || j < m) { if (i < n && j < m && a[i] === b[j]) { i++; j++; p++; } else if (i < n && (j === m || L[i + 1][j] >= L[i][j + 1])) O.push({ k: 'd', p, c: a[i++] }); else O.push({ k: 'i', p: p++, c: b[j++] }); } return O;
  }
  const apply = (s, O) => { s = [...s]; O.forEach(o => { if (!o) return; if (o.k === 'i') s.splice(Math.min(o.p, s.length), 0, o.c); else if (o.p < s.length) s.splice(o.p, 1); }); return s.join(''); };
  const mv = (o, d) => ({ ...o, p: o.p + d });
  function T(a, b, first) { if (!a || !b) return a; if (a.k === 'i') return b.k === 'i' ? (a.p < b.p || (a.p === b.p && first) ? a : mv(a, 1)) : a.p <= b.p ? a : mv(a, -1); if (b.k === 'i') return a.p < b.p ? a : mv(a, 1); return a.p < b.p ? a : a.p > b.p ? mv(a, -1) : null; }
  /* X を、Y が先に行われた文章に合わせて直す */
  function trans(X, Y, first) { let C = Y.slice(); return X.map(x => { const N = []; C.forEach(y => { N.push(T(y, x, !first)); x = T(x, y, first); }); C = N; return x; }); }
  /* CRDT：{ id:[番号, 書いた人], c, del }。同じ場所に入った文字は、番号と人の順で並べる */
  const gt = (x, y) => x[0] !== y[0] ? x[0] > y[0] : x[1] > y[1], eq = (x, y) => x && y && x[0] === y[0] && x[1] === y[1];
  function local(D, O, who) {
    D = D.map(x => ({ ...x })); let ts = Math.max(0, ...D.map(x => x.id[0])); const S = [], vis = () => D.filter(x => !x.del);
    O.forEach(o => { if (o.k === 'd') { const x = vis()[o.p]; x.del = true; S.push({ k: 'd', id: x.id }); } else { const L = o.p ? vis()[o.p - 1] : null, r = { k: 'i', id: [++ts, who], c: o.c, left: L && L.id }; put(D, r); S.push(r); } }); return [D, S];
  }
  function put(D, r) { let i = r.left ? D.findIndex(x => eq(x.id, r.left)) + 1 : 0; while (i < D.length && gt(D[i].id, r.id)) i++; D.splice(i, 0, { id: r.id, c: r.c, del: false }); }
  function remote(D, S) { D = D.map(x => ({ ...x })); S.forEach(r => { if (r.k === 'd') D.find(x => eq(x.id, r.id)).del = true; else put(D, r); }); return D; }
  const text = D => D.filter(x => !x.del).map(x => x.c).join('');
  window.CS.collab = { diff, apply, trans, local, remote, text };

  add('coedit', (el, t, api) => {
    let mode = 'raw', base, doc, on; const mk = (l, cls) => { const i = h('input', { type: 'text', maxlength: 18, 'aria-label': l }), ops = h('p', { class: 'lbl', style: 'min-height:3.2em;white-space:pre-line' }); return { i, ops, el: h('div', { style: 'flex:1 1 220px;min-width:0' }, h('p', { class: 'lbl' }, h('span', { class: 'cell ' + cls }, l)), i, ops) }; };
    const A = mk(t('a'), 'a'), B = mk(t('b'), 'b'), msg = h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }), ids = h('div'), bj = btn(t('join'), join, 'primary'), ba = btn(t('again'), () => open(false));
    const ex = (x, y) => { open(true); A.i.value = x; B.i.value = y; };
    function open(reset) { if (reset || base === null) { base = t('base'); doc = [...base].map((c, i) => ({ id: [i + 1, 'S'], c, del: false })); } A.i.value = B.i.value = base; on = false; A.i.readOnly = B.i.readOnly = false; bj.disabled = false; ba.disabled = true; A.ops.textContent = B.ops.textContent = ''; ids.replaceChildren(); msg.className = 'msg'; msg.textContent = t('off'); }
    const say = o => t(o.k === 'd' ? 'del' : o.p ? 'ins' : 'head', { p: o.k === 'd' ? o.p + 1 : o.p, c: o.c });
    function show(E, O, N) { const L = O.map((o, i) => '・' + say(o) + (N && (!N[i] || N[i].p !== o.p) ? `（${N[i] ? t('shift', { p: o.p + (o.k === 'd'), q: N[i].p + (o.k === 'd') }) : t('none')}）` : '')); E.ops.textContent = t('ops') + '\n' + (L.length ? L.slice(0, 7).join('\n') + (L.length > 7 ? '\n…' : '') : t('none')); }
    function join() {
      if (on) return; const a = A.i.value, b = B.i.value, oa = diff(base, a), ob = diff(base, b); let x, y; on = true; ids.replaceChildren();
      if (mode === 'raw') { x = apply(a, ob); y = apply(b, oa); show(A, oa); show(B, ob); }
      else if (mode === 'ot') { const oa2 = trans(oa, ob, true), ob2 = trans(ob, oa, false); x = apply(a, ob2); y = apply(b, oa2); show(A, oa, oa2); show(B, ob, ob2); }
      else { const [da, sa] = local(doc, oa, 'A'), [db, sb] = local(doc, ob, 'B'), ra = remote(da, sb), rb = remote(db, sa); x = text(ra); y = text(rb); doc = ra; show(A, oa); show(B, ob); ids.replaceChildren(h('p', { class: 'lbl' }, t('ids')), h('div', { class: 'cellg', role: 'img', 'aria-label': t('aria', { l: ra.map(q => q.c + q.id[1] + q.id[0]).join(' ') }) }, ...ra.map(q => h('span', { class: 'cell ' + ({ A: 'a', B: 'b', S: '' })[q.id[1]], style: 'line-height:1.25' + (q.del ? ';opacity:.4;text-decoration:line-through' : '') }, h('b', { style: 'font-size:18px' }, q.c), h('br'), h('small', {}, q.id[1] + q.id[0]))))); }
      A.i.value = x; B.i.value = y; A.i.readOnly = B.i.readOnly = true; bj.disabled = true; ba.disabled = false; const ok = x === y; msg.className = 'msg ' + (ok ? 'ok' : 'ng'); msg.textContent = ok ? t('same', { r: x }) : t('diff', { x, y }); base = ok ? x : null;
      const ch = oa.length && ob.length; if (mode === 'raw' && !ok) api.done(0); if (mode === 'ot' && ok && ch) api.done(1); if (mode === 'crdt' && ok && oa.some(p => p.k === 'i' && ob.some(q => q.k === 'i' && q.p === p.p && q.c !== p.c))) api.done(2);
    }
    el.append(pick([['raw', t('raw')], ['ot', t('ot')], ['crdt', t('crdt')]], mode, v => { mode = v; open(true); }).el, h('div', { class: 'row' }, btn(t('ex1'), () => ex(t('exa'), t('exb')), 'sm'), btn(t('ex2'), () => ex(t('exc'), t('exd')), 'sm')), h('div', { style: 'display:flex;gap:14px;flex-wrap:wrap' }, A.el, B.el), h('div', { class: 'row' }, bj, ba), msg, ids); open(true);
  });
})();

/* 数を、機械ごとに数える */
(() => {
  const { add, h, s, svg, txt, line, path, pick, slider, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, m);
  add('gcount', (el, t, api) => {
    let on = false, m = 0, A, B, real, last = ''; const view = h('div'); const init = () => { A = { a: 6, b: 4, s: 10 }; B = { a: 6, b: 4, s: 10 }; real = 10; last = ''; on = false; }; init();
    const jb = btn('', () => { on = !on; if (on) sync(); else last = ''; draw(); }, 'primary'); el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('how')), pick([[0, t('m0')], [1, t('m1')], [2, t('m2')]], 0, v => { m = v; init(); draw(); }).el), h('div', { class: 'row' }, jb, btn(t('reset'), () => { init(); draw(); }, 'sm')), view);
    const val = X => m === 2 ? X.a + X.b : X.s, tap = (X, k) => { if (real >= 40) return; X[k]++; X.s++; real++; if (on) { if (m < 2) { A.s = B.s = Math.max(A.s, B.s); } else sync(); } draw(); };
    function sync() { if (m === 2) { ['a', 'b'].forEach(k => { A[k] = B[k] = Math.max(A[k], B[k]); }); } else if (m === 0) { A.s = B.s = Math.max(A.s, B.s); } else { A.s = B.s = A.s + B.s; } last = val(A) === real ? 'ok' : 'ng'; if (m < 2 && last === 'ng') api.done(0); if (m === 2 && real >= 13 && A.a > 6 && A.b > 4) api.done(1); }
    function draw() {
      jb.textContent = t(on ? 'cut' : 'join'); const card = (X, k, nm) => h('div', { style: 'flex:1 1 200px;border:1.5px solid var(--rule);border-radius:12px;padding:12px;text-align:center' }, h('p', { class: 'lbl' }, nm), h('p', { style: 'font-size:2rem;font-weight:700;margin:.1em 0' }, '♥ ' + val(X)), m === 2 ? h('p', { class: 'lbl' }, t('in', { a: X.a, b: X.b })) : '', btn(t('like'), () => tap(X, k)));
      view.replaceChildren(h('div', { class: 'row', style: 'align-items:stretch' }, card(A, 'a', t('na')), card(B, 'b', t('nb'))), h('div', { class: 'read' }, rd(t('real'), t('times', { n: real }))), msg(last === 'ng' && on ? t('s1', { n: val(A), r: real }) : last === 'ok' && on ? t('s2') : t(on ? 's3' : 's0')));
    }
    draw();
  });
})();
