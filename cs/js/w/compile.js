/* 単元「コンパイラ」 */
(() => {
  const { add, h, s, svg, txt, box, line, btn, pick } = window.CS;
  function lex(src) { const T = []; let i = 0; while (i < src.length) { const c = src[i]; if (/\s/.test(c)) { i++; continue; } const m = /^\d+(\.\d+)?/.exec(src.slice(i)); if (m) { T.push({ k: 'n', v: m[0], p: i + 1 }); i += m[0].length; continue; } const o = { '×': '*', '÷': '/', '−': '-', '（': '(', '）': ')', '＋': '+' }[c] || c; if ('+-*/()'.includes(o)) { T.push({ k: o, v: o, p: i + 1 }); i++; continue; } return { T, err: ['echar', { p: i + 1, c }] }; } return { T }; }
  function parse(T) {
    let i = 0; const bad = () => { const t = T[i]; throw t ? ['etok', { p: t.p, c: t.v }] : ['eend', {}]; };
    const fac = () => { const t = T[i]; if (!t) bad(); if (t.k === 'n') { i++; return { v: t.v }; } if (t.k === '(') { i++; const e = exp(); if (!T[i]) throw ['epar', {}]; if (T[i].k !== ')') bad(); i++; return e; } return bad(); };
    const bin = (f, ops) => () => { let a = f(); while (T[i] && ops.includes(T[i].k)) { const o = T[i++].k; a = { v: o, l: a, r: f() }; } return a; }; const term = bin(fac, '*/'), exp = bin(term, '+-'); const e = exp(); if (i < T.length) bad(); return e;
  }
  const code = n => n.l ? [...code(n.l), ...code(n.r), [{ '+': 'ADD', '-': 'SUB', '*': 'MUL', '/': 'DIV' }[n.v]]] : [['PUSH', +n.v]];
  window.CS.mini = { lex, parse, code };
  add('mini', (el, t, api) => {
    let src = '1 + 2 * 3', T, tree, C, pc, st, err, rt; const view = h('div'), inp = h('input', { type: 'text', value: src, maxlength: 28, class: 'mono', 'aria-label': t('src'), oninput: () => { src = inp.value; build(true); } }), DO = { ADD: ['ado', (a, b) => a + b], SUB: ['sub', (a, b) => a - b], MUL: ['mul', (a, b) => a * b], DIV: ['div', (a, b) => a / b] };
    const b1 = btn(t('run'), () => { step(); draw(); }, 'primary'), b2 = btn(t('all'), () => { while (!rt && pc < C.length) step(); draw(); }), ctl = h('div', { class: 'row' }, b1, b2, btn(t('reset'), () => build(), 'sm'));
    el.append(h('p', { class: 'lbl' }, t('src')), inp, view); const fmt = v => String(+(+v).toFixed(4)).replace('-', '−');
    function build(u) { err = rt = null; tree = C = null; pc = 0; st = []; const r = lex(src.normalize('NFKC')); T = r.T; if (r.err) err = r.err; else if (T.length) { try { tree = parse(T); C = code(tree); } catch (e) { if (!Array.isArray(e)) throw e; err = e; } } if (u) { if (err && err[0] !== 'echar') api.done(2); if (tree && T.some(x => x.k === '(') && tree.l) api.done(1); } draw(); }
    function step() { if (rt || !C || pc >= C.length) return; const [o, v] = C[pc]; if (o === 'PUSH') st.push(v); else { const b = st.pop(), a = st.pop(); if (o === 'DIV' && b === 0) { rt = ['ediv', {}]; api.done(3); return; } st.push(DO[o][1](a, b)); } pc++; if (pc === C.length) api.done(0); }
    function draw() {
      const K = [h('p', { class: 'lbl' }, h('b', {}, t('s1'))), h('div', { style: 'display:flex;flex-wrap:wrap;gap:6px' }, ...T.map(x => h('span', { class: 'cell ' + (x.k === 'n' ? 'b' : 'a'), style: 'min-width:34px' }, x.v)))];
      if (err) K.push(h('p', { class: 'msg', 'aria-live': 'polite', html: `<b class="ng">${t.html(...err)}</b>` }));
      if (tree) {
        let x = 0, D = 0; const N = []; (function go(n, d) { D = Math.max(D, d); if (n.l) go(n.l, d + 1); n.x = x++; n.d = d; N.push(n); if (n.r) go(n.r, d + 1); })(tree, 0); const W = Math.min(64, 700 / x), X = n => 360 + (n.x - (x - 1) / 2) * W, Y = n => 22 + n.d * 48, g = svg(720, 44 + D * 48, { 'aria-label': t('s2') }); N.forEach(n => [n.l, n.r].forEach(c => c && g.append(line(X(n), Y(n), X(c), Y(c), 'ln')))); N.forEach(n => g.append(s('circle', { cx: X(n), cy: Y(n), r: 19, class: n.l ? 'bxa' : 'bxb' }), txt(X(n), Y(n) + 5, n.v, 'm b mono', String(n.v).length > 3 ? { style: 'font-size:11px' } : {}))); K.push(h('p', { class: 'lbl' }, h('b', {}, t('s2'))), g);
        K.push(h('p', { class: 'lbl' }, h('b', {}, t('s3'))), ctl, h('div', { style: 'display:grid;grid-template-columns:minmax(0,3fr) minmax(90px,1fr);gap:14px' }, h('div', {}, ...C.map(([o, v], i) => h('div', { style: `display:flex;flex-wrap:wrap;gap:2px 12px;padding:4px 10px;border-radius:7px;font-size:14px;${i === pc && !rt ? 'background:var(--accsoft);font-weight:700' : i < pc ? 'opacity:.55' : ''}` }, h('span', { class: 'mono', style: 'min-width:5.5em' }, o + (v === undefined ? '' : ' ' + v)), o === 'PUSH' ? t('push', { n: v }) : t(DO[o][0])))), h('div', {}, h('p', { class: 'lbl', style: 'margin-top:0' }, t('stack')), h('div', { style: 'border:2px solid var(--line);border-top:0;border-radius:0 0 10px 10px;min-height:110px;padding:6px;display:flex;flex-direction:column-reverse;gap:4px' }, ...(st.length ? st.map(v => h('span', { class: 'cell a' }, fmt(v))) : [h('span', { class: 'lbl', style: 'text-align:center' }, t('empty'))])))));
        K.push(h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:1.8em', html: rt ? `<b class="ng">${t.html(...rt)}</b>` : pc === C.length ? `<b class="ok">${t.html('res', { v: fmt(st[0]) })}</b>` : '' })); b1.disabled = b2.disabled = !!rt || pc >= C.length;
      }
      view.replaceChildren(...K);
    }
    build();
  });
  add('kinds', (el, t, api) => {
    const A = [1, 2, 3, 1, 2, 3], got = Array(6).fill(0), sc = h('p', { class: 'msg', 'aria-live': 'polite' });
    A.forEach((a, i) => { const r = h('p', { class: 'msg', style: 'margin:4px 0 0' }), pk = pick([1, 2, 3].map(k => [k, t('k' + k)]), 0, v => { got[i] = v; r.innerHTML = v === a ? `<b class="ok">${t('ok')}</b>${t.html('r' + (i + 1))}` : `<b class="ng">${t('no')}</b>${t.html('r' + (i + 1))}`; show(); }); el.append(h('div', { style: 'border-top:1px solid var(--rule);padding:10px 0' }, h('code', { class: 'mono', style: 'font-weight:700' }, t('c' + (i + 1))), pk.el, r)); });
    const show = () => { const n = got.filter((v, i) => v === A[i]).length; sc.textContent = t('score', { n }); if (n === 6) api.done(0); }; el.append(sc); show();
  });
})();
