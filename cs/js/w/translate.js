/* 技術の紹介「機械翻訳」：対訳から辞書を学ぶ、ビームサーチ、点のつけ方 */
(() => {
  const { add, h, s, svg, txt, line, box, btn, pick, slider } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, m), P = [['犬 が 走る', 'the dog runs'], ['猫 が 走る', 'the cat runs'], ['犬 が 食べる', 'the dog eats'], ['黒い 猫 が 寝る', 'the black cat sleeps'], ['黒い 犬 が 走る', 'the black dog runs'], ['猫 が 食べる', 'the cat eats']].map(p => p.map(x => x.split(' ')));

  add('wordalign', (el, t, api) => {
    const on = P.map(() => true), view = h('div'), list = h('div', { class: 'row' }); let T, n, F, E;
    const init = () => { n = 0; const S = P.filter((_, i) => on[i]); F = [...new Set(S.flatMap(p => p[0]))]; E = [...new Set(S.flatMap(p => p[1]))]; T = F.map(() => E.map(() => 1 / E.length)); draw(); };
    const step = () => { const C = F.map(() => E.map(() => 0)); P.forEach(([f, e], i) => on[i] && e.forEach(w => { const q = E.indexOf(w), r = f.map(x => F.indexOf(x)), z = r.reduce((a, x) => a + T[x][q], 0); r.forEach(x => C[x][q] += T[x][q] / z); })); T = C.map(r => { const z = r.reduce((a, b) => a + b, 0); return r.map(v => v / z); }); n++; }, go = k => { for (let i = 0; i < k; i++) step(); if (on.every(Boolean) && n >= 1) api.done(0); const d = F.indexOf('犬'), g = E.indexOf('dog'); if (on.every(Boolean) && d >= 0 && T[d][g] > .9) api.done(1); if (n >= 10 && d >= 0 && Math.abs(T[d][g] - T[d][E.indexOf('the')]) < .02) api.done(2); draw(); };
    P.forEach((p, i) => { const b = h('button', { type: 'button', class: 'btn sm', 'aria-pressed': 'true', onclick: () => { if (on[i] && on.filter(Boolean).length === 1) return; on[i] = !on[i]; b.setAttribute('aria-pressed', on[i]); b.style.opacity = on[i] ? 1 : .45; init(); } }, `${p[0].join(' ')} ＝ ${p[1].join(' ')}`); list.append(b); });
    el.append(h('p', { class: 'lbl' }, t('pairs')), list, h('div', { class: 'row' }, btn(t('one'), () => go(1), 'primary'), btn(t('ten'), () => go(10)), btn(t('zero'), init, 'sm')), view);
    function draw() {
      const best = T.map(r => Math.max(...r)); view.replaceChildren(h('div', { class: 'read' }, rd(t('cnt'), t('times', { n }))), h('div', { class: 'scroll' }, h('table', { class: 't' }, h('thead', {}, h('tr', {}, h('th', {}, ''), ...E.map(e => h('th', {}, e)))), h('tbody', {}, ...F.map((f, i) => h('tr', {}, h('th', {}, f), ...T[i].map(v => h('td', { class: 'mono', style: `text-align:right;background:color-mix(in srgb,var(--blue) ${Math.round(v * 55)}%,transparent);${v === best[i] && n ? 'font-weight:700' : v < .005 ? 'color:var(--sub)' : ''}` }, Math.round(v * 100))))))), h('p', { class: 'lbl' }, t('cap2'))), msg(t(!n ? 's0' : n < 8 ? 's1' : best.every(v => v > .8) ? 's2' : 's3')));
    }
    init();
  });

  const G = { '': [['It', .5], ['Looks', .3], ['Rain', .2]], 'It': [['will', .4], ['looks', .35], ['may', .25]], 'Looks': [['like', .95], ['as', .05]], 'Rain': [['is', .6], ['seems', .4]], 'It will': [['be', .45], ['rain', .35], ['soon', .2]], 'It looks': [['like', .9], ['as', .1]], 'It may': [['rain', .6], ['be', .4]], 'Looks like': [['rain', .95], ['it', .05]], 'Rain is': [['coming', .6], ['near', .4]], 'Rain seems': [['near', .5], ['likely', .5]], 'It will be': [['raining', .6], ['wet', .4]], 'It looks like': [['rain', .9], ['snow', .1]] };
  add('beam', (el, t, api) => {
    let b = 1, L, seen = {}; const view = h('div'), init = () => { L = [[{ w: '', p: 1, keep: true }]]; draw(); };
    const next = () => { const cur = L[L.length - 1].filter(x => x.keep), c = []; let any = false; cur.forEach(x => { const o = G[x.w]; if (!o || x.end) c.push({ ...x, end: true, from: x, same: true }); else { any = true; o.forEach(([w, p]) => c.push({ w: (x.w + ' ' + w).trim(), l: w, p: x.p * p, q: p, from: x })); } }); if (!any) return false; c.map((x, i) => [x.p, i]).sort((a, z) => z[0] - a[0]).slice(0, b).forEach(([, i]) => c[i].keep = true); L.push(c); return true; }, fin = () => L.length > 1 && !L[L.length - 1].some(x => x.keep && !x.end && G[x.w]);
    el.append(slider(t('b'), 1, 3, 1, 1, v => t('bn', { n: v }), v => { b = v; init(); }).el, h('div', { class: 'row' }, btn(t('one'), () => { if (!fin()) next(); draw(); }, 'primary'), btn(t('all'), () => { while (!fin()) next(); draw(); }), btn(t('zero'), init, 'sm')), view);
    function draw() {
      const S = svg(480, 300, { 'aria-label': t('aria') }), done = fin(), last = L[L.length - 1], top = last.slice().sort((x, y) => y.p - x.p)[0], win = new Set(); if (done) for (let x = top; x; x = x.from) win.add(x); let cnt = 0;
      L.forEach((c, k) => { if (k) c.forEach(x => cnt += x.same ? 0 : 1); c.forEach((x, i) => { x.X = k ? 48 + (k - 1) * 111 : 2; x.Y = c.length === 1 ? 134 : 6 + i * (258 / (c.length - 1 || 1)); if (x.from) { S.append(line(x.from.X + (x.from.w ? 92 : 34), x.from.Y + 16, x.X, x.Y + 16, 'ln' + (win.has(x) ? ' lng' : x.keep ? ' lnb' : ' lns'))); if (win.has(x)) S.lastChild.style.strokeWidth = 3; } }); });
      L.forEach((c, k) => c.forEach(x => { const W = k ? 92 : 34; S.append(s('rect', { x: x.X, y: x.Y, width: W, height: 32, rx: 7, style: `fill:var(${win.has(x) ? '--okbg' : x.keep ? '--bluesoft' : '--card'});stroke:var(${win.has(x) ? '--ok' : x.keep ? '--blue' : '--line'});stroke-width:${x.keep ? 2 : 1}` }), txt(x.X + 5, x.Y + 21, k ? x.same ? t('end') : x.l : t('start'), x.keep ? 'b' : 's', { style: 'font-size:12.5px' })); if (k && !x.same) S.append(txt(x.X + W - 4, x.Y + 21, (x.p * 100).toFixed(1), 'e s mono', { style: 'font-size:11.5px' })); }));
      if (done) { seen[b] = top.p; if (b === 1) api.done(0); if (b === 2) api.done(1); if (b === 3 && seen[2]) api.done(2); }
      view.replaceChildren(h('div', { class: 'read' }, rd(t('cnt'), t('k', { n: cnt })), done ? rd(t('p'), (top.p * 100).toFixed(1) + '%', 'ok') : ''), S, done ? h('p', { style: 'font-weight:700' }, t('ans', { w: top.w })) : '', msg(t(!done ? 's0' : b === 1 ? 's1' : b === 2 ? 's2' : 's3')));
    }
    init();
  });

  add('bleuplay', (el, t, api) => {
    const REF = 'i will go to the library tomorrow'.split(' '), PRE = ['I will go to the library tomorrow', 'Tomorrow I am going to the library', 'I will not go to the library tomorrow', 'library the to tomorrow go will I'], view = h('div'), inp = h('input', { type: 'text', 'aria-label': t('own'), value: PRE[0], class: 'in', style: 'width:100%', autocapitalize: 'off', spellcheck: 'false' }); let got = {};
    const gr = (a, n) => a.slice(0, a.length - n + 1 > 0 ? a.length - n + 1 : 0).map((_, i) => a.slice(i, i + n).join(' ')), prec = (c, n) => { const g = gr(c, n), r = {}; gr(REF, n).forEach(x => r[x] = (r[x] || 0) + 1); let k = 0; g.forEach(x => { if (r[x] > 0) { r[x]--; k++; } }); return [k, g.length]; };
    const pk = pick(PRE.map((_, i) => [i, t('q' + i)]), 0, v => { inp.value = PRE[v]; draw(v); }); inp.addEventListener('input', () => draw(-1)); el.append(h('p', { class: 'lbl' }, t('src')), h('p', {}, t('ref')), h('div', { class: 'row' }, pk.el), h('label', { class: 'lbl' }, t('own')), inp, view);
    function draw(v) {
      const c = inp.value.toLowerCase().replace(/[^a-z' ]/g, ' ').split(/\s+/).filter(Boolean), a = prec(c, 1), b = prec(c, 2), bp = c.length >= REF.length ? 1 : c.length ? Math.exp(1 - REF.length / c.length) : 0, sc = a[1] && b[1] ? Math.sqrt(a[0] / a[1] * b[0] / b[1]) * bp * 100 : 0, ok = new Set(gr(REF, 2)), inR = new Set(REF); if (v >= 0) { got[v] = sc; if (got[1] !== undefined && got[2] !== undefined) api.done(0); if (v === 3) api.done(1); } else if (c.length && sc < 40 && a[0] >= 3) api.done(2);
      view.replaceChildren(h('p', { style: 'line-height:2.2' }, ...c.map((w, i) => h('span', { style: `padding:3px 7px;margin-right:${ok.has(w + ' ' + c[i + 1]) ? 0 : 7}px;background:var(${inR.has(w) ? '--okbg' : '--ngbg'});border-radius:4px;${ok.has(w + ' ' + c[i + 1]) ? 'border-bottom:3px solid var(--ok)' : ''}` }, w))), h('div', { class: 'read' }, rd(t('one'), `${a[0]} / ${a[1]}`), rd(t('two'), `${b[0]} / ${b[1]}`), rd(t('bp'), '×' + bp.toFixed(2)), rd(t('score'), sc.toFixed(0), sc > 70 ? 'ok' : sc < 30 ? 'ng' : '')), msg(t(v >= 0 ? 's' + v : 's4')));
    }
    draw(0); delete got[0];
  });
})();
