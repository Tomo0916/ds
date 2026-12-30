/* 単元「ハッシュ表」 */
(() => {
  const { add, h, svg, txt, box, btn, slider } = window.CS;
  add('hasht', (el, t, api) => {
    const P = ['さとう', 'すずき', 'たかはし', 'たなか', 'いとう', 'わたなべ', 'やまもと', 'なかむら', 'こばやし', 'かとう', 'よしだ', 'やまだ']; let mb = 3, D = [], last = null, msg = '', worst8 = 0; const view = h('div'), m = h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:5em' }), inp = h('input', { type: 'text', value: 'さとう', maxlength: 12, 'aria-label': t('key') });
    const H = k => { let v = 0; for (const c of k) v = (Math.imul(v, 31) + c.codePointAt(0)) >>> 0; return v; }, M = () => 2 ** mb, B = k => H(k) % M();
    el.append(h('p', { class: 'lbl' }, t('key')), inp, h('div', { class: 'row' }, btn(t('put'), () => put(inp.value.trim()), 'primary'), btn(t('find'), find), btn(t('many'), () => { P.forEach(k => D.includes(k) || D.push(k)); msg = ''; last = null; draw(true); }), btn(t('clear'), () => { D = []; msg = ''; last = null; draw(); }, 'sm')), slider(t('size'), 2, 5, 1, mb, v => String(2 ** v), v => { mb = v; msg = ''; last = null; draw(true); }).el, m, view);
    const calc = k => t.html('calc', { h: H(k).toLocaleString('en'), m: M(), b: B(k) }) + '<br>', at = b => D.filter(k => B(k) === b);
    function put(k) { if (!k || D.length >= 40) return; const b = B(k), n = at(b).length; msg = calc(k); if (D.includes(k)) msg += t.html('mhas'); else { msg += n ? `<b class="ng">${t.html('mcol', { b, n })}</b>` : t.html('mput', { b }); D.push(k); } last = b; draw(true); }
    function find() { const k = inp.value.trim(); if (!k) return; const b = B(k), L = at(b), i = L.indexOf(k); msg = calc(k) + (i >= 0 ? `<b class="ok">${t.html('mfind', { b, n: i + 1 })}</b>` : t.html('mno', { b, n: L.length })); last = b; if (i < 0 && D.length) api.done(2); draw(); }
    function draw(u) {
      const mm = M(), C = mm <= 8 ? 1 : mm <= 16 ? 2 : 4, R = mm / C, W = 472 / C, L = Array.from({ length: mm }, (_, b) => at(b)), x = Math.max(0, ...L.map(l => l.length)), g = svg(480, R * 40 + 4, { 'aria-label': t('size') + ' ' + mm });
      L.forEach((l, b) => { const X = 4 + ((b / R) | 0) * W, Y = 2 + (b % R) * 40, w = W - 10; g.append(box(X, Y, w, 34, b === last ? 'bxa' : l.length > 1 ? 'bxr' : l.length ? 'bxb' : 'bxs', 6), txt(X + 8, Y + 22, b, 'mono b s')); const cw = C === 1 ? 78 : C === 2 ? 72 : 66, fit = Math.max(1, Math.floor((w - 32) / cw)); l.slice(0, fit).forEach((k, i) => g.append(txt(X + 34 + i * cw, Y + 22, (i ? '→ ' : '') + (k.length > 5 ? k.slice(0, 4) + '…' : k), 'b', { style: `font-size:${C === 4 ? 12 : 13}px` }))); if (l.length > fit) g.append(txt(X + w - 6, Y + 22, '+' + (l.length - fit), 'e b r', { style: 'font-size:12px' })); });
      m.innerHTML = msg; view.replaceChildren(g, h('p', { class: 'msg' }, t('load', { n: D.length, m: mm, a: (D.length / mm).toFixed(2), x })));
      if (!u) return; if (x >= 2 && D.length >= 12) { api.done(0); if (mm < 32) worst8 = Math.max(worst8, x); } if (mm === 32 && D.length >= 12 && x < worst8) api.done(1);
    }
    draw();
  });
})();

