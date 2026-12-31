/* 講座「ログインしたまま、でいられるわけ」 */
(() => {
  const { add, h, s, svg, txt, line, box, path, arrow, slider, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = (m, c) => h('p', { class: 'msg ' + (c || ''), 'aria-live': 'polite', style: 'min-height:4.4em' }, m);

  add('sesguess', (el, t, api) => {
    let b = 20, n = 5, r = 4, u = 0; const view = h('div'), T = v => (10 ** v).toLocaleString(); el.append(slider(t('keta'), 10, 128, 2, b, v => t('bit', { n: v }), v => { b = +v; u = 1; draw(); }).el, slider(t('nin'), 2, 8, 1, n, v => t('nin2', { n: T(v) }), v => { n = +v; u = 1; draw(); }).el, slider(t('kai'), 1, 9, 1, r, v => t('kai2', { n: T(v) }), v => { r = +v; u = 1; draw(); }).el, view);
    const fm = q => { const y = q / 31557600; return q < 1 ? t('sugu') : q < 60 ? t('byo', { n: q.toFixed(0) }) : q < 3600 ? t('fun', { n: (q / 60).toFixed(0) }) : q < 86400 ? t('jikan', { n: (q / 3600).toFixed(0) }) : y < 1 ? t('nichi', { n: (q / 86400).toFixed(0) }) : y < 1e4 ? t('nen', { n: Math.round(y).toLocaleString() }) : y < 1e8 ? t('man', { n: (y / 1e4).toFixed(0) }) : y < 1e12 ? t('oku', { n: Math.round(y / 1e8).toLocaleString() }) : t('uchu'); };
    function draw() {
      const q = 2 ** b / 10 ** n / 10 ** r, y = q / 31557600, g = svg(480, 96, { 'data-fit': 1, 'aria-label': t('aria') }), X = v => 24 + (Math.max(-2, Math.min(20, Math.log10(v))) + 2) / 22 * 432; g.append(line(24, 46, 456, 46, 'ln')); [[1, 'm_byo'], [86400, 'm_nichi'], [31557600, 'm_nen'], [4.35e17, 'm_uchu']].forEach(([v, k]) => g.append(line(X(v), 38, X(v), 54, 'ln'), txt(X(v), 76, t(k), 'm s'))); g.append(s('circle', { cx: X(q), cy: 46, r: 10, class: y >= 100 ? 'fg' : y >= 1 ? 'fa' : 'fr' }));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('jikan0'), fm(q), y >= 100 ? 'ok' : y < 1 ? 'bad' : '')), msg(t(y < 1 / 365 ? 's_yowai' : y < 100 ? 's_mada' : 's_ok'))); view.dataset.v = [b, n, r, y.toPrecision(3)].join(); if (!u) return; if (b === 64 && n === 5 && r === 4) api.done(0); if (n === 8 && r === 9 && y >= 100) api.done(1);
    }
    draw();
  });

  add('sesfuda', (el, t, api) => {
    let k = 'memo', a = '', u = 0; const seen = {}, view = h('div'), A = ['kaki', 'dete', 'tonari'], OK = { memo: { kaki: 1, dete: 1, tonari: 0 }, sain: { kaki: 1, dete: 0, tonari: 1 } }; el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('kata')), pick([['memo', t('memo')], ['sain', t('sain')]], k, v => { k = v; a = ''; draw(); }).el), h('div', { class: 'row' }, ...A.map(q => btn(t(q), () => { a = q; u = 1; seen[k + q] = 1; draw(); }))), view);
    function draw() {
      const g = svg(480, 190, { 'data-fit': 1, 'aria-label': t('aria') }), two = a === 'tonari', bad = a === 'kaki'; g.append(box(14, 40, 176, 104, 'bxa'), txt(102, 28, t('fuda'), 'm s')); (k === 'memo' ? [bad ? 'f_ban2' : 'f_ban'] : ['f_na', bad ? 'f_yaku2' : 'f_yaku', 'f_sain']).forEach((q, i) => g.append(txt(102, k === 'memo' ? 98 : 70 + i * 28, t(q), 'm ' + (bad && (k === 'memo' || i === 1) ? 'r b' : 'b')))); g.append(path('M196 92H266', 'lna', { style: 'fill:none;stroke-width:3' }), path('M262 84L274 92L262 100Z', 'fa')); g.append(box(284, 40, 182, 104, 'bxb'), txt(375, 28, t(two ? 'mise2' : 'mise'), 'm s')); (k === 'memo' ? (two ? ['d_nashi'] : a === 'dete' ? ['d_keshi'] : ['d_memo1', 'd_memo2']) : ['d_kagi', 'd_nani']).forEach((q, i, L) => g.append(txt(375, L.length === 1 ? 98 : 82 + i * 32, t(q), 'm ' + (i ? 's' : 'b')))); if (a) g.append(txt(240, 176, t(r0(k, a)), 'm b'));
      function r0(k, a) { return a === 'tonari' ? (k === 'memo' ? 'r_dare' : 'r_doozo') : a === 'dete' ? (k === 'memo' ? 'r_dame' : 'r_doozo2') : 'r_dame2'; }
      const W = (x, q) => h('td', {}, seen[x + q] ? h('b', { style: `color:var(${OK[x][q] ? '--ok' : '--ng'})` }, t(OK[x][q] ? 'yoi' : 'komaru')) : '—'); view.replaceChildren(g, msg(t(a ? k + '_' + a : 's_hajime')), h('table', { class: 't' }, h('thead', {}, h('tr', {}, h('th', {}, ''), h('th', {}, t('memo')), h('th', {}, t('sain')))), h('tbody', {}, ...A.map(q => h('tr', {}, h('th', {}, t(q)), W('memo', q), W('sain', q)))))); view.dataset.v = [k, a, Object.keys(seen).length].join(); if (!u) return; if (A.every(q => seen['memo' + q])) api.done(0); if (A.every(q => seen['sain' + q])) api.done(1);
    }
    draw();
  });

  add('sescsrf', (el, t, api) => {
    let m = 'none', to = 'nashi', a = '', u = 0; const view = h('div'); el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, 'SameSite'), pick([['none', 'None'], ['lax', 'Lax'], ['strict', 'Strict']], m, v => { m = v; a = ''; draw(); }).el), h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('aikotoba')), pick([['nashi', t('nashi')], ['ari', t('ari')]], to, v => { to = v; a = ''; draw(); }).el), h('div', { class: 'row' }, ...['waru', 'link', 'jibun'].map(q => btn(t(q), () => { a = q; u = 1; draw(); }))), view);
    function draw() {
      const fd = a === 'jibun' ? 1 : a === 'link' ? m !== 'strict' : m === 'none', tk = a === 'jibun' && to === 'ari', sent = a === 'link' ? (fd ? 'miru' : 'login') : !fd ? 'login' : to === 'ari' && !tk ? 'kotowaru' : 'okuru', bad = a === 'waru' && sent === 'okuru', g = svg(480, 176, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(box(12, 50, 128, 76, a === 'waru' ? 'bxr' : 'bx'), txt(76, 38, t('dokokara'), 'm s'), txt(76, 94, t(a ? 'k_' + a : 'k_nani'), 'm b'), box(340, 50, 128, 76, 'bxb'), txt(404, 38, t('ginko'), 'm s'), txt(404, 94, t(a ? 'g_' + sent : 'g_matsu'), 'm b')); if (a) g.append(path('M146 88H326', 'lna', { style: 'fill:none;stroke-width:3' }), path('M322 80L334 88L322 96Z', 'fa'), txt(240, 72, t(a === 'link' ? 't_miru' : 't_okuru'), 'm s'), txt(240, 116, t(fd ? 'n_ari' : 'n_nashi'), 'm s' + (fd ? ' b' : '')), ...(to === 'ari' && a !== 'link' ? [txt(240, 140, t(tk ? 'a_ari' : 'a_nashi'), 'm s' + (tk ? ' b' : ''))] : []));
      view.replaceChildren(g, msg(t(!a ? 's_hajime' : bad ? 's_yarare' : a === 'waru' ? (sent === 'login' ? 's_fuse' : 's_fuse2') : a === 'link' ? (fd ? 's_link' : 's_strict') : 's_jibun'), bad ? 'bad' : '')); view.dataset.v = [m, to, a, sent].join(); if (!u) return; if (bad) api.done(0); if (a === 'waru' && sent === 'login') api.done(1); if (a === 'waru' && sent === 'kotowaru') api.done(2);
    }
    draw();
  });

  add('sestime', (el, t, api) => {
    const E = [0, 5, 12, 20, 32, 50, 58, 85, 93, 100], O = 125; let T = 60, lo = 'osanai', u = 0; const view = h('div'), hm = m => `${9 + Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`; el.append(slider(t('kigen'), 2, 60, 1, T, v => t('fun', { n: v }), v => { T = +v; u = 1; draw(); }).el, h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('seki')), pick([['osanai', t('osanai')], ['osu', t('osu')]], lo, v => { lo = v; u = 1; draw(); }).el), view);
    function draw() {
      const g = svg(480, 142, { 'data-fit': 1, 'aria-label': t('aria') }), X = m => 24 + m / 165 * 432, B = []; let n = 1, st = 0; E.forEach((m, i) => { if (i && m - E[i - 1] >= T) { B.push([st, E[i - 1] + T]); st = m; n++; } }); const end = lo === 'osu' ? 102 : E[E.length - 1] + T; B.push([st, end]); const bad = end > O; B.forEach(([a, b]) => { g.append(s('rect', { x: X(a), y: 54, width: X(Math.min(b, 165)) - X(a), height: 26, rx: 5, class: 'bxg' })); }); if (bad) g.append(s('rect', { x: X(O), y: 54, width: X(Math.min(end, 165)) - X(O), height: 26, class: 'fr' })); E.forEach(m => g.append(s('circle', { cx: X(m), cy: 67, r: 5, class: 'fb' }))); g.append(line(24, 98, 456, 98, 'ln')); [0, 30, 60, 90, 120, 150].forEach(m => g.append(line(X(m), 94, X(m), 102, 'ln'), txt(X(m), 120, hm(m), 'm s'))); g.append(line(X(O), 34, X(O), 98, 'lnr', { 'stroke-width': 2 }), txt(X(O), 24, t('tanin'), 'm s'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kaisu'), t('kai', { n }), n <= 2 ? 'ok' : ''), rd(t('owari'), hm(end), bad ? 'bad' : 'ok')), msg(t(bad ? 's_abunai' : n > 2 ? 's_mendo' : lo === 'osu' ? 's_osu' : 's_choudo'))); view.dataset.v = [T, lo, n, end].join(); if (!u) return; if (lo === 'osanai' && !bad && n <= 2) api.done(0); if (lo === 'osu' && n === 1) api.done(1);
    }
    draw();
  });
})();
