/* 単元「テストとデバッグ」 */
(() => {
  const { add, h, s, svg, txt, box, btn, pick, rng } = window.CS;
  add('hunt', (el, t, api) => {
    const leap = y => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0, yn = b => t(b ? 'yes' : 'no');
    const F = { f1: { d: ['8'], ok: a => a[0] < 6 ? 0 : a[0] < 12 ? 500 : 1000, bug: a => a[0] < 6 ? 0 : a[0] <= 12 ? 500 : 1000, r: [0, 130] }, f2: { d: ['2024'], ok: a => yn(leap(a[0])), bug: a => yn(a[0] % 4 === 0), r: [1, 9999] }, f3: { d: ['3', '8', '5'], ok: a => Math.max(...a), bug: a => a[0] > a[1] && a[0] > a[2] ? a[0] : a[1] > a[0] && a[1] > a[2] ? a[1] : a[2], r: [-999, 999] }, f4: { d: ['25'], ok: a => Math.ceil(a[0] / 10), bug: a => Math.floor(a[0] / 10) + 1, r: [0, 99999] } };
    let k = 'f1', n = 0; const found = new Set(), view = h('div'), cnt = h('p', { class: 'lbl' }), tabs = pick(Object.keys(F).map(x => [x, t(x)]), k, v => { k = v; draw(); });
    el.append(tabs.el, view, cnt); const show = () => { cnt.textContent = t('cnt', { n, k: found.size }); };
    function draw() {
      const f = F[k], ins = f.d.map(v => h('input', { type: 'number', class: 'in', style: f.d.length > 1 ? 'width:5em' : '', value: v, min: f.r[0], max: f.r[1], 'aria-label': t('i' + k[1]) })), log = h('div', { style: 'display:grid;gap:4px;margin-top:8px' });
      const go = () => { const a = ins.map(i => Math.round(+i.value)); if (a.some((v, i) => ins[i].value === '' || !Number.isFinite(v) || v < f.r[0] || v > f.r[1])) return; n++; const g = f.bug(a), w = f.ok(a), same = g === w; if (!same) { found.add(k); api.done(+k[1] - 1); } log.prepend(h('div', { style: `padding:7px 12px;border-radius:9px;background:${same ? 'var(--soft)' : 'var(--okbg)'}` }, h('b', { class: 'mono' }, a.join(', ')), `　${t('got')}：`, h('b', {}, String(g)), `　${t('exp')}：`, h('b', {}, String(w)), h('div', { class: same ? 'lbl' : 'ok', style: 'margin:2px 0 0' }, same ? t('same') : t('diff', { w: t('w' + k[1]) })))); while (log.children.length > 6) log.lastChild.remove(); show(); };
      ins.forEach(i => i.addEventListener('keydown', e => { if (e.key === 'Enter') go(); })); view.replaceChildren(h('p', { class: 'msg' }, t('s' + k[1])), h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('i' + k[1])), ...ins, btn(t('try'), go, 'primary')), log);
    }
    draw(); show();
  });
  add('bisect', (el, t, api) => {
    const N = 64; let r = rng(21), bad, T, end; const view = h('div'), m = h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }); el.append(h('div', { class: 'row' }, btn(t('new'), init, 'sm')), view, m);
    function init() { bad = 1 + Math.floor(r() * N); T = new Map(); end = false; draw(); }
    const range = () => { let lo = 0, hi = N; T.forEach((g, i) => { if (g) lo = Math.max(lo, i); else hi = Math.min(hi, i); }); return [lo, hi]; };
    function tap(i) { if (end || T.has(i)) return; T.set(i, i < bad); const [lo, hi] = range(); if (hi - lo === 1) { end = true; api.done(0); if (T.size <= 6) api.done(1); } draw(); }
    function draw() {
      const [lo, hi] = range(), g = svg(720, 188, { 'aria-label': t('cnt', { n: T.size }) }); for (let i = 1; i <= N; i++) { const X = 2 + ((i - 1) % 16) * 44.8, Y = 2 + ((i - 1) >> 4) * 46, on = i > lo && i <= hi, k = T.has(i), e = s('g', { 'data-hit': 1, role: 'button', tabindex: 0, 'aria-label': `${i} ${k ? t(T.get(i) ? 'ok' : 'ng') : ''}`, style: 'cursor:pointer' }, box(X, Y, 41, 41, end && i === bad ? 'bxr' : k ? (T.get(i) ? 'bxg' : 'bxr') : on ? 'bx' : 'bxs', 7), txt(X + 20.5, Y + 26, k ? (T.get(i) ? '○' : '×') : i, 'm mono ' + (k ? 'b l ' + (T.get(i) ? 'g' : 'r') : on ? '' : 's'))); e.addEventListener('click', () => tap(i)); e.addEventListener('keydown', q => { if (q.key === 'Enter' || q.key === ' ') { q.preventDefault(); tap(i); } }); g.append(e); }
      view.replaceChildren(g); m.innerHTML = end ? `<b class="ok">${t.html('found', { c: bad, n: T.size })}</b>${T.size <= 6 ? '<br>' + t.html('best') : ''}` : T.size ? `${t.html('cnt', { n: T.size })}　${t.html('left', { k: hi - lo })}` : t.html('first');
    }
    init();
  });
})();

