/* 講座：動きを変えずに、書き直す */
(() => {
  const { h, s, svg, txt, line, path, btn, slider, rng } = window.CS;
  const read = (a, b) => h('div', { class: 'read' }, h('span', {}, a), h('b', {}, b));

  /* 1. 小さく直して、毎回テスト。sub, hi は、ほんとうに計算して確かめる */
  window.CS.add('rfstep', (el, t, api) => {
    const K = ['name', 'num', 'func', 'early', 'sneak']; let on = new Set(), tested = true, u = false, all = false; const view = h('div'), box = h('div', { class: 'row' });
    const run = (p, n, m) => { const a = p * n, d = on.has('sneak') ? a > 5000 : a >= 5000; let r = d ? a * .9 : a; if (m) r -= 100; return Math.round(r * 1.1); };
    const CASE = [[500, 2, false, 1100], [1000, 5, false, 4950], [1000, 6, true, 5830]];
    function code() {
      const N = on.has('name'), C = on.has('num'), F = on.has('func'), E = on.has('early'), p = N ? 'price' : 'a', q = N ? 'count' : 'b', m = N ? 'member' : 'f', x = N ? 'total' : 'x', lim = C ? 'BIG_ORDER' : '5000', tax = C ? 'TAX' : '1.1', off = C ? 'MEMBER_OFF' : '100', cut = C ? 'DISCOUNT' : '0.9', op = on.has('sneak') ? '>' : '>=', L = [];
      if (C) L.push('BIG_ORDER = 5000', 'DISCOUNT = 0.9', 'MEMBER_OFF = 100', 'TAX = 1.1', '');
      if (F) L.push(`def with_tax(${x}):`, `    return round(${x} * ${tax})`, ''); const ret = F ? v => `with_tax(${v})` : v => `round((${v}) * ${tax})`.replace(/\((\w+)\) \*/, '$1 *');
      L.push(`def ${N ? 'payment' : 'calc'}(${p}, ${q}, ${m}):`, `    ${x} = ${p} * ${q}`);
      if (E) { L.push(`    if ${x} ${op} ${lim}:`, `        ${x} = ${x} * ${cut}`, `    if ${m}:`, `        ${x} = ${x} - ${off}`, `    return ${ret(x)}`); }
      else L.push(`    if ${x} ${op} ${lim}:`, `        if ${m}:`, `            return ${ret(`${x} * ${cut} - ${off}`)}`, '        else:', `            return ${ret(`${x} * ${cut}`)}`, '    else:', `        if ${m}:`, `            return ${ret(`${x} - ${off}`)}`, '        else:', `            return ${ret(x)}`);
      return L.join('\n');
    }
    function draw() {
      const src = code(), res = CASE.map(c => run(c[0], c[1], c[2]) === c[3]), ok = res.every(Boolean), same = (src.match(/round\(/g) || []).length;
      const deep = Math.max(...src.split('\n').map(l => (l.match(/^ */)[0].length) / 4));
      view.replaceChildren(h('pre', { style: 'overflow:auto;font-size:13px;line-height:1.5;margin:8px 0' }, h('code', { style: 'background:none;border:0;padding:0' }, src)), h('div', { class: 'reads' }, read(t('kurikae'), t('kasho', { n: same })), read(t('fukasa'), t('dan', { n: deep }))), h('p', {}, ...CASE.map((c, i) => h('span', { style: 'display:block' }, (tested ? (res[i] ? '✓ ' : '✗ ') : '？ ') + t('c' + i)))), h('p', { class: 'msg' }, t(!u ? 's0' : !tested ? 's_mada' : ok ? (['name', 'num', 'func', 'early'].every(k => on.has(k)) ? 's_kan' : 's_ok') : 's_ng')));
      box.replaceChildren(...K.map(k => { const b = btn(t('k_' + k), () => { u = true; if (on.has(k)) on.delete(k); else on.add(k); tested = false; draw(); }, 'sm' + (on.has(k) ? ' on' : '')); b.setAttribute('aria-pressed', String(on.has(k))); return b; }));
      if (u && tested) { if (!ok) api.done(1); if (ok && ['name', 'num', 'func', 'early'].every(k => on.has(k))) api.done(0); }
    }
    el.append(h('p', { class: 's' }, t('naosu')), box, h('div', { class: 'row' }, btn(t('test'), () => { u = true; tested = true; draw(); }, 'main')), view); draw();
  });

  /* 2. かたづけに使う時間。週ごとに計算 */
  window.CS.add('rfdebt', (el, t, api) => {
    let c = 0, w = 1, u = false; const WS = [4, 8, 13, 26, 52], view = h('div');
    const sim = r => { let debt = 0, done = 0; const o = [0]; for (let i = 0; i < 52; i++) { const sp = 1 / (1 + debt), f = (1 - r) * sp; done += f * 5; debt = Math.max(0, debt + f * .11 - r * .32 * Math.min(1, debt * 4)); o.push(done); } return o; };
    const RS = [0, 5, 10, 15, 20, 25, 30, 40, 50], ALL = RS.map(r => sim(r / 100));
    function draw() {
      const W = WS[w], A = ALL[c], g = svg(480, 220, { 'data-fit': 1, 'aria-label': t('aria') }), mx = Math.max(...ALL.map(a => a[W])), X = i => 46 + i / W * 414, Y = v => 180 - v / mx * 150; g.append(line(46, 180, 466, 180, 'ln'), line(46, 180, 46, 20, 'ln'), txt(50, 16, t('tate'), 's'), txt(256, 212, t('shu', { n: W }), 'm s'));
      const pl = a => a.slice(0, W + 1).map((v, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ',' + Y(v).toFixed(1)).join(' '); g.append(path(pl(ALL[0]), 'ln', { 'stroke-width': 2 }), path(pl(A), 'lna', { 'stroke-width': 3 }));
      const best = ALL.reduce((b, a, i) => a[W] > ALL[b][W] + 1e-9 ? i : b, 0); const d = A[W] - ALL[0][W];
      view.replaceChildren(g, h('div', { class: 'reads' }, read(t('dekita'), t('ko', { n: A[W].toFixed(0) })), read(t('nashi'), t('ko', { n: ALL[0][W].toFixed(0) }))), h('p', { class: 'msg' }, c === 0 ? t('s0') : c === best ? t('s_best') : t(d >= 0 ? 's_toku' : 's_son')));
      if (u && W === 52 && c === best) api.done(0); if (u && W === 4 && c > 0 && d < 0) api.done(1);
    }
    el.append(slider(t('wari'), 0, RS.length - 1, 1, c, v => t('pc', { n: RS[v] }), v => { u = true; c = v; draw(); }).el, slider(t('kikan'), 0, 4, 1, w, v => t('shu2', { n: WS[v] }), v => { u = true; w = v; draw(); }).el, view); draw();
  });

  /* 3. 変更の中から、まちがいをさがす */
  window.CS.add('rvfind', (el, t, api) => {
    const R = rng(Date.now() % 77003), NS = [6, 12, 30]; let k = 0, L = [], bad = -1, t0 = 0, end = null, miss = 0, okc = [0, 0, 0]; const view = h('div'), pickR = a => a[Math.floor(R() * a.length)];
    const O = ['order', 'item', 'user', 'cart', 'stock', 'page', 'point', 'coupon'], A = ['price', 'count', 'total', 'limit', 'width', 'start', 'rate', 'size'], V = ['a', 'b', 'c', 'd', 'e', 'g', 'm', 'n', 'p', 'q', 'r', 'w'];
    function fresh() {
      L = []; bad = Math.floor(R() * NS[k]); while (L.length < NS[k]) { const o = pickR(O), x = pickR(A), v = pickR(V), op = pickR(['<', '<=', '>', '>=']), n = pickR([10, 20, 50, 100, 300]), f = Math.floor(R() * 3), isB = L.length === bad; let y = x, op2 = op, n2 = n; if (isB) { const q = Math.floor(R() * 3); if (q === 0 && f === 0) op2 = op.length === 2 ? op[0] : op + '='; else if (q === 1 && f < 2) n2 = n === 100 ? 110 : n === 10 ? 100 : n + 10; else { do { y = pickR(A); } while (y === x); } }
        L.push(f === 0 ? [`if ${v}.${x} ${op} ${n}:`, `if ${o}.${y} ${op2} ${n2}:`] : f === 1 ? [`${v}.${x} = ${n}`, `${o}.${y} = ${n2}`] : [`print(${v}.${x})`, `print(${o}.${y})`]); }
      t0 = 0; end = null; miss = 0; draw();
    }
    function draw() {
      const go = t0 > 0; view.replaceChildren(...(go ? [h('div', { style: 'font-family:var(--mono);font-size:13px;line-height:1.35;margin:8px 0' }, ...L.map((r, i) => h('button', { type: 'button', style: `display:block;width:100%;text-align:left;font:inherit;color:inherit;background:${end !== null && i === bad ? 'var(--okbg)' : 'transparent'};border:0;border-bottom:1px solid var(--line);padding:5px 4px;cursor:pointer`, onclick: () => { if (end !== null) return; if (i === bad) { end = (Date.now() - t0) / 1000; okc[k]++; api.done(0); if (k === 2) api.done(1); } else miss++; draw(); } }, h('span', { style: 'color:var(--sub);display:block' }, '− ' + r[0]), h('span', { style: 'display:block' }, '＋ ' + r[1]))))] : []), h('p', { class: 'msg' }, !go ? t('s0') : end === null ? (miss ? t('s_ng', { n: miss }) : t('s_ima')) : t('s_ok', { n: end.toFixed(1), k: NS[k], m: miss })));
    }
    el.append(slider(t('gyo'), 0, 2, 1, 0, v => t('kasho2', { n: NS[v] }), v => { k = v; fresh(); }).el, h('div', { class: 'row' }, btn(t('hajime'), () => { fresh(); t0 = Date.now(); draw(); }, 'main')), view); fresh();
  });
})();
