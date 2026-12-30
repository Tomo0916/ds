/* 講座「何通りあるか：数え上げ」 */
(() => {
  const { add, h, s, svg, txt, line, slider, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x);
  /* 大きな数を、万・億・兆の形にする（上から2けた）。垓より大きければ「10の何乗」 */
  const big = (n, t) => { const U = t('un').split('/'); if (n < 1e4) return Math.round(n).toLocaleString('en'); if (n >= 1e24) return t('pw', { n: Math.floor(Math.log10(n) + 1e-9) }); const u = Math.min(U.length, Math.floor(Math.log10(n) / 4 + 1e-9)), x = n / Math.pow(10, 4 * u); return Number(x.toPrecision(x < 100 ? 2 : 3)).toLocaleString('en') + U[u - 1]; };

  add('waycount', (el, t, api) => {
    const K = [10, 26, 62, 94]; let k = 0, l = 4, seen = new Set(); const view = h('div');
    el.append(row(t('u'), pick(K.map((_, i) => [i, t('k' + i)]), 0, v => { k = +v; draw(1); }).el), slider(t('l'), 1, 20, 1, l, n => t('mo', { n }), v => { l = +v; draw(1); }).el, view);
    function draw(u) {
      const n = Math.pow(K[k], l), sec = n / 1e9, Y = 3.156e7, long = sec > Y, T = sec < 1 ? t('s0') : sec < 3600 ? t('s1', { n: Math.round(sec).toLocaleString('en') }) : sec < 86400 ? t('s2', { n: Math.round(sec / 3600) }) : !long ? t('s3', { n: Math.round(sec / 86400) }) : sec / Y < 1.38e10 ? t('s4', { n: big(sec / Y, t) }) : t('s5');
      const U = t('un').split('/'), X = a => 76 + (a - 1) / 19 * 388, y = e => 292 - e / 40 * 272, g = svg(480, 336, { 'aria-label': t('aria') }); for (let e = 0; e <= 40; e += 4) g.append(line(76, y(e), 464, y(e), e ? 'lns' : 'ln'), txt(70, y(e) + 4, !e ? t('one') : e <= 20 ? t('one') + U[e / 4 - 1] : t('pw', { n: e }), 'e s')); [1, 5, 10, 15, 20].forEach(a => g.append(txt(X(a), 311, a, 'm s'))); g.append(txt(270, 331, t('ax'), 'm s'));
      K.forEach((q, i) => { if (i !== k) g.append(s('path', { d: `M${X(1)} ${y(Math.log10(q))}L${X(20)} ${y(Math.log10(q) * 20)}`, style: 'fill:none;stroke:var(--sub);stroke-width:1.6;opacity:.6' })); g.append(txt(X(17.2) - 8, y(Math.log10(q) * 17.2) - 5, t('kk', { n: q }), 'e s hl' + (i === k ? ' b' : ''))); }); g.append(s('path', { d: `M${X(1)} ${y(Math.log10(K[k]))}L${X(20)} ${y(Math.log10(K[k]) * 20)}`, style: 'fill:none;stroke:var(--blue);stroke-width:3.4' }), s('circle', { cx: X(l), cy: y(Math.log10(n)), r: 8, class: 'fa' }));
      view.replaceChildren(h('div', { class: 'read' }, rd(t('c'), big(n, t)), rd(t('b'), t('bit', { n: Math.round(Math.log2(n)) })), rd(t('s'), T, sec < 86400 ? 'ng' : sec / Y > 1000 ? 'ok' : '')), g, msg(t(sec < 1 ? 'm0' : sec / Y < 1000 ? 'm1' : 'm2')));
      if (!u) return; if (k === 0 && long) api.done(0); if (k === 3 && l === 8) seen.add(1); if (k === 1 && l === 12) seen.add(2); if (seen.size === 2) api.done(1);
    }
    draw();
  });

  add('orderpick', (el, t, api) => {
    const N = t('names').split('/'); let n = 5, k = 3, o = 0, seen = new Set(); const view = h('div'), fact = a => a < 2 ? 1 : a * fact(a - 1), perms = (S, k) => k ? S.flatMap(x => perms(S.filter(y => y !== x), k - 1).map(r => [x, ...r])) : [[]];
    const sk = slider(t('k'), 1, 4, 1, k, v => t('nin', { n: v }), v => { k = Math.min(+v, n); if (k !== +v) sk.set(k); draw(1); }); el.append(slider(t('n'), 2, 6, 1, n, v => t('nin', { n: v }), v => { n = +v; if (k > n) { k = n; sk.set(k); } draw(1); }).el, sk.el, row(t('o'), pick([[0, t('o0')], [1, t('o1')]], 0, v => { o = +v; draw(1); }).el), view);
    function draw(u) {
      const P = perms([...Array(n).keys()], k), G = new Map(); P.forEach(p => { const q = [...p].sort().join(''); if (!G.has(q)) G.set(q, []); G.get(q).push(p); }); const T = o ? G.size : P.length, w = p => p.map(i => N[i]).join(''), chip = 'border:1.5px solid var(--line);border-radius:7px;padding:2px 8px;background:var(--card)', a = Array.from({ length: k }, (_, i) => n - i).join(' × ');
      const L = o ? [...G.values()].map(g => h('div', { style: chip + ';border-color:var(--blue);padding:6px 9px;max-width:148px' }, h('b', { style: 'font-size:18px' }, w(g[0])), h('div', { style: 'color:var(--sub);font-size:13px;line-height:1.5' }, g.slice(1, 6).map(w).join(' ') + (g.length > 6 ? '…' : '')))) : P.slice(0, 60).map(p => h('span', { style: chip }, w(p)));
      view.replaceChildren(h('div', { class: 'read' }, rd(t('tot'), t('t', { n: T })), o ? rd(t('per'), t('ko', { n: fact(k) })) : ''), h('div', { role: 'group', 'aria-label': t('aria'), style: 'display:flex;flex-wrap:wrap;gap:6px;min-height:200px;align-content:flex-start;margin:8px 0' }, ...L, !o && P.length > 60 ? h('span', { class: 'lbl', style: 'padding:4px' }, t('more', { n: P.length - 60 })) : ''), msg(o ? t('m1', { a, b: fact(k), n: T }) : t('m0', { a, n: T })));
      if (!u || !o) return; if (n === 5 && k === 3) api.done(0); if (n === 6 && (k === 2 || k === 4)) { seen.add(k); if (seen.size === 2) api.done(1); }
    }
    draw();
  });

  add('gridpaths', (el, t, api) => {
    const S = 5, W = new Set(), grid = h('div', { role: 'group', 'aria-label': t('aria'), style: `display:grid;grid-template-columns:repeat(${S},1fr);gap:6px;max-width:380px;margin:10px auto` }), out = h('div'); const B = Array.from({ length: S * S }, (_, i) => { const b = h('button', { type: 'button', style: 'height:58px;border-radius:10px;font:700 20px var(--mono);cursor:pointer', onclick: () => { if (W.has(i)) W.delete(i); else W.add(i); draw(1); } }); b.disabled = i === 0 || i === S * S - 1; grid.append(b); return b; });
    el.append(grid, h('div', { class: 'row' }, btn(t('re'), () => { W.clear(); draw(1); }, 'sm')), out);
    function draw(u) {
      const D = []; for (let i = 0; i < S * S; i++) { const r = Math.floor(i / S), c = i % S; D[i] = W.has(i) ? 0 : !i ? 1 : (r ? D[i - S] : 0) + (c ? D[i - 1] : 0); const w = W.has(i), end = !i || i === S * S - 1; B[i].textContent = w ? '×' : D[i]; B[i].setAttribute('aria-label', t(w ? 'cellw' : 'cell', { r: r + 1, c: c + 1, n: D[i] })); B[i].setAttribute('aria-pressed', String(w)); B[i].style.cssText += `;color:var(${w ? '--sub' : end ? '--acctext' : D[i] ? '--ink' : '--sub'});background:var(${w ? '--soft' : end ? '--accsoft' : '--card'});border:2px ${w ? 'dashed' : 'solid'} var(${end ? '--acc' : '--line'});opacity:1`; }
      const T = D[S * S - 1]; out.replaceChildren(h('div', { class: 'read' }, rd(t('tot'), t('t', { n: T }), T ? '' : 'ng'), rd(t('wall'), t('ko', { n: W.size }))), msg(t(!W.size ? 'm0' : T ? 'm1' : 'm2'))); if (!u) return; if (W.size === 1 && T < 35) api.done(0); if (W.size === 2 && !T) api.done(1);
    }
    draw();
  });

  add('idclash', (el, t, api) => {
    const N = [1e6, Math.pow(62, 8), Math.pow(2, 64), Math.pow(2, 122)]; let k = 0, v = 5; const view = h('div'), num = v => Number(Math.pow(10, 1 + v / 10).toPrecision(2)), prob = (n, M) => -Math.expm1(-n * (n - 1) / 2 / M);
    el.append(row(t('k'), pick(N.map((_, i) => [i, t('k' + i)]), 0, x => { k = +x; draw(1); }).el), slider(t('n'), 0, 200, 1, v, x => t('ko', { n: big(num(x), t) }), x => { v = +x; draw(1); }).el, view);
    function draw(u) {
      const n = num(v), p = prob(n, N[k]), half = Math.sqrt(2 * Math.LN2 * N[k]), X = a => 50 + a / 200 * 410, y = q => 176 - q * 146, g = svg(480, 216, { 'aria-label': t('aria') }); [0, .5, 1].forEach(q => g.append(line(50, y(q), 460, y(q), q ? 'lns' : 'ln'), txt(44, y(q) + 4, t('pc', { n: q * 100 }), 'e s'))); [30, 70, 110, 150, 190].forEach(a => g.append(line(X(a), 30, X(a), 176, 'lns'), txt(X(a), 197, t('ko', { n: big(num(a), t) }), 'm s')));
      let d = ''; for (let a = 0; a <= 200; a++) d += (a ? 'L' : 'M') + X(a).toFixed(1) + ' ' + y(prob(Math.pow(10, 1 + a / 10), N[k])).toFixed(1); g.append(s('path', { d, style: 'fill:none;stroke:var(--blue);stroke-width:3' }), s('circle', { cx: X(v), cy: y(p), r: 8, class: p > .01 ? 'fr' : 'fg' }));
      view.replaceChildren(h('div', { class: 'read' }, rd(t('c'), t('w', { n: big(N[k], t) })), rd(t('p'), p < 1e-5 ? t('lt') : p > .999 ? t('gt') : t('pc', { n: p < .1 ? Number((p * 100).toPrecision(2)) : Math.round(p * 100) }), p > .01 ? 'ng' : 'ok'), rd(t('h'), t('ko', { n: big(half, t) }))), g, msg(t(p < .001 ? 'm0' : p < .9 ? 'm1' : n < N[k] / 4 ? 'm2' : 'm3')));
      if (!u) return; if (k === 0 && p > .4 && p < .65) api.done(0); if (k === 3 && n >= 1e12 && p < .001) api.done(1);
    }
    draw();
  });
})();
