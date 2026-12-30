/* 技術の紹介「かな漢字変換」。小さな辞書と、つながりの表で、いちばん自然な並びを探す */
(() => {
  const { add, h, s, svg, txt, box, line, btn, pick } = window.CS;
  /* 種類：N 名詞、P 助詞、V 動詞、Q 数える言葉。B と E は文の始まりと終わり */
  const J = { BN: 1, BV: 4, BP: 9, NP: 1, NN: 5, NV: 5, PN: 1, PV: 1, PP: 2, VE: 1, NE: 5, PE: 6, VN: 3, VP: 5, VV: 6, BQ: 4, NQ: 5, PQ: 1, VQ: 5, QN: 1, QP: 4, QV: 2, QQ: 9, QE: 5 };
  const D = 'きょう 今日 N 3|きょう 京 N 6|は は P 1|は 歯 N 6|は 葉 N 7|はい 灰 N 7|はいしゃ 歯医者 N 4|はいしゃ 敗者 N 6|いしゃ 医者 N 4|に に P 1|に 二 N 6|いく 行く V 2|にわ 庭 N 4|にわ 二羽 Q 5|わに ワニ N 6|はにわ 埴輪 N 9|にわとり 鶏 N 4|とり 鳥 N 5|が が P 1|いる いる V 2|ここ ここ N 3|こ 子 N 6|で で P 1|きもの 着物 N 4|はきもの 履物 N 5|もの 物 N 5|き 木 N 6|を を P 1|ぬぐ 脱ぐ V 3'.split('|').map(x => { const [y, w, k, c] = x.split(' '); return { y, w, k, c: +c }; });
  /* 位置 i で終わる言葉ごとに、そこまでの最小の合計を残す（ビタビ） */
  function conv(kana, adj, must) {
    const n = kana.length, at = Array.from({ length: n + 1 }, () => []); at[0].push({ k: 'B', w: '', a: 0, b: 0, sum: 0, prev: null });
    for (let b = 1; b <= n; b++) for (const d of D) {
      const a = b - d.y.length; if (a < 0 || kana.slice(a, b) !== d.y || !at[a].length) continue; if (must && !(a === must.a && b === must.b && d.w === must.w) && a < must.b && b > must.a) continue;
      const c = Math.max(0, d.c + (adj[d.y + d.w] || 0)); let m = null; for (const p of at[a]) { const v = p.sum + J[p.k + d.k] + c; if (!m || v < m.v) m = { v, p }; } at[b].push({ ...d, c, a, b, sum: m.v, prev: m.p, j: J[m.p.k + d.k] });
    }
    let e = null; for (const p of at[n]) { const v = p.sum + (J[p.k + 'E'] ?? 9); if (!e || v < e.v) e = { v, p }; } const path = []; for (let p = e && e.p; p && p.k !== 'B'; p = p.prev) path.unshift(p); return { at, path, v: e && e.v };
  }
  window.CS.ime = conv;
  add('lattice', (el, t, api) => {
    const S = ['きょうはいしゃにいく', 'にわにはにわにわとりがいる', 'ここではきものをぬぐ']; let i = 0, adj = {}, must = null; const out = h('div'), msg = h('p', { class: 'msg', 'aria-live': 'polite' });
    function draw(note) {
      const K = S[i], n = K.length, r = conv(K, adj, must), f = conv(K, adj, null), W = 468 / n, ok = new Set([n]); for (let k = n; k >= 0; k--) if (ok.has(k)) f.at[k].forEach(x => { if (x.k !== 'B') ok.add(x.a); }); /* 文の終わりまで続かない言葉は出さない */ const all = f.at.flat().filter(x => x.k !== 'B' && ok.has(x.b)).map(x => r.path.find(p => p.a === x.a && p.b === x.b && p.w === x.w) || x).sort((x, y) => x.a - y.a || y.b - x.b), rows = []; all.forEach(x => { let q = 0; const p = r.path.includes(x); if (!p) { q = 1; while ((rows[q] || []).some(o => o.a < x.b && o.b > x.a)) q++; } (rows[q] = rows[q] || []).push(x); x.r = q; });
      const g = svg(480, 50 + rows.length * 60, { 'aria-label': t('res', { s: r.path.map(x => x.w).join(' ') }) }); [...K].forEach((c, k) => { g.append(txt(6 + k * W + W / 2, 24, c, 'm b l')); if (k) g.append(line(6 + k * W, 34, 6 + k * W, 46 + rows.length * 60, 'lns dash')); });
      all.forEach(x => { const on = r.path.includes(x), X = 8 + x.a * W, Y = 40 + x.r * 60, w = (x.b - x.a) * W - 4, e = s('g', { 'data-hit': 1, role: 'button', tabindex: 0, 'aria-label': `${x.w} ${x.c}`, style: 'cursor:pointer', onclick: () => tap(x), onkeydown: q => { if (q.key === 'Enter' || q.key === ' ') { q.preventDefault(); tap(x); } } }, box(X, Y, w, 54, on ? 'bxa' : 'bx', 6), txt(X + w / 2, Y + 18, x.w, 'm b'), txt(X + w / 2, Y + 33, x.c, 'm mono s'), txt(X + w / 2, Y + 47, x.sum, 'm mono s b')); g.append(e); });
      out.replaceChildren(g); const ans = r.path.map(x => x.w).join('');
      msg.replaceChildren(h('b', {}, ans), h('br'), t('sum', { v: r.v, w: r.path.map((x, k) => `${x.j}＋${x.c}`).join('＋'), e: J[r.path[r.path.length - 1].k + 'E'] ?? 9 }), ...(note ? [h('br'), note] : []));
      if (ans === '今日歯医者に行く') { api.done(0); if (!must) api.done(1); } if (i === 2 && ans.includes('着物')) api.done(2);
    }
    function tap(x) { must = { a: x.a, b: x.b, w: x.w }; last = x; draw(t('pin', { w: x.w })); }
    let last = null;
    el.append(pick(S.map((x, k) => [k, x]), i, v => { i = v; must = null; last = null; draw(); }).el, out, msg, h('div', { class: 'row' }, btn(t('learn'), () => { if (!last) { msg.textContent = t('first'); return; } const k = last.y + last.w; adj[k] = (adj[k] || 0) - 3; const w = last.w; must = null; last = null; draw(t('learned', { w })); }, 'primary'), btn(t('reset'), () => { adj = {}; must = null; last = null; draw(); }, 'sm'))); draw();
  });
})();

