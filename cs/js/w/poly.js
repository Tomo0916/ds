/* 単元「オブジェクトと多態」 */
(() => {
  const { add, h, s, svg, txt, box, line, arrow, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x);

  const CL = { Shape: { up: null, m: { describe: 'r_de' } }, Circle: { up: 'Shape', m: { area: 'r_ca', draw: 'r_cd' } }, Square: { up: 'Shape', m: { area: 'r_sa', draw: 'r_sd' } }, Framed: { up: 'Square', m: { draw: 'r_fd' } } };
  const OB = [['Circle', 'r = 2'], ['Square', 'side = 3'], ['Framed', 'side = 3']], CM = ['area', 'draw', 'describe', 'fly'];
  add('polylook', (el, t, api) => {
    let o = 0, c = 0, k = 0; const view = h('div'), ran = new Set();
    el.append(row(t('o'), pick([0, 1, 2].map(i => [i, t('o' + i)]), 0, v => { o = v; k = 0; draw(); }).el), row(t('c'), pick(CM.map((m, i) => [i, m + '()']), 0, v => { c = v; k = 0; draw(); }).el), view,
      h('div', { class: 'row' }, btn(t('nx'), () => { if (k < steps().length - 1) { k++; draw(); } }, 'primary'), btn(t('re'), () => { k = 0; draw(); }, 'sm')));
    const chain = () => { const a = []; for (let x = OB[o][0]; x; x = CL[x].up) a.push(x); return a; };
    function steps() {
      const C = chain(), m = CM[c], S = [[-2, t('s0', { o: t('o' + o), c: m + '()' })], [-1, t('s1', { k: C[0] })]];
      for (let i = 0; i < C.length; i++) { const x = C[i]; if (m in CL[x].m) { S.push([i, t('s2h', { k: x, c: m }), 1], [i, t('s3', { k: x, c: m, r: t(CL[x].m[m]) }), 2]); return S; } S.push([i, CL[x].up ? t('s2m', { k: x, c: m, p: CL[x].up }) : t('s2e', { k: x }), CL[x].up ? 0 : -1]); }
      return S;
    }
    function draw() {
      const S = steps(), [at, note, hit] = S[k], C = chain(), n = C.length, H = 26 + n * 78, g = svg(480, H, { 'aria-label': t('aria') }), y = i => H - 72 - i * 78, m = CM[c];
      g.append(s('rect', { x: 6, y: y(0) - 8, width: 142, height: 74, rx: 10, style: `fill:var(--bluesoft);stroke:var(--blue);stroke-width:${at < 0 || hit === 2 ? 3 : 1.4}` }), txt(77, y(0) + 14, t('o' + o), 'm b s'), txt(77, y(0) + 34, OB[o][1], 'm mono s'), txt(77, y(0) + 55, 'class ●', 'm s'));
      g.append(arrow(148, y(0) + 40, 204, y(0) + 34, k > 0 ? 'lna' : 'lns'));
      C.forEach((x, i) => {
        const on = at === i, col = on ? (hit > 0 ? '--ok' : hit < 0 ? '--ng' : '--acc') : '--rule'; g.append(s('rect', { x: 208, y: y(i) - 2, width: 264, height: 60, rx: 8, style: `fill:var(--card);stroke:var(${col});stroke-width:${on ? 3 : 1.4}` }), txt(218, y(i) + 17, x, 'b mono s')); let cx = 218;
        Object.keys(CL[x].m).forEach(q => { const w = 16 + q.length * 8.6, f = on && hit > 0 && q === m; g.append(s('rect', { x: cx, y: y(i) + 26, width: w, height: 25, rx: 5, style: `fill:var(${f ? '--okbg' : '--soft'});stroke:var(${f ? '--ok' : '--rule'});stroke-width:${f ? 2.5 : 1}` }), txt(cx + w / 2, y(i) + 43, q, 'm mono s')); cx += w + 8; });
        if (i < n - 1) g.append(arrow(340, y(i) - 3, 340, y(i + 1) + 60, at > i ? 'lna' : 'lns'), txt(350, y(i) - 6, t('par'), 's'));
      });
      if (k === S.length - 1) { if (hit === 2) { if (c === 0) { ran.add(o); if (ran.has(0) && ran.has(1)) api.done(0); if (o === 2) api.done(1); } } else if (hit === -1) api.done(2); }
      view.replaceChildren(g, msg(note));
    }
    draw();
  });

  add('polygrow', (el, t, api) => {
    let m = 0, K = 3, O = 3, last = null; const view = h('div');
    const reset = () => { K = O = 3; last = null; };
    const inc = w => { if ((w === 'k' ? K : O) >= 5) { last = 'full'; return draw(); } if (w === 'k') K++; else O++; last = w; if (w === 'k') api.done(m ? 1 : 0); else if (m) api.done(2); draw(); };
    el.append(row(t('m'), pick([0, 1].map(i => [i, t('m' + i)]), 0, v => { m = v; reset(); draw(); }).el), h('div', { class: 'row' }, btn(t('ak'), () => inc('k'), 'primary'), btn(t('ao'), () => inc('o'), 'primary'), btn(t('re'), () => { reset(); draw(); }, 'sm')), view);
    function draw() {
      const nb = m ? K : O, nr = m ? O : K, bn = m ? 'k' : 'o', rn = m ? 'o' : 'k', nB = last === bn, nR = last === rn; let fix = 0, nw = 0;
      const bx = Array.from({ length: nb }, (_, i) => {
        const isN = nB && i === nb - 1; if (isN) nw++; else if (nR) fix++;
        const c = isN ? '--ok' : nR ? '--acc' : '--rule', bg = isN ? '--okbg' : nR ? '--accsoft' : '--card';
        return h('div', { style: `flex:1 1 104px;max-width:160px;border:${isN || nR ? 2.5 : 1.2}px solid var(${c});background:var(${bg});border-radius:8px;padding:6px 8px;font-size:.92rem;line-height:1.7` }, h('b', { style: 'display:block;border-bottom:1px solid var(--rule);margin-bottom:3px;white-space:nowrap' }, (m ? 'class ' : 'def ') + t(bn + i)), ...Array.from({ length: nr }, (_, j) => h('div', { style: `white-space:nowrap;${nR && j === nr - 1 ? 'font-weight:700' : ''}` }, (nR && j === nr - 1 ? '＋ ' : '') + (m ? '' : 'if ') + t(rn + j))));
      });
      const x = last === 'k' ? t('k' + (K - 1)) : last === 'o' ? t('o' + (O - 1)) : '';
      view.replaceChildren(h('div', { class: 'read' }, rd(t('fix'), t('n', { n: fix }), fix ? 'ng' : 'ok'), rd(t('new'), t('n', { n: nw }))), h('div', { style: 'display:flex;flex-wrap:wrap;gap:8px' }, ...bx), msg(last === 'full' ? t('full') : last ? t('m' + last + m, { x }) : t('st')));
    }
    draw();
  });

  add('polyrect', (el, t, api) => {
    let o = 0, f = 0, done = false; const view = h('div'), set = fn => v => { fn(v); done = false; draw(); };
    el.append(row(t('o'), pick([0, 1].map(i => [i, t('o' + i)]), 0, set(v => { o = v; })).el), row(t('f'), pick([0, 1].map(i => [i, t('f' + i)]), 0, set(v => { f = v; })).el), h('div', { class: 'row' }, btn(t('go'), () => { done = true; if (o === 1) api.done(f); draw(); }, 'primary')), view);
    function draw() {
      const w = o ? 3 : 4, H = 3, w2 = w * 2, h2 = o && !f ? w2 : H, g = svg(480, 236, { 'aria-label': t('aria') }), U = 28;
      const R = (x, a, b, c, l) => g.append(txt(x, 18, l, 'b'), s('rect', { x, y: 212 - b * U, width: a * U, height: b * U, rx: 3, style: `fill:var(${c === '--blue' ? '--bluesoft' : c === '--ok' ? '--okbg' : '--ngbg'});stroke:var(${c});stroke-width:2.5` }), txt(x + a * U / 2, 230, String(a), 'm mono s'), txt(x + a * U + 8, 212 - b * U / 2 + 5, String(b), 'mono s'));
      R(20, w, H, '--blue', t('b')); if (done) { g.append(arrow(176, 120, 216, 120, 'lna')); R(228, w2, h2, h2 === H ? '--ok' : '--ng', t('a')); }
      const n = w2 * h2 / (w * H); view.replaceChildren(g, h('div', { class: 'read' }, rd(t('ar'), done ? `${w * H} → ${w2 * h2}` : String(w * H)), rd(t('rt'), done ? t('x', { n }) : '－', done ? (n === 2 ? 'ok' : 'ng') : '')), msg(!done ? t('st') : n === 4 ? t('ng') : t(o ? 'ok1' : 'ok0')));
    }
    draw();
  });
})();
