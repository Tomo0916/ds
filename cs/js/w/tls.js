/* 講座「ページの、鍵マーク」 */
(() => {
  const { add, h, s, svg, txt, line, path, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, m);

  add('tlspeek', (el, t, api) => {
    let m = 'a', w = 'cafe', u = 0; const seen = new Set(), view = h('div'); el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('okurikata')), pick([['a', 'http'], ['b', 'https']], m, v => { m = v; u = 1; draw(); }).el), h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('dare')), pick([['cafe', t('cafe')], ['kaisen', t('kaisen')], ['mise', t('mise')]], w, v => { w = v; u = 1; draw(); }).el), view);
    const IT = ['jusho', 'namae', 'ryou', 'page', 'kotoba', 'pass'], open = k => w === 'mise' || m === 'a' || ['jusho', 'namae', 'ryou'].includes(k);
    function draw() {
      const g = svg(480, 76, { 'data-fit': 1, 'aria-label': t('aria') }), N = [['jibun', 40], ['cafe', 170], ['kaisen', 305], ['mise', 440]]; g.append(line(40, 30, 440, 30, m === 'b' ? 'lng' : 'lnr', { 'stroke-width': m === 'b' ? 8 : 3, opacity: .6 })); N.forEach(([k, x]) => g.append(s('circle', { cx: x, cy: 30, r: 13, class: k === w ? 'fa' : 'fs' }), txt(x, 62, t(k), 'm s'))); const n = IT.filter(open).length;
      view.replaceChildren(g, h('table', {}, ...IT.map(k => h('tr', {}, h('td', {}, t('i_' + k)), h('td', { style: `font-weight:700;color:var(--${open(k) ? (w === 'mise' ? 'ok' : 'ng') : 'ink2'})` }, open(k) ? t('v_' + k) : t('yomenai'))))), h('div', { class: 'read' }, rd(t('mieru'), t('ko', { n }), w === 'mise' ? '' : n > 3 ? 'bad' : 'ok')), msg(t(w === 'mise' ? 's_mise' : m === 'a' ? 's_http' : 's_https'))); view.dataset.v = [m, w, n].join(); if (!u) return; if (m === 'a' && w !== 'mise') api.done(0); if (m === 'b' && w !== 'mise') api.done(1);
    }
    draw();
  });

  const pw = (b, e, p) => { let r = 1; b %= p; while (e) { if (e & 1) r = r * b % p; b = b * b % p; e >>= 1; } return r; };
  add('tlsmid', (el, t, api) => {
    let mid = 0, chk = 0, u = 0, sd = 3; const P = 467, G = 2, view = h('div'); let a, b, m1, m2; const roll = () => { const R = rng(sd * 97), k = () => 20 + Math.floor(R() * 400); a = k(); b = k(); m1 = k(); m2 = k(); }; roll(); el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('mannaka')), pick([['a', t('inai')], ['b', t('iru')]], 'a', v => { mid = v === 'b' ? 1 : 0; u = 1; draw(); }).el), h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('shomei')), pick([['a', t('minai')], ['b', t('miru')]], 'a', v => { chk = v === 'b' ? 1 : 0; u = 1; draw(); }).el), view);
    function draw() {
      const A = pw(G, a, P), B = pw(G, b, P), M1 = pw(G, m1, P), M2 = pw(G, m2, P), stop = mid && chk, kA = mid ? pw(M2, a, P) : pw(B, a, P), kB = mid ? pw(M1, b, P) : pw(A, b, P), g = svg(480, 214, { 'data-fit': 1, 'aria-label': t('aria') }), bx = (x, w, n, c) => g.append(s('rect', { x, y: 8, width: w, height: 30, rx: 6, class: c }), txt(x + w / 2, 28, t(n), 'm s')); bx(8, 100, 'jibun', 'bxa'); bx(372, 100, 'mise', 'bxb'); if (mid) bx(188, 104, 'warui', 'bxr'); const ar = (x0, x1, y, c, l) => g.append(line(x0, y, x1, y, c, { 'stroke-width': 3 }), path(`M${x1} ${y}l${x1 > x0 ? -9 : 9} -5v10z`, c === 'lna' ? 'fa' : c === 'lnb' ? 'fb' : 'fr'), txt((x0 + x1) / 2, y - 8, l, 'm s mono'));
      if (mid) { ar(60, 236, 72, 'lna', A); ar(244, 420, 72, 'lnr', M1); ar(420, 244, 112, 'lnb', B + (chk ? ' ' + t('shirushi') : '')); ar(236, 60, 112, 'lnr', M2 + (chk ? ' ' + t('shirushinai') : '')); } else { ar(60, 420, 72, 'lna', A); ar(420, 60, 112, 'lnb', B + (chk ? ' ' + t('shirushi') : '')); }
      g.append(txt(58, 146, t('kagi'), 'm s'), txt(422, 146, t('kagi'), 'm s'), txt(58, 172, stop ? '×' : kA, 'm b xl'), txt(422, 172, stop ? '×' : kB, 'm b xl')); if (mid) g.append(txt(240, 146, t('kagi2'), 'm s'), txt(240, 172, stop ? '×' : pw(A, m2, P) + ' , ' + pw(B, m1, P), 'm b')); g.append(txt(240, 204, t(stop ? 'z_tomeru' : mid ? 'z_yomeru' : 'z_yomenai'), 'm s', { style: `fill:var(--${mid && !stop ? 'ng' : 'ok'})` }));
      view.replaceChildren(g, h('div', { class: 'row' }, btn(t('mouichido'), () => { sd++; roll(); u = 1; draw(); })), msg(t(stop ? 's_tometa' : mid ? 's_nusumi' : chk ? 's_anshin' : 's_futsu'))); view.dataset.v = [mid, chk, kA, kB, pw(A, m2, P), pw(B, m1, P)].join(); if (!u) return; if (mid && !chk) api.done(0); if (stop) api.done(1);
    }
    draw();
  });

  const CA = [['bank.example', 'bank.example', 40, 1, 'ok'], ['bank.example', 'bamk.example', 60, 1, 'name'], ['shop.example', 'shop.example', -3, 1, 'date'], ['mail.example', 'mail.example', 80, 0, 'root'], ['bank.example', 'bank-login.example', 30, 1, 'name'], ['news.example', 'news.example', 12, 1, 'ok']];
  add('tlscard', (el, t, api) => {
    let i = 0, ans = null, ok = 0, n = 0, u = 0; const view = h('div'); el.append(view); const OP = ['ok', 'name', 'date', 'root'];
    function draw() {
      const [want, nm, d, root, r] = CA[i % CA.length], row = (k, v) => h('tr', {}, h('td', {}, t(k)), h('td', { style: 'font-family:var(--mono)' }, v)); view.replaceChildren(h('p', {}, t('ikitai', { n: want })), h('table', {}, row('c_namae', nm), row('c_kigen', d > 0 ? t('ato', { n: d }) : t('mae', { n: -d })), row('c_dare', t(root ? 'naka' : 'shiranai')), row('c_root', t(root ? 'aru' : 'nai'))), h('div', { class: 'row' }, ...OP.map(o => { const b = btn(t('o_' + o), () => { if (ans) return; ans = o; n++; if (o === r) ok++; u = 1; draw(); }); if (ans === o) b.setAttribute('aria-pressed', 'true'); return b; })), ...(ans ? [h('div', { class: 'row' }, btn(t('tsugi'), () => { i++; ans = null; u = 1; draw(); }, 'pri'))] : []), h('div', { class: 'read' }, rd(t('seikai'), t('mon', { n, k: ok }))), msg(ans ? t(ans === r ? 's_ok' : 's_ng') + t('w_' + r, { a: want, b: nm }) : t('s0'))); view.dataset.v = [i, r, ans, ok, n].join(); if (!u) return; if (ok >= 4) api.done(0);
    }
    draw();
  });
})();
