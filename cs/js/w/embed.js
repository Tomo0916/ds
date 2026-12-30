/* 技術の紹介「意味の検索」。embed-data.js のベクトルは、この講座の文章だけから計算したもの（tools/cs_embed.py） */
(() => {
  const { add, h, s, svg, txt, box, line, arrow, btn, pick, slider, rng } = window.CS;
  let G; const load = () => { if (G) return G; const d = window.CS.embedData, dec = b => { const x = atob(b), a = new Float32Array(x.length); for (let i = 0; i < a.length; i++) a[i] = ((x.charCodeAt(i) << 24) >> 24) / 127; return a; }, K = d.k; const norm = a => { for (let i = 0; i < a.length; i += K) { let q = 0; for (let k = 0; k < K; k++) q += a[i + k] ** 2; q = Math.sqrt(q) || 1; for (let k = 0; k < K; k++) a[i + k] /= q; } return a; };
    /* 動詞や形容詞は、変わる終わりの1文字を取って合わせる（消える → 消え） */
    const ST = d.v.map((w, i) => [w.length > 1 && /[一-龥]/.test(w) && /[ぁ-ん]$/.test(w) ? w.slice(0, -1) : w, i]).sort((a, b) => b[0].length - a[0].length); return (G = { K, V: d.v, E: norm(dec(d.e)), D: norm(dec(d.d)), idf: d.idf, mu: d.mu, ids: d.ids, has: d.has.map(x => new Set([...x].map(c => c.codePointAt(0) - 0x4e00))), map: d.map, ST, ix: new Map(d.v.map((w, i) => [w, i])) }); };
  const dot = (a, i, b, j, K) => { let q = 0; for (let k = 0; k < K; k++) q += a[i * K + k] * b[j * K + k]; return q; };
  const cut = q => { const { ST } = load(), r = []; let p = 0; const x = q.normalize('NFKC'); while (p < x.length) { const m = ST.find(([w]) => x.startsWith(w, p)); if (m) { r.push(m[1]); p += m[0].length; } else p++; } return [...new Set(r)]; };
  function find(q) { const { K, E, D, idf, mu, ids } = load(), W = cut(q); if (!W.length) return null; const v = new Float32Array(K); W.forEach(i => { for (let k = 0; k < K; k++) v[k] += idf[i] * E[i * K + k]; }); const nz = () => { const n = Math.sqrt(v.reduce((a, b) => a + b * b, 0)) || 1; for (let k = 0; k < K; k++) v[k] /= n; }; nz(); for (let k = 0; k < K; k++) v[k] -= mu[k]; nz(); return { W, r: ids.map((id, i) => [id, dot(D, i, v, 0, K), i]).sort((a, b) => b[1] - a[1]) }; }
  window.CS.embed = { find, cut, load };

  add('wordmap', (el, t, api) => {
    const g0 = load(), M = g0.map, view = h('div'), side = h('div'), msg = h('p', { class: 'msg', 'aria-live': 'polite' }), saw = new Set(); let cur = 0; el.append(view, side, msg);
    const draw = u => {
      const g = svg(720, 470, { 'aria-label': t('aria') }), X = v => 44 + v * 632, Y = v => 22 + v * 426, w = g0.ix.get(M[cur][0]), S = M.map(([x], i) => [i, dot(g0.E, w, g0.E, g0.ix.get(x), g0.K)]).filter(x => x[0] !== cur).sort((a, b) => b[1] - a[1]).slice(0, 5), near = new Set(S.map(x => x[0])); S.forEach(([i]) => g.append(line(X(M[cur][1]), Y(M[cur][2]), X(M[i][1]), Y(M[i][2]), 'ln lnb')));
      M.forEach(([x, a, b], i) => { const n = [...x].reduce((q, c) => q + (c.charCodeAt(0) < 256 ? 8 : 14), 0) + 12, e = s('g', { role: 'button', tabindex: 0, 'aria-label': x, style: 'cursor:pointer', onclick: () => { cur = i; draw(true); }, onkeydown: k => { if (k.key === 'Enter' || k.key === ' ') { k.preventDefault(); cur = i; draw(true); } } }, s('rect', { x: X(a) - n / 2, y: Y(b) - 12, width: n, height: 24, rx: 6, class: 'bx ' + (i === cur ? 'bxa' : near.has(i) ? 'bxb' : 'bxs'), style: i === cur || near.has(i) ? '' : 'stroke:none' }), txt(X(a), Y(b) + 5, x, 'm' + (i === cur ? ' b' : ''), { style: 'font-size:13.5px' })); g.append(e); });
      view.replaceChildren(g); const all = g0.V.map((x, i) => [x, dot(g0.E, w, g0.E, i, g0.K), i]).filter(x => x[2] !== w).sort((a, b) => b[1] - a[1]).slice(0, 8);
      side.replaceChildren(h('p', { class: 'lbl' }, t('near', { w: M[cur][0], n: g0.V.length })), h('div', { class: 'cellg' }, ...all.map(([x, v]) => h('span', { class: 'cell b' }, `${x} ${v.toFixed(2)}`)))); if (u) { saw.add(cur); if (saw.size >= 4) api.done(0); }
    }; draw();
  });

  add('cosine', (el, t, api) => {
    let a = 25, l = 1; const view = h('div'), msg = h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.5em' }); el.append(slider(t('deg'), 0, 180, 5, a, v => v + '°', v => { a = v; draw(true); }).el, slider(t('len'), .3, 1.5, .1, l, v => v.toFixed(1), v => { l = v; draw(true); }).el, view, msg); let l0 = null;
    function draw(u) { const g = svg(520, 180, { 'aria-label': t('aria') }), O = [250, 150], c = Math.cos(a * Math.PI / 180), y = Math.sin(a * Math.PI / 180); g.append(line(40, 150, 480, 150, 'ln lns'), arrow(O[0], O[1], O[0] + 85, O[1], 'ln lnb', 'fb'), arrow(O[0], O[1], O[0] + 85 * l * c, O[1] - 85 * l * y, 'ln lna', 'fa'), txt(O[0] + 85, O[1] + 20, 'A', 'b'), txt(O[0] + (85 * l + 13) * c, O[1] - (85 * l + 13) * y + (y < .3 ? -4 : 5), 'B', 'b m')); view.replaceChildren(g, h('div', { class: 'read' }, h('span', {}, t('cos') + ' ', h('b', {}, c.toFixed(2).replace('-', '−')))));
      msg.innerHTML = t.html(c > .7 ? 'm1' : c > .2 ? 'm2' : c > -.2 ? 'm3' : 'm4'); if (!u) return; if (a === 90) api.done(0); if (l0 !== null && l0 !== l) api.done(1); l0 = l; }
    draw();
  });

  add('sem', (el, t, api) => {
    let q = t('s0'); const inp = h('input', { type: 'text', class: 'in', value: q, maxlength: 40, 'aria-label': t('q'), style: 'width:100%;font-family:inherit', oninput: () => { q = inp.value; draw(true); } }), view = h('div'), msg = h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.5em' });
    el.append(h('div', { class: 'row' }, ...[0, 1, 2, 3, 4].map(i => btn(t('s' + i), () => { q = inp.value = t('s' + i); draw(true); }, 'sm'))), inp, msg, view);
    const nm = id => { const T = window.CS.title; return T ? T(id) : id; };
    function draw(u) {
      const f = find(q), { V, has } = load(); if (!f) { msg.innerHTML = t.html('un'); view.replaceChildren(); return; } const W = f.W, hit = i => W.filter(w => has[i].has(w)).length, top = f.r.slice(0, 5); const key = f.r.map(x => [x[0], hit(x[2]), x[2]]).filter(x => x[1] === W.length);
      msg.innerHTML = `${t.html('got')} ${W.map(w => `<span class="cell a" style="display:inline-block;margin:0 5px 3px 0">${window.CS.esc(V[w])}</span>`).join('')}`; const mis = top.filter(x => hit(x[2]) < W.length).length;
      view.replaceChildren(h('p', { class: 'lbl' }, t('mean')), h('div', { style: 'display:grid;gap:6px' }, ...top.map(([id, v, i]) => h('a', { href: '#/' + id, style: 'display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 12px;text-decoration:none;color:inherit;padding:8px 12px;border:1px solid var(--rule);border-radius:10px' }, h('b', { html: window.CS.inline(nm(id)) }), h('span', { class: 'mono' }, v.toFixed(2)), h('span', { style: 'grid-column:1/3;height:8px;border-radius:4px;background:var(--soft)' }, h('span', { style: `display:block;height:8px;border-radius:4px;background:var(--blue);width:${Math.max(0, v * 100)}%` })), h('span', { class: 'lbl', style: 'grid-column:1/3' }, t(hit(i) === W.length ? 'has' : hit(i) ? 'part' : 'hasnt'))))), h('p', { class: 'msg' }, h('span', { html: t.html('word', { n: key.length, a: load().ids.length }) })));
      if (u) { api.done(0); if (mis) api.done(1); }
    }
    draw();
  });

  add('hnsw', (el, t, api) => {
    const N = 160, r = rng(8), P = Array.from({ length: N }, () => [18 + r() * 684, 16 + r() * 308]), ds = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]); const near = P.map((p, i) => P.map((q, j) => [ds(p, q), j]).filter(x => x[1] !== i).sort((a, b) => a[0] - b[0]).slice(0, 6).map(x => x[1])), far = P.map(() => [Math.floor(r() * N), Math.floor(r() * N)]);
    let long = true, tg = [600, 260], path, cnt, seen; const okd = new Set(), view = h('div'), read = h('div', { class: 'read' }), msg = h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.5em' }), st = 0; let n = 0;
    const adj = long => { const A = P.map(() => new Set()); near.forEach((l, i) => l.forEach(j => { A[i].add(j); A[j].add(i); })); if (long) far.forEach((l, i) => l.forEach(j => { if (j !== i) { A[i].add(j); A[j].add(i); } })); return A; }, AD = { true: adj(true), false: adj(false) };
    const walk = () => { seen = new Set([st]); path = [st]; for (;;) { const c = path[path.length - 1]; let b = c; AD[long][c].forEach(j => { seen.add(j); if (ds(P[j], tg) < ds(P[b], tg)) b = j; }); if (b === c) break; path.push(b); } cnt = seen.size; };
    el.append(pick([[true, t('l1')], [false, t('l0')]], true, v => { long = v; draw(true); }).el, view, h('div', { class: 'row' }, btn(t('rnd'), () => { const q = rng(++n * 31); q(); tg = [30 + q() * 660, 25 + q() * 290]; draw(true); }, 'primary')), read, msg);
    function draw(u) {
      walk(); const best = P.map((p, i) => [ds(p, tg), i]).sort((a, b) => a[0] - b[0])[0][1], end = path[path.length - 1], ok = end === best, g = svg(720, 340, { 'aria-label': t('aria') });
      near.forEach((l, i) => l.forEach(j => g.append(line(...P[i], ...P[j], 'ln lns')))); path.slice(1).forEach((b, i) => g.append(line(...P[path[i]], ...P[b], 'ln lna'))); P.forEach((p, i) => g.append(s('circle', { cx: p[0], cy: p[1], r: path.includes(i) ? 7 : 4.5, class: path.includes(i) ? 'fa' : seen.has(i) ? 'fb' : 'bx' }))); g.append(txt(P[st][0] + 10, P[st][1] - 9, t('st'), 'b s'), s('path', { d: `M${tg[0] - 8},${tg[1] - 8}l16,16m0,-16l-16,16`, class: 'ln', style: 'stroke-width:3.5' }), txt(tg[0] + 13, tg[1] + 5, t('tg'), 'b s')); if (!ok) g.append(s('circle', { cx: P[best][0], cy: P[best][1], r: 11, class: 'ln lnr', style: 'fill:none' }));
      view.replaceChildren(g); read.replaceChildren(h('span', {}, t('cnt') + ' ', h('b', {}, String(cnt)), ` / ${N}`), h('span', {}, t('hop') + ' ', h('b', {}, String(path.length - 1)))); msg.innerHTML = ok ? `<b class="ok">${t.html('ok')}</b>` : t.html('miss'); if (!u) return; if (ok && long) { okd.add(n); if (okd.size >= 3) api.done(0); } if (!long) api.done(1);
    }
    draw();
  });
})();
