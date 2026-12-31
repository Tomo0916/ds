/* 講座：部品どうしは、どうやって話すのか */
(() => {
  const { h, s, svg, txt, line, path, btn, slider, pick, rng, box } = window.CS;
  const read = (a, b) => h('div', { class: 'read' }, h('span', {}, a), h('b', {}, b));
  const gs = R => Math.sqrt(-2 * Math.log(1 - R())) * Math.cos(6.2832 * R());

  /* 1. 時計のずれた2人 */
  window.CS.add('uartread', (el, t, api) => {
    let e = 0, ch = 75, broke = false; const view = h('div'), W = 42;
    function draw(u) {
      const b = [...Array(8)].map((_, i) => ch >> i & 1), f = [1, 0, ...b, 1], v = svg(480, 156, { 'aria-label': t('aria'), 'data-fit': 1 }), X = k => 10 + k * W, Y = q => q ? 34 : 74; let d = `M${X(0)} ${Y(1)}`;
      f.forEach((q, i) => { d += `L${X(i)} ${Y(q)}L${X(i + 1)} ${Y(q)}`; v.append(line(X(i), 24, X(i), 84, 'lns dash'), txt(X(i + .5), 16, i === 1 ? t('hajimari') : i === 10 ? t('owari') : i ? q : '', 'm s')); }); v.append(path(d, 'lnb'));
      const at = [...Array(9)].map((_, i) => 1 + (i + 1.5) * (1 + e / 100)), got = at.map(x => { const k = Math.floor(x); return k > 10 ? 1 : f[k]; }), g = got.slice(0, 8).reduce((a, q, i) => a + (q << i), 0);
      at.forEach((x, i) => { if (X(x) > 476) return; const ok = Math.floor(x) === i + 2; v.append(line(X(x), 30, X(x), 104, ok ? 'lng' : 'lna'), txt(X(x), 118, i < 8 ? got[i] : '', 'm b')); }); v.append(txt(10, 146, t('miru'), 's'));
      const same = g === ch, last = Math.abs(at[8] - 10.5) < .5; if (!same) broke = true;
      view.replaceChildren(v, h('div', { class: 'reads' }, read(t('okuru'), String.fromCharCode(ch)), read(t('yomu'), g > 32 && g < 127 ? String.fromCharCode(g) : '?')), h('p', { class: 'msg' }, same && last ? (e ? t('s_ok2') : t('s_ok')) : same ? t('s_luck') : t('s_ng')));
      if (u) { if (!same) api.done(0); if (broke && same && last && Math.abs(e) >= 3) api.done(1); }
    }
    el.append(pick([['75', 'K'], ['79', 'O'], ['85', 'U']], '75', v => { ch = +v; draw(1); }).el, slider(t('zure'), -15, 15, 1, 0, v => (v > 0 ? '+' : '') + v + '%', v => { e = v; draw(1); }).el, view); draw();
  });

  /* 2. 2本の線に、みんなでつながる */
  window.CS.add('i2ctalk', (el, t, api) => {
    const DEV = [['d0', 0x3C], ['d1', 0x48], ['d2', 0x53], ['d3', 0x68]]; let ad = 0x3C, k = 0; const view = h('div');
    function draw(u) {
      const b = [...ad.toString(2).padStart(7, '0')], v = svg(480, 268, { 'aria-label': t('aria'), 'data-fit': 1 }), hit = DEV.find(d => d[1] === ad), alive = d => { const q = d[1].toString(2).padStart(7, '0'); for (let i = 0; i < Math.min(k, 7); i++) if (q[i] !== b[i]) return false; return true; };
      v.append(line(20, 26, 464, 26, 'lnb'), line(20, 42, 464, 42, 'ln'), txt(464, 18, t('sda'), 'e s'), txt(464, 58, t('scl'), 'e s'));
      DEV.forEach((d, i) => { const x = 14 + i * 116, on = alive(d), an = k >= 8 && d === hit; v.append(line(x + 40, 26, x + 40, 70, 'lnb'), line(x + 60, 42, x + 60, 70, 'ln')); const g = s('g', { opacity: on ? 1 : .35 }); g.append(box(x, 70, 104, 58, '', an ? 'bx bxg' : on ? 'bx bxb' : 'bx bxs'), txt(x + 52, 94, t(d[0]), 'm s'), txt(x + 52, 116, d[1].toString(2).padStart(7, '0'), 'm s mono')); v.append(g); });
      const X = i => 60 + i * 40, sd = [...b, hit ? '0' : '1'], Y = q => +q ? 172 : 200; let a = `M20 172L40 172L48 200L${X(0)} 200`, c = `M20 224L${X(0)} 224L${X(0)} 250`;
      for (let i = 0; i < k; i++) { a += `L${X(i)} ${Y(sd[i])}L${X(i + 1)} ${Y(sd[i])}`; c += `L${X(i) + 12} 250L${X(i) + 12} 224L${X(i) + 28} 224L${X(i) + 28} 250L${X(i + 1)} 250`; v.append(txt(X(i) + 20, 162, i < 7 ? sd[i] : t('hen'), 'm s b')); }
      v.append(path(a, 'lnb'), path(c, 'ln'), txt(16, 162, t('hajimaru'), 's'));
      const n = DEV.filter(alive).length;
      view.replaceChildren(v, h('p', { class: 'msg' }, k === 0 ? t('s0') : k < 8 ? t('s_go', { n }) : hit ? t('s_ack', { a: t(hit[0]) }) : t('s_nak')));
      if (u && k >= 8) api.done(hit ? 0 : 1);
    }
    el.append(pick([[0x3C, t('d0')], [0x48, t('d1')], [0x68, t('d3')], [0x50, t('inai')]], 0x3C, v => { ad = +v; k = 0; draw(); }).el, h('div', { class: 'row' }, btn(t('tsugi'), () => { if (k < 8) k++; draw(1); }, 'main'), btn(t('modoru'), () => { k = 0; draw(); })), view); draw();
  });

  /* 3. 同時に話し始めたら */
  window.CS.add('wirearb', (el, t, api) => {
    let a = 0x53, b = 0x48; const view = h('div');
    function draw(u) {
      const B = n => [...n.toString(2).padStart(7, '0')].map(Number), A = [B(a), B(b)], out = [-1, -1], L = []; for (let i = 0; i < 7; i++) { const w = A.map((q, j) => out[j] >= 0 ? 1 : q[i]), l = w[0] & w[1]; L.push(l); A.forEach((q, j) => { if (out[j] < 0 && q[i] && !l) out[j] = i; }); }
      const v = svg(480, 190, { 'aria-label': t('aria'), 'data-fit': 1 }), X = i => 110 + i * 50; const row = (bits, y, cls, name, st) => { v.append(txt(100, y + 20, name, 'e s')); let d = `M${X(0)} ${bits[0] ? y : y + 28}`; bits.forEach((q, i) => { const yy = q ? y : y + 28; d += `L${X(i)} ${yy}L${X(i + 1)} ${yy}`; v.append(txt(X(i) + 25, y + 18, q, 'm s' + (st >= 0 && i > st ? '' : ' b'), st >= 0 && i > st ? { opacity: .35 } : {})); }); v.append(path(d, cls)); if (st >= 0) v.append(s('rect', { x: X(st), y: y - 6, width: 50, height: 40, rx: 4, fill: 'none', class: 'lnr' }), txt(X(st) + 25, y + 48, t('makeru'), 'm s')); };
      row(A[0], 14, 'lna', t('kikai1'), out[0]); row(A[1], 76, 'lnb', t('kikai2'), out[1]); row(L, 146, 'ln', t('sen'), -1);
      view.replaceChildren(v, h('p', { class: 'msg' }, a === b ? t('s_same') : t('s_win', { a: t(out[0] < 0 ? 'kikai1' : 'kikai2'), n: Math.max(...out) + 1 })));
      if (u) { if (a !== b && out[0] < 0) api.done(0); if (Math.max(...out) === 6) api.done(1); }
    }
    el.append(slider(t('kikai1'), 0, 127, 1, a, v => v, v => { a = v; draw(1); }).el, slider(t('kikai2'), 0, 127, 1, b, v => v, v => { b = v; draw(1); }).el, view); draw();
  });

  /* 4. 8本そろえて送る */
  window.CS.add('skewbus', (el, t, api) => {
    let f = 1, mm = 60, broke = false; const F = [.1, .2, .3, .5, .7, 1, 1.5, 2, 3, 4], view = h('div'), R = rng(6), K = [.1, 1, .35, .7, 0, .55, .85, .25], BT = [...Array(8)].map(() => [...Array(24)].map(() => R() < .5 ? 1 : 0)); let i0 = 2;
    function draw(u) {
      f = F[i0]; const T = 1 / f, dl = K.map(k => k * mm / 150), n = 4, v = svg(480, 292, { 'aria-label': t('aria'), 'data-fit': 1 }), sc = 440 / (n * T), X = q => 24 + q * sc; let bad = 0;
      for (let i = 0; i < 8; i++) { const y = 26 + i * 31; let d = ''; for (let j = -8; j <= n; j++) { const a = Math.max(0, j * T + dl[i]), b = Math.min(n * T, (j + 1) * T + dl[i]); if (b <= 0 || a >= n * T) continue; const q = BT[i][j + 10], yy = q ? y : y + 20; d += `${d ? 'L' : 'M'}${X(a).toFixed(1)} ${yy}L${X(b).toFixed(1)} ${yy}`; } v.append(path(d, 'lnb'), txt(18, y + 15, i + 1, 'e s')); for (let j = 0; j < n; j++) { const k = Math.floor(((j + .5) * T - dl[i]) / T), g = BT[i][k + 10], ok = k === j; if (!ok) bad++; v.append(s('circle', { cx: X((j + .5) * T), cy: g ? y : y + 20, r: 4.5, class: ok ? 'fg' : 'fa' })); } }
      for (let j = 0; j < n; j++) v.append(line(X((j + .5) * T), 14, X((j + .5) * T), 276, 'lns dash')); if (bad) broke = true;
      view.replaceChildren(v, h('div', { class: 'reads' }, read(t('ma'), t('ns', { n: T.toFixed(2) })), read(t('okure'), t('ns', { n: (mm / 150).toFixed(2) }))), h('p', { class: 'msg' }, bad ? t('s_ng') : t('s_ok')));
      if (u) { if (bad) api.done(0); if (!bad && f >= 3) api.done(1); }
    }
    el.append(slider(t('hayasa'), 0, 9, 1, i0, v => t('kai', { n: F[v] >= 1 ? F[v] * 10 : F[v] * 10 }), v => { i0 = v; draw(1); }).el, slider(t('sa'), 0, 150, 5, mm, v => t('mm', { n: v }), v => { mm = v; draw(1); }).el, view); draw();
  });

  /* 5. 2本の差で送る */
  window.CS.add('diffpair', (el, t, api) => {
    let z = .3, m = '1'; const view = h('div'), B = [1, 0, 1, 1, 0, 0, 1, 0, 1, 0, 0, 1];
    function draw(u) {
      const R = rng(11), N = 240, nz = [], own = [[], []]; let q = 0; for (let i = 0; i < N; i++) { q = .9 * q + gs(R) * .43; nz.push(q); own[0].push(gs(R) * .03); own[1].push(gs(R) * .03); }
      const v = svg(480, 216, { 'aria-label': t('aria'), 'data-fit': 1 }), X = i => 16 + i / N * 448, bit = i => B[Math.floor(i / 20)], p = [...Array(N)].map((_, i) => (bit(i) ? .5 : -.5) + nz[i] * z * 1.6 + own[0][i]), g = [...Array(N)].map((_, i) => (bit(i) ? -.5 : .5) + nz[i] * z * 1.6 + own[1][i]);
      const plot = (a, y, k, c) => { let d = ''; a.forEach((x, i) => { d += `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${(y - Math.max(-2.2, Math.min(2.2, x)) * k).toFixed(1)}`; }); v.append(path(d, c)); };
      plot(p, 54, 20, 'lna'); if (m === '2') plot(g, 54, 20, 'lnb'); v.append(txt(16, 12, t('sen'), 's')); const r = m === '2' ? p.map((x, i) => (x - g[i]) / 2) : p; v.append(line(16, 146, 464, 146, 'lns dash'), txt(16, 112, t('uke'), 's')); plot(r, 146, 20, 'ln'); let bad = 0;
      B.forEach((b, i) => { const x = r[i * 20 + 10] > 0 ? 1 : 0, ok = x === b; if (!ok) bad++; v.append(s('circle', { cx: X(i * 20 + 10), cy: 200, r: 10, class: ok ? 'fg' : 'fa', opacity: .35 }), txt(X(i * 20 + 10), 205, x, 'm s b')); });
      view.replaceChildren(v, h('div', { class: 'reads' }, read(t('machi'), t('ko', { n: bad }))), h('p', { class: 'msg' }, bad ? t('s_ng') : m === '2' ? t('s_two') : t('s_one')));
      if (u) { if (m === '1' && bad) api.done(0); if (m === '2' && z >= .8 && !bad) api.done(1); }
    }
    el.append(pick([['1', t('ippon')], ['2', t('nihon')]], '1', v => { m = v; draw(1); }).el, slider(t('zatsu'), 0, 1, .05, z, v => Math.round(v * 100) + '%', v => { z = v; draw(1); }).el, view); draw();
  });
})();
