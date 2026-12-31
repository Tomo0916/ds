/* 講座「時刻は、むずかしい」：タイムゾーンと夏時間 */
(() => {
  const { add, h, s, svg, txt, line, slider, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);
  /* 2027年のニューヨーク：3月14日2時→3時、11月7日2時→1時。東京は1年じゅう +9 */
  const SP = Date.UTC(2027, 2, 14, 7), AU = Date.UTC(2027, 10, 7, 6);   /* 切りかわる瞬間（UTC） */
  const nyOff = ms => (ms >= SP && ms < AU ? -4 : -5), p2 = n => String(n).padStart(2, '0');
  const fmt = (ms, off) => { const d = new Date(ms + off * 3600e3); return `${d.getUTCMonth() + 1}/${d.getUTCDate()} ${p2(d.getUTCHours())}:${p2(d.getUTCMinutes())}`; };
  const nyFmt = ms => fmt(ms, nyOff(ms)), tkFmt = ms => fmt(ms, 9);
  /* ニューヨークの「かべ時計の時刻」→ 瞬間（ないときは null、2つあるときは2つ） */
  const nyToMs = (mo, da, hh, mi) => { const base = Date.UTC(2027, mo - 1, da, hh, mi); const out = []; for (const off of [-5, -4]) { const ms = base - off * 3600e3; if (nyOff(ms) === off) out.push(ms); } return out; };

  add('tzclock', (el, t, api) => {
    let d = 'haru', hh = 2, u = 0; const view = h('div'), D = new Set();
    el.append(h('div', { class: 'row' }, pick([['haru', t('haru')], ['aki', t('aki')]], d, v => { d = v; u = 1; draw(); }).el), slider(t('tokei'), 0, 4, .5, 2, v => p2(Math.floor(v)) + ':' + (v % 1 ? '30' : '00'), v => { hh = +v; u = 1; draw(); }).el, view);
    function draw() {
      const mo = d === 'haru' ? 3 : 11, da = d === 'haru' ? 14 : 7, H = Math.floor(hh), M = hh % 1 ? 30 : 0, R = nyToMs(mo, da, H, M);
      const g = svg(480, 160, { 'data-fit': 1, 'aria-label': t('aria') }), st = Date.UTC(2027, mo - 1, da, 0) - (d === 'haru' ? -5 : -4) * 3600e3, X = i => 24 + i / 10 * 430;
      for (let i = 0; i <= 10; i++) { const ms = st + i * 1800e3; g.append(line(X(i), 44, X(i), 58, 'ln'), txt(X(i), 38, nyFmt(ms).split(' ')[1], 'm s')); }
      g.append(line(24, 58, 454, 58, 'ln', { style: 'stroke-width:3' }), txt(24, 24, t('kabe'), 's'));
      for (let i = 0; i <= 10; i++) { const ms = st + i * 1800e3; g.append(line(X(i), 104, X(i), 118, 'ln'), txt(X(i), 134, fmt(ms, 0).split(' ')[1], 'm s')); }
      g.append(line(24, 104, 454, 104, 'ln', { style: 'stroke-width:3' }), txt(24, 100, t('utc'), 's'));
      R.forEach(ms => { const i = (ms - st) / 1800e3; if (i >= 0 && i <= 10) g.append(s('circle', { cx: X(i), cy: 58, r: 7, class: 'fa' }), s('circle', { cx: X(i), cy: 104, r: 7, class: 'fa' }), line(X(i), 58, X(i), 104, 'lna')); });
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('sono'), R.length === 0 ? t('nai') : R.length === 2 ? t('futatsu') : t('hitotsu'), R.length === 1 ? 'ok' : 'bad'), rd(t('utcde'), R.length ? R.map(ms => fmt(ms, 0)).join(' / ') : '—')), msg(t(R.length === 0 ? 's_nai' : R.length === 2 ? 's_futatsu' : d === 'haru' ? 's_haru' : 's_aki'))); view.dataset.v = [d, hh, R.length].join(); if (!u) return; if (!R.length) D.add(1); if (R.length === 2) D.add(2); if (D.size === 2) api.done(0);
    }
    draw();
  });

  add('tzmeet', (el, t, api) => {
    let w = 'kabe', when = 0, u = 0; const view = h('div'), D = new Set(), DAYS = [[3, 10], [3, 17], [11, 3], [11, 10]];
    el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('hozon')), pick([['kabe', t('kabe')], ['utc', t('shunkan')]], w, v => { w = v; u = 1; draw(); }).el), slider(t('itsu'), 0, 3, 1, 0, v => { const [m, d] = DAYS[v]; return t('hi', { m, d }); }, v => { when = +v; u = 1; draw(); }).el, view);
    function draw() {
      /* 1回目は3月10日。ニューヨークの朝9時に決めた */
      const first = nyToMs(3, 10, 9, 0)[0], [mo, da] = DAYS[when];
      const ms = w === 'kabe' ? nyToMs(mo, da, 9, 0)[0] : first + (Date.UTC(2027, mo - 1, da) - Date.UTC(2027, 2, 10)) / 1 + 0;
      const inst = w === 'kabe' ? ms : first + (Date.UTC(2027, mo - 1, da) - Date.UTC(2027, 2, 10));
      const ny = nyFmt(inst), tk = tkFmt(inst), tkh = new Date(inst + 9 * 3600e3).getUTCHours(), nyh = new Date(inst + nyOff(inst) * 3600e3).getUTCHours();
      const g = svg(480, 150, { 'data-fit': 1, 'aria-label': t('aria') }); [[t('newyork'), ny, nyh, 40], [t('tokyo'), tk, tkh, 100]].forEach(([nm, str, hr, y]) => { const okk = hr === (y === 40 ? 9 : 23); g.append(txt(16, y, nm, 's'), txt(16, y + 28, str, 'b mono ' + (okk ? 'g' : 'r')), s('rect', { x: 250, y: y - 18, width: 210, height: 34, rx: 6, class: okk ? 'bxg' : 'bxr' }), txt(355, y + 4, t(okk ? 'itsumo' : 'zureta'), 'm s')); });
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('nyji'), nyh + t('ji'), nyh === 9 ? 'ok' : 'bad'), rd(t('tkji'), tkh + t('ji'), tkh === 23 ? 'ok' : 'bad')), msg(t(w === 'kabe' ? (nyh === 9 && tkh !== 23 ? 's_kabe_zure' : 's_kabe') : (nyh === 9 ? 's_utc' : 's_utc_zure')))); view.dataset.v = [w, when, nyh, tkh].join(); if (!u) return; if (w === 'kabe' && tkh !== 23) D.add(1); if (w === 'utc' && nyh !== 9) D.add(2); if (D.size === 2) api.done(0);
    }
    draw();
  });

  add('tzadd', (el, t, api) => {
    let base = 0, u = 0; const view = h('div'), D = new Set(), B = [[3, 13, 22], [6, 10, 22], [11, 6, 22]];
    el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('moto')), pick(B.map(([m, d], i) => [String(i), t('hi', { m, d })]), '0', v => { base = +v; u = 1; draw(); }).el), view);
    function draw() {
      const [mo, da, hh] = B[base], a = nyToMs(mo, da, hh, 0)[0];
      const kabe = nyToMs(mo, da + 1, hh, 0)[0], utc24 = a + 24 * 3600e3, sa = Math.round((kabe - a) / 3600e3);
      const g = svg(480, 140, { 'data-fit': 1, 'aria-label': t('aria') }), row = (y, lab, ms, cls) => g.append(txt(16, y, lab, 's'), txt(16, y + 26, nyFmt(ms), 'b mono ' + cls));
      row(28, t('moto2'), a, ''); row(86, t('kabe1'), kabe, sa === 24 ? '' : 'r'); g.append(txt(250, 86, t('utc24'), 's'), txt(250, 112, nyFmt(utc24), 'b mono ' + (sa === 24 ? '' : 'g')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('keika'), t('jikan', { n: sa }), sa === 24 ? 'ok' : 'bad')), msg(t(sa === 23 ? 's_23' : sa === 25 ? 's_25' : 's_onaji'))); view.dataset.v = [base, sa].join(); if (!u) return; if (sa !== 24) D.add(sa); if (D.has(23) && D.has(25)) api.done(0);
    }
    draw();
  });
})();
