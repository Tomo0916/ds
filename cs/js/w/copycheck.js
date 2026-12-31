/* 技術の紹介「うつした文章を見つける」 */
(() => {
  const { add, h, s, svg, txt, line, slider, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = (m, c) => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, c ? h('b', { class: c }, m) : m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x);
  const TA = 'width:100%;box-sizing:border-box;font:inherit;line-height:1.6;padding:.6em .8em;border:1.5px solid var(--line);border-radius:8px;background:var(--card);color:var(--ink);min-height:6.5em', clean = x => [...x].filter(c => !/[\s、。,.「」！？!?]/.test(c)), grams = (a, k) => a.length < k ? [] : a.slice(0, a.length - k + 1).map((_, i) => a.slice(i, i + k).join(''));

  add('ngramdiff', (el, t, api) => {
    let k = 5, ex = 0; const A = [...t('orig')], view = h('div'), ta = h('textarea', { 'aria-label': t('b'), style: TA }, ''); ta.value = t('x1'); let u = 0;
    el.append(h('p', { class: 'lbl' }, t('a')), view, h('p', { class: 'lbl' }, t('b')), ta, row(t('ex'), ...[1, 2, 3].map(i => btn(t('n' + i), () => { ta.value = t('x' + i); u = 1; draw(); }))), slider(t('k'), 1, 12, 1, k, v => t('moji', { n: v }), v => { k = +v; u = 1; draw(); }).el); const out = h('div'); el.append(out); ta.addEventListener('input', () => { u = 1; draw(); });
    function draw() {
      const B = [...ta.value], idx = S => S.map((c, i) => [c, i]).filter(([c]) => !/[\s、。,.「」！？!?]/.test(c)), ia = idx(A), ib = idx(B), ga = grams(ia.map(x => x[0]), k), gb = grams(ib.map(x => x[0]), k), sa = new Set(ga), sb = new Set(gb), mark = (I, G, O) => { const M = new Set(); G.forEach((g, i) => { if (O.has(g)) for (let j = i; j < i + k; j++) M.add(I[j][1]); }); return M; }, ma = mark(ia, ga, sb), mb = mark(ib, gb, sa), show = (S, M) => h('p', { style: 'line-height:1.9;margin:.3em 0;padding:.6em .8em;background:var(--soft);border-radius:8px;overflow-wrap:anywhere' }, ...S.map((c, i) => M.has(i) ? h('mark', { style: 'background:var(--acc);color:#101114' }, c) : c)); view.replaceChildren(show(A, ma));
      const both = [...sb].filter(g => sa.has(g)).length, r = sb.size ? both / sb.size * 100 : 0, same = ta.value === t('x3'); out.replaceChildren(h('p', { class: 'lbl' }, t('hit')), show(B, mb), h('div', { class: 'read' }, rd(t('r'), `${Math.round(r)}%`, r >= 40 ? 'ng' : 'ok')), msg(t(!sb.size ? 's0' : k <= 2 && r > 30 ? 's1' : r >= 40 ? 's2' : r >= 10 ? 's3' : 's4'), '')); if (!u) return; if (same && k <= 2 && r > 30) api.done(0); if (!same && ta.value !== t('x1') && ta.value !== t('x2') && k >= 5 && r < 10 && sb.size > 10) api.done(1);
    }
    draw();
  });

  add('winnow', (el, t, api) => {
    let w = 4; const K = 5, view = h('div'), A = clean(t('txt')), hash = g => { let v = 7; for (const c of g) v = (v * 31 + c.codePointAt(0)) % 100003; return v % 1000; }; let cut = 0; el.append(slider(t('w'), 1, 10, 1, w, v => t('ko', { n: v }), v => { w = +v; draw(1); }).el, slider(t('cut'), 0, 12, 1, cut, v => t('moji', { n: v }), v => { cut = +v; draw(1); }).el, view);
    const win = H => { const S = new Map(); for (let i = 0; i + w <= H.length; i++) { let b = i; for (let j = i; j < i + w; j++) if (H[j] <= H[b]) b = j; S.set(b, H[b]); } return S; };
    function draw(u) {
      const H = grams(A, K).map(hash), S = win(H), B = [...clean(t('pre')).slice(0, cut), ...A.slice(6, 34)], HB = grams(B, K).map(hash), SB = win(HB), sa = new Set(S.values()), hit = [...SB.values()].filter(v => sa.has(v)).length, C = 11, g = svg(480, 12 + Math.ceil(H.length / C) * 50, { 'aria-label': t('aria') }); H.forEach((v, i) => { const x = 4 + i % C * 43, y = 6 + Math.floor(i / C) * 50, on = S.has(i); g.append(s('rect', { x, y, width: 40, height: 42, rx: 6, style: `fill:var(--${on ? 'acc' : 'soft'})` })); const z = txt(x + 20, y + 18, String(v).padStart(3, '0'), 'm b mono'), q = txt(x + 20, y + 35, A[i], 'm s'); if (on) [z, q].forEach(e => e.setAttribute('style', 'fill:#101114')); g.append(z, q); });
      const p = S.size / H.length; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('keep'), `${S.size} / ${H.length}`), rd(t('pc'), `${Math.round(p * 100)}%`), rd(t('hit'), t('ko', { n: hit }), hit ? 'ok' : 'ng')), msg(t(w === 1 ? 's0' : hit >= 2 ? 's1' : 's2', { n: K + w - 1 }), hit >= 2 ? 'ok' : '')); if (!u) return; if (w >= 4 && p < .5) api.done(0); if (cut >= 3 && w >= 3 && hit >= 2) api.done(1);
    }
    draw();
  });

  add('codesame', (el, t, api) => {
    const P = ['def total(prices):\n    s = 0\n    for p in prices:\n        s = s + p\n    return s', 'def goukei(nedan):\n    # 合計を出す\n    kei = 0\n    for x in nedan:\n        kei = kei + x\n    return kei', 'def biggest(items):\n    best = items[0]\n    for x in items:\n        if x > best:\n            best = x\n    return best'], KW = new Set(['def', 'for', 'in', 'return', 'if', 'else', 'while', 'print', 'range', 'len']); let b = 1, m = 0; const view = h('div'), seen = new Set(); el.append(row(t('b'), pick([1, 2].map(i => [i, t('p' + i)]), b, v => { b = +v; draw(1); }).el), row(t('m'), pick([0, 1, 2].map(i => [i, t('m' + i)]), m, v => { m = +v; draw(1); }).el), view);
    const tok = src => { let q = src; if (m > 0) q = q.replace(/#.*$/gm, ''); const T = q.match(/[A-Za-z_]\w*|\d+|[^\s\w]/gu) || []; return m === 2 ? T.map(x => KW.has(x) ? x : /^[A-Za-z_]/.test(x) ? 'V' : /^\d/.test(x) ? 'N' : x) : T; };
    function draw(u) {
      const TA = tok(P[0]), TB = tok(P[b]), k = 4, ga = grams(TA, k), gb = grams(TB, k), sa = new Set(ga), sb = new Set(gb), mk = (G, O, T) => { const M = new Set(); G.forEach((g, i) => { if (O.has(g)) for (let j = i; j < i + k; j++) M.add(j); }); return h('p', { style: 'font-family:var(--mono);font-size:.92em;line-height:2;margin:.3em 0;padding:.6em .8em;background:var(--soft);border-radius:8px;overflow-wrap:anywhere' }, ...T.flatMap((x, i) => [M.has(i) ? h('mark', { style: 'background:var(--acc);color:#101114;padding:0 .15em' }, x) : x, ' '])); }, r = [...sb].filter(g => sa.has(g)).length / sb.size * 100, pre = c => h('pre', { style: 'font-size:.86em;overflow:auto;margin:.3em 0;padding:.6em .8em;border:1px solid var(--line);border-radius:8px' }, c);
      view.replaceChildren(h('p', { class: 'lbl' }, t('a')), pre(P[0]), h('p', { class: 'lbl' }, t('p' + b)), pre(P[b]), h('p', { class: 'lbl' }, t('cmp')), mk(ga, sb, TA), mk(gb, sa, TB), h('div', { class: 'read' }, rd(t('r'), `${Math.round(r)}%`, r >= 60 ? 'ng' : '')), msg(t(b === 1 ? (m === 2 ? 's1' : 's0') : m === 2 ? 's3' : 's2'), '')); if (!u) return; seen.add(b + '-' + m); if (seen.has('1-0') && seen.has('1-2')) api.done(0); if (seen.has('2-2')) api.done(1);
    }
    draw(); seen.add('1-0');
  });
})();
