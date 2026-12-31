/* 技術：光で読む円盤 */
(() => {
  const { h, s, svg, txt, line, path, btn, slider, pick, rng } = window.CS;
  const read = (a, b) => h('div', { class: 'read' }, h('span', {}, a), h('b', {}, b));

  /* 1. 光の点と、くぼみ（長さの単位はマイクロメートル） */
  const KIND = { cd: [1.6, .83, .5, .87], dvd: [.74, .4, .3, .54], bd: [.32, .149, .13, .24] };   /* みぞの間隔、最短、くぼみの幅、光の点の幅 */
  const cdf = x => { const a = 1 / (1 + .2316419 * Math.abs(x)), d = .3989423 * Math.exp(-x * x / 2), c = d * a * (.31938153 + a * (-.356563782 + a * (1.781477937 + a * (-1.821255978 + a * 1.330274429)))); return x > 0 ? 1 - c : c; };
  window.CS.add('discspot', (el, t, api) => {
    let dk = 'cd', lz = 'cd', pos = 50; const view = h('div'), W = 9.4;
    function make(k) { const R = rng(17), [p, m] = KIND[k], T = m / 3, n = Math.ceil(2.6 / p), out = []; for (let i = -n; i <= n; i++) { const runs = []; let x = -R() * m, pit = R() < .5; while (x < W + 2) { const L = (3 + Math.floor(R() ** 1.7 * 9)) * T; if (pit) runs.push([x, x + L]); x += L; pit = !pit; } out.push([i, runs]); } return { out, T }; }
    function draw(u) {
      const [p, , w] = KIND[dk], sg = KIND[lz][3] / 2.355, { out, T } = make(dk), v = svg(480, 316, { 'aria-label': t('aria'), 'data-fit': 1 }), K = 48, X = x => 14 + x * K, Y = y => 98 + y * K, id = 'dsp' + Math.random().toString(36).slice(2);
      v.append(s('defs', {}, s('clipPath', { id }, s('rect', { x: 14, y: 8, width: 452, height: 180 })))); const g = s('g', { 'clip-path': `url(#${id})` }, s('rect', { x: 14, y: 8, width: 452, height: 180, class: 'fs', opacity: .3 }));
      out.forEach(([i, runs]) => runs.forEach(([a, b]) => g.append(s('rect', { x: X(a), y: Y(i * p - w / 2), width: (b - a) * K, height: w * K, rx: Math.min(w * K / 2, 10), class: 'fb', opacity: i ? .55 : 1 }))));
      const px = pos / 100 * W; g.append(s('circle', { cx: X(px), cy: Y(0), r: KIND[lz][3] * .85 * K, class: 'fa', opacity: .55 })); v.append(g);
      const sig = x => out.reduce((q, [i, runs]) => { const wy = cdf((i * p + w / 2) / sg) - cdf((i * p - w / 2) / sg); return wy < .002 ? q : q + wy * runs.reduce((r, [a, b]) => r + cdf((b - x) / sg) - cdf((a - x) / sg), 0); }, 0);
      const N = 235, S = [...Array(N + 1)].map((_, i) => sig(i / N * W)), lo = Math.min(...S), hi = Math.max(...S), cut = (lo + hi) / 2; let d = ''; S.forEach((q, i) => { d += `${i ? 'L' : 'M'}${X(i / N * W).toFixed(1)} ${(210 + q * 88).toFixed(1)}`; });
      v.append(line(14, 210 + cut * 88, 466, 210 + cut * 88, 'lns dash'), path(d, 'lna'), line(X(px), 190, X(px), 300, 'lns'), txt(14, 312, t('modori'), 's'));
      const me = out.find(q => q[0] === 0)[1]; let ok = 0, n = 0; for (let x = T / 2; x < W; x += T) { const a = me.some(([q, r]) => x >= q && x < r), e = me.some(([q, r]) => Math.abs(x - q) < T * .8 || Math.abs(x - r) < T * .8); if (e) continue; n++; if ((sig(x) > cut) === a) ok++; }
      const r = ok / n;
      view.replaceChildren(v, h('div', { class: 'reads' }, read(t('atari'), Math.round(r * 100) + '%')), h('p', { class: 'msg' }, r < .9 ? t('s_ng') : dk === lz ? t('s_ok') : KIND[lz][3] > KIND[dk][3] ? t('s_edge') : t('s_fine')));
      if (u) { if (dk === 'bd' && lz === 'cd') api.done(0); if (dk === 'bd' && r > .98) api.done(1); }
    }
    const O = p => [['cd', t(p + 'cd')], ['dvd', t(p + 'dvd')], ['bd', t(p + 'bd')]];
    el.append(pick(O('d'), 'cd', v => { dk = v; draw(1); }).el, pick(O('h'), 'cd', v => { lz = v; draw(1); }).el, slider(t('basho'), 0, 100, 1, 50, v => v + '%', v => { pos = v; draw(1); }).el, view); draw();
  });

  /* 2. 8けたを、14けたに書きかえる */
  const WORD = []; for (let w = 0; w < 16384 && WORD.length < 256; w++) { const b = w.toString(2).padStart(14, '0'); if (!/11|101|0{11}/.test(b)) WORD.push(b); }
  window.CS.add('discefm', (el, t, api) => {
    let n = 78, m = 'raw'; const view = h('div');
    function draw(u) {
      const raw = n.toString(2).padStart(8, '0'), c = m === 'raw' ? raw : WORD[n], w = 448 / c.length, v = svg(480, 150, { 'aria-label': t('aria'), 'data-fit': 1 }), at = [...c].map((q, i) => q === '1' ? i : -1).filter(i => i >= 0);
      [...c].forEach((q, i) => v.append(txt(16 + (i + .5) * w, 24, q, 'm mono' + (q === '1' ? ' b' : ''))));
      let up = 1, x = 16; const seg = [...at.map(i => 16 + (i + .5) * w), 464]; v.append(line(16, 60, 464, 60, 'lns')); let short = false, d = 'M16 60';
      seg.forEach((e, i) => { const inner = i > 0 && i < seg.length - 1, bad = inner && e - x < 448 / 14 * 2.9; if (!up) v.append(s('rect', { x, y: 60, width: e - x, height: 40, class: 'fb', opacity: .5 })); if (bad) { short = true; v.append(s('rect', { x, y: 108, width: e - x, height: 8, class: 'fa' })); } d += `L${e} ${up ? 60 : 100}`; if (i < seg.length - 1) d += `L${e} ${up ? 100 : 60}`; x = e; up = 1 - up; });
      v.append(path(d, 'ln'), txt(16, 140, short ? t('mijikai') : t('daijobu'), 's'));
      view.replaceChildren(v, h('div', { class: 'reads' }, read(t('moto'), raw), read(t('kaku'), t('keta', { n: c.length }))), h('p', { class: 'msg' }, m === 'raw' ? (short ? t('s_raw') : t('s_rawok')) : t('s_efm')));
      if (u) { if (m === 'raw' && short && n !== 78) api.done(0); if (m !== 'raw') api.done(1); }
    }
    el.append(pick([['raw', t('raw')], ['efm', t('efm')]], 'raw', v => { m = v; draw(1); }).el, slider(t('kazu'), 0, 255, 1, n, v => v, v => { n = v; draw(1); }).el, view); draw();
  });

  /* 3. きずと、並べかえ */
  window.CS.add('discscratch', (el, t, api) => {
    let L = 10, at = 30, mix = false; const view = h('div'), G = 12, K = 8, N = G * K;
    function draw(u) {
      const where = i => { const g = Math.floor(i / K), k = i % K; return mix ? k * G + g : i; }, bad = p => p >= at && p < at + L, v = svg(480, 292, { 'aria-label': t('aria'), 'data-fit': 1 }), inv = []; for (let i = 0; i < N; i++) inv[where(i)] = i;
      v.append(txt(16, 18, t('ban'), 's')); for (let p = 0; p < N; p++) { const x = 16 + (p % 32) * 14, y = 26 + Math.floor(p / 32) * 18, g = Math.floor(inv[p] / K); v.append(s('rect', { x, y, width: 13, height: 15, class: bad(p) ? 'fa' : 'fb', opacity: bad(p) ? 1 : .22 + (g % 4) * .2 }), bad(p) ? txt(x + 6.5, y + 12, '×', 'm s b') : ''); }
      v.append(txt(16, 104, t('modosu'), 's')); let lost = 0;
      for (let g = 0; g < G; g++) { const cx = 16 + (g % 3) * 154, y = 114 + Math.floor(g / 3) * 42; let e = 0; for (let k = 0; k < K; k++) { const b = bad(where(g * K + k)); if (b) e++; v.append(s('rect', { x: cx + k * 15, y, width: 14, height: 18, class: b ? 'fa' : 'fb', opacity: b ? 1 : .22 + (g % 4) * .2 })); } if (e > 2) lost++; v.append(txt(cx, y + 32, e === 0 ? t('buji') : e <= 2 ? t('naosu', { n: e }) : t('dame', { n: e }), 's' + (e > 2 ? ' b' : ''))); }
      view.replaceChildren(v, h('div', { class: 'reads' }, read(t('ushi'), t('kumi', { n: lost }))), h('p', { class: 'msg' }, !lost ? (L ? t('s_ok') : t('s0')) : mix ? t('s_big') : t('s_ng')));
      if (u) { if (!mix && lost) api.done(0); if (mix && L >= 20 && !lost) api.done(1); if (mix && lost) api.done(2); }
    }
    el.append(pick([['0', t('sono')], ['1', t('maze')]], '0', v => { mix = v === '1'; draw(1); }).el, slider(t('nagasa'), 0, 40, 1, L, v => v, v => { L = v; draw(1); }).el, slider(t('basho'), 0, 56, 1, at, v => v, v => { at = v; draw(1); }).el, view); draw();
  });

  /* 4. 回る速さ */
  window.CS.add('discspin', (el, t, api) => {
    let m = 0, mode = 'v'; const view = h('div'), P = 1.6e-6, V = 1.25, R0 = .025, R1 = .058, w0 = V / R0;
    function draw(u) {
      const r = mode === 'v' ? Math.sqrt(R0 * R0 + P * V * m * 60 / Math.PI) : R0 + P * w0 / 6.28319 * m * 60, over = r > R1 + .0008, rr = Math.min(r, R1), rpm = mode === 'v' ? V / rr / 6.28319 * 60 : w0 / 6.28319 * 60, sp = mode === 'v' ? V : w0 * rr, v = svg(480, 214, { 'aria-label': t('aria'), 'data-fit': 1 }), C = q => q * 1650, id = [120, 107];
      v.append(s('circle', { cx: id[0], cy: id[1], r: C(.06), class: 'fs', opacity: .35 }), s('circle', { cx: id[0], cy: id[1], r: (C(rr) + C(R0)) / 2, fill: 'none', class: 'lnb', 'stroke-width': Math.max(.5, C(rr) - C(R0)), style: `stroke-width:${Math.max(.5, C(rr) - C(R0))};opacity:.55` }), s('circle', { cx: id[0], cy: id[1], r: C(.0075), class: 'fk' }), s('circle', { cx: id[0] + C(rr), cy: id[1], r: 6, class: 'fa' }));
      const bar = (y, q, max, c, a, b) => v.append(txt(240, y - 6, a, 's'), s('rect', { x: 240, y, width: 220, height: 18, class: 'fs', opacity: .3 }), s('rect', { x: 240, y, width: Math.min(220, 220 * q / max), height: 18, class: c }), txt(460, y - 6, b, 'e s mono'));
      bar(50, rpm, 500, 'fa', t('mawari'), t('kai', { n: Math.round(rpm) })); bar(110, sp, 3, 'fb', t('hayasa'), t('mps', { n: sp.toFixed(2) }));
      v.append(txt(240, 170, over ? t('owari') : t('hari', { n: (rr * 100).toFixed(1) }), over ? 'b' : ''));
      view.replaceChildren(v, h('p', { class: 'msg' }, over ? t('s_over') : mode === 'v' ? (m >= 70 ? t('s_v2') : t('s_v')) : t('s_w')));
      if (u) { if (mode === 'v' && m >= 70) api.done(0); if (mode === 'w' && over) api.done(1); }
    }
    el.append(pick([['v', t('onaji')], ['w', t('kaiten')]], 'v', v => { mode = v; draw(1); }).el, slider(t('fun'), 0, 74, 1, 0, v => t('min', { n: v }), v => { m = v; draw(1); }).el, view); draw();
  });
})();