/* 並びの数と、計算の回数 */
(() => {
  const { add, h, s, svg, txt, line, path, pick, slider, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, m);
  add('paths', (el, t, api) => {
    let n = 1; const view = h('div'), big = v => { const U = ['', '万', '億', '兆', '京', '垓', '𥝱', '穣']; let i = 0; while (v >= 1e4 && i < 7) { v /= 1e4; i++; } return i ? (v >= 100 ? Math.round(v) : +v.toFixed(1)) + U[i] : String(Math.round(v)); };
    el.append(slider(t('n'), 1, 12, 1, n, v => t('ch', { n: v * 10 }), v => { n = v; draw(); }).el, view);
    function draw() {
      const all = 16 ** n, box = 10 * n, S = svg(480, 200, { 'aria-label': t('aria') }), X = i => 60 + i * 34, Y = v => 172 - Math.log10(v) * 10.6; [0, 4, 8, 12].forEach(e => S.append(line(50, Y(10 ** e), 474, Y(10 ** e), 'lns'), txt(46, Y(10 ** e) + 5, e ? big(10 ** e) : '1', 'e s'))); const P = f => 'M' + Array.from({ length: 12 }, (_, i) => `${X(i)},${Y(f(i + 1)).toFixed(1)}`).join('L'), a = path(P(k => 16 ** k), 'ln lnr'), b = path(P(k => 20 * k), 'ln lng'); [a, b].forEach(p => { p.style.strokeWidth = 3; }); S.append(a, b, s('circle', { cx: X(n - 1), cy: Y(all), r: 6, style: 'fill:var(--ng)' }), s('circle', { cx: X(n - 1), cy: Y(20 * n), r: 6, style: 'fill:var(--ok)' }), txt(262, 194, t('ax'), 'm s'));
      const sec = all / 1e9, tm = sec < 1 ? t('t0') : sec < 3600 ? t('t1', { n: Math.round(sec) }) : sec < 86400 * 365 ? t('t2', { n: Math.round(sec / 86400) || 1 }) : t('t3', { n: big(sec / 86400 / 365) }); if (all >= 1e8) api.done(0); if (n === 12) api.done(1);
      view.replaceChildren(h('div', { class: 'read' }, rd(t('all'), t('way', { n: big(all) }), 'ng'), rd(t('box'), t('k', { n: box })), rd(t('tm'), tm, sec < 1 ? 'ok' : 'ng')), S, msg(t(n < 5 ? 's0' : 's1', { n: 20 * n })));
    }
    draw();
  });
})();
