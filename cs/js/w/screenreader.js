/* 技術の紹介「画面を読み上げるソフト」 */
(() => {
  const { add, h, s, svg, txt, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = (m, c) => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, c ? h('b', { class: c }, m) : m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x);
  const say = (x, on) => { const S = window.speechSynthesis; if (!on || !S || !window.SpeechSynthesisUtterance) return; S.cancel(); const u = new window.SpeechSynthesisUtterance(x); u.lang = 'ja-JP'; u.rate = 1.3; S.speak(u); };

  add('srbrowse', (el, t, api) => {
    /* k: h見出し l リンク g 画像 p 文 b ボタン */
    const M = 'm1 m2 m3 m4 m5 m6'.split(' '), G = [...M.map(k => ['l', k]), ['h', 'h0'], ['g', 'g0'], ['p', 'p0'], ['h', 'h1'], ['p', 'p1'], ['p', 'p2'], ['p', 'p3'], ['h', 'h2'], ['g', 'g1'], ['p', 'p4'], ['h', 'h3'], ['p', 'p5'], ['p', 'goal'], ['b', 'b0']]; let good = 0, at = -1, n = 0, voice = false, last = '', hit = false; const view = h('div'), ctl = h('div', { class: 'row' }), best = {}; el.append(row(t('page'), pick([[0, t('pg0')], [1, t('pg1')]], 0, v => { good = v; at = -1; n = 0; last = ''; hit = false; draw(); }).el), view, ctl);
    const read = i => { const [k, w] = G[i], x = t(w); return good ? k === 'h' ? t('rh', { x }) : k === 'l' ? t('rl', { x }) : k === 'g' ? t('rg', { x }) : k === 'b' ? t('rb', { x }) : x : k === 'g' ? t('fn' + w) : k === 'b' ? t('icon') : x; };
    function go(f) { let i = at + 1; if (f) while (i < G.length && G[i][0] !== 'h') i++; n++; if (i >= G.length) { last = t('end'); } else { at = i; last = read(i); if (G[i][1] === 'goal' && !hit) { hit = true; best[good] = n; if (best[0] && best[1]) api.done(1); if (n <= 8) api.done(0); } } say(last, voice); draw(); }
    function draw() {
      view.replaceChildren(h('div', { style: 'background:#0b0b0d;color:#f4f4f5;border:1px solid var(--line);border-radius:10px;min-height:7.5em;padding:1em;display:flex;align-items:center;justify-content:center;text-align:center;font-size:1.05em', 'aria-live': 'polite' }, last || t('dark')), h('div', { class: 'read' }, rd(t('n'), t('kai', { n })), rd(t('pos'), at < 0 ? '—' : `${at + 1} / ${G.length}`)), msg(t(hit ? n <= 8 ? 'ok' : 'long' : 's0', { n: best[good] }), hit ? n <= 8 ? 'ok' : '' : '')); const v = btn(t(voice ? 'v1' : 'v0'), () => { voice = !voice; say(last, voice); draw(); }, 'sm' + (voice ? ' on' : '')); v.setAttribute('aria-pressed', voice); const nx = btn(t('next'), () => { go(false); ctl.children[0].focus(); }, 'primary'), hd = btn(t('head'), () => { if (!good) { n++; last = t('nohead'); say(last, voice); draw(); } else go(true); ctl.children[1].focus(); }); ctl.replaceChildren(nx, hd, btn(t('re'), () => { at = -1; n = 0; last = ''; hit = false; draw(); }, 'sm'), v);
    }
    draw();
  });

  add('whatread', (el, t, api) => {
    const Q = [['<div onclick="buy()">買う</div>', '<button onclick="buy()">買う</button>'], ['<img src="IMG_2031.jpg">', '<img src="IMG_2031.jpg"\n     alt="赤い自転車">'], ['<div class="big">送料</div>', '<h2>送料</h2>'], ['<a href="/fee">こちら</a>', '<a href="/fee">送料の一覧</a>'], ['<input name="tel">', '<label>電話番号\n  <input name="tel"></label>']]; let q = 0, a = 0; const view = h('div'), seen = new Set(); el.append(row(t('q'), pick(Q.map((_, i) => [i, t('q' + i)]), 0, v => { q = v; a = 0; draw(); }).el), view);
    function draw(u) { const sw = pick([[0, t('a0')], [1, t('a1')]], a, v => { a = v; draw(1); }); view.replaceChildren(row(t('how'), sw.el), h('pre', { style: 'min-height:4.4em' }, Q[q][a]), h('div', { class: 'read' }, rd(t('look'), t('l' + q)), rd(t('hear'), t(`h${q}${a}`), a ? 'ok' : 'ng')), msg(t(`e${q}${a}`))); if (u && a) { seen.add(q); if (seen.size === 5) api.done(0); } }
    draw();
  });

  add('sixdots', (el, t, api) => {
    /* 点の番号：左の上から1,2,3、右の上から4,5,6 */
    const V = { あ: [1], い: [1, 2], う: [1, 4], え: [1, 2, 4], お: [2, 4] }, R = [['あいうえお', []], ['かきくけこ', [6]], ['さしすせそ', [5, 6]], ['たちつてと', [3, 5]], ['なにぬねの', [3]], ['はひふへほ', [3, 6]], ['まみむめも', [3, 5, 6]], ['らりるれろ', [5]]], K = {}; R.forEach(([x, c]) => [...x].forEach((k, i) => { K[k] = [...V['あいうえお'[i]], ...c].sort().join(''); })); Object.assign(K, { や: '34', ゆ: '346', よ: '345', わ: '3', を: '35', ん: '356', っ: '2', ー: '25' }); const INV = Object.fromEntries(Object.entries(K).map(([a, b]) => [b, a])); const goal = 'さくら'; let on = new Set([1]), word = ''; const view = h('div'), seen = new Set();
    el.append(view);
    function draw(u) {
      const code = [...on].sort().join(''), ch = INV[code], g = svg(480, 210, { 'data-fit': 1, 'aria-label': t('aria', { n: code || '0' }) }); [[1, 0, 0], [2, 0, 1], [3, 0, 2], [4, 1, 0], [5, 1, 1], [6, 1, 2]].forEach(([d, x, y]) => { const e = s('g', { role: 'button', tabindex: 0, style: 'cursor:pointer', 'data-hit': 1, 'aria-label': t('dot', { d }), 'aria-pressed': String(on.has(d)) }, s('circle', { cx: 60 + x * 70, cy: 36 + y * 68, r: 26, class: on.has(d) ? 'fa' : 'bx' }), txt(60 + x * 70, 41 + y * 68, d, 'm b' + (on.has(d) ? '' : ' s'))), f = () => { on.has(d) ? on.delete(d) : on.add(d); draw(1); const q = [...view.querySelectorAll('g[role=button]')][d - 1]; if (q && q.focus) q.focus(); }; e.addEventListener('click', f); e.addEventListener('keydown', v => { if (v.key === 'Enter' || v.key === ' ') { v.preventDefault(); f(); } }); g.append(e); }); g.append(txt(330, 120, ch || '？', 'm xl b'), txt(330, 170, t('bin', { b: [1, 2, 3, 4, 5, 6].map(d => on.has(d) ? 1 : 0).join('') }), 'm mono s'));
      const vow = V[Object.keys(V).find(k => ['1', '2', '4'].every(d => code.includes(d) === V[k].includes(+d)))], m = word === goal; view.replaceChildren(g, h('div', { class: 'row' }, btn(t('put'), () => { if (ch) word += ch; draw(1); }), btn(t('del'), () => { word = word.slice(0, -1); draw(1); }, 'sm')), h('div', { class: 'read' }, rd(t('word'), word || '—', m ? 'ok' : '')), msg(t(m ? 'ok' : !ch ? 'none' : vow && ch && K[ch] === code && 'かきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもらりるれろ'.includes(ch) ? 'cv' : 's0', { c: ch }), m ? 'ok' : '')); if (!u) return; if (ch) { seen.add(ch); if (seen.size >= 5) api.done(0); } if (m) api.done(1);
    }
    draw();
  });
})();
