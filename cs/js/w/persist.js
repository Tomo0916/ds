/* 講座「変えずに、新しく作る」 */
(() => {
  const { add, h, s, svg, txt, line, slider, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = (m, c) => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, c ? h('b', { class: c }, m) : m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x), ink = 'fill:#101114;font-weight:700';
  const press = (g, f) => { g.addEventListener('click', f); g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } }); return g; };

  add('sharebug', (el, t, api) => {
    const A = ['f0', 'f1', 'f2']; let a, b, m = 0; const view = h('div'); const reset = () => { a = A.map(k => t(k)); b = null; };
    el.append(row(t('m'), pick([0, 1].map(i => [i, t('m' + i)]), m, v => { m = +v; reset(); draw(); }).el), view); reset();
    function draw(u) {
      const g = svg(480, 190, { 'aria-label': t('aria') }), box = (x, y, L, cl) => { L.forEach((v, i) => { g.append(s('rect', { x: x + i * 76, y, width: 74, height: 38, class: cl })); const w = svgText(x + i * 76 + 37, y + 25, v); g.append(w); }); }, svgText = (x, y, v) => txt(x, y, v, 'm'), two = m === 1 && b;
      g.append(txt(40, 50, 'a', 'm b mono l'), txt(40, 146, 'b', 'm b mono l')); box(230, 26, a, 'bxb'); g.append(line(60, 44, 224, 44, 'lnb')); if (b) { if (two) { box(230, 122, b, 'bxa'); g.append(line(60, 140, 224, 140, 'lna')); } else g.append(line(60, 140, 224, 54, 'lna')); }
      const st = !b ? 's0' : a[0] === t('f0') && (two ? b[0] : a[0]) === t('f0') ? (two ? 's1b' : 's1') : m ? 's3' : 's2';
      view.replaceChildren(g, h('div', { class: 'row' }, btn(t('b1'), () => { b = m ? [...a] : a; draw(1); }, b ? '' : 'pri'), btn(t('b2'), () => { if (!b) return; b[0] = t('nw'); if (!m) a = b; draw(1); }, b ? 'pri' : ''), btn(t('re'), () => { reset(); draw(); })), h('div', { class: 'read' }, rd('a[0]', a[0], a[0] === t('nw') ? 'ng' : ''), rd('b[0]', b ? b[0] : '？')), msg(t(st), st === 's3' ? 'ok' : st === 's2' ? 'ng' : '')); if (!u) return; if (st === 's2') api.done(0); if (st === 's3') api.done(1);
    }
    draw();
  });

  add('pathcopy', (el, t, api) => {
    /* 8つの葉をもつ木。葉を変えると、根までの道だけを写す */
    let V, cur, u = false, n; const view = h('div'), CO = ['var(--blue)', 'var(--acc)', 'var(--ok)', '#b48cf2', '#f2c14e']; const mk = (v, l, r, x, d) => ({ id: n++, v, l, r, x, d, ver: V ? V.length : 0 });
    const build = (lo, hi, d) => hi - lo === 1 ? mk(String.fromCharCode(65 + lo), null, null, lo, 3) : (() => { const m = (lo + hi) / 2, l = build(lo, m, d + 1), r = build(m, hi, d + 1); return mk('', l, r, (lo + hi - 1) / 2, d); })(); const reset = () => { n = 0; V = null; const r = build(0, 8, 0); V = [r]; cur = 0; }; reset();
    const set = (x, i, lo, hi, v) => { if (hi - lo === 1) return mk(v, null, null, lo, 3); const m = (lo + hi) / 2; return i < m ? mk('', set(x.l, i, lo, m, v), x.r, x.x, x.d) : mk('', x.l, set(x.r, i, m, hi, v), x.x, x.d); }; const leaves = x => x.l ? [...leaves(x.l), ...leaves(x.r)] : [x.v]; el.append(view);
    function draw(foc) {
      const g = svg(480, 262, { 'aria-label': t('aria') }), all = new Map(), reach = new Set(), walk = (x, f) => { f(x); if (x.l) { walk(x.l, f); walk(x.r, f); } }; V.forEach(r => walk(r, x => all.set(x.id, x))); walk(V[cur], x => reach.add(x.id)); const X = x => 42 + x.x * 53 + x.ver * 8, Y = x => 34 + x.d * 62 + x.ver * 7; let F;
      const edges = []; all.forEach(x => { if (x.l) for (const c of [x.l, x.r]) edges.push([x, c]); }); edges.sort((p, q) => reach.has(p[0].id) - reach.has(q[0].id)).forEach(([x, c]) => { const on = reach.has(x.id), z = line(X(x), Y(x), X(c), Y(c), 'ln'); z.setAttribute('style', `stroke:${on ? CO[x.ver] : 'var(--rule)'};stroke-width:${on ? 3 : 1.5}`); g.append(z); });
      [...all.values()].sort((p, q) => reach.has(p.id) - reach.has(q.id) || p.ver - q.ver).forEach(x => { const on = reach.has(x.id), leaf = !x.l, w = leaf ? 26 : 24, gg = s('g', leaf && on ? { role: 'button', tabindex: 0, 'aria-label': t('leaf', { n: x.x + 1, v: x.v }), style: 'cursor:pointer' } : {}, s('rect', { x: X(x) - w / 2, y: Y(x) - 13, width: w, height: 26, rx: leaf ? 5 : 13, style: `fill:${on ? CO[x.ver] : 'var(--soft)'};stroke:var(--card);stroke-width:1.5` })); if (leaf) { const z = txt(X(x), Y(x) + 6, x.v, 'm b mono'); if (on) z.setAttribute('style', ink); gg.append(z); } if (leaf && on) { press(gg, () => { if (V.length >= 4) return; const nv = x.v === '★' ? '☆' : '★'; const r = set(V[cur], x.x, 0, 8, nv); V.push(r); cur = V.length - 1; u = true; draw('l' + x.x); }); if (foc === 'l' + x.x) F = gg; } g.append(gg); });
      const tot = all.size, full = V.length * 15; view.replaceChildren(g, h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('ver')), ...V.map((_, i) => btn(String(i + 1), () => { cur = i; u = true; if (V.length >= 4 && i === 0) api.done(1); draw(); }, i === cur ? 'on' : '')), btn(t('re'), () => { reset(); draw(); })), h('div', { class: 'read' }, rd(t('now'), leaves(V[cur]).join(' ')), rd(t('tot'), t('ko', { n: tot })), rd(t('full'), t('ko', { n: full }))), msg(t(V.length === 1 ? 's0' : V.length >= 4 ? 's2' : 's1', { n: V.length }), V.length > 1 ? 'ok' : '')); if (F && F.focus) F.focus(); if (u && V.length > 1) api.done(0);
    }
    draw();
  });

  add('versmem', (el, t, api) => {
    let k = 3, e = 2, w = 1; const B = [2, 8, 32, 128, 1024], N = () => 10 ** k, C = () => [1, 10, 100, 1000][e], view = h('div'); el.append(slider(t('n'), 2, 7, 1, k, v => t('ko', { n: (10 ** v).toLocaleString('en') }), v => { k = +v; draw(1); }).el, row(t('e'), pick([0, 1, 2, 3].map(i => [i, String([1, 10, 100, 1000][i])]), e, v => { e = +v; draw(1); }).el), row(t('w'), pick(B.map((b, i) => [i, String(b)]), w, v => { w = +v; draw(1); }).el), view);
    function draw(u) {
      const b = B[w], d = Math.max(1, Math.ceil(Math.log(N()) / Math.log(b) - 1e-9)), full = N() * C(), pc = d * b * C(), g = svg(480, 120, { 'aria-label': t('aria') }), mx = Math.log10(1e10), W = v => Math.max(3, Math.log10(Math.max(1, v)) / mx * 330), man = v => v >= 1e8 ? t('oku', { n: (v / 1e8).toLocaleString('en', { maximumFractionDigits: 1 }) }) : v >= 1e4 ? t('man', { n: (v / 1e4).toLocaleString('en', { maximumFractionDigits: 1 }) }) : String(v);
      [[t('full'), full, 'var(--ng)'], [t('pc'), pc, 'var(--ok)']].forEach(([l, v, c], i) => { const y = 6 + i * 58; g.append(txt(4, y + 14, l, 's l'), s('rect', { x: 4, y: y + 20, width: W(v), height: 24, rx: 4, style: `fill:${c}` }), txt(W(v) + 12, y + 38, man(v), 'm b l')); });
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('d'), t('dan', { n: d })), rd(t('one'), t('ko', { n: (d * b).toLocaleString('en') })), rd(t('r'), full >= pc ? t('bun', { n: Math.round(full / pc).toLocaleString('en') }) : t('mot'), full >= pc * 10 ? 'ok' : full < pc ? 'ng' : '')), msg(t(full < pc ? 's2' : b === 32 ? 's3' : b === 2 ? 's1' : b >= 128 ? 's4' : 's0'))); if (!u) return; if (full / pc >= 10000) api.done(0); if (k === 6 && d <= 4 && d * b <= 200) api.done(1);
    }
    draw();
  });
})();
