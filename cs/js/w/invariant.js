/* 講座「変わらないものを、見つける：不変条件」 */
(() => {
  const { add, h, s, svg, txt, line, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = (m, c) => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, c ? h('b', { class: c }, m) : m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x);

  add('dominofill', (el, t, api) => {
    const CUT = [[0, 15], [0, 12]]; let k = 0, D = [], sel = -1, col = false; const view = h('div'); el.append(row(t('k'), pick([0, 1].map(i => [i, t('k' + i)]), k, v => { k = +v; D = []; sel = -1; draw(); }).el), view);
    const nb = (a, b) => { const x = a % 4, y = a >> 2, p = b % 4, q = b >> 2; return Math.abs(x - p) + Math.abs(y - q) === 1; }, dark = i => (i % 4 + (i >> 2)) % 2 === 0;
    function press(i) { const d = D.findIndex(z => z.includes(i)); if (d >= 0) { D.splice(d, 1); sel = -1; } else if (sel < 0) sel = i; else if (sel === i) sel = -1; else if (nb(sel, i)) { D.push([sel, i]); sel = -1; } else sel = i; draw(1); }
    function draw(u) {
      const us = D.flat(), cells = [...Array(16).keys()].filter(i => !CUT[k].includes(i)), free = cells.filter(i => !us.includes(i)), stuck = free.length && !free.some(a => free.some(b => nb(a, b))), g = h('div', { style: 'display:grid;grid-template-columns:repeat(4,1fr);width:min(100%,300px);margin:12px 0;border:2px solid var(--line);border-radius:8px;overflow:hidden', role: 'group', 'aria-label': t('aria') });
      for (let i = 0; i < 16; i++) { if (CUT[k].includes(i)) { g.append(h('i', { style: 'aspect-ratio:1;background:repeating-linear-gradient(45deg,var(--rule) 0 3px,transparent 3px 9px)' })); continue; } const d = D.findIndex(z => z.includes(i)), o = d >= 0 ? D[d].find(z => z !== i) : -1, sh = o < 0 ? '' : o === i + 1 ? 'margin:7px 0 7px 7px;border-right:0;border-radius:8px 0 0 8px' : o === i - 1 ? 'margin:7px 7px 7px 0;border-left:0;border-radius:0 8px 8px 0' : o === i + 4 ? 'margin:7px 7px 0 7px;border-bottom:0;border-radius:8px 8px 0 0' : 'margin:0 7px 7px 7px;border-top:0;border-radius:0 0 8px 8px';
        g.append(h('button', { type: 'button', 'aria-label': t('cell', { r: (i >> 2) + 1, c: i % 4 + 1 }), 'aria-pressed': d >= 0 ? 'true' : 'false', onclick: () => press(i), style: `aspect-ratio:1;padding:0;margin:0;min-width:0;border:1px solid var(--rule);border-radius:0;display:grid;background:var(${col && dark(i) ? '--sub' : '--card'});${sel === i ? 'outline:4px solid var(--acc);outline-offset:-5px' : ''}` }, d >= 0 ? h('i', { style: `display:block;background:color-mix(in srgb,var(--blue) ${col ? 45 : 60}%,transparent);border:2px solid var(--blue);${sh}` }) : '')); }
      const full = !free.length, w = full ? 's4' : col && stuck && k === 0 ? 's5' : stuck ? 's2' : col ? 's3' : D.length ? 's1' : 's0', nd = free.filter(dark).length;
      view.replaceChildren(g, h('div', { class: 'row' }, btn(t('clr'), () => { col = !col; draw(1); }, col ? 'on' : ''), btn(t('re'), () => { D = []; sel = -1; draw(); }, 'sm')), h('div', { class: 'read' }, rd(t('put'), t('mai', { n: D.length })), ...(col ? [rd(t('blk'), t('ko', { n: nd })), rd(t('wht'), t('ko', { n: free.length - nd }))] : [])), msg(t(w), full ? 'ok' : '')); if (!u) return; if (k === 0 && D.length >= 6 && col) api.done(0); if (k === 1 && full) api.done(1);
    }
    draw();
  });

  add('slideparity', (el, t, api) => {
    const ST = [[4, 1, 2, 5, 0, 6, 7, 3, 8], [1, 2, 3, 4, 5, 6, 8, 7, 0]]; let k = 0, A, L, n, ver; const view = h('div'), inv = a => { let c = 0; for (let i = 0; i < 9; i++) for (let j = i + 1; j < 9; j++) if (a[i] && a[j] && a[i] > a[j]) c++; return c; }, reset = () => { A = ST[k].slice(); L = [inv(A)]; n = 0; ver = 0; draw(); };
    el.append(row(t('k'), pick([0, 1].map(i => [i, t('k' + i)]), k, v => { k = +v; reset(); }).el), view);
    function draw() {
      const z = A.indexOf(0), I = inv(A), ok = I === 0 && A[8] === 0, g = h('div', { role: 'group', 'aria-label': t('aria'), style: 'display:grid;grid-template-columns:repeat(3,1fr);gap:6px;width:min(100%,264px);margin:12px 0;padding:8px;background:var(--soft);border:2px solid var(--line);border-radius:12px' });
      A.forEach((v, i) => { if (!v) { g.append(h('i', { style: 'aspect-ratio:1' })); return; } const can = !ok && Math.abs(i % 3 - z % 3) + Math.abs((i / 3 | 0) - (z / 3 | 0)) === 1, b = h('button', { type: 'button', 'aria-label': t('tile', { n: v }), onclick: () => { if (!can) return; [A[i], A[z]] = [0, A[i]]; n++; if (i % 3 === z % 3) ver++; L.push(inv(A)); draw(); if (inv(A) === 0 && A[8] === 0) api.done(0); if (k === 1 && n >= 12 && ver >= 3) api.done(1); }, style: `aspect-ratio:1;padding:0;margin:0;min-width:0;font-size:26px;font-weight:700;border-radius:8px;border:2px solid var(${can ? '--blue' : '--rule'});background:var(--card);color:var(--ink)` }, v); if (!can) b.setAttribute('aria-disabled', 'true'); g.append(b); });
      const w = ok ? 's3' : k === 1 && n >= 12 && ver >= 3 ? 's2' : n >= 2 ? 's1' : k ? 's1' : 's0';
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('inv'), `${I}（${t(I % 2 ? 'odd' : 'even')}）`, I % 2 ? 'ng' : 'ok'), rd(t('mv'), t('kai', { n }))), h('p', {}, h('span', { class: 'lbl' }, t('log') + '：'), h('code', {}, L.slice(-14).join(' → '))), h('div', { class: 'row' }, btn(t('re'), reset, 'sm')), msg(t(w), ok ? 'ok' : ''));
    }
    reset();
  });

  add('binproof', (el, t, api) => {
    const ARR = [[8, 15, 23, 31, 42, 47, 56, 64, 77, 90], [52, 55, 61, 63, 70, 74, 81, 86, 90, 97], [3, 9, 14, 20, 28, 33, 37, 41, 44, 49]]; let a = 0, b = 0, w = 0, lo, hi, mid, st, res; const view = h('div');
    const reset = () => { lo = 0; hi = ARR[w].length; mid = -1; st = 's0'; res = null; draw(); }, stp = (A, l, r) => { const m = Math.floor((l + r) / 2); return A(m) ? [a ? m + 1 : m, r, m] : [l, b ? m : m - 1, m]; };
    el.append(row(t('a'), pick([0, 1].map(i => [i, t('a' + i)]), a, v => { a = +v; reset(); }).el), row(t('b'), pick([0, 1].map(i => [i, t('b' + i)]), b, v => { b = +v; reset(); }).el), view);
    function one() { const X = ARR[w], [l, r, m] = stp(i => X[i] < 50, lo, hi), same = l === lo && r === hi, ans = X.filter(v => v < 50).length; [lo, hi, mid] = [l, r, m]; const good = lo <= ans && hi >= ans; st = same ? 's3' : !good ? 's2' : lo >= hi ? 's4' : 's1'; if (!good && lo >= hi) st = 's5'; draw(); if (same) api.done(0); }
    function all() { let N = 0, bad = 0, inf = 0; for (let n = 0; n <= 10; n++) for (let k = 0; k <= n; k++) { N++; let l = 0, r = n, c = 0; while (l < r && c < 50) { [l, r] = stp(i => i < k, l, r); c++; } if (c >= 50) inf++; else if (l !== k) bad++; } res = { N, bad, inf }; draw(); if (!bad && !inf) api.done(1); }
    function draw() {
      const X = ARR[w], n = X.length, ans = X.filter(v => v < 50).length, W = 43, x0 = 25, g = svg(480, 150, { 'aria-label': t('aria') }), px = i => x0 + i * W;
      X.forEach((v, i) => { const L = i < lo, R = i >= hi, bad = L && v >= 50 || R && v < 50; g.append(s('rect', { x: px(i) + 1.5, y: 48, width: W - 3, height: 40, rx: 5, class: bad ? 'bxr' : L || R ? 'bxg' : 'bx' }), txt(px(i) + W / 2, 74, v, 'm b mono' + (bad ? ' r' : ''))); if (i === mid) g.append(txt(px(i) + W / 2, 108, 'mid', 'm s mono')); });
      const mk = (i, y1, y2, lb, y, c) => { const l = line(px(i), y1, px(i), y2, 'ln ' + c); l.style.strokeWidth = 4; g.append(l, txt(px(i), y, lb, 'm b mono')); }; mk(Math.max(0, hi), 28, 88, 'hi', 20, 'lnb'); mk(lo, 48, 118, 'lo', 138, 'lna');
      const end = lo >= hi || st === 's3' || st === 's2', c = h('div', { class: 'codeb', style: 'margin:10px 0' }, h('pre', {}, h('code', {}, `lo, hi = 0, ${n}\n${t('code')}\n    ${t('mid')}\n    if a[mid] < 50: ${t('a' + a).replace('−', '-')}\n    else:           ${t('b' + b).replace('−', '-')}`)));
      view.replaceChildren(c, g, h('div', { class: 'row' }, (() => { const q = btn(t('step'), one, 'primary'); q.disabled = end; return q; })(), btn(t('re'), reset, 'sm'), btn(t('nx'), () => { w = (w + 1) % 3; reset(); }, 'sm')), msg(t(st), st === 's4' ? 'ok' : /s[235]/.test(st) ? 'ng' : ''), h('div', { class: 'row' }, btn(t('all'), all, '')), res ? h('p', { 'aria-live': 'polite' }, h('b', { class: res.bad || res.inf ? 'ng' : 'ok' }, t(res.bad || res.inf ? 'ng' : 'ok', { n: res.N, a: res.bad, b: res.inf }))) : '');
    }
    reset();
  });
})();
