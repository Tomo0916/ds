/* 講座「もし〜なら、をつなげて考える」 */
(() => {
  const { add, h, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, m);
  // 事実は「名前」か「!名前」（そうでない）
  const RU = [[['!lamp'], 'nodenki'], [['nodenki', 'kaden'], 'k_dengen'], [['nodenki', '!kaden'], 'k_brk'], [['lamp', 'betu'], 'k_gamen'], [['lamp', '!betu', 'oto'], 'k_gazo'], [['lamp', '!betu', '!oto'], 'k_mem']], Q = ['lamp', 'kaden', 'betu', 'oto'];
  const chip = (x, st) => h('span', { style: `display:inline-block;padding:4px 10px;margin:3px 6px 3px 0;border-radius:8px;border:2px solid var(${st === 'n' ? '--acc' : st === 'y' ? '--ok' : '--line'})` }, x);
  const rules = (t, on, done, extra) => h('ol', { style: 'list-style:none;padding:0;margin:10px 0' }, ...RU.map(([c, r], i) => h('li', { style: `padding:6px 10px;margin:4px 0;border-radius:8px;border-left:4px solid var(${on === i ? '--acc' : done.includes(i) ? '--ok' : '--line'});background:var(--soft)` + (extra && extra.includes(i) ? ';opacity:.45' : '') }, h('b', {}, `${i + 1}　`), t('moshi', { a: c.map(q => fx(t, q)).join(t('katu')), b: t(r) }))));
  const fx = (t, q) => q[0] === '!' ? t('n_' + q.slice(1)) : Q.includes(q) ? t('y_' + q) : t(q);

  add('rbfwd', (el, t, api) => {
    const A = { lamp: 0, kaden: 1, betu: 0, oto: 0 }; let B, D, last, u = 0; const seen = {}, view = h('div'); Q.forEach(q => el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('q_' + q)), pick([[1, t('hai')], [0, t('iie')]], A[q], v => { A[q] = +v; reset(); }).el))); el.append(view);
    function reset() { B = Q.map(q => (A[q] ? '' : '!') + q); D = []; last = -1; draw(); }
    const next = () => RU.findIndex(([c, r], i) => !D.includes(i) && !B.includes(r) && c.every(q => B.includes(q)));
    function draw() {
      const nx = next(), k = B.find(q => q.startsWith('k_')); view.replaceChildren(h('p', { class: 'lbl' }, t('kokuban')), h('div', {}, ...B.map((q, i) => chip(fx(t, q), i >= 4 ? 'n' : ''))), rules(t, last, D), h('div', { class: 'row' }, btn(t('ippo'), () => { const i = next(); u = 1; if (i >= 0) { B.push(RU[i][1]); D.push(i); last = i; } draw(); }, 'pri'), btn(t('hajime'), reset)), h('div', { class: 'read' }, rd(t('tukatta'), t('ko', { n: D.length })), rd(t('kotae'), k ? t(k) : '—', k ? 'ok' : '')), msg(t(k ? D.length > 1 ? 's_tunagu' : 's_iki' : D.length ? 's_totyu' : 's_hajime'))); view.dataset.v = [B.join('/'), nx].join(); if (!u || !k) return; seen[k] = 1; if (D.length > 1) api.done(0); if (Object.keys(seen).length >= 3) api.done(1);
    }
    reset();
  });

  add('rbask', (el, t, api) => {
    let F, ask, why, u = 0, n; const got = {}, view = h('div'), G = ['k_dengen', 'k_brk', 'k_gamen', 'k_gazo', 'k_mem']; el.append(view);
    // 後ろ向き：結論から、いる事実へさかのぼる
    function prove(g, st) { if (F.includes(g)) return 1; const ng = g[0] === '!' ? g.slice(1) : '!' + g; if (F.includes(ng)) return 0; const b = g.replace('!', ''); if (Q.includes(b)) { ask = b; why = st; return null; } for (let i = 0; i < RU.length; i++) if (RU[i][1] === g) { let r = 1; for (const c of RU[i][0]) { r = prove(c, [...st, i]); if (r !== 1) break; } if (r === 1) { F.push(g); return 1; } if (r === null) return null; } return 0; }
    function reset() { F = []; n = 0; w = 0; go(); } let w = 0;
    function go() { ask = null; let k = null, now = null; for (const g of G) { const r = prove(g, []); if (r === 1) { k = g; break; } if (r === null) { now = g; break; } } draw(k, now); }
    function draw(k, now) {
      const dead = RU.map((r, i) => r[0].some(c => F.includes(c[0] === '!' ? c.slice(1) : '!' + c)) ? i : -1).filter(i => i >= 0); view.replaceChildren(k ? h('p', { style: 'font-size:1.15em' }, h('b', {}, t('wakatta', { k: t(k) }))) : h('div', {}, h('p', {}, t('utagai', { k: t(now) })), h('p', { style: 'font-size:1.15em' }, h('b', {}, t('q_' + ask))), h('div', { class: 'row' }, btn(t('hai'), () => { F.push(ask); n++; w = 0; u = 1; go(); }, 'pri'), btn(t('iie'), () => { F.push('!' + ask); n++; w = 0; u = 1; go(); }, 'pri'), btn(t('naze'), () => { w = 1; u = 1; draw(k, now); api.done(1); }))), rules(t, k ? -1 : why[why.length - 1], [], dead), h('div', { class: 'row' }, btn(t('hajime'), reset)), h('div', { class: 'read' }, rd(t('kiita'), t('kai', { n })), rd(t('sirabeta'), t('ko', { n: Object.keys(got).length }))), msg(k ? t(n <= 2 ? 's_hayai' : 's_owari') : w ? t('s_naze', { i: why[why.length - 1] + 1, k: t(now) }) : t('s_kiku'))); view.dataset.v = [k || now, ask, n].join(); if (!u || !k) return; got[k] = 1; view.querySelectorAll('.read b')[1].textContent = t('ko', { n: Object.keys(got).length }); if (n <= 2) api.done(0); if (Object.keys(got).length === 5) api.done(2);
    }
    reset();
  });

  add('rbexc', (el, t, api) => {
    // 動物：[鳥, ほ乳類, ペンギン, コウモリ, けが] と、飛ぶか
    const AN = [['suzume', [1, 0, 0, 0, 0], 1], ['pengin', [1, 0, 1, 0, 0], 0], ['inu', [0, 1, 0, 0, 0], 0], ['koumori', [0, 1, 0, 1, 0], 1], ['kega', [1, 0, 0, 0, 1], 0], ['kkega', [0, 1, 0, 1, 1], 0], ['ho', [1, 0, 0, 0, 0], 1]], R = [[[0], 1], [[1], 0], [[0, 2], 0], [[1, 3], 1], [[4], 0]], use = [1, 1, 0, 0, 0]; let md = 'jun', u = 0; const box = h('div'), view = h('div'); el.append(box, h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('kati')), pick([['jun', t('jun')], ['kuwa', t('kuwa')], ['goui', t('goui')]], md, v => { md = v; u = 1; draw(); }).el), view);
    const res = f => { let L = R.map((r, i) => i).filter(i => use[i] && R[i][0].every(q => f[q])); const c = L.length; if (!L.length) return [null, 0]; if (md === 'jun') return [R[L[0]][1], c, L[0]]; const pri = i => (md === 'goui' && i === 4 ? 9 : R[i][0].length); L.sort((a, b) => pri(b) - pri(a) || a - b); return [R[L[0]][1], c, L[0]]; };
    function draw() {
      box.replaceChildren(...R.map((r, i) => h('div', { class: 'row' }, (b => { b.setAttribute('aria-pressed', use[i] ? 'true' : 'false'); return b; })(btn(t(use[i] ? 'tukau' : 'yasumi'), () => { use[i] = 1 - use[i]; u = 1; draw(); })), h('span', { style: use[i] ? '' : 'opacity:.55' }, `${i + 1}　` + t('r' + i))))); const rs = AN.map(a => res(a[1])), ok = rs.map((r, i) => r[0] === AN[i][2]), n = ok.filter(Boolean).length, all = use.every(Boolean);
      view.replaceChildren(h('table', { class: 't' }, h('thead', {}, h('tr', {}, ...['dobutu', 'atta', 'kotae', 'hontou'].map(k => h('th', {}, t(k))))), h('tbody', {}, ...AN.map((a, i) => h('tr', {}, h('td', {}, t(a[0])), h('td', {}, t('ko', { n: rs[i][1] })), h('td', {}, h('b', { style: `color:var(${ok[i] ? '--ok' : '--ng'})` }, rs[i][0] == null ? '？' : t(rs[i][0] ? 'tobu' : 'tobanai') + `（${rs[i][2] + 1}）`)), h('td', {}, t(a[2] ? 'tobu' : 'tobanai')))))), h('div', { class: 'read' }, rd(t('seikai'), `${n}/7`, n === 7 ? 'ok' : '')), msg(t(n === 7 ? 's_zenbu' : !all ? 's_tasu' : md === 'jun' ? 's_jun' : 's_kuwa'))); view.dataset.v = [use.join(''), md, n].join(); if (!u) return; if (all && md === 'jun') api.done(0); if (n === 7) api.done(1);
    }
    draw();
  });
})();
