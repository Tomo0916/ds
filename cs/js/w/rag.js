/* 技術の紹介「調べてから答えるAI」 */
(() => {
  const { add, h, s, svg, txt, line, path, arrow, slider, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x), sm = x => h('p', { class: 'lbl', style: 'margin:.4em 0 0' }, x);

  add('ragflow', (el, t) => {
    const g = svg(480, 260, { 'aria-label': t('aria') }), B = (x, y, k, on) => g.append(s('rect', { x, y, width: 116, height: 46, rx: 10, style: `fill:var(${on ? '--accsoft' : '--card'});stroke:var(${on ? '--acc' : '--line'});stroke-width:2` }), txt(x + 58, y + 29, t(k), 'm b l')), tip = (x, y, d) => g.append(s('path', { d: d === 'r' ? `M${x} ${y}l-9 -5v10z` : d === 'd' ? `M${x} ${y}l-5 -9h10z` : `M${x} ${y}l-5 9h10z`, style: 'fill:var(--line)' })), L = (...p) => g.append(line(...p, 'ln'));
    L(128, 33, 174, 33); tip(182, 33, 'r'); L(240, 56, 240, 100); tip(240, 107, 'd'); L(128, 130, 174, 130); tip(182, 130, 'r'); L(240, 153, 240, 197); tip(240, 204, 'd'); L(70, 153, 70, 227); L(70, 227, 174, 227); tip(182, 227, 'r'); L(298, 227, 344, 227); tip(352, 227, 'r'); L(410, 204, 410, 162); tip(410, 153, 'u');
    B(12, 10, 'd'); B(182, 10, 'c'); B(12, 107, 'q'); B(182, 107, 's', 1); B(182, 204, 'p'); B(352, 204, 'ai'); B(352, 107, 'an'); el.append(g);
  });

  add('chunker', (el, t, api) => {
    const doc = t('doc'), bi = x => new Set(Array.from({ length: x.length - 1 }, (_, i) => x.slice(i, i + 2))), Q = bi(t('q')); let l = 80, o = 0; const view = h('div');
    el.append(slider(t('l'), 20, 170, 10, l, n => t('mo', { n }), v => { l = +v; draw(1); }).el, slider(t('o'), 0, 30, 10, o, n => t('mo', { n }), v => { o = +v; draw(1); }).el, view);
    function draw(u) {
      const st = Math.max(5, l - o), C = []; for (let i = 0; ; i += st) { C.push([i, doc.slice(i, i + l)]); if (i + l >= doc.length) break; } const sc = C.map(([, c]) => { const b = bi(c); return [...Q].filter(x => b.has(x)).length / Math.sqrt(c.length + 20); }), k = sc.indexOf(Math.max(...sc)), c = C[k][1], one = c.includes(t('one')), two = c.includes(t('two')), a = one ? 1 : two ? 0 : 2;
      const mark = x => { const w = one ? t('one') : two ? t('two') : ''; if (!w || !x.includes(w)) return [x]; const i = x.indexOf(w); return [x.slice(0, i), h('b', { style: `background:var(${one ? '--okbg' : '--ngbg'})` }, w), x.slice(i + w.length)]; };
      view.replaceChildren(h('div', { class: 'read' }, rd(t('n'), t('ko', { n: C.length })), rd(t('a'), t('a' + a), a === 1 ? 'ok' : 'ng')), h('div', { role: 'group', 'aria-label': t('aria'), style: 'display:grid;gap:6px;max-height:420px;overflow:auto;margin:8px 0' }, ...C.map(([, x], i) => h('div', { style: `border:${i === k ? 3 : 1.5}px solid var(${i === k ? '--acc' : '--line'});border-radius:9px;padding:6px 10px;font-size:14px;line-height:1.7;${i === k ? '' : 'color:var(--sub)'}` }, i === k ? h('b', { class: 'lbl', style: 'display:block;color:var(--acctext)' }, t('got')) : '', ...(i === k ? mark(x) : [x])))), msg(t(a === 0 ? 'm0' : a === 2 ? 'm3' : l > 100 ? 'm2' : 'm1')));
      if (!u) return; if (a === 0) api.done(0); if (a === 1 && l < 90) api.done(1);
    }
    draw();
  });

  add('hybridfind', (el, t, api) => {
    const D = [['A', 'AFB', 'BAFEDC'], ['C', '', 'CEFBAD'], ['D', 'A', 'DFABEC']]; let q = 0, k = 0; const view = h('div');
    el.append(row(t('q'), pick([0, 1, 2].map(i => [i, t('q' + i)]), 0, v => { q = +v; draw(1); }).el), row(t('m'), pick([0, 1, 2].map(i => [i, t('k' + i)]), 0, v => { k = +v; draw(1); }).el), view);
    function draw(u) {
      const [hit, W, M] = D[q], sc = c => (W.includes(c) ? 1 / (61 + W.indexOf(c)) : 0) + 1 / (61 + M.indexOf(c)), R = k === 0 ? [...W] : k === 1 ? [...M] : [...'ABCDEF'].sort((a, b) => sc(b) - sc(a)), i = R.indexOf(hit), top = R.slice(0, 4);
      view.replaceChildren(h('div', { role: 'group', 'aria-label': t('aria'), style: 'display:grid;gap:6px;margin:10px 0;min-height:200px;align-content:start' }, ...top.map((c, j) => h('div', { style: `display:flex;gap:12px;align-items:center;border:2px solid var(${c === hit ? '--ok' : '--line'});background:var(${c === hit ? '--okbg' : '--card'});border-radius:9px;padding:8px 12px` }, h('b', { class: 'mono' }, j + 1), h('span', { style: 'flex:1' }, t('d' + c)), k === 2 ? h('span', { class: 'mono', style: 'font-size:13px;color:var(--sub)' }, sc(c).toFixed(4)) : ''))), h('div', { class: 'read' }, rd(t('r'), i < 0 ? t('none') : t('rk', { n: i + 1 }), i === 0 ? 'ok' : i < 0 || i > 2 ? 'ng' : '')), msg(t(i < 0 ? 'm2' : i === 0 ? 'm0' : k === 2 ? 'm3' : 'm1')), sm(t('note')));
      if (!u) return; if (q === 0 && k === 1) api.done(0); if (k === 0 && i < 0) api.done(1);
    }
    draw();
  });

  add('ctxpos', (el, t, api) => {
    const P = [1, 5, 10, 15, 20], A = [75.8, 57.2, 53.8, 55.4, 63.2]; let k = 0, seen = new Set([0]); const view = h('div'); el.append(row(t('p'), pick(P.map((n, i) => [i, t('b', { n })]), 0, v => { k = +v; draw(1); }).el), view);
    function draw(u) {
      const X = n => 60 + (n - 1) / 19 * 390, y = q => 196 - (q - 40) / 60 * 170, g = svg(480, 236, { 'aria-label': t('aria') }); [40, 60, 80, 100].forEach(q => g.append(line(50, y(q), 460, y(q), q === 40 ? 'ln' : 'lns'), txt(44, y(q) + 4, t('pc', { n: q }), 'e s')));
      [[88.3, 'o', 'lng'], [56.1, 'c', 'lnr']].forEach(([q, n, c]) => g.append(line(50, y(q), 460, y(q), 'ln dash ' + c), txt(X(10.5), y(q) - 6, t(n), 'm s hl'))); g.append(s('path', { d: P.map((n, i) => (i ? 'L' : 'M') + X(n) + ' ' + y(A[i])).join(''), style: 'fill:none;stroke:var(--blue);stroke-width:3' })); P.forEach((n, i) => g.append(s('circle', { cx: X(n), cy: y(A[i]), r: i === k ? 9 : 5, class: i === k ? 'fa' : 'fb' }), txt(X(n), 218, n, 'm s' + (i === k ? ' b' : ''))));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('r'), t('pc', { n: A[k] }), A[k] < 58 ? 'ng' : '')), msg(t(k === 0 ? 'm0' : k === 4 ? 'm2' : 'm1'))); if (!u) return; seen.add(k); if (seen.has(1) || seen.has(2) || seen.has(3)) api.done(0); if (k === 2 && seen.size >= 4) api.done(1); else if (seen.size === 5) api.done(1);
    }
    draw();
  });

  add('injectq', (el, t, api) => {
    const on = [0, 0, 0]; const view = h('div'), B = [0, 1, 2].map(i => btn(t('g' + i), () => { on[i] = 1 - on[i]; draw(1); }, 'sm')); el.append(row(t('g'), ...B), view);
    function draw(u) {
      B.forEach((b, i) => { b.setAttribute('aria-pressed', String(!!on[i])); }); const f = on[0] ? 60 : 420, sent = on[1] ? 0 : on[2] ? Math.round(f * .05) : f, V = [1000, f, sent];
      view.replaceChildren(h('div', { role: 'img', 'aria-label': t('aria') }, ...V.map((v, i) => h('div', { style: 'margin:9px 0' }, h('div', { style: 'display:flex;justify-content:space-between' }, h('span', { class: 'lbl' }, t('b' + i)), h('b', { class: 'mono ' + (i === 2 ? v ? 'ng' : 'ok' : '') }, t('tu', { n: v.toLocaleString('en') }))), h('div', { style: 'height:22px;border-radius:6px;background:var(--soft);overflow:hidden' }, h('div', { style: `height:100%;width:${v / 10}%;background:var(${i === 2 ? '--ng' : i ? '--acc' : '--blue'})` }))))), msg(t(on[1] ? 'm2' : on[2] ? 'm3' : on[0] ? 'm1' : 'm0')), sm(t('note')));
      if (!u) return; if (on[0] && !on[1] && !on[2]) api.done(0); if (on[1]) api.done(1);
    }
    draw();
  });
})();
