/* 国際化：数と日付の書き方、時差、複数形、長さの変わる言葉 */
(() => {
  const { h, s, svg, txt, box, line, btn, slider, pick } = window.CS;
  const read = (l, v) => h('span', { class: 'read' }, l, h('b', { class: 'mono' }, v));

  /* 1. 同じ数と日付を、国ごとに書く（ブラウザに入っている、世界の書き方の表を使う） */
  window.CS.add('numworld', (el, t, api) => {
    const L = [['ja-JP', 'jp', 'JPY'], ['en-US', 'us', 'USD'], ['de-DE', 'de', 'EUR'], ['en-GB', 'gb', 'GBP'], ['en-IN', 'in', 'INR'], ['bn-BD', 'bd', 'BDT'], ['my-MM', 'mm', 'MMK'], ['ar-EG', 'eg', 'EGP']];
    let k = 0; const seen = new Set(), view = h('div'), D = new Date(Date.UTC(2027, 3, 5));
    function draw(u) {
      const [l, n] = L[k], num = new Intl.NumberFormat(l).format(1234567.89), dt = new Intl.DateTimeFormat(l, { year: 'numeric', month: 'numeric', day: 'numeric', timeZone: 'UTC' }).format(D), wd = new Intl.DateTimeFormat(l, { weekday: 'long', timeZone: 'UTC' }).format(D);
      const row = (a, b) => h('div', { class: 'row', style: 'align-items:baseline' }, h('span', { class: 's', style: 'min-width:6.5em' }, a), h('b', { class: 'mono', style: 'font-size:1.35em', dir: 'auto' }, b));
      view.replaceChildren(row(t('kazu'), num), row(t('hi'), dt), row(t('yobi'), wd), h('p', { class: 'msg' }, t('m_' + n)));
      if (u) { if (n === 'in' || n === 'bd') api.done(0); seen.add(n); if (seen.has('us') && seen.has('gb')) api.done(1); }
    }
    el.append(pick(L.map(([, n], i) => [i, t('c_' + n)]), k, v => { k = v; draw(1); }).el, view); draw();
  });

  /* 2. 世界で会議をする */
  window.CS.add('tzcall', (el, t, api) => {
    const Z = [['Asia/Tokyo', 'tk'], ['Asia/Yangon', 'yg'], ['Asia/Kathmandu', 'kt'], ['Europe/London', 'ld'], ['America/New_York', 'ny']];
    const DD = [[2027, 1, 1], [2027, 2, 20], [2027, 3, 5]]; let d = 0, hr = 9; const seen = new Set(), view = h('div');
    const local = (z, ms) => { const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: z, hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'numeric', hourCycle: 'h23' }).formatToParts(new Date(ms)).map(q => [q.type, q.value])); return { h: +p.hour + p.minute / 60, s: `${p.hour}:${p.minute}`, day: +p.day, mon: +p.month }; };
    function draw(u) {
      const D = DD[d], ms = Date.UTC(D[0], D[1], D[2], hr - 9), v = svg(480, 236, { 'aria-label': t('aria'), 'data-fit': 1 }); let ok = 0; const x = q => 108 + q * 11.6, off = {};
      for (const q of [0, 6, 12, 18, 24]) v.append(txt(x(q), 14, q, 'm s'));
      Z.forEach(([z, n], i) => { const o = local(z, ms), y = 24 + i * 42, good = o.h >= 7 && o.h <= 23; if (good) ok++; off[n] = o; v.append(txt(100, y + 21, t(n), 'e s'), s('rect', { x: x(0), y, width: 278.4, height: 30, rx: 4, class: 'bx' }), s('rect', { x: x(7), y, width: 16 * 11.6, height: 30, class: 'fg', opacity: .25 }), s('circle', { cx: x(o.h), cy: y + 15, r: 8, class: good ? 'fg' : 'fr' }), txt(396, y + 21, o.s + (o.day !== D[2] ? ' ' + t(o.mon * 40 + o.day < (D[1] + 1) * 40 + D[2] ? 'mae' : 'ato') : ''), 'mono s')); });
      const gap = ((off.ld.h - off.ny.h) + 24) % 24;
      view.replaceChildren(v, h('div', { class: 'reads' }, read(t('sa'), t('ji', { n: gap })), read(t('hito'), `${ok} / 5`)), h('p', { class: 'msg' }, ok === 5 ? t('s_ok') : gap === 4 ? t('s_dst') : t('s_q')));
      if (u) { if (ok === 5) api.done(0); seen.add(gap); if (seen.has(4) && seen.has(5)) api.done(1); }
    }
    el.append(pick(DD.map((_, i) => [i, t('d' + i)]), d, v => { d = v; draw(1); }).el, slider(t('toki'), 0, 23, 1, hr, v => t('jikan', { n: v }), v => { hr = v; draw(1); }).el, view); draw();
  });

  /* 3. 数で形が変わる言葉 */
  window.CS.add('pluralrule', (el, t, api) => {
    const W = { ja: { other: '冊' }, en: { one: 'book', other: 'books' }, ru: { one: 'книга', few: 'книги', many: 'книг' }, pl: { one: 'książka', few: 'książki', many: 'książek' }, ar: { zero: 'كتاب', one: 'كتاب', two: 'كتابان', few: 'كتب', many: 'كتابًا', other: 'كتاب' } };
    const C = { zero: 'fk', one: 'fa', two: 'fr', few: 'fb', many: 'fg', other: 'fs' }; let l = 'en', n = 1; const view = h('div'), ar = new Set();
    function draw(u) {
      const R = new Intl.PluralRules(l), c = R.select(n), v = svg(480, 250, { 'aria-label': t('aria'), 'data-fit': 1 }), set = new Set();
      for (let i = 0; i < 112; i++) { const q = R.select(i), x = 12 + i % 16 * 28.6, y = 8 + Math.floor(i / 16) * 34; set.add(q); v.append(s('rect', { x, y, width: 26, height: 30, rx: 4, class: C[q], opacity: i === n ? 1 : .42, ...(i === n ? { stroke: 'currentColor', 'stroke-width': 3 } : {}) }), txt(x + 13, y + 20, i, 'm s')); }
      view.replaceChildren(v, h('div', { class: 'reads' }, read(t('kotoba'), h('bdi', {}, `${n} ${W[l][c]}`)), read(t('nakama'), set.size)), h('p', { class: 'msg' }, t('s_' + l)));
      if (u) { if (l === 'ru' && n > 20 && n % 10 === 1 && n % 100 !== 11) api.done(0); if (l === 'ar') { ar.add(c); if (ar.size === 6) api.done(1); } }
    }
    el.append(pick(['ja', 'en', 'ru', 'pl', 'ar'].map(k => [k, t('l_' + k)]), l, v => { l = v; draw(1); }).el, slider(t('kazu'), 0, 111, 1, n, v => String(v), v => { n = v; draw(1); }).el, view); draw();
  });

  /* 4. ボタンから、はみ出す */
  window.CS.add('growtext', (el, t, api) => {
    const T = [['ko', '조회'], ['en', 'views'], ['zh', '次檢視'], ['pt', 'visualizações'], ['fr', 'consultations'], ['de', '-mal angesehen'], ['it', 'visualizzazioni']]; let w = 5, flex = false; const view = h('div');
    const em = x => [...x].reduce((a, c) => a + (c.charCodeAt(0) > 0x2000 ? 1 : 'il.-jtf '.includes(c) ? .34 : 'mw'.includes(c) ? .84 : .56), 0);
    function draw(u) {
      let ng = 0; const v = svg(480, 268, { 'aria-label': t('aria'), 'data-fit': 1 });
      T.forEach(([l, x], i) => { const need = em(x) + 1.2, wide = flex ? Math.max(w, need) : w, y = 6 + i * 37, bad = need > wide + .01; if (bad) ng++; v.append(txt(96, y + 21, t('l_' + l), 'e s'), s('rect', { x: 108, y, width: wide * 20, height: 30, rx: 6, class: bad ? 'bx bxr' : 'bx bxb' }), s('text', { x: 120, y: y + 22, style: 'font-size:20px;fill:currentColor' }, x)); });
      view.replaceChildren(v, h('div', { class: 'reads' }, read(t('ng'), `${ng} / 7`)), h('p', { class: 'msg' }, ng === 0 ? (flex ? t('s_flex') : t('s_wide')) : ng < 3 ? t('s_some') : ng === 7 ? t('s_none') : t('s_en')));
      if (u) { if (!flex && ng === 0) api.done(0); if (flex && ng === 0 && w <= 5) api.done(1); }
    }
    el.append(slider(t('haba'), 3, 12, .5, w, v => t('ji', { n: v }), v => { w = v; draw(1); }).el, pick([[false, t('f0')], [true, t('f1')]], flex, v => { flex = v; draw(1); }).el, view); draw();
  });
})();
