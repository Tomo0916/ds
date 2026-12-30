/* 単元「再帰」 */
(() => {
  const { add, h, s, svg, txt, box, line, btn, slider, rng } = window.CS;
  add('frames', (el, t, api) => {
    let n = 4, st, phase, msg, mx, end; const view = h('div'), m = h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }), b1 = btn(t('step'), () => { step(); draw(); }, 'primary'), b2 = btn(t('all'), () => { let g = 0; while (!end && g++ < 60) step(); draw(); });
    el.append(slider(t('n'), 1, 7, 1, n, v => String(v), v => { n = v; init(); }).el, h('div', { class: 'row' }, b1, b2, btn(t('reset'), init, 'sm')), view, m);
    function init() { st = []; phase = 'call'; msg = ''; mx = 0; end = false; draw(); }
    function step() {
      if (end) return; if (phase === 'call') { const k = st.length ? st[st.length - 1].n - 1 : n; st.push({ n: k, v: null }); mx = Math.max(mx, st.length); msg = t.html('call', { n: k }); if (k === 1) { st[st.length - 1].v = 1; phase = 'ret'; } return; }
      const f = st.pop(); if (!st.length) { end = true; msg = `<b class="ok">${t.html('done', { v: f.v })}</b><br>` + t.html('max', { n: mx }); if (n === 4) api.done(0); if (n === 7) api.done(1); return; }
      const g = st[st.length - 1]; g.v = g.n * f.v; msg = t.html('back', { n: f.n, v: f.v });
    }
    function draw() {
      const H = 24 + n * 46, g = svg(720, H, { 'aria-label': t('st') + ' ' + st.length }); g.append(txt(0, 16, t('st'), 's')); for (let i = 0; i < n; i++) g.append(box(60, H - 44 - i * 46, 600, 40, 'fx', 8));
      st.forEach((f, i) => { const y = H - 44 - i * 46, top = i === st.length - 1; g.append(box(60, y, 600, 40, top ? (f.v !== null ? 'bxg' : 'bxa') : 'bxb', 8), txt(76, y + 26, `factorial(${f.n})`, 'b mono'), txt(644, y + 26, f.v !== null ? (f.n === 1 && top && phase === 'ret' ? t('base') : `${f.n} × ${f.v / f.n} = ${f.v}　` + t('ret', { v: f.v })) : t('wait', { n: f.n, k: f.n - 1 }), 'e', { style: 'font-size:13px' })); });
      view.replaceChildren(g); m.innerHTML = msg; b1.disabled = b2.disabled = end;
    }
    init();
  });
  add('hanoi', (el, t, api) => {
    let n = 3, P, held, k, msg, auto; const view = h('div'), m = h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:1.8em' });
    el.append(slider(t('n'), 1, 6, 1, n, v => String(v), v => { n = v; init(); }).el, h('div', { class: 'row' }, btn(t('auto'), hint), btn(t('reset'), init, 'sm')), view, m);
    function init() { P = [[], [], []]; for (let i = n; i; i--) P[0].push(i); held = -1; k = 0; msg = ''; auto = false; draw(); }
    const win = () => P[2].length === n;
    function mv(a, b) { P[b].push(P[a].pop()); k++; held = -1; if (win()) { const best = k === 2 ** n - 1; msg = `<b class="ok">${t.html(best ? 'best' : 'ok')}</b>`; if (!auto && n >= 3) { api.done(0); if (best) api.done(1); } } }
    function tap(i) { if (win()) return; msg = ''; if (held < 0) { if (P[i].length) held = i; } else if (held === i) held = -1; else { const d = P[held][P[held].length - 1], e = P[i][P[i].length - 1]; if (e && e < d) { msg = `<b class="ng">${t.html('bad')}</b>`; held = -1; } else mv(held, i); } draw(); }
    /* いまの置き方から、全部を右へ移す最短の次の一手 */
    function hint() { if (win()) return; auto = true; const w = d => P.findIndex(p => p.includes(d)); let to = 2, mvv = null; for (let d = n; d; d--) { const at = w(d); if (at !== to) { mvv = [d, at, to]; to = 3 - at - to; } } msg = ''; if (mvv) mv(mvv[1], mvv[2]); draw(); }
    function draw() {
      const g = svg(720, 216, { 'aria-label': P.map(p => p.join('')).join(' / ') }), C = ['bxa', 'bxb', 'bxg', 'bxr', 'bxa', 'bxb'];
      P.forEach((p, i) => { const X = 122 + i * 238, G = s('g', { 'data-hit': 1, role: 'button', tabindex: 0, 'aria-label': `${i + 1}: ${p.join(' ')}`, style: 'cursor:pointer' }, s('rect', { x: X - 116, y: 0, width: 232, height: 212, rx: 10, class: held === i ? 'bxs' : '', style: held === i ? '' : 'fill:transparent' }), box(X - 5, 44, 10, 156, 'fs', 4), box(X - 108, 198, 216, 8, 'fk', 3)); p.forEach((d, j) => { const w = 50 + d * 26, lift = held === i && j === p.length - 1; G.append(box(X - w / 2, lift ? 8 : 198 - (j + 1) * 25, w, 23, C[d - 1], 8), txt(X, (lift ? 8 : 198 - (j + 1) * 25) + 17, d, 'm b mono')); }); G.addEventListener('click', () => tap(i)); G.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(i); } }); g.append(G); });
      view.replaceChildren(g, h('p', { class: 'lbl' }, t('cnt', { k, m: 2 ** n - 1 }))); m.innerHTML = msg;
    }
    init();
  });
  add('msort', (el, t, api) => {
    const N = 8; let L, r = rng(11), msg, tot, end; const view = h('div'), m = h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }), b = btn(t('step'), () => { step(); draw(); }, 'primary');
    el.append(h('div', { class: 'row' }, b, btn(t('again'), init, 'sm')), view, m);
    function init() { const a = Array.from({ length: 90 }, (_, i) => i + 10); L = [[Array.from({ length: N }, () => a.splice(Math.floor(r() * a.length), 1)[0])]]; msg = 'start'; tot = 0; end = false; draw(); }
    function step() {
      if (end) return; const c = L[L.length - 1]; if (L.length <= 3) { L.push(c.flatMap(a => [a.slice(0, a.length / 2), a.slice(a.length / 2)])); msg = 'split'; return; }
      let q = 0; const o = []; for (let i = 0; i < c.length; i += 2) { const a = c[i].slice(), d = c[i + 1].slice(), z = []; while (a.length && d.length) { q++; z.push(a[0] < d[0] ? a.shift() : d.shift()); } o.push([...z, ...a, ...d]); } L.push(o); tot += q; msg = ['merge', { n: q }]; if (o.length === 1) { end = true; msg = ['done', { n: tot, m: N * (N - 1) / 2 }]; api.done(0); }
    }
    function draw() {
      const g = svg(720, 7 * 50, { 'aria-label': L[L.length - 1].map(a => a.join(' ')).join(' | ') }), W = 72; L.forEach((row, y) => { let i = 0; const gap = 14, w = N * W + (row.length - 1) * gap; let x = (720 - w) / 2; row.forEach(a => { a.forEach((v, k) => { g.append(box(x + k * W, y * 50 + 4, W, 36, y > 3 ? 'bxg' : 'bxb', 0), txt(x + k * W + W / 2, y * 50 + 28, v, 'm b mono')); i++; }); x += a.length * W + gap; }); });
      view.replaceChildren(g); m.textContent = Array.isArray(msg) ? t(...msg) : t(msg); b.disabled = end;
    }
    init();
  });
})();
