/* 講座「昔のデータを、明日も読む」互換性 */
(() => {
  const { add, h, s, svg, txt, line, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = (m, c) => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, c ? h('b', { class: c }, m) : m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x);

  add('fourways', (el, t, api) => {
    /* 変え方ごとの、新しい側の書き方と読み方。r は {ok, 出る文} */
    let c = 0, tol = 0; const view = h('div'), CH = 5;
    const read = (rv, wv) => { /* rv: 読む側が新しいか、wv: 書いた側が新しいか */ if (rv === wv) return ['ok', 'same']; const newR = rv === 1; if (c === 0) return newR ? (tol ? ['ok', 'def'] : ['ng', 'miss']) : (tol ? ['ok', 'skip'] : ['ng', 'unk']); if (c === 1) return ['ng', 'miss']; if (c === 2) return newR ? (tol ? ['ok', 'skip'] : ['ng', 'unk']) : (tol ? ['ok', 'blank'] : ['ng', 'miss']); if (c === 3) return ['bad', newR ? 'yen' : 'sen']; return ['ng', 'type']; };
    el.append(row(t('c'), pick(Array.from({ length: CH }, (_, i) => [i, t('c' + i)]), 0, v => { c = +v; draw(1); }).el), row(t('t'), pick([0, 1].map(i => [i, t('t' + i)]), 0, v => { tol = +v; draw(1); }).el), view);
    function draw(u) {
      const g = svg(480, 236, { 'data-fit': 1, 'aria-label': t('aria') }); let bad = 0, quiet = 0; g.append(txt(196, 16, t('w0'), 'm s b'), txt(380, 16, t('w1'), 'm s b')); [0, 1].forEach(rv => { g.append(txt(4, 74 + rv * 108, t('r' + rv), 's b')); [0, 1].forEach(wv => { const [k, m] = read(rv, wv), x = 106 + wv * 188, y = 26 + rv * 104; if (k !== 'ok') bad++; if (k === 'bad') quiet++; g.append(s('rect', { x, y, width: 180, height: 96, rx: 9, class: k === 'ok' ? 'bxg' : k === 'ng' ? 'bxr' : 'bxa' }), txt(x + 90, y + 26, wv ? t('d' + c) : t(c === 2 ? 'dold2' : 'dold'), 'm mono s'), txt(x + 90, y + 54, t(k), 'm b'), txt(x + 90, y + 78, t('m_' + m), 'm s')); }); });
      view.replaceChildren(g, msg(t(quiet ? 's2' : bad ? (c === 0 || c === 2 ? 's1' : 's3') : 's0'), bad ? 'ng' : 'ok')); if (!u) return; if (!bad) api.done(0); if (quiet) api.done(1);
    }
    draw();
  });

  add('renamecol', (el, t, api) => {
    /* 手順の番号：0 新しい列を足す 1 両方に書く 2 昔の行を写す 3 新しいほうを読む 4 古いほうに書くのをやめる 5 古い列を消す 6 一気に名前を変える */
    let L = [], err = null, done = false; const view = h('div'), ctl = h('div', { style: 'display:grid;gap:.4em;margin:.5em 0' }), S = () => ({ nw: L.includes(0) || L.includes(6), old: !L.includes(5) && !L.includes(6), wb: L.includes(1), cp: L.includes(2), rn: L.includes(3), wo: !L.includes(4) });
    const chk = () => { const q = S(), k = L[L.length - 1]; if (k === 6) return 'e6'; if (k === 1 && !q.nw) return 'e1'; if (k === 2 && !q.nw) return 'e1'; if (k === 2 && !q.wb) return 'e2'; if (k === 3 && !q.nw) return 'e1'; if (k === 3 && !(q.wb && q.cp)) return 'e3'; if (k === 4 && !q.rn) return 'e4'; if (k === 5 && !q.rn) return 'e5'; if (k === 5 && q.wo) return 'e5b'; return null; };
    function draw(u) {
      const q = S(), g = svg(480, 150, { 'data-fit': 1, 'aria-label': t('aria') }), R = [['1', 1], ['2', 1], ['3', 0]]; g.append(txt(8, 16, t('hyou'), 's')); const col = (x, k, on, w, rr, full) => { g.append(s('rect', { x, y: 24, width: 150, height: 118, rx: 8, class: on ? 'bx' : 'bx', style: on ? '' : 'opacity:.2;stroke-dasharray:5 4' })); if (!on) return; g.append(txt(x + 75, 44, t(k), 'm mono b')); R.forEach(([n, o], i) => g.append(txt(x + 75, 66 + i * 18, full || !o ? t('v' + n) : t('kara'), 'm s' + (full || !o ? '' : ' r')))); g.append(txt(x + 75, 134, [w ? t('kaku') : '', rr ? t('yomu') : ''].filter(Boolean).join('・') || t('tukawanai'), 'm s ' + (rr ? 'g b' : ''))); }; col(8, 'cold', q.old, q.wo, !q.rn, true); col(176, 'cnew', q.nw, q.wb, q.rn, q.cp || L.includes(6)); if (q.nw && !q.wb && !L.includes(6)) g.append(s('rect', { x: 180, y: 50, width: 142, height: 70, class: 'bx' }), txt(251, 88, t('kara'), 'm s r')); g.append(txt(344, 40, t('te'), 's')); L.forEach((k, i) => g.append(txt(344, 60 + i * 16, `${i + 1}. ${t('k' + k)}`, 's' + (err && i === L.length - 1 ? ' r b' : ''))));
      view.replaceChildren(g, msg(t(err || (done ? 'fin' : L.length ? 'p' + L[L.length - 1] : 's0')), err ? 'ng' : done ? 'ok' : '')); ctl.replaceChildren(...[4, 2, 6, 0, 5, 3, 1].map(k => { const b = btn(t('b' + k), () => { L.push(k); err = chk(); done = !err && L.includes(5); draw(1); (ctl.querySelector('button:not([disabled])') || ctl).focus(); }); b.style.textAlign = 'left'; b.disabled = !!err || done || L.includes(k); return b; }), h('div', { class: 'row' }, btn(t('undo'), () => { L.pop(); err = null; done = false; draw(1); }), btn(t('re'), () => { L = []; err = null; done = false; draw(1); }))); if (!u) return; if (err === 'e6') api.done(0); if (done) api.done(1);
    }
    el.append(view, ctl); draw();
  });

  add('tagnum', (el, t, api) => {
    let f = 0, c = 0; const view = h('div'), seen = new Set(); el.append(row(t('f'), pick([0, 1].map(i => [i, t('f' + i)]), 0, v => { f = +v; draw(1); }).el), row(t('c'), pick([0, 1, 2, 3].map(i => [i, t('c' + i)]), 0, v => { c = +v; draw(1); }).el), view);
    function draw(u) {
      /* 新しい側が送った並び。番号 3 は、もと「年齢」 */
      const T = [[[1, 'name', 'あおい'], [2, 'city', '札幌'], [3, 'age', '21']], [[1, 'name', 'あおい'], [2, 'town', '札幌'], [3, 'age', '21']], [[1, 'name', 'あおい'], [2, 'city', '札幌'], [3, 'score', '98']], [[1, 'name', 'あおい'], [2, 'city', '札幌'], [4, 'score', '98']]][c], old = { 1: 'name', 2: 'city', 3: 'age' }, out = ['name', 'city', 'age'].map(k => { const z = T.find(([n, key]) => f ? old[n] === k : key === k); return [k, z && z[2], z && f && z[1] !== k && z[1] === 'score']; }), g = svg(480, 216, { 'data-fit': 1, 'aria-label': t('aria') }); g.append(txt(4, 16, t('okuru'), 's')); T.forEach(([n, k, v], i) => { const x = 4 + i * 159; g.append(s('rect', { x, y: 24, width: 152, height: 58, rx: 8, class: 'bxb' }), txt(x + 76, 46, f ? t('no', { n }) : `"${k}"`, 'm mono b'), txt(x + 76, 70, v, 'm s')); }); g.append(txt(4, 112, t('uke'), 's')); out.forEach(([k, v, w], i) => { const x = 4 + i * 159; g.append(s('rect', { x, y: 120, width: 152, height: 66, rx: 8, class: w ? 'bxr' : v ? 'bxg' : 'bxa' }), txt(x + 76, 144, t('l_' + k), 'm s'), txt(x + 76, 170, v ? v + (k === 'age' ? t('sai') : '') : t('nai'), 'm b')); }); const by = T.reduce((a, [, k, v]) => a + (f ? 2 : k.length + 4) + new TextEncoder().encode(v).length, 0); g.append(txt(4, 208, t('oo', { n: by }), 's'));
      const wrong = out.some(o => o[2]), miss = out.filter(o => !o[1]).length; view.replaceChildren(g, msg(t(wrong ? 's1' : !miss ? (c === 1 ? 's2' : 's0') : c === 1 ? 's3' : 's4'), wrong ? 'ng' : !miss ? 'ok' : '')); if (!u) return; if (wrong) api.done(0); if (c === 1) { seen.add(f); if (seen.size === 2) api.done(1); }
    }
    draw();
  });
})();
