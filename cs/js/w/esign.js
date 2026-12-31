/* 講座「本人が書いた、と数で示す」 */
(() => {
  const { add, h, s, svg, txt, line, path, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, m);
  const pw = (b, e, m) => { let r = 1n; b %= m; while (e > 0n) { if (e & 1n) r = r * b % m; b = b * b % m; e >>= 1n; } return r; }, md = (a, m) => ((a % m) + m) % m, inv = (a, m) => pw(md(a, m), m - 2n, m);
  /* 小さな数：23で割ったあまりの世界。2を11回かけると1にもどる */
  const p0 = 23n, q0 = 11n, g0 = 2n, x0 = 7n, Y0 = pw(g0, x0, p0);

  add('esprove', (el, t, api) => {
    let me = 0, guess = 0, k = 4n, e = null, sd = 5, n = 0, ok = 0, u = 0; const view = h('div'), ctl = h('div'), R = rng(77); el.append(h('div', { class: 'row' }, pick([['a', t('honnin')], ['b', t('nise')]], 'a', v => { me = v === 'b' ? 1 : 0; e = null; n = ok = 0; u = 1; ct(); draw(); }).el), ctl, view); const ct = () => ctl.replaceChildren(...(me ? [slider(t('yosou'), 0, 10, 1, guess, v => v, v => { guess = +v; e = null; u = 1; draw(); }).el] : []));
    const make = () => { if (!me) { k = BigInt(1 + Math.floor(R() * 10)); return [pw(g0, k, p0), k]; } const z = BigInt(Math.floor(R() * 11)); return [pw(g0, z, p0) * inv(pw(Y0, BigInt(guess), p0), p0) % p0, z]; }; let cur = make();
    const ask = () => { cur = make(); e = BigInt(Math.floor(R() * 11)); n++; const S = me ? cur[1] : md(cur[1] + e * x0, q0), L = pw(g0, S, p0), M = cur[0] * pw(Y0, e, p0) % p0; cur = [cur[0], S, L, M]; if (L === M) ok++; };
    function draw() {
      const g = svg(480, 190, { 'data-fit': 1, 'aria-label': t('aria') }); [[8, 'n_hito'], [352, 'n_kaku']].forEach(([x, n2], i) => g.append(s('rect', { x, y: 6, width: 120, height: 30, rx: 6, class: i ? 'bxb' : 'bxa' }), txt(x + 60, 26, t(n2), 'm s'))); const row = (y, fr, s1) => { const a = fr ? 340 : 140, b = fr ? 140 : 340; g.append(line(a, y, b, y, fr ? 'lnb' : 'lna', { 'stroke-width': 3 }), path(`M${b} ${y}l${fr ? 9 : -9} -5v10z`, fr ? 'fb' : 'fa'), txt(240, y - 8, s1, 'm s')); }; const on = e !== null; row(66, 0, t('m_r', { n: on ? cur[0] : '？' })); row(102, 1, t('m_e', { n: on ? e : '？' })); row(138, 0, t('m_s', { n: on ? cur[1] : '？' })); if (on) g.append(txt(240, 174, t('kensan', { l: cur[2], m: cur[3] }), 'm b', { style: `fill:var(--${cur[2] === cur[3] ? 'ok' : 'ng'})` }));
      view.replaceChildren(g, h('div', { class: 'row' }, btn(t('ikkai'), () => { u = 1; ask(); draw(); }, 'pri'), btn(t('hyaku'), () => { u = 1; for (let i = 0; i < 100; i++) ask(); draw(); })), h('div', { class: 'read' }, rd(t('seikou'), t('kai', { n, k: ok }), n && ok === n ? 'ok' : n ? 'bad' : '')), msg(t(!on ? (me ? 's0_nise' : 's0') : !me ? 's_honnin' : cur[2] === cur[3] ? 's_atari' : 's_hazure'))); view.dataset.v = [me, n, ok, on ? cur.join('/') : '-'].join(); if (!u) return; if (!me && n >= 1) api.done(0); if (me && n >= 100) api.done(1);
    }
    ct(); draw();
  });

  /* 少し大きな数（約30ビット）。p = 2q + 1、どちらも素数 */
  const P = 2147480327n, Q = (P - 1n) / 2n, G = 4n, hs = s => { let a = 0xcbf29ce484222325n; for (const c of new TextEncoder().encode(s)) { a ^= BigInt(c); a = a * 0x100000001b3n & 0xffffffffffffffffn; } return a % Q; }, sign = (m, x, k) => { const r = pw(G, k, P), e = hs(r + '|' + m); return [e, md(k + e * x, Q)]; }, ver = (m, [e, z], Y) => { const r = pw(G, z, P) * inv(pw(Y, e, P), P) % P; return hs(r + '|' + m) === e; };
  window.CSes = { P, Q, G, pw, sign, ver, hs, inv, md };
  add('esmail', (el, t, api) => {
    const x = 314159265n, Y = pw(G, x, P), Y2 = pw(G, 271828182n, P); let m = t('moto'), sg = sign(m, x, 123456789n), who = 0, u = 0, d = 0; const M0 = m, S0 = sg, view = h('div'), inp = h('input', { type: 'text', value: m, 'aria-label': t('bun'), style: 'width:100%;font:inherit;padding:.5em;border:1px solid var(--line);border-radius:8px;background:var(--bg);color:var(--ink)' }); inp.addEventListener('input', () => { m = inp.value; u = 1; draw(); });
    el.append(h('p', { class: 'lbl' }, t('bun')), inp, h('div', { class: 'row' }, btn(t('naosu'), () => { d = d ? 0 : 1; sg = d ? [S0[0], S0[1] + 1n] : S0; u = 1; draw(); }), btn(t('kagi'), () => { who = 1 - who; u = 1; draw(); }), btn(t('modosu'), () => { m = M0; inp.value = m; sg = S0; who = 0; d = 0; u = 1; draw(); })), view); const seen = new Set();
    function draw() { const ok = ver(m, sg, who ? Y2 : Y); view.replaceChildren(h('div', { class: 'read' }, rd(t('shomei'), `${sg[0]} , ${sg[1]}`), rd(t('koukai'), String(who ? Y2 : Y)), rd(t('kekka'), t(ok ? 'k_ok' : 'k_ng'), ok ? 'ok' : 'bad')), msg(t(ok ? 's_ok' : m !== M0 ? 's_bun' : who ? 's_hito' : 's_kazu'))); view.dataset.v = [m, sg.join('/'), who, ok].join(); if (!u) return; if (m !== M0 && !ok) api.done(0); if (!ok) seen.add(m !== M0 ? 'm' : who ? 'w' : 'k'); if (seen.size === 3) api.done(1); }
    draw();
  });

  add('esreuse', (el, t, api) => {
    const x = 20270101n, R = rng(8), rk = () => BigInt(1 + Math.floor(R() * 2e9)) % Q; let same = 1, step = 0, u = 0, a, b, ka, kb; const view = h('div'), mk = () => { ka = rk(); kb = same ? ka : rk(); a = sign(t('m1'), x, ka); b = sign(t('m2'), x, kb); }; mk(); el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('deta')), pick([['a', t('onaji')], ['b', t('kaeru')]], 'a', v => { same = v === 'a' ? 1 : 0; step = 0; mk(); u = 1; draw(); }).el), view);
    function draw() {
      const ds = md(a[1] - b[1], Q), de = md(a[0] - b[0], Q), xx = ds * inv(de, Q) % Q, hit = pw(G, xx, P) === pw(G, x, P); const tr = (n, v) => h('tr', {}, h('td', {}, n), h('td', { style: 'font-family:var(--mono)' }, String(v[0])), h('td', { style: 'font-family:var(--mono)' }, String(v[1]))); view.replaceChildren(h('table', {}, h('tr', {}, h('th', {}, t('tegami')), h('th', {}, 'e'), h('th', {}, 's')), tr(t('m1'), a), tr(t('m2'), b)), h('div', { class: 'row' }, btn(t(step ? 'hajime' : 'hiku'), () => { u = 1; if (step) mk(); step = 1 - step; draw(); }, 'pri')), h('div', { class: 'read' }, rd(t('waru'), step ? String(xx) : '？'), rd(t('himitsu'), step ? (hit ? String(x) : t('chigau')) : '？', step ? (hit ? 'bad' : 'ok') : '')), msg(t(!step ? 's0' : hit ? 's_bare' : 's_buji'))); view.dataset.v = [same, step, xx, hit].join(); if (!u || !step) return; if (hit) api.done(0); else api.done(1);
    }
    draw();
  });
})();
