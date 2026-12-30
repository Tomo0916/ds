/* 技術の紹介「SSD」 */
(() => {
  const { add, h, s, svg, txt, box, line, path, arrow, btn, slider, rng, inline } = window.CS;
  const legend = L => h('p', { class: 'lbl', style: 'display:flex;flex-wrap:wrap;gap:4px 18px' }, ...L.map(([c, l]) => h('span', { style: 'display:inline-flex;align-items:center;gap:6px' }, svg(16, 16, { style: 'width:16px;height:16px', 'aria-hidden': 'true', role: null }, box(1, 1, 14, 14, c, 3)), l)));
  add('cell', (el, t, api) => {
    let q = 0, rd = false, waited = false, msg = 'm0'; const view = h('div'), m = h('p', { class: 'msg', 'aria-live': 'polite' });
    const set = (n, k) => { q = n; rd = false; waited = false; msg = k; draw(); };
    el.append(h('div', { class: 'row' }, btn(t('prog'), () => set(14, 'mp')), btn(t('erase'), () => set(1, 'me')), btn(t('read'), () => { rd = true; msg = q > 7 ? 'r0' : 'r1'; draw(); if (q > 7) { api.done(0); if (waited) api.done(1); } }, 'primary'), btn(t('off'), () => { rd = false; waited = q > 7; msg = 'mo'; draw(); }, 'sm')), view, m);
    const pos = Array.from({ length: 14 }, (_, i) => [80 + (i % 7) * 36, 98 + (i >> 1 & 1 ? 6 : 0) + (i > 6 ? 18 : 0)]);
    function draw() {
      const flow = rd && q <= 7, g = svg(480, 236, { 'aria-label': rd ? t(msg, { v: q > 7 ? 0 : 1 }).replace(/<[^>]+>/g, '') : t('trap') });
      g.append(box(40, 10, 300, 48, rd ? 'bxa' : 'bxs', 6), txt(190, 39, t('gate'), 'm b'), box(40, 58, 300, 82, 'bx', 0), box(56, 80, 268, 50, 'bxb', 6));
      pos.slice(0, q).forEach(([x, y]) => g.append(s('circle', { cx: x, cy: y, r: 8, class: 'fb' }), txt(x, y + 4, '−', 'm b inv', { style: 'font-size:12px' })));
      g.append(txt(356, 75, t('ins'), 's'), line(341, 70, 353, 70, 'ln'), txt(356, 109, t('trap'), 's'), line(325, 105, 353, 105, 'ln'));
      g.append(box(6, 144, 468, 60, 'bxs', 6), txt(240, 226, t('ch'), 'm s'));
      if (rd) flow ? [24, 180, 336].forEach(x => g.append(arrow(x, 174, x + 120, 174, 'lna', 'fa'))) : g.append(line(24, 174, 92, 174, 'lna'), line(110, 156, 146, 192, 'lnr'), line(146, 156, 110, 192, 'lnr'));
      view.replaceChildren(g); m.innerHTML = t.html(msg, { v: q > 7 ? 0 : 1 });
    }
    draw();
  });
  add('levels', (el, t, api) => {
    let b = 1, w = 0; const view = h('div');
    el.append(slider(t('bits'), 1, 4, 1, b, v => String(v), v => { b = v; draw(true); }).el, slider(t('wear'), 0, 10, 1, w, v => v === 0 ? t('new') : v === 10 ? t('old') : v * 10 + '%', v => { w = v; draw(true); }).el, view);
    const Q = z => { const k = 1 / (1 + .3275911 * z / Math.SQRT2), x = z / Math.SQRT2; return .5 * (((((1.061405429 * k - 1.453152027) * k) + 1.421413741) * k - .284496736) * k + .254829592) * k * Math.exp(-x * x); };
    function draw(u) {
      const L = 2 ** b, gap = 440 / L, sg = (5.2 + w * 1.15) * .6875, g = svg(480, 230, { 'aria-label': t('x') }), G = (x, c) => Math.exp(-((x - c) ** 2) / 2 / sg / sg), c = i => 20 + gap * (i + .5), H = 150 * Math.min(1, 3.575 / sg * 1.15);
      for (let i = 0; i < L; i++) { let d = ''; for (let x = Math.max(4, c(i) - sg * 4); x <= Math.min(478, c(i) + sg * 4); x += 1) d += `${d ? 'L' : 'M'}${x.toFixed(1)} ${(185 - H * G(x, c(i))).toFixed(1)}`; g.append(path(d + 'Z', i % 2 ? 'bxb' : 'bxa', { style: 'stroke-width:1.6;fill-opacity:.7' })); g.append(txt(c(i), 206, ((L - 1) ^ i ^ (i >> 1)).toString(2).padStart(b, '0'), 'm mono b', b === 4 ? { style: 'font-size:10px' } : {})); }
      for (let i = 0; i < L - 1; i++) { const mid = c(i) + gap / 2, o = G(mid, c(i)); if (o > .004) { let d = `M${(mid - gap / 2).toFixed(1)} 185`; for (let x = mid - gap / 2; x <= mid + gap / 2; x += 1) d += `L${x.toFixed(1)} ${(185 - H * Math.min(G(x, c(i)), G(x, c(i + 1)))).toFixed(1)}`; g.append(path(d + `L${(mid + gap / 2).toFixed(1)} 185Z`, 'fr')); } g.append(line(mid, 24, mid, 185, 'lns dash')); }
      g.append(line(0, 185, 480, 185, 'ln'), txt(478, 226, t('x'), 'e s'));
      const p = Q(gap / 2 / sg) * 2 * (L - 1) / L;
      view.replaceChildren(g, h('p', { class: 'msg', html: t.html('res', { p: p < 1e-6 ? t('none') : (p * 100 >= 1 ? (p * 100).toFixed(1) : (p * 100).toPrecision(1)) + '%' }).replace('約 ' + t('none'), t('none')) }));
      if (!u) return; if (b === 1 && w === 10) api.done(0); if (b === 4 && w === 10) api.done(1);
    }
    draw();
  });
  add('ftl', (el, t, api) => {
    const NB = 6, PB = 4; let n = 8, blk, map, ver, open, host, nand, row = 0, last = '', note = '', r;
    const nm = i => String.fromCharCode(65 + i), view = h('div'), files = h('div', { class: 'row' }), msg = h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.6em' });
    el.append(slider(t('used'), 4, 18, 1, n, v => String(v), v => { n = v; init(); }).el, h('p', { class: 'lbl' }, t('write')), files, h('div', { class: 'row' }, btn(t('many'), () => { let c = 0; while (c++ < 30) put(Math.floor(r() * n)); draw(); if (n === 18 && nand / host > 2) api.done(2); }, 'primary'), btn(t('reset'), () => init(), 'sm')), msg, view, legend([['bxb', t('l1')], ['bxs', t('l2')], ['bx', t('l3')]]));
    const free = () => blk.filter(b => b.p.length === 0).length;
    function page(f) { if (blk[open].p.length === PB) open = blk.reduce((a, b, i) => b.p.length === 0 && (a < 0 || b.e < blk[a].e) ? i : a, -1); blk[open].p.push({ f, v: ver[f] }); map[f] = [open, blk[open].p.length - 1]; nand++; }
    const live = (b, i) => { const m = map[blk[b].p[i].f]; return m && m[0] === b && m[1] === i; };
    function put(f, quiet) {
      ver[f] = (ver[f] || 0) + 1; delete map[f]; note = '';
      /* 空のブロックが1つだけになったら、古いページのいちばん多いブロックを片づける */
      while (blk[open].p.length === PB && free() <= 1) {
        let best = -1, bl = 99; blk.forEach((b, i) => { if (b.p.length < PB) return; const c = b.p.filter((_, k) => live(i, k)).length; if (c < bl || (c === bl && b.e < blk[best].e)) { bl = c; best = i; } });
        const mv = blk[best].p.filter((_, k) => live(best, k)).map(x => x.f), sv = blk[best];
        mv.forEach(x => page(x)); sv.p = []; sv.e++; note = t.html('gc', { b: best + 1, n: mv.length }); if (!quiet) api.done(1);
        if (mv.length === PB) break;
      }
      page(f); host++; msg.innerHTML = t.html('w', { f: nm(f) }) + (note ? '<br>' + note : '');
    }
    function init() {
      blk = Array.from({ length: NB }, () => ({ p: [], e: 0 })); map = {}; ver = {}; open = 0; host = nand = 0; row = 0; last = ''; r = rng(7);
      for (let i = 0; i < n; i++) put(i, true); host = nand = 0; msg.textContent = '';
      files.replaceChildren(...Array.from({ length: n }, (_, i) => h('button', { type: 'button', class: 'btn sm mono', style: 'min-width:40px', onclick: () => { put(i); row = last === i ? row + 1 : 1; last = i; draw(); if (row >= 3) api.done(0); if (n === 18 && host >= 30 && nand / host > 2) api.done(2); } }, nm(i)))); draw();
    }
    function draw() {
      view.replaceChildren(h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(270px,1fr));gap:10px' }, ...[0, 3].map(z => h('div', { style: 'display:grid;grid-template-columns:repeat(3,1fr);gap:10px' }, ...blk.slice(z, z + 3).map((b, y) => { const i = z + y; return  h('div', { style: 'border:2px solid var(--line);border-radius:10px;padding:8px' }, h('div', { style: 'font-weight:700;font-size:14px' }, t('blk', { n: i + 1 })), h('div', { class: 'lbl', style: 'margin:0 0 6px;font-size:12px' }, t('era', { n: b.e })), h('div', { style: 'display:grid;gap:4px' }, ...Array.from({ length: PB }, (_, k) => { const p = b.p[k], a = p && live(i, k); return h('span', { class: 'cell ' + (a ? 'b' : ''), style: 'min-width:0;font-size:14px;padding:4px 0;' + (p ? a ? '' : 'opacity:.55;text-decoration:line-through' : 'background:transparent;border:1.5px dashed var(--rule)') }, p ? nm(p.f) + p.v : '　'); }))); })))),
        h('p', { class: 'read' }, h('span', {}, t('host'), h('b', {}, host)), h('span', {}, t('nand'), h('b', {}, nand)), h('span', {}, t('wa'), h('b', {}, host ? (nand / host).toFixed(2) : '—'))));
    }
    init();
  });
})();
