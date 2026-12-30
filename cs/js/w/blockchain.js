/* 技術の紹介「ブロックチェーン」。SHA-256 を本当に計算して番号を探す */
(() => {
  const { add, h, btn, slider } = window.CS;
  const K = [], H0 = []; for (let n = 2; K.length < 64; n++) { let p = true; for (let i = 2; i * i <= n; i++) if (n % i === 0) p = false; if (p) { const f = x => ((x - Math.floor(x)) * 4294967296) >>> 0; if (H0.length < 8) H0.push(f(Math.sqrt(n))); K.push(f(Math.cbrt(n))); } }
  const enc = new TextEncoder(), W = new Uint32Array(64);
  function sha256(str) {
    const m = enc.encode(str), n = m.length, L = ((n + 8) >> 6) + 1, w = new Uint32Array(L * 16); for (let i = 0; i < n; i++) w[i >> 2] |= m[i] << (24 - (i % 4) * 8); w[n >> 2] |= 0x80 << (24 - (n % 4) * 8); w[L * 16 - 1] = n * 8; const S = H0.slice();
    for (let b = 0; b < L; b++) {
      for (let i = 0; i < 16; i++) W[i] = w[b * 16 + i]; for (let i = 16; i < 64; i++) { const x = W[i - 15], y = W[i - 2]; W[i] = W[i - 16] + W[i - 7] + ((x >>> 7 | x << 25) ^ (x >>> 18 | x << 14) ^ x >>> 3) + ((y >>> 17 | y << 15) ^ (y >>> 19 | y << 13) ^ y >>> 10); }
      let [a, B, c, d, e, f, g, q] = S; for (let i = 0; i < 64; i++) { const t1 = (q + ((e >>> 6 | e << 26) ^ (e >>> 11 | e << 21) ^ (e >>> 25 | e << 7)) + ((e & f) ^ (~e & g)) + K[i] + W[i]) | 0, t2 = (((a >>> 2 | a << 30) ^ (a >>> 13 | a << 19) ^ (a >>> 22 | a << 10)) + ((a & B) ^ (a & c) ^ (B & c))) | 0; q = g; g = f; f = e; e = (d + t1) | 0; d = c; c = B; B = a; a = (t1 + t2) | 0; }
      [a, B, c, d, e, f, g, q].forEach((v, i) => { S[i] = (S[i] + v) >>> 0; });
    }
    return S.map(v => v.toString(16).padStart(8, '0')).join('');
  }
  window.CS.sha256 = sha256;
  add('chain', (el, t, api) => {
    const N = 4; let D = [1, 2, 3, 4].map(i => t('d' + i)), nc = [0, 0, 0, 0], dif = 3, tries = 0, last = null, busy = false, edited = false, broke = false; const Z = '0'.repeat(64), hs = [];
    const val = i => sha256(`${i + 1}|${i ? hs[i - 1] : Z}|${D[i]}|${nc[i]}`), calc = (a = 0) => { for (let i = a; i < N; i++) hs[i] = val(i); }, ok = i => hs[i].startsWith('0'.repeat(dif));
    const info = h('p', { class: 'read' }), msg = h('p', { class: 'msg', 'aria-live': 'polite' }), wrap = h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(122px,1fr));gap:10px;margin:12px 0' });
    const cards = D.map((_, i) => { const inp = h('input', { type: 'text', maxlength: 20, value: D[i], 'aria-label': `${t('bn', { n: i + 1 })} ${t('data')}`, oninput: () => { if (busy) return; D[i] = inp.value; calc(i); if (i < N - 1 && !ok(i)) { broke = true; api.done(0); } draw(); } }), pv = h('code'), nn = h('code'), hh = h('code'), b = btn(t('mine'), () => go([i]), 'sm'), r = (k, e) => h('div', { style: 'margin-top:6px;font-size:14px' }, h('div', { class: 'lbl', style: 'margin:0' }, t(k)), e); return { inp, pv, nn, hh, b, el: h('div', { style: 'border:2px solid;border-radius:12px;padding:10px;min-width:0' }, h('b', {}, t('bn', { n: i + 1 })), r('prev', pv), r('data', inp), r('nonce', nn), r('hash', hh), h('div', { style: 'margin-top:10px' }, b)) }; });
    const ba = btn(t('all'), () => go(null), 'primary'), sl = slider(t('dif'), 1, 4, 1, dif, v => String(v), v => { if (busy) return; dif = v; draw(); });
    function go(L) {
      if (busy) return; const list = L || [0, 1, 2, 3]; let q = 0, n = 0, c = 0; busy = true; draw();
      (function part() {
        const t0 = performance.now(); while (performance.now() - t0 < 30) { if (q >= list.length) { busy = false; draw(); if ([0, 1, 2, 3].every(ok)) { if (broke) api.done(1); if (dif === 4) api.done(2); } return; } const i = list[q]; if (n === 0) { calc(i); if (!L && ok(i)) { q++; continue; } c = 0; } nc[i] = n++; hs[i] = val(i); c++; tries++; if (ok(i)) { last = c; calc(i + 1); q++; n = 0; } }
        draw(); setTimeout(part, 0);
      })();
    }
    function draw() {
      const bad = [0, 1, 2, 3].filter(i => !ok(i)); cards.forEach((c, i) => { const g = ok(i), z = i ? hs[i - 1] : Z, sh = x => x.slice(0, 9) + '…'; c.pv.textContent = sh(z); c.nn.textContent = nc[i].toLocaleString('en'); c.hh.textContent = sh(hs[i]); c.hh.style.color = g ? 'var(--ok)' : 'var(--ng)'; c.el.style.borderColor = g ? 'var(--ok)' : 'var(--ng)'; c.el.style.background = g ? 'var(--okbg)' : 'var(--ngbg)'; c.b.disabled = busy; c.inp.readOnly = busy; });
      ba.disabled = busy || !bad.length; info.replaceChildren(h('span', {}, t('tries'), h('b', {}, tries.toLocaleString('en'))), h('span', {}, t('last'), h('b', {}, last === null ? '—' : last.toLocaleString('en')))); const s = bad.length ? t('bad', { l: bad.map(i => t('bn', { n: i + 1 })).join('、') }) : t('good'); msg.className = 'msg ' + (busy ? '' : bad.length ? 'ng' : 'ok'); msg.textContent = busy ? t('wait') : s; wrap.setAttribute('aria-label', t('aria', { s }));
    }
    /* はじめは、正しくつながった状態にしておく */
    for (let i = 0; i < N; i++) { while (true) { hs[i] = val(i); if (ok(i)) break; nc[i]++; } } wrap.setAttribute('role', 'group'); cards.forEach(c => wrap.append(c.el)); el.append(sl.el, wrap, h('div', { class: 'row' }, ba), msg, info); draw();
  });
})();

