/* くずし字：元の漢字から読む看板、中心らしさの地図、読む順番 */
(() => {
  const { h, s, svg, txt, box, line, path, btn, slider, pick, rng } = window.CS;
  const read = (l, v) => h('span', { class: 'read' }, l, h('b', { class: 'mono' }, v));
  const PAPER = 'fill:#efe6cf', INK = 'fill:#2b2620';
  const SERIF = 'font-family:"Hiragino Mincho ProN","Yu Mincho","Noto Serif JP",serif';

  /* 1. 看板を読む。[漢字, 正しいかな, ほかの選択肢]。かなだけの字は [かな] */
  window.CS.add('jiboread', (el, t, api) => {
    const S = [
      [['楚', 'そ', 'は', 'も'], ['者', 'は', 'し', 'と']],
      [['志', 'し', 'こ', 'ろ'], ['る'], ['古', 'こ', 'う', 'ふ']],
      [['寿', 'す', 'ひ', 'つ'], ['し']],
      [['う'], ['奈', 'な', 'た', 'け'], ['幾', 'き', 'い', 'く']],
      [['お'], ['て'], ['茂', 'も', 'し', 'け'], ['登', 'と', 'の', 'ほ']],
    ];
    let i = 0, pickd = {}, ok = 0, miss = 0; const solved = new Set();
    const ps = t('sho').split('/'), view = h('div');
    const order = (a, k) => { const o = a.slice(1); return [...o.slice(k % o.length), ...o.slice(0, k % o.length)]; };
    function draw() {
      const g = S[i], w = 56, x0 = 240 - g.length * w / 2, v = svg(480, 120, { 'aria-label': t('aria'), 'data-fit': 1 });
      v.append(s('rect', { x: x0 - 26, y: 8, width: g.length * w + 52, height: 74, rx: 6, style: 'fill:#7a4a26' }), s('rect', { x: x0 - 18, y: 16, width: g.length * w + 36, height: 58, rx: 3, style: PAPER }));
      g.forEach((a, k) => {
        const x = x0 + k * w + w / 2, r = a.length === 1 ? a[0] : pickd[k];
        v.append(txt(x, 60, a[0], 'm', { style: `${INK};${SERIF};font-size:40px` }), txt(x, 110, r || '？', 'm xl ' + (r ? 'g' : '')));
      });
      const rows = g.map((a, k) => a.length === 1 || pickd[k] ? null : h('div', { class: 'row' }, h('b', { style: 'font-size:1.3em;min-width:1.6em' }, a[0]), ...order(a, k + i).map(c => btn(c, () => {
        if (c === a[1]) { pickd[k] = c; ok++; if (g.every((b, n) => b.length === 1 || pickd[n])) { solved.add(i); api.done(0); if (solved.size === S.length) api.done(1); } msg = ''; } else { miss++; msg = t('no', { a: a[0] }); }
        draw();
      }, 'sm')))).filter(Boolean);
      const full = !rows.length;
      const next = full && solved.size < S.length ? btn(t('tsugi'), () => { do { i = (i + 1) % S.length; } while (solved.has(i)); pickd = {}; msg = ''; draw(); }) : null;
      view.replaceChildren(v, ...rows, ...(next ? [h('div', { class: 'row' }, next)] : []), h('div', { class: 'reads' }, read(t('yo'), `${solved.size} / ${S.length}`), read(t('ma'), miss)),
        h('p', { class: 'msg' }, full ? (solved.size === S.length ? t('s_end') : t('s_ok', { w: ps[i] })) : msg || t('s_q')));
    }
    let msg = '';
    el.append(view); draw();
  });

  /* 2. 中心らしさの地図から、文字を数える */
  window.CS.add('heatpeak', (el, t, api) => {
    const W = 48, H = 30, C = 10, TX = 'いろはにほへとちりぬるをわか';
    const ch = [...TX].map((c, i) => { const col = Math.floor(i / 5), r = i % 5; return { c, x: 40 - col * 14 + (r % 2 ? 1 : 0), y: 3.6 + r * 5.6, a: .92, sz: 38 }; });
    ch[7].a = .42;                                   /* かすれた字 */
    ch[10].big = 1;                                  /* 大きな字は、山が2つに割れる */
    ch[3].a = .7; ch[12].a = .62;
    const stain = [{ x: 33.5, y: 21, a: .5 }, { x: 19, y: 8.5, a: .3 }, { x: 5, y: 27, a: .2 }];
    const R = rng(8), F = [];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      let f = R() * .07; const add = (px, py, a, q) => { f = Math.max(f, a * Math.exp(-((x + .5 - px) ** 2 + (y + .5 - py) ** 2) / (2 * q * q)) + R() * .02); };
      ch.forEach(k => { if (k.big) { add(k.x - 1.6, k.y - .9, .86, 1); add(k.x + 1.6, k.y + 1.1, .78, 1); } else add(k.x, k.y, k.a, 1.25); });
      stain.forEach(k => add(k.x, k.y, k.a, 1)); F.push(Math.min(1, f));
    }
    const at = (x, y) => x < 0 || y < 0 || x >= W || y >= H ? 0 : F[y * W + x];
    let th = 80, r = 0; const view = h('div');
    function find() {
      let p = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const f = at(x, y); if (f * 100 < th) continue; let top = true; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if ((a || b) && (at(x + a, y + b) > f)) top = false; if (top) p.push({ x: x + .5, y: y + .5, f }); }
      p.sort((a, b) => b.f - a.f); const out = []; for (const q of p) if (!out.some(o => Math.hypot(o.x - q.x, o.y - q.y) <= r)) out.push(q); return out;
    }
    function draw(u) {
      const p = find(), got = new Set(); let extra = 0;
      p.forEach(q => { const k = ch.findIndex((c, i) => !got.has(i) && Math.hypot(c.x - q.x, c.y - q.y) < 2.6); if (k >= 0) { got.add(k); q.ok = 1; } else extra++; });
      const lost = ch.length - got.size, v = svg(480, 300, { 'aria-label': t('aria', { n: p.length }), 'data-fit': 1 });
      v.append(s('rect', { x: 0, y: 0, width: 480, height: 300, style: PAPER }));
      stain.forEach(k => v.append(s('ellipse', { cx: k.x * C, cy: k.y * C, rx: 9 + 8 * k.a, ry: 6 + 9 * k.a, style: 'fill:#a98b5d' })));
      ch.forEach(k => v.append(txt(k.x * C, k.y * C + (k.big ? 20 : 13), k.c, 'm', { style: `${INK};${SERIF};font-size:${k.big ? 56 : k.sz}px;opacity:${k.a < .5 ? .35 : .85}` })));
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const f = at(x, y); if (f > .12) v.append(s('rect', { x: x * C, y: y * C, width: C, height: C, style: `fill:#e0402a;opacity:${(f * .55).toFixed(2)}`, 'shape-rendering': 'crispEdges' })); }
      ch.forEach((k, i) => { if (!got.has(i)) v.append(s('circle', { cx: k.x * C, cy: k.y * C, r: 24, style: 'fill:none;stroke:#1f5fd0;stroke-width:3;stroke-dasharray:6 5' })); });
      p.forEach(q => v.append(s('circle', { cx: q.x * C, cy: q.y * C, r: 6, style: `fill:${q.ok ? '#0b7a4b' : '#2b2620'};stroke:#fff;stroke-width:2` })));
      view.replaceChildren(v, h('div', { class: 'reads' }, read(t('mi'), `${got.size} / ${ch.length}`), read(t('lo'), lost), read(t('ex'), extra)),
        h('p', { class: 'msg' }, lost + extra === 1 ? t('s_best') : lost > 4 ? t('s_high') : extra > 2 ? t('s_low') : t('s_mid')));
      if (u) { if (lost === 0) api.done(0); if (lost + extra === 1) api.done(1); }
    }
    el.append(slider(t('th'), 10, 90, 2, th, v => v + '%', v => { th = v; draw(1); }).el, slider(t('mg'), 0, 8, 1, r, v => t('masu', { n: v }), v => { r = v; draw(1); }).el, view); draw();
  });

  /* 3. 読む順番 */
  window.CS.add('yomijun', (el, t, api) => {
    const col = (str, x, y, dx, dy, sz) => [...str].map((c, i) => ({ c, x: x + i * dx, y: y + i * dy, z: sz }));
    const P = {
      a: [...col('いろはにほへと', 400, 40, 0, 37, 30), ...col('ちりぬるをわか', 344, 58, 0, 37, 30), ...col('よたれそつねな', 288, 49, 0, 37, 30)].map((c, i) => ({ ...c, x: c.x + [0, 4, -3, 5, -4, 2, -5][i % 7] })),
      b: [...col('いろはにほへと', 410, 40, -11, 37, 30), ...col('ちりぬるをわか', 340, 58, -11, 37, 30), ...col('よたれそつねな', 270, 49, -11, 37, 30)],
      c: [...col('いろは', 390, 40, 0, 37, 30), ...col('にほへと', 401, 146, 0, 20, 17), ...col('ちりぬる', 380, 146, 0, 20, 17), ...col('をわ', 390, 240, 0, 32, 30), ...col('かよたれそつね', 320, 40, 0, 37, 30)],
    };
    let k = 'a', T = 6; const seen = new Set(), view = h('div');
    function order(pg, T) {
      const rest = pg.map((c, i) => i), out = [];
      while (rest.length) {
        const mx = Math.max(...rest.map(i => pg[i].x)); let cur = rest.filter(i => pg[i].x >= mx - T).sort((a, b) => pg[a].y - pg[b].y)[0];
        while (cur !== undefined) {
          out.push(cur); rest.splice(rest.indexOf(cur), 1); const p = pg[cur];
          cur = rest.filter(i => pg[i].y > p.y && pg[i].y - p.y < 60 && Math.abs(pg[i].x - p.x) <= T).sort((a, b) => pg[a].y - pg[b].y || Math.abs(pg[a].x - p.x) - Math.abs(pg[b].x - p.x))[0];
        }
      }
      return out;
    }
    const dist = (a, b) => { let d = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const n = [i]; for (let j = 1; j <= b.length; j++) n[j] = Math.min(n[j - 1] + 1, d[j] + 1, d[j - 1] + (a[i - 1] !== b[j - 1])); d = n; } return d[b.length]; };
    function draw(u) {
      const pg = P[k], o = order(pg, T), got = o.map(i => pg[i].c).join(''), want = pg.map(c => c.c).join(''), acc = Math.max(0, 1 - dist(got, want) / want.length);
      const v = svg(480, 300, { 'aria-label': t('aria'), 'data-fit': 1 });
      v.append(s('rect', { x: 130, y: 0, width: 330, height: 300, style: PAPER }));
      pg.forEach(c => v.append(txt(c.x, c.y + c.z * .36, c.c, 'm', { style: `${INK};${SERIF};font-size:${c.z}px` })));
      for (let n = 1; n < o.length; n++) { const a = pg[o[n - 1]], b = pg[o[n]], good = o[n] === o[n - 1] + 1; v.append(s('line', { x1: a.x + 8, y1: a.y, x2: b.x + 8, y2: b.y, style: `stroke:${good ? '#0b7a4b' : '#e0402a'};stroke-width:${good ? 3 : 2};opacity:.75` })); }
      const f = pg[o[0]]; v.append(s('circle', { cx: f.x + 8, cy: f.y, r: 6, style: 'fill:#0b7a4b' }));
      view.replaceChildren(v, h('div', { class: 'reads' }, read(t('acc'), Math.round(acc * 100) + '%')), h('p', { class: 'mono' }, got), h('p', { class: 'msg' }, acc === 1 ? t('s_ok') : k === 'c' ? t('s_c') : T < 14 ? t('s_nar') : t('s_wid')));
      if (u) { if (k === 'b' && acc === 1) api.done(0); if (k === 'c') { seen.add(T); if (seen.size >= 4) api.done(1); } }
    }
    el.append(pick([['a', t('p_a')], ['b', t('p_b')], ['c', t('p_c')]], k, v => { k = v; draw(1); }).el, slider(t('ha'), 4, 80, 2, T, v => t('haba', { n: v }), v => { T = v; draw(1); }).el, view); draw();
  });
})();
