/* 技術：点字。6つの点で、全部の文字を書く */
(() => {
  const { h, s, svg, txt, line, btn, pick } = window.CS;
  const read = (a, b) => h('div', { class: 'read' }, h('span', {}, a), h('b', {}, b));
  const bit = (...d) => d.reduce((a, n) => a | 1 << n - 1, 0), V = { ア: bit(1), イ: bit(1, 2), ウ: bit(1, 4), エ: bit(1, 2, 4), オ: bit(2, 4) }, C = { '': 0, K: bit(6), S: bit(5, 6), T: bit(3, 5), N: bit(3), H: bit(3, 6), M: bit(3, 5, 6), R: bit(5) }, ROW = { '': 'アイウエオ', K: 'カキクケコ', S: 'サシスセソ', T: 'タチツテト', N: 'ナニヌネノ', H: 'ハヒフヘホ', M: 'マミムメモ', R: 'ラリルレロ' }, T = {};
  for (const c in ROW) [...ROW[c]].forEach((k, i) => { T[k] = V['アイウエオ'[i]] | C[c]; }); Object.assign(T, { ヤ: bit(3, 4), ユ: bit(3, 4, 6), ヨ: bit(3, 4, 5), ワ: bit(3), ヲ: bit(3, 5), ン: bit(3, 5, 6), ッ: bit(2), 'ー': bit(2, 5) });
  const DA = 'ガギグゲゴザジズゼゾダヂヅデドバビブベボ', SE = 'カキクケコサシスセソタチツテトハヒフヘホ', PA = 'パピプペポ', B = Object.fromEntries(Object.entries(T).map(([k, v]) => [v, k]));
  const YO = 'キシチニヒミリギジヂビピ', YB = 'カサタナハマラカサタハハ';
  const cells = str => { const o = [], q = str.replace(/[ぁ-ゖ]/g, c => String.fromCharCode(c.charCodeAt(0) + 96)); for (let n = 0; n < q.length; n++) { const k = q[n], y = 'ャュョ'.indexOf(q[n + 1] || '-'), j = YO.indexOf(k); if (y >= 0 && j >= 0) { const r = Object.values(ROW).find(x => x[0] === YB[j]); o.push([j < 7 ? bit(4) : j < 11 ? bit(4, 5) : bit(4, 6), j < 7 ? '拗' : j < 11 ? '拗゛' : '拗゜'], [T[r[[0, 2, 4][y]]], r[[0, 2, 4][y]]]); n++; continue; } let i = DA.indexOf(k); if (i >= 0) { o.push([bit(5), '゛'], [T[SE[i]], SE[i]]); continue; } i = PA.indexOf(k); if (i >= 0) { o.push([bit(6), '゜'], [T['ハヒフヘホ'[i]], 'ハヒフヘホ'[i]]); continue; } if (k === ' ' || k === '　') o.push([0, '']); else if (T[k]) o.push([T[k], k]); else return null; } return o; };
  const PX = [0, 0, 0, 1, 1, 1], PY = [0, 1, 2, 0, 1, 2], cell = (g, x, y, v, d, r, cls = 'fa', mir = false, col = () => cls) => PX.forEach((c, i) => { const cx = x + (mir ? 1 - c : c) * d, cy = y + PY[i] * d; g.append(s('circle', { cx, cy, r: v >> i & 1 ? r : r * .3, class: v >> i & 1 ? col(i) : 'fs' })); });

  /* 1. 6つのスイッチ */
  window.CS.add('tjdots', (el, t, api) => {
    let v = 1, u = false; const view = h('div');
    function draw() {
      const g = svg(480, 210, { 'data-fit': 1, 'aria-label': t('aria') }); PX.forEach((c, i) => { const x = 90 + c * 84, y = 36 + PY[i] * 66, on = v >> i & 1, go = () => { u = true; v ^= 1 << i; draw(); }, e = s('g', { role: 'button', tabindex: 0, 'aria-label': t('ten', { n: i + 1 }), style: 'cursor:pointer' }, s('circle', { cx: x, cy: y, r: 30, class: on ? 'bxa' : 'bxs' }), s('circle', { cx: x, cy: y, r: on ? 20 : 5, class: on ? 'fa' : 'fs' }), txt(x + (c ? 42 : -42), y + 5, i + 1, 'm s')); e.addEventListener('click', go); e.addEventListener('keydown', q => { if (q.key === 'Enter' || q.key === ' ') { q.preventDefault(); go(); } }); g.append(e); });
      g.append(txt(360, 100, B[v] ?? (v ? '？' : t('kuhaku')), 'm b', { style: 'font-size:' + (B[v] ? 64 : 22) + 'px' })); view.replaceChildren(g, h('div', { class: 'reads' }, read(t('narabi'), v.toString(2).padStart(6, '0')), read(t('bango'), 'U+' + (0x2800 + v).toString(16).toUpperCase())), h('p', { class: 'msg' }, t(v === 63 ? 's_zen' : v === T['カ'] ? 's_ka' : B[v] ? 's_moji' : v ? 's_nai' : 's_nani', { k: B[v] ?? '' })));
      if (u && v === T['カ']) api.done(0); if (u && v === 63) api.done(1);
    }
    el.append(view); draw();
  });

  /* 2. 母音と子音を重ねる */
  window.CS.add('tjmix', (el, t, api) => {
    let a = 'ア', c = 'K', w = 'なまえ', u = false, ty = false; const view = h('div'), out = h('div'), inp = h('input', { type: 'text', value: w, maxlength: 12, 'aria-label': t('kotoba'), style: 'width:100%;font-size:16px;padding:8px' });
    function draw() {
      const g = svg(480, 118, { 'data-fit': 1, 'aria-label': t('aria') }), k = ROW[c]['アイウエオ'.indexOf(a)]; cell(g, 60, 20, V[a], 26, 9, 'fb'); g.append(txt(72, 108, t('boin'), 'm s'), txt(142, 52, '＋', 'm b')); cell(g, 200, 20, C[c], 26, 9, 'fa'); g.append(txt(212, 108, t('shiin'), 'm s'), txt(282, 52, '＝', 'm b')); cell(g, 338, 20, V[a] | C[c], 26, 9, 'fa', false, i => V[a] >> i & 1 ? 'fb' : 'fa'); g.append(txt(424, 58, k, 'm b', { style: 'font-size:40px' })); view.replaceChildren(g, h('p', { class: 'msg' }, t(c === '' ? 's_a' : 's_kasane', { k }))); if (u && k === 'ネ') api.done(0);
    }
    function line2() { const q = cells(w), g = svg(480, 100, { 'data-fit': 1, 'aria-label': t('aria2') }); if (!q || q.length > 14) { out.replaceChildren(h('p', { class: 'msg' }, t(q ? 's_nagai' : 's_kana'))); return; } q.forEach(([v, k], i) => { cell(g, 18 + i * 33, 18, v, 13, 5); g.append(txt(24 + i * 33, 82, k, 'm s')); }); out.replaceChildren(g); if (ty && q.length >= 2 && q.some(x => /゛/.test(x[1]))) api.done(1); }
    inp.addEventListener('input', () => { ty = true; w = inp.value; line2(); });
    el.append(h('p', {}, t('p_boin')), pick([...'アイウエオ'].map(k => [k, k]), a, v => { u = true; a = v; draw(); }).el, h('p', {}, t('p_shiin')), pick([['', 'ア行'], ['K', 'カ行'], ['S', 'サ行'], ['T', 'タ行'], ['N', 'ナ行'], ['H', 'ハ行'], ['M', 'マ行'], ['R', 'ラ行']], c, v => { u = true; c = v; draw(); }).el, view, h('p', {}, t('kotoba')), inp, out); draw(); line2();
  });

  /* 3. 裏から打つ */
  window.CS.add('tjura', (el, t, api) => {
    const Q = ['カ', 'ナ', 'テ', 'ホ', 'ル', 'ス']; let n = 0, v = 0, u = false, see = false, okn = 0; const view = h('div'), mir = x => (x & 7) << 3 | x >> 3 & 7;
    function draw() {
      const k = Q[n % Q.length], g = svg(480, 216, { 'data-fit': 1, 'aria-label': t('aria') }); g.append(txt(110, 18, t('ura'), 'm s'), txt(350, 18, t('omote'), 'm s'));
      PX.forEach((c, i) => { const x = 74 + c * 72, y = 52 + PY[i] * 60, on = v >> i & 1, go = () => { u = true; see = false; v ^= 1 << i; draw(); }, e = s('g', { role: 'button', tabindex: 0, 'aria-label': t('ana', { n: i + 1 }), style: 'cursor:pointer' }, s('circle', { cx: x, cy: y, r: 26, class: 'bxs' }), s('circle', { cx: x, cy: y, r: on ? 15 : 4, class: on ? 'fb' : 'fs' })); e.addEventListener('click', go); e.addEventListener('keydown', q => { if (q.key === 'Enter' || q.key === ' ') { q.preventDefault(); go(); } }); g.append(e); });
      if (see) cell(g, 314, 52, mir(v), 60, 15); else g.append(txt(350, 116, '？', 'm b')); const f = mir(v), ok = see && f === T[k];
      view.replaceChildren(g, h('div', { class: 'row' }, btn(t('uragaesu'), () => { u = true; see = true; if (mir(v) === T[k]) { okn++; api.done(0); if (okn >= 3) api.done(1); } draw(); }, 'pri'), btn(t('tsugi'), () => { n++; v = 0; see = false; draw(); })), h('p', { class: 'msg' }, h('b', {}, t('odai', { k })), ' ', t(!see ? 's0' : ok ? 's_ok' : v === T[k] ? 's_gyaku' : B[f] ? 's_betsu' : 's_nai', { k: B[f] ?? '' })));
    }
    el.append(view); draw();
  });

  /* 4. 区切る場所 */
  window.CS.add('tjkugiri', (el, t, api) => {
    const S = [['キョーワ', 'アメガ', 'フル'], ['ボクワ', 'ガッコーエ', 'イク'], ['オトートト', 'トーキョーエ', 'デカケタ']]; let n = 0, cut = new Set(), u = false; const okd = new Set(), view = h('div');
    function draw() {
      const w = S[n], str = [...w.join('')], ans = new Set(); let p = 0; w.slice(0, -1).forEach(q => { p += [...q].length; ans.add(p); }); const row = h('div', { style: 'display:flex;flex-wrap:wrap;align-items:center;font-size:20px;margin:8px 0' }); str.forEach((c, i) => { if (i && !'ョッー'.includes(c)) row.append(h('button', { type: 'button', 'aria-label': t('kiru', { n: i }), style: `border:0;cursor:pointer;height:36px;width:${cut.has(i) ? 26 : 16}px;padding:0;margin:0 1px;border-radius:4px;background:${cut.has(i) ? 'var(--acc)' : 'var(--soft)'}`, onclick: () => { u = true; cut.has(i) ? cut.delete(i) : cut.add(i); draw(); } })); row.append(h('span', {}, c)); });
      const miss = [...ans].filter(x => !cut.has(x)).length, ex = [...cut].filter(x => !ans.has(x)).length, ok = !miss && !ex; if (u && ok) { okd.add(n); api.done(0); if (okd.size === 3) api.done(1); }
      view.replaceChildren(h('p', {}, h('b', {}, t('bun' + n))), row, h('p', { class: 'msg' }, t(ok ? 's_ok' : !cut.size ? 's0' : ex ? 's_ooi' : 's_tarinai')), h('div', { class: 'row' }, btn(t('tsugi2'), () => { n = (n + 1) % 3; cut = new Set(); draw(); })));
    }
    el.append(view); draw();
  });
})();