/* 追いつけるか、競争する */
(() => {
  const { add, h, s, svg, txt, line, path, pick, slider, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, m);
  add('chase', (el, t, api) => {
    let q = .1, z = 6, sd = 1; const view = h('div'), seen = {}, th = (q, z) => { if (q >= .5) return 1; const l = z * q / (1 - q); let o = 1, f = Math.exp(-l); for (let k = 0; k <= z; k++) { if (k) f *= l / k; o -= f * (1 - (q / (1 - q)) ** (z - k)); } return Math.max(0, o); };
    el.append(slider(t('q'), 5, 60, 5, 10, v => v + '%', v => { q = v / 100; draw(); }).el, slider(t('z'), 1, 10, 1, z, v => t('zk', { n: v }), v => { z = v; draw(); }).el, h('div', { class: 'row' }, btn(t('again'), () => { sd++; draw(); }, 'sm')), view);
    function draw() {
      const r = rng(sd * 97 + 3), S = svg(720, 210, { 'aria-label': t('aria') }), X = i => 40 + i * 6.7, Y = v => 30 + Math.max(0, Math.min(24, v)) * 7; let win = 0; [0, 5, 10, 15, 20].forEach(v => S.append(line(40, Y(v), 716, Y(v), v ? 'lns' : 'ln'), txt(34, Y(v) + 5, v, 'e s mono')));
      for (let g = 0; g < 200; g++) { let a = 0, hn = 0; while (hn < z) r() < q ? a++ : hn++; let d = z - a; const P = [[0, Math.max(0, d)]]; let i = 0; while (d > 0 && i < 100 && d < 40) { d += r() < q ? -1 : 1; P.push([++i, d]); } if (d <= 0) win++; if (g < 40) { const p = path('M' + P.map(([x, y]) => `${X(x)},${Y(y)}`).join('L'), 'ln ' + (d <= 0 ? 'lnr' : 'lnb')); p.style.opacity = d <= 0 ? .8 : .35; p.style.strokeWidth = 1.6; S.append(p); if (d <= 0) S.append(s('circle', { cx: X(i), cy: Y(0), r: 4, style: 'fill:var(--ng)' })); } }
      S.append(txt(40, 18, t('ay'), 's'), txt(716, 206, t('ax'), 'e s')); const p = th(q, z) * 100; if (q === .1 && z >= 6) seen.a = 1; if (q <= .1 && p < .1) api.done(0); if (q >= .55) api.done(1); view.replaceChildren(h('div', { class: 'read' }, rd(t('win'), t('of', { n: win }), win > 10 ? 'ng' : 'ok'), rd(t('th'), p < .01 ? t('tiny') : p.toFixed(p < 1 ? 2 : 1) + '%', p > 1 ? 'ng' : 'ok')), S, msg(t(q > .5 ? 's2' : q === .5 ? 's3' : p < 1 ? 's0' : 's1')));
    }
    draw();
  });
})();
