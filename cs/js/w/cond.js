/* 単元「条件を正しく書く」：ベン図、ド・モルガン、全員と1人でも、カードの問題 */
(() => {
  const { add, h, s, svg, txt, btn, pick } = window.CS;
  const word = (label, fn, on) => h('button', { type: 'button', class: 'btn' + (on ? ' on' : ''), style: 'min-width:0', onclick: fn }, label), par = c => h('span', { style: 'font-size:26px;font-weight:700;line-height:1' }, c);
  const keep = (el, f) => { const i = [...el.querySelectorAll('button')].indexOf(document.activeElement); f(); if (i >= 0) { const b = el.querySelectorAll('button')[i]; if (b) b.focus(); } };

  add('venn', (el, t, api) => {
    const C = [[282, 128], [438, 128], [360, 252]], R = 112, CNT = [4, 5, 3, 1, 3, 4, 3, 1], PT = []; let n = [0, 0, 0], op = [1, 1], p = 0; const bar = h('div', { class: 'row', style: 'align-items:center' }), view = h('div'), P = ['student', 'senior', 'member'], K = ['a', 'b', 'c'];
    /* 各領域の中に、はしから離して点をならべる */
    CNT.forEach((c, z) => { const G = []; for (let x = 60; x <= 670; x += 9) for (let y = 40; y <= 352; y += 9) { const d = C.map(q => Math.hypot(x - q[0], y - q[1]) - R); if (d.every((v, i) => z >> i & 1 ? v < -14 : v > 14) && !(z === 0 && (x > 130 && x < 590 && y > 0 && y < 300)) && C.every((q, i) => Math.hypot(x - [222, 498, 360][i], y - [58, 58, 338][i]) > 36)) G.push([x, y]); } const A = []; while (A.length < c && G.length) { let b = G[0], m = -1; G.forEach(g => { const q = A.length ? Math.min(...A.map(a => Math.hypot(a[0] - g[0], a[1] - g[1]))) : 1e4 - Math.hypot(g[0] - G[G.length >> 1][0], g[1] - G[G.length >> 1][1]); if (q > m) { m = q; b = g; } }); A.push(b); } A.forEach(a => PT.push([a, z])); });
    const ev = z => { const v = [0, 1, 2].map(i => !!(z >> i & 1) !== !!n[i]), f = (o, x, y) => o ? x || y : x && y; return p === 1 ? f(op[1], f(op[0], v[0], v[1]), v[2]) : p === 2 ? f(op[0], v[0], f(op[1], v[1], v[2])) : op[0] && !op[1] ? v[0] || (v[1] && v[2]) : f(op[1], f(op[0], v[0], v[1]), v[2]); };
    el.append(bar, h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('par')), pick([0, 1, 2].map(i => [i, t('p' + i)]), 0, v => { p = v; draw(); }).el), view);
    function draw() {
      const T = i => word(t(K[i]) + (n[i] ? t('not') : ''), () => keep(bar, () => { n[i] ^= 1; draw(); }), n[i]), O = i => word(t(op[i] ? 'or' : 'and'), () => keep(bar, () => { op[i] ^= 1; draw(); })); bar.replaceChildren(...[p === 1 && par('('), T(0), O(0), p === 2 && par('('), T(1), p === 1 && par(')'), O(1), T(2), p === 2 && par(')')].filter(Boolean));
      const c = i => (n[i] ? 'not ' : '') + P[i], o = i => op[i] ? ' or ' : ' and ', code = (p === 1 ? '(' : '') + c(0) + o(0) + (p === 2 ? '(' : '') + c(1) + (p === 1 ? ')' : '') + o(1) + c(2) + (p === 2 ? ')' : '');
      const Z = [0, 1, 2, 3, 4, 5, 6, 7].filter(ev), key = Z.join(''), num = Z.reduce((a, z) => a + CNT[z], 0), S = svg(720, 370, { 'aria-label': t('aria') });
      C.forEach((q, i) => S.append(s('circle', { cx: q[0], cy: q[1], r: R, style: `fill:color-mix(in srgb,var(${['--blue', '--ok', '--ink'][i]}) 9%,transparent);stroke:var(${['--blue', '--ok', '--line'][i]});stroke-width:2.5` })));
      [[222, 46], [490, 46], [360, 344]].forEach((q, i) => S.append(txt(q[0], q[1] + 12, t(K[i]), 'm b')));
      PT.forEach(([q, z]) => { const on = ev(z); S.append(s('circle', { cx: q[0], cy: q[1] - 9, r: 5.5, style: `fill:${on ? 'var(--acc)' : 'color-mix(in srgb,var(--ink) 34%,var(--card))'}` }), s('path', { d: `M${q[0] - 9},${q[1] + 10} a9,11 0 0 1 18,0 z`, style: `fill:${on ? 'var(--acc)' : 'color-mix(in srgb,var(--ink) 34%,var(--card))'}` })); });
      const g = key === '567' ? 0 : key === '13567' && !p && op[0] && !op[1] ? 1 : key === '4' ? 2 : -1; if (g >= 0) api.done(g);
      view.replaceChildren(h('p', { class: 'lbl', style: 'margin-bottom:2px' }, t('code')), h('div', { class: 'mono', style: 'background:var(--soft);border-radius:8px;padding:8px 12px;overflow-wrap:anywhere' }, code), h('div', { class: 'read' }, h('div', {}, h('span', {}, t('n')), h('b', {}, t('nn', { n: num })))), S, h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, t(g >= 0 ? 'g' + g : 'say')));
    }
    draw();
  });

  add('demorgan', (el, t, api) => {
    let L = 1, op = 1, n = [1, 1]; const top = h('div', { class: 'row', style: 'align-items:center' }), view = h('div'), f = (o, x, y) => o ? x || y : x && y, A = [120, 100], B = [200, 100], R = 72, dy = Math.sqrt(R * R - 40 * 40);
    const pic = (g, lab) => { const S = svg(320, 200, { 'aria-label': t('aria'), style: 'max-width:360px' }), c = z => g(z & 1, z >> 1) ? 'var(--acc)' : 'var(--card)'; S.append(s('rect', { x: 2, y: 2, width: 316, height: 196, rx: 10, style: `fill:${c(0)};stroke:var(--line);stroke-width:2` }), s('circle', { cx: A[0], cy: A[1], r: R, style: `fill:${c(1)}` }), s('circle', { cx: B[0], cy: B[1], r: R, style: `fill:${c(2)}` }), s('path', { d: `M160,${100 - dy} A${R},${R} 0 0 1 160,${100 + dy} A${R},${R} 0 0 1 160,${100 - dy} Z`, style: `fill:${c(3)}` }), ...[A, B].map(q => s('circle', { cx: q[0], cy: q[1], r: R, style: 'fill:none;stroke:var(--line);stroke-width:2.5' }))); [[84, 1, 'a'], [236, 2, 'b']].forEach(([x, z, k]) => S.append(s('text', { x, y: 107, class: 'm b', style: g(z & 1, z >> 1) ? 'fill:#16181d' : '' }, t(k)))); return h('div', { style: 'min-width:0' }, h('p', { class: 'lbl' }, lab), S); };
    const lt = o => t('neg', { a: t('a'), b: t('b'), op: ` ${t(o ? 'or' : 'and')} ` });
    el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('left')), pick([[1, lt(1)], [0, lt(0)]], 1, v => { L = v; draw(); }).el), top, view);
    function draw() {
      const T = (i, k) => word(t(k) + (n[i] ? t('not') : ''), () => keep(top, () => { n[i] ^= 1; draw(); }), n[i]); top.replaceChildren(h('span', { class: 'lbl' }, t('right')), T(0, 'a'), word(t(op ? 'or' : 'and'), () => keep(top, () => { op ^= 1; draw(); })), T(1, 'b'));
      const l = (x, y) => !f(L, !!x, !!y), r = (x, y) => f(op, !!x !== !!n[0], !!y !== !!n[1]), same = [0, 1, 2, 3].every(z => l(z & 1, z >> 1) === r(z & 1, z >> 1)); if (same) api.done(L ? 0 : 1);
      view.replaceChildren(h('div', { style: 'display:grid;grid-template-columns:1fr 1fr;gap:12px' }, pic(l, t('left')), pic(r, t('right'))), h('p', { class: 'msg', 'aria-live': 'polite' }, h('b', { class: same ? 'ok' : 'ng' }, same ? '✓ ' : '✗ '), t(same ? 'same' : 'diff')));
    }
    draw();
  });

  add('everyone', (el, t, api) => {
    let P = [1, 1, 1, 1]; const view = h('div'); el.append(view);
    const Q = [['s0', () => P.every(x => x), 'all(p)'], ['s3', () => P.some(x => !x), 'any(not x for x in p)'], ['s1', () => P.every(x => !x), 'all(not x for x in p)'], ['s2', () => P.some(x => x), 'any(p)']];
    function draw() {
      const all = Q[0][1](), none = Q[2][1](); if (P.length && !all && !none) api.done(0); if (!P.length) api.done(1);
      view.replaceChildren(h('div', { class: 'row', style: 'min-height:74px' }, ...P.map((x, i) => h('button', { type: 'button', class: 'btn', style: `min-width:64px;padding:8px;flex-direction:column;border-color:var(${x ? '--ok' : '--ng'});background:var(${x ? '--okbg' : '--ngbg'});color:var(${x ? '--ok' : '--ng'})`, onclick: () => keep(view, () => { P[i] ^= 1; draw(); }) }, h('span', { style: 'display:block;font-size:22px;line-height:1.2' }, x ? '○' : '×'), t(x ? 'ok' : 'ng')))), h('div', { class: 'row' }, btn(t('add'), () => { if (P.length < 6) P.push(1); draw(); }, 'sm'), btn(t('del'), () => { P.pop(); draw(); }, 'sm')),
        h('table', { class: 't' }, h('tbody', {}, ...Q.map(([k, g, c], i) => { const v = g(); return h('tr', { style: i === 2 ? 'border-top:3px solid var(--line)' : '' }, h('td', {}, t(k)), h('td', { class: 'mono', style: 'font-size:.85em;color:var(--sub)' }, c), h('td', { style: 'white-space:nowrap' }, h('b', { class: v ? 'ok' : 'ng' }, (v ? '✓ ' : '✗ ') + t(v ? 'yes' : 'no')))); }))), h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, t(!P.length ? 'empty' : !all && !none ? 'mix' : 'say')));
    }
    draw();
  });

  add('wason', (el, t, api) => {
    const NEED = [[0, 3], [1, 2]]; let v = 0, sel = new Set(), msg = 'say'; const view = h('div');
    el.append(pick([0, 1].map(i => [i, t('v' + i)]), 0, x => { v = x; sel = new Set(); msg = 'say'; draw(); }).el, view);
    function judge() { const [a, b] = NEED[v], k = v ? 3 : 0; msg = !sel.has(a) ? 'bad' + k : !sel.has(b) ? 'bad' + (k + 1) : sel.size > 2 ? 'bad' + (k + 2) : 'good'; if (msg === 'good') api.done(v); draw(); }
    function draw() { view.replaceChildren(h('p', { style: 'font-weight:700;margin:12px 0' }, t('r' + v)), h('div', { style: 'display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px' }, ...[0, 1, 2, 3].map(i => h('button', { type: 'button', 'aria-pressed': String(sel.has(i)), style: `height:112px;border-radius:12px;cursor:pointer;font-family:inherit;font-weight:700;font-size:${v ? 18 : 40}px;color:var(--ink);border:3px solid var(${sel.has(i) ? '--acc' : '--line'});background:var(${sel.has(i) ? '--accsoft' : '--card'})`, onclick: () => keep(view, () => { sel.has(i) ? sel.delete(i) : sel.add(i); msg = 'say'; draw(); }) }, t(`c${v}${i}`)))), h('div', { class: 'row' }, btn(t('go'), judge, 'primary'), btn(t('again'), () => { sel = new Set(); msg = 'say'; draw(); }, 'sm')), h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, h('b', { class: msg === 'good' ? 'ok' : msg === 'say' ? '' : 'ng' }, msg === 'good' ? '✓ ' : msg === 'say' ? '' : '✗ '), t(msg))); }
    draw();
  });
})();