/* こわれる入力を、小さくする（差分デバッグ） */
(() => {
  const { add, h, s, svg, line, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v));
  add('shrink', (el, t, api) => {
    const I = t('items').split('/'), bad = S => S.has(4) && S.has(11), full = () => new Set(I.map((_, i) => i)); let S = full(), n = 0, log = null, m = 'm0', k = 0; const view = h('div');
    const ddmin = () => { let A = I.map((_, i) => i), g = 2; log = []; const go = B => { const X = new Set(B), r = bad(X); log.push([X, r]); return r; }; while (A.length > 1) { const z = Math.ceil(A.length / g), P = []; for (let i = 0; i < A.length; i += z) P.push(A.slice(i, i + z)); let hit = null; for (const p of P) if (go(p)) { hit = [p, 2]; break; } if (!hit && P.length > 2) for (const p of P) { const c = A.filter(x => !p.includes(x)); if (go(c)) { hit = [c, Math.max(g - 1, 2)]; break; } } if (hit) { A = hit[0]; g = hit[1]; } else if (g < A.length) g = Math.min(A.length, g * 2); else break; } S = new Set(A); k = log.length; m = 'm4'; };
    el.append(h('div', { class: 'row' }, btn(t('auto'), () => { ddmin(); api.done(1); draw(); }, 'primary'), btn(t('re'), () => { S = full(); n = 0; log = null; m = 'm0'; draw(); }, 'sm')), view);
    function draw() {
      const b = bad(S), W = 480 / I.length;
      const L = h('div', { role: 'group', 'aria-label': t('aria'), style: 'display:grid;grid-template-columns:repeat(auto-fill,minmax(172px,1fr));gap:6px;margin:10px 0' }, ...I.map((x, i) => h('button', { type: 'button', 'aria-pressed': 'false', style: `font:inherit;font-size:14px;text-align:left;padding:7px 10px;border-radius:8px;border:1.5px solid var(--line);cursor:pointer;color:var(--ink);background:var(--card);${S.has(i) ? '' : 'opacity:.38;text-decoration:line-through'}`, onclick: () => { const del = S.has(i); if (del) S.delete(i); else S.add(i); n++; log = null; const q = bad(S); m = q && S.size === 2 ? 'm3' : q ? (del ? 'm1' : 'm0') : 'm2'; if (q && S.size === 2) api.done(0); draw(); } }, x)));
      const kids = [L, h('div', { class: 'read' }, rd(t('st'), t(b ? 'bad' : 'good'), b ? 'ng' : 'ok'), rd(t('n'), t('ko', { n: S.size })), rd(t('c'), t('kai', { n: log ? k : n }))), h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, t(m, { k }))];
      if (log) { const H = 13, g = svg(480, log.length * H + 4, { 'aria-label': t('log') }); log.forEach(([X, r], y) => I.forEach((_, i) => g.append(s('rect', { x: i * W + 1, y: y * H + 2, width: W - 3, height: H - 3, rx: 2, style: `fill:var(${X.has(i) ? (r ? '--ng' : '--blue') : '--soft'})` })))); kids.push(h('p', { class: 'lbl', style: 'margin:.4em 0' }, t('log')), g); }
      view.replaceChildren(...kids);
    }
    draw();
  });
})();
