/* 技術の紹介「動いているプログラムを、止める」：デバッガ */
(() => {
  const { add, h, s, svg, txt, line, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:5.6em' }, m), hx = v => v.toString(16).toUpperCase().padStart(2, '0');

  /* 本物の x86（32ビット）の命令。 ip, バイト列, 意味 */
  const PROG = [[0, [0xB8, 0, 0, 0, 0], 'i0'], [5, [0xB9, 3, 0, 0, 0], 'i1'], [10, [0x01, 0xC8], 'i2'], [12, [0x49], 'i3'], [13, [0x75, 0xFB], 'i4'], [15, [0xC3], 'i5']];
  add('dgtrap', (el, t, api) => {
    let bp = 10, back = 1, u = 0, S; const view = h('div'), at = a => PROG.find(q => q[0] === a), reset = () => { S = { ip: 0, eax: 0, ecx: 0, cc: true, ph: 'mae', hit: 0, end: 0 }; };
    reset();
    const ex = () => { const a = S.ip; if (a === 0) { S.eax = 0; S.ip = 5; } else if (a === 5) { S.ecx = 3; S.ip = 10; } else if (a === 10) { S.eax += S.ecx; S.ip = 12; } else if (a === 12) { S.ecx--; S.ip = 13; } else if (a === 13) S.ip = S.ecx ? 10 : 15; else { S.end = 1; } };
    const nx = () => {
      if (S.ph === 'mae' || S.ph === 'tsugi') { while (!S.end) { if (S.ip === bp && S.cc) { S.ip = bp + 1; S.hit++; S.ph = 'wana'; return; } ex(); } S.ph = 'owari'; }
      else if (S.ph === 'wana') { S.cc = false; S.ip = bp; S.ph = 'modosu'; } else if (S.ph === 'modosu') { ex(); S.ph = 'ippo'; if (S.end) S.ph = 'owari'; } else if (S.ph === 'ippo') { S.cc = !!back; S.ph = 'tsugi'; }
    };
    el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('doko')), pick([[10, t('i2')], [12, t('i3')], [15, t('i5')]], 10, v => { bp = +v; reset(); u = 1; draw(); }).el), h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('ato')), pick([['1', t('oku')], ['0', t('okanai')]], '1', v => { back = +v; reset(); u = 1; draw(); }).el), view);
    function draw() {
      const g = svg(480, 214, { 'data-fit': 1, 'aria-label': t('aria') }); PROG.forEach(([a, B, k], i) => { const y = 8 + i * 34, now = !S.end && S.ip >= a && S.ip < a + B.length && S.ph !== 'mae'; g.append(s('rect', { x: 26, y, width: 448, height: 30, rx: 5, class: now ? 'bxa' : 'bx' }), txt(12, y + 20, now ? '▶' : '', 'm ac'), txt(38, y + 20, a, 's mono')); B.forEach((b, j) => { const c = a === bp && !j && S.cc; g.append(s('rect', { x: 66 + j * 30, y: y + 4, width: 27, height: 22, rx: 3, class: c ? 'fr' : 'fs', opacity: c ? .75 : .22 }), txt(79.5 + j * 30, y + 20, hx(c ? 0xCC : b), 'm s mono')); }); g.append(txt(232, y + 20, t(k), 's')); });
      const nk = S.ph === 'owari' ? null : 'b_' + S.ph;
      view.replaceChildren(g, h('div', { class: 'row' }, ...(nk ? [btn(t(nk), () => { u = 1; nx(); draw(); }, 'pri')] : []), btn(t('saisho'), () => { reset(); u = 1; draw(); })), h('div', { class: 'read' }, rd('eax', S.eax), rd('ecx', S.ecx), rd(t('tomatta'), t('kai', { n: S.hit }))), msg(t('s_' + S.ph, { n: S.hit }))); view.dataset.v = [bp, back, S.ph, S.ip, S.eax, S.ecx, S.hit].join(); if (!u) return; if (S.hit >= 3 && back) api.done(0); if (!back && S.ph === 'owari' && bp !== 15 && S.hit === 1) api.done(1);
    }
    draw();
  });

  /* 2. だれが書きかえた？ 1000歩のうち617歩目で、となりの箱へはみ出す */
  const BADT = 617, WR = (() => { const r = rng(19); return Array.from({ length: 1001 }, (_, i) => i === BADT ? [6, 0] : [Math.floor(r() * 6), 40 + Math.floor(r() * 60)]); })();
  add('dgwatch', (el, t, api) => {
    let k = 0, u = 0, n = 0, w = 0; const view = h('div'), look = new Set(); const sl = slider(t('hoshu'), 0, 1000, 1, 0, v => t('ho', { n: v }), v => { k = +v; w = 0; draw(); }); el.append(sl.el, h('div', { class: 'row' }, btn(t('nozoku'), () => { look.add(k); n++; u = 1; w = 0; draw(1); }), btn(t('miharu'), () => { sl.set(BADT); k = BADT; w = 1; u = 1; draw(1); })), view);
    let show = 0; function draw(o) {
      show = o || 0; const M = [0, 0, 0, 0, 0, 0, 480, 7]; for (let i = 1; i <= k; i++) M[WR[i][0]] = WR[i][1]; const g = svg(480, 112, { 'data-fit': 1, 'aria-label': t('aria') }); M.forEach((v, i) => { const x = 10 + i * 58, b = i === 6, hit = show && k && WR[k][0] === i; g.append(s('rect', { x, y: 30, width: 54, height: 40, rx: 5, class: hit ? 'bxr' : b ? 'bxa' : 'bx' }), txt(x + 27, 56, show ? v : '？', 'm b'), txt(x + 27, 90, b ? t('goukei') : i === 7 ? t('hoka') : t('ten', { n: i + 1 }), 'm s')); }); g.append(txt(10, 18, t('naka'), 's'));
      const bad = k >= BADT, L = [...look].sort((a, b) => a - b), lo = Math.max(0, ...L.filter(q => q < BADT)), hi = Math.min(1000, ...L.filter(q => q >= BADT)); view.replaceChildren(g, h('div', { class: 'read' }, rd(t('nozoita'), t('kai', { n })), rd(t('hani'), look.size ? t('haba', { a: lo, b: hi }) : '—')), msg(t(!show ? 's_mada' : w ? 's_mihari' : bad ? 's_kowareta' : 's_buji', { n: k }))); view.dataset.v = [k, n, lo, hi, w].join(); if (!u) return; if (n >= 3 && n <= 14 && hi - lo <= 1) api.done(0); if (w) api.done(1);
    }
    draw();
  });

  /* 3. 記録して、もどる */
  add('dgback', (el, t, api) => {
    let rec = 0, iv = 0, u = 0, runs = [], sd = 0, same = 0; const POS = 8765, view = h('div'), IV = [0, 5000, 1000, 500, 100, 20]; el.append(h('div', { class: 'row' }, pick([['0', t('nashi')], ['1', t('ari')]], '0', v => { rec = +v; runs = []; u = 1; draw(); }).el, btn(t('hashiru'), () => { u = 1; if (rec) runs.push([1, 7213]); else { const r = rng(26900 + sd++ * 77); const f = r() < .25; runs.push([f ? 1 : 0, f ? 3000 + Math.floor(r() * 6500) : 10000]); } draw(); })), slider(t('utsushi'), 0, 5, 1, 0, v => +v ? t('goto', { n: IV[v] }) : t('toranai'), v => { iv = IV[+v]; u = 1; draw(); }).el, view);
    function draw() {
      const R = runs.slice(-6), g = svg(480, 190, { 'data-fit': 1, 'aria-label': t('aria') }), X = v => 40 + v / 10000 * 424; for (let i = 0; i < 6; i++) { const y = 12 + i * 18, q = R[i]; g.append(txt(6, y + 10, i + 1 + Math.max(0, runs.length - 6), 's'), s('rect', { x: X(0), y, width: 424, height: 12, class: 'fs', opacity: .12 })); if (q) g.append(s('rect', { x: X(0), y, width: X(q[1]) - X(0), height: 12, class: q[0] ? 'fr' : 'fg', opacity: .6 })); }
      const cost = iv ? (POS - 1) % iv || iv : POS - 1, n = iv ? Math.floor(10000 / iv) : 0, st = POS - 1 - cost; g.append(line(X(0), 158, X(10000), 158, 'ln')); for (let i = 1; i <= n; i++) if (n <= 100 || i % 5 === 0) g.append(line(X(i * iv), 152, X(i * iv), 164, 'lnb')); g.append(s('rect', { x: X(st), y: 154, width: Math.max(1.5, X(POS) - X(st)), height: 8, class: 'fa' }), txt(X(POS), 144, t('koko'), 'm s'), txt(X(0), 184, t('hajime'), 's'), txt(X(10000), 184, t('ho', { n: 10000 }), 'e s'));
      const F = runs.filter(q => q[0]).length; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('shippai'), t('bun', { a: F, b: runs.length })), rd(t('modoru'), t('ho', { n: cost }), cost <= 100 ? 'ok' : ''), rd(t('mai'), t('maisu', { n }), n > 200 ? 'bad' : '')), msg(t(rec ? 's_ari' : runs.length ? 's_nashi' : 's_mada'))); view.dataset.v = [rec, runs.length, F, iv, cost, n].join(); if (!u) return; if (rec && runs.length >= 3) api.done(0); if (cost <= 100 && n <= 200) api.done(1);
    }
    draw();
  });
})();
