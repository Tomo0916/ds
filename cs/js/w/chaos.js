/* 講座「式は同じなのに、先が読めない」（カオスとフラクタル） */
(() => {
  const { add, h, s, svg, txt, line, path, slider, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, m);
  const f = (r, x) => r * x * (1 - x);
  /* 十分たったあとの、くり返しの長さ。64までになければ0 */
  const per = r => { let x = .3; for (let i = 0; i < 6000; i++) x = f(r, x); const o = x; for (let p = 1; p <= 64; p++) { x = f(r, x); if (Math.abs(x - o) < 1e-6) return p; } return 0; };

  add('chpop', (el, t, api) => {
    let r = 2.6; const view = h('div'); el.append(slider(t('fue'), 2.5, 4, .01, r, v => (+v).toFixed(2), v => { r = +v; draw(1); }).el, view);
    function draw(u) {
      const g = svg(480, 214, { 'data-fit': 1, 'aria-label': t('aria') }), X = i => 40 + i * 7.2, Y = v => 184 - v * 168; g.append(line(40, 184, 472, 184, 'ln'), line(40, 12, 40, 184, 'ln'), txt(34, 24, t('ue'), 'e s'), txt(34, 188, '0', 'e s'), txt(472, 206, t('nen'), 'e s')); let x = .1, d = ''; const P = []; for (let i = 0; i < 60; i++) { d += (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(x).toFixed(1); P.push([X(i), Y(x)]); x = f(r, x); } g.append(path(d, 'lnb', { 'stroke-width': 1.5 })); P.forEach(p => g.append(s('circle', { cx: p[0], cy: p[1], r: 3, class: 'fa' })));
      const p = per(r); view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kuri'), p === 1 ? t('p1') : p ? t('pn', { n: p }) : t('p0'), p ? '' : 'bad')), msg(t(p === 1 ? 's1' : p === 2 ? 's2' : p === 3 ? 's3' : p ? 'sn' : 's0'))); view.dataset.v = p; if (!u) return; if (p === 2) api.done(0); if (!p) api.done(1);
    }
    draw();
  });

  add('chtwins', (el, t, api) => {
    let k = 3; const seen = {}, view = h('div'); el.append(slider(t('zure'), 2, 15, 1, k, v => t('keta', { n: v }), v => { k = +v; draw(1); }).el, view);
    function draw(u) {
      const N = 70, g = svg(480, 260, { 'data-fit': 1, 'aria-label': t('aria') }), X = i => 14 + i * 6.6, Y = v => 150 - v * 134; let a = .3, b = .3 + 10 ** -k, w = -1, da = '', db = '', dd = ''; for (let i = 0; i < N; i++) { const e = Math.abs(a - b); if (w < 0 && e > .1) w = i; da += (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(a).toFixed(1); db += (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(b).toFixed(1); dd += (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + (178 - Math.log10(Math.max(1e-16, e)) * 4).toFixed(1); a = f(4, a); b = f(4, b); }
      g.append(s('rect', { x: X(0), y: 12, width: X(w) - X(0), height: 142, rx: 6, class: 'bxg' }), path(da, 'lnb', { 'stroke-width': 2 }), path(db, 'lna', { 'stroke-width': 2, 'stroke-dasharray': '5 4' }), line(14, 178, 472, 178, 'ln dash'), line(14, 242, 472, 242, 'ln'), path(dd, 'lnr', { 'stroke-width': 2 }), txt(472, 172, t('oo'), 'e s'), txt(472, 256, t('ko'), 'e s'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('deta'), '0.' + '0'.repeat(k - 1) + '1'), rd(t('yo'), t('kai', { n: w }), 'ok')), msg(t(k <= 4 ? 'm0' : k < 12 ? 'm1' : 'm2'))); view.dataset.v = w; if (!u) return; seen[k] = 1; if (k >= 6) api.done(0); if (k === 15) api.done(1);
    }
    draw();
  });

  add('chzoom', (el, t, api) => {
    /* 分かれ道の図。押した所を4倍に */
    let V = [2.8, 4, 0, 1], n = 0; const W = 460, H = 300, c = h('canvas', { width: W, height: H, style: 'width:100%;border-radius:10px;border:1px solid var(--line);cursor:zoom-in;touch-action:manipulation', role: 'img', 'aria-label': t('aria') }), out = h('div'); const col = v => { const d = document.createElement('i'); d.style.color = `var(${v})`; document.body.append(d); const q = getComputedStyle(d).color; d.remove(); return q || '#888'; };
    const zoom = (px, py) => { const [a, b, y0, y1] = V, cx = a + (b - a) * px, cy = y1 - (y1 - y0) * py, w = (b - a) / 8, q = (y1 - y0) / 8; V = [Math.max(2.8, cx - w), Math.min(4, cx + w), Math.max(0, cy - q), Math.min(1, cy + q)]; n++; draw(1); };
    c.addEventListener('click', e => { if (n >= 5) return; const q = c.getBoundingClientRect(); zoom((e.clientX - q.left) / (q.width || 1), (e.clientY - q.top) / (q.height || 1)); });
    el.append(c, h('div', { class: 'row' }, btn(t('mado'), () => { V = [3.82, 3.865, 0, 1]; n = 1; draw(2); }), btn(t('ko'), () => { V = [3.844, 3.857, .45, .55]; n = 2; draw(3); }), btn(t('modo'), () => { V = [2.8, 4, 0, 1]; n = 0; draw(); })), out);
    function draw(u) { const x = c.getContext && c.getContext('2d'); if (x) { x.fillStyle = col('--card'); x.fillRect(0, 0, W, H); x.fillStyle = col('--blue'); const [a, b, y0, y1] = V, M = n > 1 ? 1500 : 260; for (let i = 0; i < W; i++) { const r = a + (b - a) * i / W; let v = .5; for (let j = 0; j < 400; j++) v = f(r, v); for (let j = 0; j < M; j++) { v = f(r, v); const y = (y1 - v) / (y1 - y0) * H; if (y >= 0 && y < H) x.fillRect(i, y, 1, 1); } } }
      out.replaceChildren(h('div', { class: 'read' }, rd(t('yoko'), V[0].toFixed(3) + '〜' + V[1].toFixed(3)), rd(t('bai'), t('x', { n: Math.round(1.2 / (V[1] - V[0])) }))), msg(t(u === 2 ? 'z_mado' : u === 3 ? 'z_ko' : n ? 'z_n' : 'z0'))); out.dataset.v = V.map(v => v.toFixed(3)).join(); if (u === 1 && n >= 2) api.done(0); if (u === 3) api.done(1); }
    draw();
  });

  add('chmandel', (el, t, api) => {
    let X0 = -.65, Y0 = 0, S = 3, M = 60, z = 0; const W = 460, H = 340, c = h('canvas', { width: W, height: H, style: 'width:100%;border-radius:10px;border:1px solid var(--line);cursor:zoom-in;touch-action:manipulation', role: 'img', 'aria-label': t('aria') }), out = h('div');
    c.addEventListener('click', e => { const q = c.getBoundingClientRect(), px = (e.clientX - q.left) / (q.width || 1), py = (e.clientY - q.top) / (q.height || 1); X0 += (px - .5) * S; Y0 += (py - .5) * S * H / W; S /= 4; z++; draw(1); });
    const mm = slider(t('kaisu'), 20, 600, 20, M, v => t('kai', { n: v }), v => { M = +v; draw(1); }); el.append(c, mm.el, h('div', { class: 'row' }, btn(t('susume'), () => { X0 = -.7453; Y0 = .1127; S = .02; z = 4; M = 400; mm.set(400); draw(1); }), btn(t('modo'), () => { X0 = -.65; Y0 = 0; S = 3; z = 0; M = 60; mm.set(60); draw(); })), out);
    function draw(u) {
      const x = c.getContext && c.getContext('2d'); let inn = 0, tot = 0; const go = (px, py) => { const a = X0 + (px / W - .5) * S, b = Y0 + (py / H - .5) * S * H / W; let p = 0, q = 0, i = 0; while (i < M && p * p + q * q <= 4) { const w = p * p - q * q + a; q = 2 * p * q + b; p = w; i++; } return i; };
      if (x) { const im = x.createImageData(W, H); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const v = go(i, j), o = (j * W + i) * 4; tot++; if (v >= M) { inn++; im.data[o] = im.data[o + 1] = im.data[o + 2] = 12; } else { const w = Math.sqrt(v / 40) % 1; im.data[o] = 40 + 215 * Math.min(1, w * 1.7); im.data[o + 1] = 60 + 150 * w; im.data[o + 2] = 190 - 150 * w + 60 * Math.sin(w * 6.28); } im.data[o + 3] = 255; } x.putImageData(im, 0, 0); } else { for (let j = 0; j < H; j += 10) for (let i = 0; i < W; i += 10) { tot++; if (go(i, j) >= M) inn++; } }
      const b = Math.round(3 / S); out.replaceChildren(h('div', { class: 'read' }, rd(t('bai'), t('x', { n: b.toLocaleString() })), rd(t('naka'), Math.round(inn / tot * 100) + '%')), msg(t(S < 1e-13 ? 'k_genkai' : !z ? M < 40 ? 'k_sukunai' : 'k0' : M < 200 ? 'k_tari' : 'k_ok'))); out.dataset.v = [b, M, inn].join(); if (!u) return; if (z >= 3) api.done(0); if (z >= 3 && M >= 300) api.done(1);
    }
    draw();
  });
})();