/* 混み具合と入れ直し、ハッシュ関数のかたより */
(() => {
  const { add, h, s, svg, txt, line, path, pick, slider, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, m), H = k => { let v = 0; for (const c of k) v = (Math.imul(v, 31) + c.codePointAt(0)) >>> 0; return v; };
  add('hashload', (el, t, api) => {
    let n = 100, g = 0; const view = h('div'), seen = {};
    const sim = g => { let M = 16, B = Array.from({ length: M }, () => []), mv = 0, tot = 0; const P = [], G = []; for (let i = 1; i <= 800; i++) { const k = 'user' + (i * 7919 % 100003), b = B[H(k) % M]; b.push(k); tot += b.length; if (g && i > M * .75) { mv += i; M *= 2; const all = B.flat(); B = Array.from({ length: M }, () => []); tot = 0; all.forEach(x => { const c = B[H(x) % M]; c.push(x); tot += c.length; }); G.push(i); } P.push([tot / i, Math.max(...B.map(x => x.length)), M, mv]); } return { P, G }; }, R = [sim(0), sim(1)];
    el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('g')), pick([[0, t('g0')], [1, t('g1')]], 0, v => { g = v; draw(); }).el), slider(t('n'), 10, 800, 10, n, v => t('ppl', { n: v }), v => { n = v; draw(); }).el, view);
    function draw() {
      const { P, G } = R[g], [a, x, M, mv] = P[n - 1], S = svg(480, 220, { 'aria-label': t('aria') }), X = i => 44 + i * .52, Y = v => 190 - Math.min(26, v) * 6.8; [0, 5, 10, 15, 20, 25].forEach(v => S.append(line(44, Y(v), 462, Y(v), 'lns'), txt(36, Y(v) + 5, v, 'e s mono'))); [0, 200, 400, 600, 800].forEach(v => S.append(txt(X(v), 210, v, 'm s mono')));
      if (g) G.filter(i => i <= n).forEach(i => S.append(line(X(i), 30, X(i), 190, 'ln dash'))); S.append(path('M' + P.slice(0, n).map((p, i) => `${X(i + 1).toFixed(1)},${Y(p[0]).toFixed(1)}`).join('L'), 'ln ' + (g ? 'lng' : 'lnr'))); S.lastChild.style.strokeWidth = 3; S.append(s('circle', { cx: X(n), cy: Y(a), r: 6, style: `fill:var(${g ? '--ok' : '--ng'})` }));
      if (n === 800) { seen[g] = 1; if (seen[0]) api.done(0); if (seen[0] && seen[1]) api.done(1); }
      view.replaceChildren(h('div', { class: 'read' }, rd(t('avg'), t('times', { n: a.toFixed(1) }), a > 3 ? 'ng' : 'ok'), rd(t('box'), t('k', { n: M })), rd(t('mv'), t('ppl', { n: mv }))), S, msg(t(g ? 's1' : n > 200 ? 's2' : 's0', { r: (mv / n).toFixed(1) })));
    }
    draw();
  });
  const NM = '佐藤健太 鈴木一郎 高橋美咲 田中太郎 伊藤さくら 渡辺大輔 山本由美 中村翔 小林陽子 加藤誠 吉田愛 山田花子 佐々木淳 山口恵 松本隆 井上真理 木村拓 林直樹 清水優 斎藤学 山崎舞 森健 池田桃子 橋本剛 阿部葵 石川亮 山下綾 中島悠斗 石井結衣 小川蓮 前田陽菜 岡田颯太 長谷川凛 藤田湊 後藤紬 近藤樹 村上杏 遠藤律 青木澪 坂本朔 山内芽 山根新 山岸栞 山中岳 山川詩 山崎仁 山田翼 山本蒼'.split(' ');
  add('hashmix', (el, t, api) => {
    let k = 0; const F = [x => [...x].length, x => x.codePointAt(0), x => [...x].reduce((a, c) => a + c.codePointAt(0), 0), H], view = h('div'), seen = new Set();
    el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('fn')), pick([0, 1, 2, 3].map(i => [i, t('f' + i)]), 0, v => { k = v; draw(); }).el), view);
    function draw() {
      const C = Array(16).fill(0), W = Array.from({ length: 16 }, () => []); NM.forEach(x => { const b = F[k](x) % 16; C[b]++; W[b].push(x); }); const mx = Math.max(...C), S = svg(480, 200, { 'aria-label': t('aria') }); C.forEach((c, i) => { const y = Math.min(150, c * 3.8); S.append(s('rect', { x: 6 + i * 29.6, y: 170 - y, width: 24, height: Math.max(1, y), rx: 3, style: `fill:var(${c === mx && mx > 6 ? '--ng' : '--blue'})` }), txt(18 + i * 29.6, 188, i, 'm s mono'), c ? txt(18 + i * 29.6, 164 - y, c, 'm s b') : ''); }); S.append(line(4, 170, 476, 170, 'ln'));
      seen.add(k); if (seen.size > 1) api.done(0); if (k === 3) api.done(1); const cost = C.reduce((a, c) => a + c * (c + 1) / 2, 0) / NM.length;
      view.replaceChildren(h('div', { class: 'read' }, rd(t('use'), `${C.filter(Boolean).length} / 16`), rd(t('max'), t('ppl', { n: mx }), mx > 6 ? 'ng' : 'ok'), rd(t('avg'), t('times', { n: cost.toFixed(1) }), cost > 4 ? 'ng' : 'ok')), S, msg(t('s' + k, { w: W[C.indexOf(mx)].slice(0, 3).join('、') })));
    }
    draw();
  });
})();
