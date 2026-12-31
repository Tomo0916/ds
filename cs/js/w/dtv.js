/* 地上デジタル放送：おくれて届く電波、切り分けた13こ、きれいか、まっ黒か、時間のおくれ */
(() => {
  const { h, s, svg, txt, box, line, path, slider, pick, rng, btn } = window.CS;
  const read = (l, v) => h('span', { class: 'read' }, l, h('b', { class: 'mono' }, v));

  /* 1. 反射してきた電波と、のりしろ */
  window.CS.add('ghostguard', (el, t, api) => {
    let km = 0, tu = 1008, g = 0; const view = h('div'), SEQ = [3, 1, 4, 2];
    const col = ['fa', 'fb', 'fg', 'fr'];
    function draw(u) {
      const d = km / 300000 * 1e6, gi = tu * g, T = tu + gi, k = 440 / 3300, v = svg(480, 214, { 'aria-label': t('aria'), 'data-fit': 1 });
      const row = (y, off, op) => { for (let i = -1; i * T < 3300; i++) { const a = Math.max(0, i * T + off), b = Math.min(3300, (i + 1) * T + off); if (b <= a) continue; v.append(s('rect', { x: 24 + a * k, y, width: Math.max(.5, (b - a) * k - .8), height: 34, class: col[(i + 4) % 4], opacity: op })); const m = Math.min(b, i * T + off + gi); if (gi && m > a) v.append(s('rect', { x: 24 + a * k, y, width: (m - a) * k, height: 34, class: 'fs', opacity: .6 })); if ((b - a) * k > 26) v.append(txt(24 + (a + b) / 2 * k, y + 23, SEQ[(i + 4) % 4], 'm mono', { style: 'fill:#161616' })); } };
      v.append(txt(24, 16, t('cho'), 's'), txt(24, 80, t('han'), 's'), txt(24, 146, t('yomu'), 's')); row(24, 0, 1); row(88, d, .75);
      const bad = Math.max(0, d - gi) / tu;
      for (let i = 0; i * T < 3300; i++) { const a = i * T + gi, b = a + tu, mix = Math.min(b, i * T + d); if (a > 3300) break; const X = x => 24 + Math.min(3300, x) * k; v.append(s('rect', { x: X(a), y: 154, width: Math.max(.5, X(b) - X(a) - 1), height: 34, class: 'fg', opacity: .8 })); if (mix > a) v.append(s('rect', { x: X(a), y: 154, width: X(mix) - X(a), height: 34, class: 'fr' })); }
      v.append(line(24, 200, 464, 200, 'lns'), txt(464, 212, t('ms'), 'e s'));
      view.replaceChildren(v, h('div', { class: 'reads' }, read(t('oku'), t('us', { n: Math.round(d) })), read(t('maz'), Math.min(100, Math.round(bad * 100)) + '%'), read(t('hakobu'), Math.round(tu / T * 100) + '%')),
        h('p', { class: 'msg' }, km === 0 ? t('s0') : bad === 0 ? t('s_ok') : tu < 50 ? t('s_short') : t('s_mix')));
      if (u) { if (km >= 15 && tu < 50) api.done(0); if (km >= 30 && bad === 0) api.done(1); }
    }
    el.append(slider(t('km'), 0, 60, 1, km, v => t('kmv', { n: v }), v => { km = v; draw(1); }).el, pick([[20, t('t_s')], [1008, t('t_l')]], tu, v => { tu = v; draw(1); }).el, pick([[0, t('g0')], [1 / 32, '1/32'], [1 / 8, '1/8'], [1 / 4, '1/4']], g, v => { g = v; draw(1); }).el, view); draw();
  });

  /* 2. 13のかけらの使い分け */
  const MOD = { q: [2, 6], s: [4, 12.5], h: [6, 20] };         /* 1本の波にのるビット数、必要な強さ（およその dB） */
  window.CS.add('segsplit', (el, t, api) => {
    let n = 1, a = 'q', b = 'h'; const view = h('div'), GI = 1 / 8;
    const rate = (seg, m, r) => seg * 384 * MOD[m][0] * r * 188 / 204 / (1.008 * (1 + GI)) / 1000;
    function draw(u) {
      const v = svg(480, 190, { 'aria-label': t('aria'), 'data-fit': 1 }), w = 440 / 13, lo = Math.floor((13 - n) / 2);
      for (let i = 0; i < 13; i++) { const mid = i >= lo && i < lo + n, m = mid ? a : b, H = MOD[m][0] * 16; v.append(s('rect', { x: 20 + i * w, y: 150 - H, width: w - 3, height: H, rx: 3, class: mid ? 'fa' : 'fb' })); }
      v.append(line(16, 150, 466, 150, 'ln'), txt(240, 176, t('haba'), 'm s'), txt(20, 16, t('tate'), 's'));
      const ra = rate(n, a, 2 / 3), rb = rate(13 - n, b, 3 / 4), aok = MOD[a][1] <= 8, hd = rb >= 14;
      view.replaceChildren(v, h('div', { class: 'reads' }, read(t('ra'), t('mb', { n: ra.toFixed(1) })), read(t('rb'), t('mb', { n: rb.toFixed(1) }))),
        h('p', { class: 'msg' }, !aok ? t('s_ida') : !hd ? t('s_low') : n === 1 ? t('s_real') : t('s_ok')));
      if (u) { if (aok && hd && ra >= .4) api.done(0); if (aok && hd && n >= 2) api.done(1); }
    }
    const items = ['q', 's', 'h'].map(k => [k, t('m_' + k)]);
    el.append(slider(t('kazu'), 1, 8, 1, n, v => t('ko', { n: v }), v => { n = v; draw(1); }).el, h('p', { class: 's' }, t('la')), pick(items, a, v => { a = v; draw(1); }).el, h('p', { class: 's' }, t('lb')), pick(items, b, v => { b = v; draw(1); }).el, view); draw();
  });

  /* 3. 電波が弱くなると */
  window.CS.add('cliffpic', (el, t, api) => {
    const W = 32, H = 20; let km = 5; const seen = new Set(), view = h('div');
    const base = (x, y) => { const sun = (x - 24) ** 2 + (y - 5) ** 2 < 10; if (sun) return [250, 205, 80]; const mt = 14 - 9 * Math.max(0, 1 - Math.abs(x - 10) / 10); if (y > mt) return y < mt + 2.4 && mt < 9 ? [240, 244, 248] : [70, 120, 90]; return [120, 175, 235]; };
    function draw(u) {
      const cn = 34 - 20 * Math.log10(km / 10) - km * .06, R = rng(3), p = Math.max(0, Math.min(1, (20.5 - cn) / 2.2)), v = svg(480, 176, { 'aria-label': t('aria'), 'data-fit': 1, 'shape-rendering': 'crispEdges' }), q = 7;
      const sig = 255 * Math.pow(10, -cn / 20) * 1.7, ghost = 5;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const o = base(x, y), g = base(Math.max(0, x - ghost), y), nz = (R() + R() + R() - 1.5) * 1.1 * sig, an = o.map((c, i) => Math.max(0, Math.min(255, Math.round(c * .82 + g[i] * .18 + nz))));
        v.append(s('rect', { x: 4 + x * q, y: 24 + y * q, width: q, height: q, style: `fill:rgb(${an})` }));
      }
      for (let by = 0; by < H; by += 4) for (let bx = 0; bx < W; bx += 4) { const r = R(), lost = r < p * 1.02, k = Math.floor(R() * 2); for (let y = by; y < by + 4; y++) for (let x = bx; x < bx + 4; x++) { const o = p >= 1 ? [18, 18, 20] : lost ? (k ? [60, 60, 64] : base((bx * 7 + 3) % W, (by * 5 + 2) % H)) : base(x, y); v.append(s('rect', { x: 250 + x * q, y: 24 + y * q, width: q, height: q, style: `fill:rgb(${o})` })); } }
      v.append(txt(116, 16, t('ana'), 'm s'), txt(362, 16, t('digi'), 'm s'));
      const mode = p <= 0 ? 0 : p < 1 ? 1 : 2; if (u) { seen.add(mode); if (mode === 1) api.done(0); if (seen.size === 3 || (seen.has(0) && seen.has(2))) api.done(1); }
      view.replaceChildren(v, h('div', { class: 'reads' }, read(t('tsu'), cn.toFixed(0) + ' dB')), h('p', { class: 'msg' }, t('s' + mode)));
    }
    el.append(slider(t('km'), 5, 80, 1, km, v => t('kmv', { n: v }), v => { km = v; draw(1); }).el, view); draw();
  });
})();
