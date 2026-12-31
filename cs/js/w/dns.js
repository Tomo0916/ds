/* 講座「名前から、住所を調べる」（DNS） */
(() => {
  const { add, h, s, svg, txt, line, path, arrow, slider, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, m);

  add('dnswalk', (el, t, api) => {
    /* 名前 → 聞く相手の道すじ。cache は、相談係が覚えたこと */
    const N = { 'www.example.jp': '192.0.2.10', 'shop.example.jp': '192.0.2.25', 'www.example.com': '198.51.100.7' }, K = Object.keys(N); let name = K[0], cache = new Set(), at = null, q = 0, tot = 0, done = null, first = null; const view = h('div'), row = h('div', { class: 'row' }); const tld = () => name.split('.').pop(), zone = () => 'example.' + tld(); el.append(h('div', { class: 'row' }, pick(K.map(k => [k, k]), name, v => { name = v; at = null; q = 0; done = null; draw(1); }).el), row, view);
    const next = () => { if (cache.has(name)) { at = 'memo'; done = 1; return; } if (at === null || at === 'memo') at = cache.has(zone()) ? 'zone' : cache.has(tld()) ? 'tld' : 'root'; else if (at === 'root') at = 'tld'; else if (at === 'tld') at = 'zone'; q++; tot++; if (at === 'root') cache.add(tld()); if (at === 'tld') cache.add(zone()); if (at === 'zone') { cache.add(name); done = 1; } };
    function draw(u) {
      row.replaceChildren(btn(t(done ? 'mou' : 'kiku'), () => { if (done) { at = null; q = 0; done = null; } next(); if (done) { if (first === null) first = q; else if (at !== 'memo' && q < 3) api.done(1); if (first !== null && q === 3) api.done(0); } draw(1); }), btn(t('wasure'), () => { cache.clear(); at = null; q = 0; done = null; draw(1); }));
      const g = svg(480, 262, { 'data-fit': 1, 'aria-label': t('aria') }), B = [['root', t('root'), t('root2')], ['tld', '.' + tld(), t('tld2')], ['zone', zone(), t('zone2')]]; g.append(s('rect', { x: 6, y: 92, width: 88, height: 60, rx: 10, class: 'bx' }), txt(50, 127, t('anata'), 'm b')); g.append(s('rect', { x: 132, y: 84, width: 116, height: 76, rx: 10, class: at === 'memo' ? 'bxg' : 'bxs' }), txt(190, 116, t('soudan'), 'm b'), txt(190, 138, t('oboe', { n: cache.size }), 'm s')); g.append(line(94, 122, 130, 122, 'ln'));
      B.forEach(([k, a, b], i) => { const y = 14 + i * 80, on = at === k; if (on) g.append(arrow(248, 122, 306, y + 30, 'lna')); g.append(s('rect', { x: 308, y, width: 166, height: 62, rx: 10, class: on ? 'bxa' : cache.has(k === 'root' ? '-' : k === 'tld' ? tld() : zone()) ? 'bxb' : 'bx' }), txt(391, y + 26, a, 'm b'), txt(391, y + 46, b, 'm s')); }); g.append(txt(190, 184, done ? N[name] : '？', 'm mono b'));
      const L = [...cache].map(k => k === name || N[k] ? k + ' → ' + N[k] : t('kakari', { n: k })); view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kai'), t('n', { n: q })), rd(t('goukei'), t('n', { n: tot }))), msg(t(at === null ? 's0' : 'm_' + at, { a: name, b: '.' + tld(), c: zone(), d: N[name] })), h('p', { class: 'msg', style: 'min-height:3em' }, h('b', {}, t('memo') + '：'), L.length ? L.join('、') : t('nasi'))); view.dataset.v = [at, q, tot].join();
      if (u && at === 'memo') api.done(2);
    }
    draw();
  });

  add('dnsttl', (el, t, api) => {
    /* 引っこしのあと、古い住所へ行ってしまう人の割合。覚えた時刻はばらばら。k: 期限（分） */
    const T = [1, 5, 60, 360, 1440, 2880]; let i = 4, pre = 0; const view = h('div'); el.append(slider(t('kigen'), 0, 5, 1, i, v => t('t' + v), v => { i = +v; draw(1); }).el, h('div', { class: 'row' }, pick([[0, t('p0')], [1, t('p1')]], 0, v => { pre = +v; draw(1); }).el), view);
    function draw(u) {
      const k = T[i], eff = pre ? Math.min(5, k) : k, H = 48 * 60, g = svg(480, 206, { 'data-fit': 1, 'aria-label': t('aria') }), X = m => 50 + m / H * 416, Y = v => 172 - v * 146; [0, .5, 1].forEach(v => g.append(line(50, Y(v), 466, Y(v), 'ln', { style: v ? 'opacity:.3' : '' }), txt(44, Y(v) + 4, v * 100 + '%', 'e s'))); [0, 12, 24, 36, 48].forEach(a => g.append(txt(X(a * 60), 194, t('ji', { n: a }), (a === 48 ? 'e' : 'm') + ' s'))); const f = m => Math.max(0, 1 - m / eff); let d = 'M50 172'; for (let m = 0; m <= H; m += 6) d += 'L' + X(m).toFixed(1) + ' ' + Y(f(m)).toFixed(1); g.append(path(d + 'L466 172Z', 'lnr', { style: 'fill:var(--ngbg)' }));
      const q = Math.round(1440 / k * 10) / 10; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('zenin'), t(eff === k ? 't' + i : 't1'), eff > 60 ? 'bad' : 'ok'), rd(t('toi'), t('kk', { n: q.toLocaleString() }), q > 1000 ? 'bad' : '')), msg(t(pre && k >= 60 ? 's_jozu' : k <= 5 ? 's_mijikai' : k >= 1440 ? 's_nagai' : 's_naka'))); view.dataset.v = [eff, q].join(); if (!u) return; if (!pre && k <= 5) api.done(0); if (pre && k >= 1440) api.done(1);
    }
    draw();
  });

  add('dnsguess', (el, t, api) => {
    /* うその返事が、番号を当てる見こみ。1回のすきまにn通、w回くり返す */
    let n = 100, w = 100, port = 0; const view = h('div'); el.append(h('div', { class: 'row' }, slider(t('nn'), 10, 200, 10, n, v => t('tu', { n: v }), v => { n = +v; draw(1); }).el, slider(t('ww'), 0, 5, 1, 2, v => t('kk', { n: (10 ** v).toLocaleString() }), v => { w = 10 ** v; draw(1); }).el), h('div', { class: 'row' }, pick([[0, t('p0')], [1, t('p1')], [2, t('p2')]], 0, v => { port = +v; draw(1); }).el), view);
    function draw(u) {
      const S = 65536 * (port === 1 ? 64000 : 1), p = port === 2 ? 0 : 1 - (1 - n / S) ** w, g = svg(480, 92, { 'data-fit': 1, 'aria-label': t('aria') }); g.append(s('rect', { x: 10, y: 26, width: 460, height: 40, rx: 8, class: 'bx' }), s('rect', { x: 10, y: 26, width: Math.max(p > 0 ? 1.5 : 0, 460 * p), height: 40, rx: Math.min(8, 230 * p), class: 'fr' }), txt(10, 18, t('bou'), 's'), txt(470, 86, '100%', 'e s'), txt(10, 86, '0%', 's')); view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kumi'), port === 2 ? t('kagi') : t('tori', { n: S.toLocaleString() })), rd(t('mikomi'), p === 0 ? '0%' : p < .0001 ? '0.01%' + t('miman') : (p * 100).toFixed(p < .01 ? 2 : 0) + '%', p > .5 ? 'bad' : p < .01 ? 'ok' : '')), msg(t(port === 2 ? 's_sho' : port ? 's_port' : p > .5 ? 's_abunai' : 's_16'))); view.dataset.v = p.toFixed(5); if (!u) return; if (!port && p > .9) api.done(0); if (port === 1 && w >= 1000 && p < .01) api.done(1);
    }
    draw();
  });
})();
