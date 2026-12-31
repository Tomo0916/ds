/* 技術の紹介「メール」 */
(() => {
  const { add, h, s, svg, txt, line, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = (m, c) => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, c ? h('b', { class: c }, m) : m);

  add('twofroms', (el, t, api) => {
    const D = ['me', 'bank']; let ev = 'me', hd = 'me', seen = {}; const A = { me: 'taro@example.com', bank: 'info@aoba-bank.example' }, view = h('div'), row = (k, cur, f) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, t(k)), pick(D.map(d => [d, t('d_' + d)]), cur, f).el); el.append(row('ev', ev, v => { ev = v; draw(1); }), row('hd', hd, v => { hd = v; draw(1); }), view);
    function draw(u) {
      const S = [['c', `MAIL FROM:<${A[ev]}>`], ['s', '250 OK'], ['c', 'RCPT TO:<hana@example.net>'], ['s', '250 OK'], ['c', 'DATA'], ['s', '354 …'], ['c', `From: ${hd === 'bank' ? t('bname') : t('mname')} <${A[hd]}>`], ['c', `Subject: ${t('sub')}`], ['c', '.'], ['s', '250 OK']], g = svg(480, 96, { 'data-fit': 1, 'aria-label': t('aria', { n: t('d_' + hd) }) }); g.append(s('rect', { x: 4, y: 4, width: 472, height: 86, rx: 10, class: 'bx' }), s('circle', { cx: 42, cy: 46, r: 20, class: hd === 'bank' ? 'fb' : 'fg' }), txt(76, 38, hd === 'bank' ? t('bname') : t('mname'), 'b'), txt(76, 58, A[hd], 's'), txt(76, 80, t('sub'), 's'));
      view.replaceChildren(h('pre', { style: 'white-space:pre-wrap;font-size:.86em' }, S.map(([w, x]) => t('w_' + w) + ' ' + x).join('\n')), h('p', { class: 'lbl' }, t('scr')), g, msg(t(hd === 'bank' ? 's1' : ev === 'bank' ? 's2' : 's0'), hd === 'bank' ? 'ng' : '')); if (!u) return; if (hd === 'bank' && ev === 'me') api.done(0);
    }
    draw();
  });

  const hash = str => { let x = 0x811c9dc5; for (const c of new TextEncoder().encode(str)) { x ^= c; x = Math.imul(x, 0x01000193) >>> 0; } return x; }, pw = (b, e, m) => { let r = 1n; b = BigInt(b) % BigInt(m); for (e = BigInt(e); e; e >>= 1n) { if (e & 1n) r = r * b % BigInt(m); b = b * b % BigInt(m); } return Number(r); };
  add('dkimsig', (el, t, api) => {
    /* 見やすさのための、小さなRSA */
    const p = 7919, q = 7907, n = p * q, e = 17, phi = BigInt((p - 1) * (q - 1)); let d = 0n; for (let k = 1n; ; k++) if ((phi * k + 1n) % 17n === 0n) { d = (phi * k + 1n) / 17n; break; } const orig = t('body').replace(/\\n/g, '\n'), sig = pw(hash(orig) % n, d, n); let m = '0', seen = {}; const view = h('div'); el.append(h('div', { class: 'row' }, pick(['0', '1', '2', '3'].map(k => [k, t('m' + k)]), m, v => { m = v; draw(1); }).el), view);
    function draw(u) {
      const body = m === '1' ? orig.replace(t('from1'), t('to1')) : m === '2' ? orig + '\n' + t('foot') : orig, sg = m === '3' ? (sig + 12345) % n : sig, H = hash(body) % n, back = pw(sg, e, n), ok = H === back; view.replaceChildren(h('pre', { style: 'white-space:pre-wrap;min-height:6em' }, body), h('div', { class: 'read' }, rd(t('h1'), H), rd(t('h2'), back, ok ? 'ok' : 'ng')), h('p', { class: 'lbl' }, t('sg', { n: sg })), msg(t('s' + m), ok ? 'ok' : 'ng')); if (!u) return; if (m === '1') api.done(0); if (m === '2') api.done(1);
    }
    draw();
  });

  add('dmarccheck', (el, t, api) => {
    /* spf:[調べた名前, 合格], dkim:[名前, 合格] */
    const B = 'aoba-bank.example', C = { real: { f: B, spf: [B, 1], dk: [B, 1] }, fwd: { f: B, spf: [B, 0], dk: [B, 1] }, fake: { f: B, spf: ['warui.example', 1], dk: ['—', 0] }, svc: { f: B, spf: ['haishin.example', 1], dk: [B, 1] }, look: { f: 'aoba-bannk.example', spf: ['aoba-bannk.example', 1], dk: ['aoba-bannk.example', 1] } }; let k = 'real', p = 'none'; const view = h('div'); el.append(h('div', { class: 'row' }, pick(Object.keys(C).map(c => [c, t('c_' + c)]), k, v => { k = v; draw(1); }).el), h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('pol')), pick(['none', 'quar', 'rej'].map(c => [c, t('p_' + c)]), p, v => { p = v; draw(1); }).el), view);
    function draw(u) {
      const c = C[k], a1 = c.spf[1] && c.spf[0] === c.f, a2 = c.dk[1] && c.dk[0] === c.f, ok = a1 || a2, out = ok || p === 'none' ? 'in' : p === 'quar' ? 'sp' : 'no', g = svg(480, 190, { 'data-fit': 1, 'aria-label': t('aria', { r: t('o_' + out) }) }); g.append(txt(10, 18, t('hf'), 's'), txt(150, 18, c.f, 'b s')); [['SPF', c.spf, a1], ['DKIM', c.dk, a2]].forEach(([nm, [dm, q], al], i) => { const y = 34 + i * 48; g.append(s('rect', { x: 6, y, width: 468, height: 40, rx: 8, class: al ? 'bxg' : 'bx' }), txt(18, y + 25, nm, 'b'), txt(84, y + 25, dm, 's'), txt(262, y + 25, t(q ? 'ps' : 'fl'), 's ' + (q ? 'g' : 'r')), txt(462, y + 25, t(!q ? 'na' : al ? 'al' : 'nal'), 'e s ' + (al ? 'g' : 'r'))); }); g.append(s('rect', { x: 100, y: 140, width: 280, height: 40, rx: 10, class: out === 'in' ? 'bxa' : 'bxk' }), txt(240, 165, t('o_' + out), 'm b'));
      const danger = (k === 'fake' || k === 'look') && out === 'in'; view.replaceChildren(g, h('div', { class: 'read' }, rd('DMARC', t(ok ? 'ps' : 'fl'), ok ? 'ok' : 'ng')), msg(t(k === 'fake' && out !== 'in' ? 's_fake2' : 's_' + k), danger ? 'ng' : 'ok')); if (!u) return; if (k === 'fake' && out !== 'in') api.done(0); if (k === 'look') api.done(1);
    }
    draw();
  });
})();
