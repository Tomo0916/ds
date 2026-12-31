/* 技術の紹介「リモコン」 */
(() => {
  const { add, h, s, svg, txt, line, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = (m, c) => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, c ? h('b', { class: c }, m) : m);

  add('carrier38', (el, t, api) => {
    /* 1点＝1/152ミリ秒。8ビットの短い合図を、明るい部屋で送る。受信は「くり返しの成分だけ」 */
    let sun = 60, car = false, seen = {}; const bits = [1, 0, 1, 1, 0], N = 400, view = h('div'), po = pick([['0', t('c0')], ['1', t('c1')]], '0', v => { car = v === '1'; draw(1); }); el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('send')), po.el), slider(t('sun'), 0, 100, 5, sun, v => v + '%', v => { sun = +v; draw(1); }).el, view);
    function draw(u) {
      const r = rng(8), sent = [], got = []; for (let i = 0; i < N; i++) { const b = bits[Math.floor(i / 80)], on = b && i % 80 > 12 && i % 80 < 68; sent.push(on ? (car ? (Math.floor(i / 4) % 2 ? 0 : 1) : 1) : 0); got.push(sent[i] * .32 + sun / 100 * (.8 + .3 * Math.sin(i / 38 + 1) + .22 * Math.sin(i / 91)) + (r() - .5) * .05); }
      const dem = got.map((_, i) => { if (!car) return got[i]; let c = 0, d = 0, n = 0; for (let k = Math.max(0, i - 12); k < Math.min(N, i + 12); k++) { c += got[k] * Math.cos(k * Math.PI / 4); d += got[k] * Math.sin(k * Math.PI / 4); n++; } return Math.hypot(c, d) / n; }), th = car ? .05 : .2, out = dem.map(v => v > th), dec = bits.map((_, j) => { let c = 0; for (let k = 20; k < 60; k++) c += out[j * 80 + k]; return c > 20 ? 1 : 0; }), ok = dec.every((v, i) => v === bits[i]);
      const g = svg(480, 244, { 'data-fit': 1, 'aria-label': t('aria', { r: dec.join('') }) }), wave = (A, y, m, c) => s('path', { d: 'M' + A.map((v, i) => `${(40 + i * 1.08).toFixed(1)} ${(y - v * m).toFixed(1)}`).join('L'), class: 'ln ' + c, style: 'fill:none;stroke-width:1.5' }); g.append(txt(4, 14, t('w0'), 's'), wave(sent, 58, 34, 'lna'), txt(4, 94, t('w1'), 's'), wave(got, 172, 42, 'ln'), txt(4, 188, t('w2'), 's'), wave(out.map(Number), 226, 28, ok ? 'lng' : 'lnr')); bits.forEach((b, j) => { g.append(txt(40 + (j * 80 + 40) * 1.08, 73, b, 'm s'), txt(40 + (j * 80 + 40) * 1.08, 240, dec[j], 'm s b')); });
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('sd'), bits.join(' ')), rd(t('rc'), dec.join(' '), ok ? 'ok' : 'ng')), msg(t(car ? (sun >= 50 ? 's3' : 's2') : ok ? 's0' : 's1'), ok ? '' : 'ng')); if (!u) return; if (!car && !ok) seen.x = 1; if (seen.x) api.done(0); if (car && ok && sun >= 80) api.done(1);
    }
    draw();
  });

  const BT = { on: 0x08, up: 0x02, dn: 0x03, c1: 0x11 }, frame = (a, c) => [a, a ^ 255, c, c ^ 255].flatMap(b => [...Array(8)].map((_, i) => b >> i & 1));
  add('necframe', (el, t, api) => {
    let k = 'on', part = 3, seen = {}; const view = h('div'); el.append(h('div', { class: 'row' }, pick(Object.keys(BT).map(b => [b, t('b_' + b)]), k, v => { k = v; draw(1); }).el), h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('part')), pick([[1, t('p0')], [2, t('p1')], [3, t('p2')], [4, t('p3')]], part, v => { part = +v; draw(1); }).el), view);
    function draw(u) {
      const F = frame(0x40, BT[k]), T = F.map(b => b ? 4 : 2), tot = 24 + T.reduce((a, x) => a + x, 0) + 1, g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria') }), W = 460 / tot; let x = 10; const pulse = (on, off, c, y, H, w) => { g.append(s('rect', { x, y, width: Math.max(.8, on * w), height: H, ...(c === 'fk' ? { style: 'fill:var(--sub)' } : { class: c }), 'shape-rendering': 'crispEdges' })); x += (on + off) * w; };
      g.append(txt(10, 14, t('all'), 's')); pulse(16, 8, 'fk', 22, 34, W); F.forEach((b, i) => pulse(1, b ? 3 : 1, (i >> 3) + 1 === part ? 'fa' : 'fb', 22, 34, W)); pulse(1, 0, 'fk', 22, 34, W); g.append(line(10, 56, 470, 56, 'ln'), txt(10, 84, t('big'), 's')); x = 14; const w2 = 450 / 32, P = F.slice((part - 1) * 8, part * 8); P.forEach((b, i) => { const x0 = x; pulse(1, b ? 3 : 1, 'fa', 96, 40, w2); g.append(txt((x0 + x) / 2, 156, b, 'm b'), line(x0, 92, x0, 140, 'ln dash')); }); g.append(line(14, 136, x, 136, 'ln')); const val = P.reduce((a, b, i) => a + (b << i), 0); g.append(txt(14, 186, t('rev', { b: P.slice().reverse().join(''), n: val }), 's'));
      const ms = (tot - 1) * .5625; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('ms'), ms.toFixed(1) + ' ms'), rd(t('val'), val)), msg(t('m' + (part - 1), { n: val, a: part === 4 ? 255 - val : '' }))); if (!u) return; seen[k + part] = 1; if (Object.keys(BT).filter(b => seen[b + 3]).length >= 3) api.done(0); if (Object.keys(BT).some(b => seen[b + 3] && seen[b + 4])) api.done(1);
    }
    draw();
  });

  add('statesend', (el, t, api) => {
    const L = [t('l0'), t('l1'), t('l2')]; let mode = 0, blk = false, R, D, lostSeen = [0, 0]; const view = h('div'), init = () => { R = { on: 0, tm: 26, md: 0 }; D = { on: 0, tm: 26, md: 0 }; }; init();
    el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('way')), pick([['0', t('w0')], ['1', t('w1')]], '0', v => { mode = +v; init(); draw(); }).el), h('div', { class: 'row' }, ...['on', 'up', 'dn', 'md'].map(k => btn(t('b_' + k), () => press(k), k === 'on' ? 'primary' : ''))), h('div', { class: 'row' }, (() => { const b = btn(t('blk'), () => { blk = !blk; b.setAttribute('aria-pressed', String(blk)); b.classList.toggle('on', blk); draw(); }, 'sm'); b.setAttribute('aria-pressed', 'false'); return b; })()), view);
    const app = (o, k) => { if (k === 'on') o.on ^= 1; if (k === 'up') o.tm = Math.min(30, o.tm + 1); if (k === 'dn') o.tm = Math.max(18, o.tm - 1); if (k === 'md') o.md = (o.md + 1) % 3; }, same = () => R.on === D.on && R.tm === D.tm && R.md === D.md;
    function press(k) { const was = same(); app(R, k); if (!blk) { if (mode) D = { ...R }; else app(D, k); } if (!same() && !mode && !blk && !was) api.done(0); if (mode && !was && same()) api.done(1); draw(k); }
    function draw(k) {
      const g = svg(480, 150, { 'data-fit': 1, 'aria-label': t('aria') }), card = (x, o, n, c) => { g.append(s('rect', { x, y: 26, width: 170, height: 112, rx: 10, class: c }), txt(x + 85, 18, n, 'm s'), txt(x + 85, 62, o.on ? t('run') : t('off'), 'm b'), txt(x + 85, 94, o.tm + '℃', 'm l'), txt(x + 85, 124, L[o.md], 'm s')); }; card(10, R, t('rem'), 'bxb'); card(300, D, t('dev'), same() ? 'bxg' : 'bxr'); g.append(line(188, 82, 292, 82, 'ln ' + (blk ? 'lnr dash' : 'lna')), txt(240, 72, k ? (mode ? t('sendall') : t('send1')) : '', 'm s'), txt(240, 102, blk ? t('ng') : k ? t('okk') : '', 'm s ' + (blk ? 'r' : '')));
      view.replaceChildren(g, msg(t(same() ? (mode && k ? 's3' : 's0') : blk ? 's1' : 's2'), same() ? '' : 'ng'));
    }
    draw();
  });
})();
