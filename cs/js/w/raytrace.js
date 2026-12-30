/* 技術の紹介「レイトレーシング」。どちらも本当に光線をたどって計算する */
(() => {
  const { add, h, s, svg, txt, box, line, arrow, btn, slider, pick } = window.CS;
  add('rays2d', (el, t, api) => {
    const E = [40, 170], SX = 150, L = [250, 24], N = 23, FY = 318, O = [{ c: [400, 150], r: 62, k: 'mir' }, { c: [560, 236], r: 46, k: 'mat' }]; let p = 11; const seen = {}, view = h('div'), msg = h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' });
    const Y = i => 50 + i * 11, hit = (o, d) => { let b = null; O.forEach(q => { const x = q.c[0] - o[0], y = q.c[1] - o[1], a = x * d[0] + y * d[1], z = x * x + y * y - a * a; if (z > q.r * q.r) return; const u = a - Math.sqrt(q.r * q.r - z); if (u > 1e-6 && (!b || u < b.u)) b = { u, q }; }); if (d[1] > 0) { const u = (FY - o[1]) / d[1]; if (u > 1e-6 && (!b || u < b.u) && o[0] + d[0] * u < 715 && o[0] + d[0] * u > 0) b = { u, q: { k: 'floor' } }; } return b; };
    const nrm = (a, b) => { const x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y); return [[x / l, y / l], l]; };
    function cast(i) {
      let o = E, [d] = nrm(E, [SX, Y(i)]), n = 0; const G = [];
      for (;;) {
        const b = hit(o, d); if (!b) { const u = Math.min(d[0] > 0 ? (712 - o[0]) / d[0] : (o[0] - 4) / -d[0], d[1] < 0 ? (o[1] - 6) / -d[1] : 1e4); G.push([o, [o[0] + d[0] * u, o[1] + d[1] * u]]); return { G, r: 'sky', n }; }
        const q = [o[0] + d[0] * b.u, o[1] + d[1] * b.u]; G.push([o, q]);
        if (b.q.k === 'mir') { if (++n > 4) return { G, r: 'deep', n }; const [m] = nrm(b.q.c, q), a = d[0] * m[0] + d[1] * m[1]; d = [d[0] - 2 * a * m[0], d[1] - 2 * a * m[1]]; o = q; continue; }
        const [e, l] = nrm(q, L), m = b.q.k === 'floor' ? [0, -1] : nrm(b.q.c, q)[0], c = hit([q[0] + m[0] * .01, q[1] + m[1] * .01], e), dark = e[0] * m[0] + e[1] * m[1] <= 0 || (c && c.u < l); return { G, r: dark ? 'shd' : 'lit', n, k: b.q.k, q, stop: dark && c && c.u < l ? [q[0] + e[0] * c.u, q[1] + e[1] * c.u] : dark ? q : L };
      }
    }
    const col = R => R.r === 'sky' ? 'hsl(205 70% 80%)' : R.r === 'deep' ? '#888' : R.k === 'floor' ? R.r === 'lit' ? 'hsl(40 25% 72%)' : 'hsl(40 15% 32%)' : R.r === 'lit' ? 'hsl(215 75% 58%)' : 'hsl(215 60% 26%)';
    function draw(u) {
      const R = cast(p), say = (R.n ? t('r_mir', { n: R.n }) : '') + t('r_' + R.r, { o: t(R.k || 'floor') }); seen[p] = col(R); msg.textContent = say; if (u) { if (R.r === 'shd') api.done(0); if (R.n && R.k) api.done(1); if (R.r === 'sky') api.done(2); }
      const g = svg(720, 340, { 'aria-label': t('aria', { p: p + 1, r: say }) }); g.append(line(0, FY, 720, FY, 'ln'), txt(24, FY + 17, t('floor'), 's'));
      O.forEach(q => g.append(s('circle', { cx: q.c[0], cy: q.c[1], r: q.r, class: q.k === 'mir' ? 'bxs' : 'bxb' }), txt(q.c[0], q.c[1] + 5, t(q.k), 'm s'))); g.append(s('circle', { cx: L[0], cy: L[1], r: 13, class: 'bxa' }), txt(L[0] + 20, L[1] + 5, t('sun'), 's'), s('circle', { cx: E[0], cy: E[1], r: 9, class: 'fk' }), txt(E[0], E[1] - 16, t('eye'), 'm s'), txt(SX, 32, t('scr'), 'm s'));
      for (let i = 0; i < N; i++) g.append(s('rect', { x: SX - 7, y: Y(i) - 5, width: 14, height: 10, style: `fill:${seen[i] || 'var(--card)'};stroke:var(--ink);stroke-width:${i === p ? 2.5 : .6}` }));
      R.G.forEach(([a, b], i) => g.append(arrow(...a, ...b, 'lna', 'fa'))); if (R.q && R.stop) { if (Math.hypot(R.stop[0] - R.q[0], R.stop[1] - R.q[1]) > 3) g.append(line(...R.q, ...R.stop, (R.r === 'lit' ? 'lng' : 'lnr') + ' dash')); g.append(s('circle', { cx: R.q[0], cy: R.q[1], r: 5, class: 'fa' })); if (R.r === 'shd') g.append(txt(R.stop[0], R.stop[1] - 8, '✕', 'm b')); }
      view.replaceChildren(g);
    }
    el.append(slider(t('px'), 1, N, 1, p + 1, v => String(v), v => { p = v - 1; draw(true); }).el, view, msg); draw();
  });

  add('render', (el, t, api) => {
    const W = 320, H = 190, cv = h('canvas', { width: W, height: H, role: 'img', 'aria-label': t('aria'), style: 'width:100%;max-width:640px;display:block;border-radius:8px;margin:12px 0' }), cx = cv.getContext && cv.getContext('2d'), img = cx && cx.createImageData(W, H), info = h('p', { class: 'read' });
    const O = { shd: true, ref: 3, area: false, spp: 1 }; let job = 0, nr, nt, was0 = false, was1 = false;
    /* [x,y,z,半径の2乗, 色, 鏡の強さ] */
    const S = [[0, 1, 0, 1, [.9, .9, .92], .85], [-1.75, .6, -.9, .36, [.16, .38, .85], .08], [1.35, .45, -1.35, .2025, [.98, .42, .08], .08]];
    let hu, hk; function near(ox, oy, oz, dx, dy, dz, max) { hu = max; hk = -1; for (let i = 0; i < 3; i++) { nt++; const q = S[i], x = q[0] - ox, y = q[1] - oy, z = q[2] - oz, b = x * dx + y * dy + z * dz, c = x * x + y * y + z * z - q[3], D = b * b - c; if (D < 0) continue; const u = b - Math.sqrt(D); if (u > 1e-3 && u < hu) { hu = u; hk = i; } } nt++; if (dy < 0) { const u = -oy / dy; if (u > 1e-3 && u < hu) { hu = u; hk = 3; } } return hk >= 0; }
    function shade(ox, oy, oz, dx, dy, dz, dep) {
      nr++; if (!near(ox, oy, oz, dx, dy, dz, 1e9)) { const k = Math.max(0, dy); return [.86 - .5 * k, .92 - .32 * k, 1]; }
      const k = hk, u = hu, x = ox + dx * u, y = oy + dy * u, z = oz + dz * u; let nx = 0, ny = 1, nz = 0, col, mir = 0;
      if (k < 3) { const q = S[k], r = Math.sqrt(q[3]); nx = (x - q[0]) / r; ny = (y - q[1]) / r; nz = (z - q[2]) / r; col = q[4]; mir = q[5]; } else { const c = (Math.floor(x) + Math.floor(z)) & 1, f = Math.min(1, u / 26); col = c ? [.88 - .02 * f, .86, .82 + .06 * f] : [.32 + .3 * f, .34 + .3 * f, .38 + .32 * f]; mir = .06; }
      let lx = -3.2, ly = 5.2, lz = -3.4; if (O.area) { lx += (Math.random() - .5) * 2.4; lz += (Math.random() - .5) * 2.4; } lx -= x; ly -= y; lz -= z; const l = Math.hypot(lx, ly, lz); lx /= l; ly /= l; lz /= l; let df = Math.max(0, nx * lx + ny * ly + nz * lz);
      if (df > 0 && O.shd) { nr++; if (near(x, y, z, lx, ly, lz, l)) df = 0; }
      let a = .26 + .8 * df, R = [col[0] * a, col[1] * a, col[2] * a]; const b = dx * nx + dy * ny + dz * nz, rx = dx - 2 * b * nx, ry = dy - 2 * b * ny, rz = dz - 2 * b * nz, sp = df > 0 ? Math.pow(Math.max(0, rx * lx + ry * ly + rz * lz), 60) * .7 : 0;
      if (mir && k < 3 && dep >= O.ref) R = R.map(v => v * (1 - mir * .55)); else if (mir && dep < O.ref) { const q = shade(x, y, z, rx, ry, rz, dep + 1); R = R.map((v, i) => v * (1 - mir) + q[i] * mir * (k < 3 ? .95 : 1)); } if (k < 3) R = R.map(v => v + sp); return R;
    }
    const CE = [0, 1.55, -6], fw = (() => { const v = [0, .75 - 1.55, 6], l = Math.hypot(...v); return v.map(x => x / l); })(), up = [0, fw[2], -fw[1]];
    function px(i, j) { let r = 0, g = 0, b = 0; const n = O.spp; for (let q = 0; q < n; q++) { const u = ((i + (n > 1 ? Math.random() : .5)) / W * 2 - 1) * .62, v = (1 - (j + (n > 1 ? Math.random() : .5)) / H * 2) * .62 * H / W; let dx = u, dy = fw[1] + v * up[1], dz = fw[2] + v * up[2]; const l = Math.hypot(dx, dy, dz), c = shade(...CE, dx / l, dy / l, dz / l, 0); r += Math.min(1.2, c[0]); g += Math.min(1.2, c[1]); b += Math.min(1.2, c[2]); } return [r / n, g / n, b / n]; }
    function run(u) {
      const me = ++job; let j = 0, ms = 0; nr = nt = 0; show(null);
      (function part() {
        if (me !== job) return; const t0 = performance.now(); while (j < H && performance.now() - t0 < 40) { for (let i = 0; i < W; i++) { const c = px(i, j), o = (j * W + i) * 4; if (img) { img.data[o] = 255 * Math.min(1, c[0]) ** .8; img.data[o + 1] = 255 * Math.min(1, c[1]) ** .8; img.data[o + 2] = 255 * Math.min(1, c[2]) ** .8; img.data[o + 3] = 255; } } j++; } ms += performance.now() - t0; if (cx) cx.putImageData(img, 0, 0); if (j < H) { setTimeout(part, 0); return; } show(ms); if (u) fin();
      })();
    }
    function fin() { if (!O.shd) api.done(0); if (O.ref === 0) was0 = true; if (was0 && O.ref >= 2) api.done(1); if (O.area && O.shd && O.spp === 1) was1 = true; if (was1 && O.area && O.shd && O.spp >= 16) api.done(2); }
    function show(ms) { info.replaceChildren(...[['rays', nr.toLocaleString('en')], ['tests', nt.toLocaleString('en')], ['time', t('ms', { n: Math.round(ms || 0).toLocaleString('en') })]].map(([a, b]) => h('span', {}, t(a), h('b', { style: 'font-size:20px' }, ms === null ? '…' : b)))); }
    const row = (l, e) => h('div', { class: 'row', style: 'align-items:center' }, h('span', { class: 'lbl' }, l), e), set = (k, v) => { O[k] = v; run(true); };
    el.append(row(t('shd'), pick([[true, t('son')], [false, t('soff')]], true, v => set('shd', v)).el), row(t('ref'), pick([0, 1, 2, 3, 5].map(x => [x, String(x)]), 3, v => set('ref', v)).el), row(t('lig'), pick([[false, t('lp')], [true, t('la')]], false, v => set('area', v)).el), row(t('spp'), pick([1, 4, 16, 64].map(x => [x, String(x)]), 1, v => set('spp', v)).el), cv, info); run(false);
  });
})();
