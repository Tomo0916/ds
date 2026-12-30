/* 単元「型」 */
(() => {
  const { add, h, s, svg, txt, box, line, btn, pick, bits } = window.CS;
  add('reads', (el, t, api) => {
    const out = h('div', { class: 'scroll', 'aria-live': 'polite' }), dv = new DataView(new ArrayBuffer(4));
    const bs = [0, 1, 2, 3].map(i => bits(8, { value: 65 + i, on: () => draw(), cls: () => '' }));
    const P = [[0x41424344, 'p1'], [0x3F800000, 'p2'], [0xFFFFFFFF, 'p3'], [1, 'p4']];
    const set = v => { bs.forEach((b, i) => { b.set((v >>> (24 - 8 * i)) & 255); }); };
    el.append(h('div', { class: 'row' }, ...P.map(([v, k]) => btn(t(k), () => { set(v); if (k === 'p2') api.done(0); }, 'sm'))),
      h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:4px 18px' }, ...bs.map((b, i) => h('div', {}, h('p', { class: 'lbl', style: 'margin:6px 0 0' }, t('byte', { n: i + 1 })), b.el))), out);
    const n = x => String(x).replace(/\B(?=(\d{3})+(?!\d))/g, ',').replace('-', '−');
    function draw() {
      bs.forEach((b, i) => dv.setUint8(i, b.v)); const u = dv.getUint32(0), i = dv.getInt32(0), f = dv.getFloat32(0), c = bs.map(b => b.v);
      const fs = Number.isNaN(f) ? t('nan') : Number.isFinite(f) ? String(+f.toPrecision(7)).replace('-', '−').replace(/e([+-]?)(\d+)/, (m, a, d) => ` × 10^{${a === '-' ? '−' : ''}${d}}`) : (f < 0 ? '−' : '') + t('inf');
      const ch = c.map(x => x > 32 && x < 127 ? String.fromCharCode(x) : null), R = [['u', n(u)], ['i', n(i)], ['f', window.CS.inline(fs)]];
      const row = (k, v) => h('tr', {}, h('th', { style: 'text-align:left;font-weight:400;white-space:nowrap' }, t(k)), h('td', { class: 'mono', style: 'font-size:18px;font-weight:600' }, v));
      const sp = x => h('span', { html: x });
      out.replaceChildren(h('table', { class: 't' }, ...R.map(([k, v]) => row(k, sp(v))),
        row('c', h('span', {}, ...ch.map(x => h('span', { class: 'cell ' + (x ? 'b' : ''), title: x ? '' : t('none'), style: 'display:inline-block;margin-right:4px' }, x || '・')))),
        row('rgb', h('span', {}, h('span', { style: `display:inline-block;width:64px;height:24px;border-radius:6px;vertical-align:middle;border:1px solid var(--line);background:rgb(${c[0]},${c[1]},${c[2]})` }), ` ${c[0]}, ${c[1]}, ${c[2]}`))));
      if (i < 0) api.done(1); if (ch.join('') === 'CPU!') api.done(2);
    }
    draw();
  });

  const L = (v, ty) => ({ v, ty }), N = (v, l, r, ans, why, src) => ({ v, l, r, ans, why, src });
  const EX = [
    ['price * count > 3000', () => N('>', N('*', L('price', 'int'), L('count', 'int'), 'int', 'mul', 'price * count'), L('3000', 'int'), 'bool', 'cmp', 'price * count > 3000')],
    ['price * rate + count', () => N('+', N('*', L('price', 'int'), L('rate', 'float'), 'float', 'mulf', 'price * rate'), L('count', 'int'), 'float', 'addf', 'price * rate + count')],
    ['len(name) + 1', () => N('+', N('len( )', L('name', 'str'), null, 'int', 'len', 'len(name)'), L('1', 'int'), 'int', 'add', 'len(name) + 1')],
    ['name + price * count', () => N('+', L('name', 'str'), N('*', L('price', 'int'), L('count', 'int'), 'int', 'mul', 'price * count'), 'err', 'err', 'name + price * count')],
    ['name * count', () => N('*', L('name', 'str'), L('count', 'int'), 'str', 'rep', 'name * count')]
  ];
  add('infer', (el, t, api) => {
    let k = 0, tree, todo; const did = new Set(), view = h('div'), msg = h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.5em' }), ask = h('p', { class: 'lbl', style: 'margin-bottom:0' }), opts = h('div', { class: 'row' });
    const giv = [['price', 'int'], ['count', 'int'], ['rate', 'float'], ['name', 'str']];
    const sel = pick(EX.map((e, i) => [i, '`' + e[0] + '`']), 0, v => { k = v; load(); });
    el.append(h('p', { class: 'lbl' }, t('given') + '：', ...giv.map(([a, b]) => h('span', { class: 'cell', style: 'display:inline-block;margin:0 6px 4px 0' }, `${a}: ${b}`))), sel.el, view, ask, opts, msg);
    function load() { tree = EX[k][1](); todo = []; (function go(n) { if (!n) return; go(n.l); go(n.r); if (n.ans) todo.push(n); })(tree); msg.innerHTML = ''; draw(); }
    function draw() {
      const cur = todo[0], P = []; let x = 0, D = 0;
      (function go(n, d) { D = Math.max(D, d); if (n.l && !n.r) { go(n.l, d + 1); n.x = n.l.x; } else { if (n.l) go(n.l, d + 1); n.x = x++; if (n.r) go(n.r, d + 1); } n.d = d; P.push(n); })(tree, 0);
      const W = 118, X = n => 280 + (n.x - (x - 1) / 2) * W, Y = n => 34 + n.d * 84, g = svg(560, 34 + D * 84 + 46, { 'aria-label': t('aria', { x: EX[k][0] }) }), nm = y => y === 'err' ? t('err') : y;
      P.forEach(n => [n.l, n.r].forEach(c => { if (c) g.append(line(X(n), Y(n) + 18, X(c), Y(c) - 18, 'ln')); }));
      P.forEach(n => { const w = Math.max(56, String(n.v).length * 9 + 22); g.append(box(X(n) - w / 2, Y(n) - 18, w, 36, n === cur ? 'bx bxa' : n.ty === 'err' ? 'bx bxr' : 'bx'), txt(X(n), Y(n) + 5, n.v, 'm mono b')); if (n.ty) g.append(txt(X(n), Y(n) + 34, nm(n.ty), 'm mono s ' + (n.ty === 'err' ? 'r' : 'ac'))); });
      view.replaceChildren(g); ask.innerHTML = cur ? t.html('ask', { x: '`' + cur.src + '`' }) : '';
      opts.replaceChildren(...(cur ? ['int', 'float', 'str', 'bool', 'err'].map(o => btn(`<span class="mono">${nm(o)}</span>`, () => {
        if (o !== cur.ans) { msg.innerHTML = `<b class="ng">${t('ng')}</b> ${t(cur.ans === 'err' ? 'h2' : 'h')}`; return; }
        cur.ty = cur.ans; todo.shift(); let m = `<b class="ok">${t('ok')}</b> ${t('r_' + cur.why)}`;
        if (!todo.length) { m += '<br>' + (cur.ans === 'err' ? t.html('endx') : t.html('end', { v: '`' + cur.ans + '`' })); did.add(k); if (k === 0) api.done(0); if (k === 3) api.done(1); if (did.size === 5) api.done(2); }
        msg.innerHTML = m; draw();
      }, 'sm')) : []));
    }
    load();
  });

  add('when', (el, t, api) => {
    const SRC = ['def label(name, total):', '    if total >= 10000:', '        return name + "：" + total + "円（送料無料）"', '    return name + "：" + str(total) + "円"'];
    let n, v, st, r; const view = h('div'), msg = h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.5em' });
    const b1 = btn(t('one'), () => { step(); draw(); }, 'primary'), b2 = btn(t('many'), () => { for (let i = 0; i < 20 && st !== 'boom'; i++) step(); draw(); }), b3 = btn(t('chk'), () => { st = 'found'; if (!n) api.done(1); draw(); });
    el.append(view, h('div', { class: 'row' }, b1, b2, b3, btn(t('reset'), () => { init(); draw(); }, 'sm')), msg);
    function init() { n = 0; v = 0; st = 'start'; r = window.CS.rng(11); }
    function step() { n++; v = 300 + Math.floor(r() * 880) * 10; if (n === 87) v = 12400; st = n === 87 ? 'boom' : 'run'; if (st === 'boom') api.done(0); }
    function draw() {
      const on = st === 'run' ? [0, 1, 3] : st === 'boom' ? [0, 1, 2] : [], bad = st === 'boom' || st === 'found' ? 2 : -1;
      view.replaceChildren(h('div', { class: 'scroll' }, h('div', { class: 'mono', style: 'font-size:14px;line-height:2;min-width:430px' }, ...SRC.map((x, i) => h('div', { style: `white-space:pre;padding:0 10px;border-radius:6px;${i === bad ? 'background:var(--ngbg);color:var(--ng);font-weight:700' : on.includes(i) ? 'background:var(--accsoft);color:var(--acctext)' : ''}` }, `${i + 1}  ${x}`)))),
        h('div', { class: 'read' }, h('span', {}, t('cust') + ' ', h('b', {}, String(n))), h('span', {}, t('bad') + ' ', h('b', {}, st === 'boom' ? '1' : '0'))));
      const m = t.html(st, { n, v: String(v).replace(/\B(?=(\d{3})+$)/g, ',') }); msg.innerHTML = st === 'boom' ? `<b class="ng">${m}</b>` : st === 'found' ? `<b class="ok">${m}</b>` : m; b1.disabled = b2.disabled = st === 'boom' || st === 'found'; b3.disabled = st === 'found' || st === 'boom';
    }
    init(); draw();
  });
})();
