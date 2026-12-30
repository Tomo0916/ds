/* 技術の紹介「文章を書くAI」。講座の記事を読みこみ、直前の n 文字と同じ並びを探して、次の文字を選ぶ */
(() => {
  const { add, h, s, svg, txt, box, line, btn, pick, slider } = window.CS; let CORP = null;
  const plain = x => x.replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/\*\*|`|\{|\}|\^|_/g, '');
  const corpus = async () => { if (CORP) return CORP; const T = window.CS_TOC, D = await Promise.all([...T.UNITS, ...T.TECH].map(u => window.CS.text(u.id))), o = []; D.forEach(d => (function w(l) { l.forEach(b => { if (b.t === 'p') o.push(plain(b.x)); else if (b.t === 'ul' || b.t === 'ol') o.push(...b.items.map(plain)); else if (b.t === 'quiz') o.push(plain(b.e || '')); else if (b.blocks) w(b.blocks); }); })(d.blocks)); return (CORP = o.join('\n')); };
  const count = (A, c) => { const m = new Map(); let i = -1, n = 0; if (!c) { for (const x of A) m.set(x, (m.get(x) || 0) + 1); return [m, A.length]; } while ((i = A.indexOf(c, i + 1)) >= 0) { const x = A[i + c.length]; if (x) { m.set(x, (m.get(x) || 0) + 1); n++; } } return [m, n]; };
  let C0; window.CS.ng = { corpus, count };
  add('ngram', (el, t, api) => {
    let A = null, k = 3, T = 1, seed = t('s0'), out = seed, last = null, solo = 0; const view = h('div'), b0 = btn(t('load'), async () => { b0.disabled = true; b0.textContent = t('wait'); try { A = await corpus(); C0 = C0 || count(A, ''); b0.remove(); draw(); } catch (e) { b0.disabled = false; b0.textContent = t('fail'); } }, 'primary');
    const dist = () => { let q = Math.min(k, out.length), m, n; for (;; q--) { [m, n] = q ? count(A, out.slice(-q)) : C0; if (n) break; } const L = [...m].map(([x, v]) => [x, v / n]).sort((a, b) => b[1] - a[1]), w = L.map(x => x[1] ** (1 / T)), z = w.reduce((a, b) => a + b, 0); return { q, n, L: L.map((x, i) => [x[0], w[i] / z]) }; };
    const step = () => { const d = dist(); let r = Math.random(), x = d.L[0][0]; for (const [c, p] of d.L) { r -= p; if (r <= 0) { x = c; break; } } solo = d.n === 1 ? solo + 1 : 0; last = d.q; out += x; if (out.length > 400) out = out.slice(-400); };
    const inp = h('input', { type: 'text', class: 'in', value: seed, maxlength: 20, 'aria-label': t('seed'), style: 'width:100%;max-width:340px;font-family:inherit', oninput: () => { seed = inp.value; out = seed; solo = 0; draw(); } }), sk = slider(t('k'), 0, 10, 1, k, v => v ? t('kv', { n: v }) : t('k0'), v => { k = v; solo = 0; draw(); }), st = slider(t('temp'), .2, 2, .1, T, v => v.toFixed(1), v => { T = v; draw(); });
    el.append(b0, view); const vis = x => x === '\n' ? '⏎' : x;
    function draw() {
      if (!A) return; const d = dist(), max = d.L[0][1];
      const run = n => { for (let i = 0; i < n; i++) step(); if (n > 1) { if (k === 0) api.done(0); if (k === 2 || k === 3) api.done(1); if (k >= 7) api.done(2); } draw(); };
      view.replaceChildren(h('p', { class: 'lbl', style: 'margin-bottom:0' }, t('seed')), inp, sk.el, st.el, h('div', { class: 'row' }, btn(t('one'), () => run(1), 'primary'), btn(t('many'), () => run(40)), btn(t('reset'), () => { out = seed; solo = 0; draw(); }, 'sm')),
        h('p', { class: 'lbl', style: 'margin-bottom:2px' }, t('out')), h('div', { 'aria-live': 'polite', style: 'background:var(--soft);border-radius:12px;padding:12px 14px;font-size:17px;line-height:1.9;min-height:5.6em;white-space:pre-wrap;overflow-wrap:anywhere' }, out.slice(0, out.length - d.q), d.q ? h('mark', { style: 'background:var(--accsoft);color:var(--acctext);border-radius:4px' }, out.slice(-d.q)) : '', h('span', { style: 'color:var(--acc);font-weight:700' }, '▍')),
        h('p', { class: 'msg', html: (d.q < Math.min(k, out.length) ? t.html('back', { n: d.q }) + '<br>' : '') + (d.q ? t.html('found', { c: vis(out.slice(-d.q).replace(/\n/g, '⏎')), n: d.n }) : t.html('zero')) + (solo > 12 ? `<br><b>${t.html('copy')}</b>` : '') }),
        h('p', { class: 'lbl', style: 'margin-bottom:4px' }, t('next')), h('div', { style: 'display:grid;gap:3px;min-height:220px;align-content:start' }, ...d.L.slice(0, 8).map(([x, p]) => h('div', { style: 'display:grid;grid-template-columns:52px minmax(0,1fr) 54px;gap:8px;align-items:center;font-size:15px' }, h('b', { class: 'mono', style: 'text-align:center' }, x === '\n' ? t('nl') : x === ' ' ? '␣' : x), h('span', { style: 'height:16px;border-radius:4px;background:var(--soft)' }, h('span', { style: `display:block;height:16px;border-radius:4px;background:var(--blue);width:${Math.max(1, p / max * 100)}%` })), h('span', { class: 'mono', style: 'text-align:right' }, (p * 100).toFixed(p < .1 ? 1 : 0) + '%')))));
    }
  });

  add('attn', (el, t, api) => {
    const KEY = [[2, 0], [-.6, -.6], [0, 2], [-.6, -.6], [.2, .3]], Q = [[1.6, -.4], [-.5, 1.7], [1.9, -.2]]; let q = 0, sh = 1; const seen = new Set([0]), view = h('div'), msg = h('p', { class: 'msg', 'aria-live': 'polite' }); const f = v => v.toFixed(1).replace('-', '−');
    el.append(pick([0, 1, 2].map(i => [i, t('q' + i)]), 0, v => { q = v; seen.add(v); draw(true); }).el, slider(t('sharp'), .2, 2.4, .2, sh, v => '×' + v.toFixed(1), v => { sh = v; draw(true); if (v !== 1) api.done(1); }).el, view, msg);
    function draw(u) {
      const S = KEY.map(k => sh * (k[0] * Q[q][0] + k[1] * Q[q][1])), e = S.map(Math.exp), z = e.reduce((a, b) => a + b, 0), P = e.map(x => x / z), g = svg(720, 170, { 'aria-label': t('aria') }), W = [70, 44, 70, 44, 150], X = []; let x = 16; W.forEach((w, i) => { X.push(x + w / 2); g.append(box(x, 110, w, 40, 'bx' + (P[i] === Math.max(...P) ? ' bxa' : '')), txt(x + w / 2, 136, t('w' + i), 'm b')); x += w + 10; }); const qx = 610; g.append(box(qx - 80, 110, 160, 40, 'bx bxb'), txt(qx, 136, t('q' + q), 'm b'));
      P.forEach((p, i) => { g.append(s('path', { d: `M${qx},108C${qx},${20},${X[i]},${20},${X[i]},108`, class: 'ln lna', style: `fill:none;stroke-width:${Math.max(.6, p * 14).toFixed(1)};opacity:${(.25 + p * .75).toFixed(2)}` })); });
      const td = (v, st) => h('td', { style: 'text-align:center;' + (st || '') }, v), col = p => `background:color-mix(in srgb,var(--accsoft) ${Math.round(p * 100)}%,transparent)`;
      view.replaceChildren(g, h('div', { class: 'scroll' }, h('table', { class: 't', style: 'font-size:14.5px' }, h('tr', {}, h('th', {}, ''), ...KEY.map((_, i) => h('th', { style: 'text-align:center;white-space:nowrap' }, t('w' + i)))), h('tr', {}, h('td', {}, t('key') + ' ' + t('f0')), ...KEY.map(k => td(f(k[0]), 'font-family:var(--mono)'))), h('tr', {}, h('td', {}, t('key') + ' ' + t('f1')), ...KEY.map(k => td(f(k[1]), 'font-family:var(--mono)'))), h('tr', {}, h('td', {}, t('score')), ...S.map(v => td(f(v), 'font-family:var(--mono)'))), h('tr', {}, h('td', {}, h('b', {}, t('rate'))), ...P.map(p => td(h('b', {}, Math.round(p * 100) + '%'), col(p)))))), h('p', { class: 'lbl' }, `${t('que')}: ${t('f0')} ${f(Q[q][0] * sh)}、${t('f1')} ${f(Q[q][1] * sh)}`));
      msg.innerHTML = t.html('max', { q: t('q' + q), w: t('w' + P.indexOf(Math.max(...P))) }); if (u && seen.size === 3) api.done(0);
    }
    draw();
  });
})();
