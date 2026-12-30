/* 単元「負の数の表し方」の体験ツール */
(() => {
  const { add, h, svg, s, txt, line, path, btn, bits, slider, pick, bin, anim } = window.CS;
  const m = v => String(v).replace('-', '−');
  const s8 = v => (v & 255) > 127 ? (v & 255) - 256 : v & 255;

  /* 4ビットの数の円。task(1) は 7→−8 */
  add('wheel', (el, t, api) => {
    let sig = false, at = 3, timer = null, trail = null;
    const val = v => sig ? (v > 7 ? v - 16 : v) : v;
    const pos = (v, r) => { const a = -Math.PI / 2 + v * Math.PI / 8; return [320 + r * Math.cos(a), 200 + r * Math.sin(a)]; };
    const stage = h('div'), msg = h('p', { class: 'msg', 'aria-live': 'polite' });
    const move = n => {
      clearInterval(timer); const from = at; let k = 0; trail = from; lock(true);
      const fin = () => { clearInterval(timer); lock(false); msg.textContent = t('moved', { n }) + '。' + t('now', { b: bin(at, 4), v: m(val(at)) }); if (sig && n === 14 && from === 3) api.done(0); if (sig && n === 1 && from === 7) api.done(1); };
      if (!anim()) { at = (at + n) % 16; draw(n); fin(); return; }
      timer = setInterval(() => { if (!el.isConnected) return clearInterval(timer); at = (at + 1) % 16; k++; draw(k); if (k >= n) fin(); }, n > 4 ? 170 : 260);
    };
    const bs = [btn(t('p1'), () => move(1), 'primary'), btn(t('p14'), () => move(14), 'primary'), btn(t('set3'), () => { at = 3; draw(0); msg.textContent = t('now', { b: bin(at, 4), v: m(val(at)) }); })];
    const lock = d => bs.forEach(b => { b.disabled = d; });
    el.append(pick([[false, t('uns')], [true, t('sig')]], sig, v => { sig = v; draw(0); msg.textContent = t('now', { b: bin(at, 4), v: m(val(at)) }); }).el, stage, h('div', { class: 'row' }, ...bs), msg);
    function draw(steps) {
      const g = svg(480, 400, { viewBox: '80 0 480 400', 'aria-label': t('now', { b: bin(at, 4), v: m(val(at)) }) });
      g.append(s('circle', { cx: 320, cy: 200, r: 132, class: 'lns' }));
      if (steps) {
        const [x1, y1] = pos(trail, 88), [x2, y2] = pos(trail + steps, 88);
        g.append(path(`M${x1} ${y1}A88 88 0 ${steps > 8 ? 1 : 0} 1 ${x2} ${y2}`, 'lna'), s('circle', { cx: x2, cy: y2, r: 5, class: 'fa' }));
      }
      for (let v = 0; v < 16; v++) {
        const [x, y] = pos(v, 132), [bx, by] = pos(v, 176), cur = v === at, neg = sig && v > 7;
        g.append(s('circle', { cx: x, cy: y, r: 20, class: cur ? 'bxk' : neg ? 'bxa' : 'bx' }), txt(x, y + 5, m(val(v)), 'm b ' + (cur ? 'inv' : '')), txt(bx, by + 5, bin(v, 4), 'm mono' + (cur ? ' b' : '')));
      }
      if (sig) g.append(line(320, 26, 320, 40, 'lns'));
      stage.replaceChildren(g);
    }
    draw(0); msg.textContent = t('now', { b: bin(at, 4), v: m(val(at)) });
  });

  const W = ['−128', 64, 32, 16, 8, 4, 2, 1];
  add('sbits', (el, t, api) => {
    const out = h('div'), b = bits(8, { labels: W, neg: true, value: 0, on: draw });
    el.append(b.el, out);
    function draw(v) {
      const on = W.filter((_, i) => v >> (7 - i) & 1), x = s8(v);
      out.replaceChildren(h('p', { class: 'read' }, h('span', {}, t('sum'), h('b', {}, m(x))), h('span', {}, t('uns'), h('b', {}, v))), h('p', { class: 'msg mono' }, on.length ? on.join(' + ') + ' = ' + m(x) : t('none')));
      [-1, -128, -37].forEach((y, i) => { if (x === y) api.done(i); });
    }
    draw(0);
  });

  add('negate', (el, t, api) => {
    let used = false;
    const b = bits(8, { labels: W, neg: true, value: 12, on: draw }), out = h('div');
    const row = v => h('div', { class: 'bitrow' }, ...[...bin(v, 8)].map(d => h('span', { class: 'sw', 'aria-pressed': d === '1' ? 'true' : 'false' }, d)));
    const lx = h('b', { class: 'mono' });
    el.append(h('p', { class: 'lbl' }, t('x') + '　', lx), b.el, out, h('div', { class: 'row' }, btn(t('use'), () => { const was = s8(b.v), r = (~b.v + 1) & 255; b.set(r); if (s8(r) === 5 && was === -5) api.done(1); })));
    function draw(v) {
      const inv = ~v & 255, r = (inv + 1) & 255, x = s8(v);
      lx.textContent = m(x);
      out.replaceChildren(h('p', { class: 'lbl' }, t('inv') + '　', h('b', { class: 'mono' }, m(s8(inv)))), row(inv), h('p', { class: 'lbl' }, t('chk')), h('p', { class: 'lbl' }, t('neg') + '　', h('b', { class: 'mono' }, m(s8(r)))), row(r), h('p', { class: 'msg ng' }, x === -128 ? t('odd') : ''));
      if (x === 5) api.done(0); if (x === -128) api.done(2);
    }
    draw(12);
  });

  add('addS', (el, t, api) => {
    let mixed = 0; const out = h('div'); let a = 60, b = 30;
    const f = v => m(v);
    const sa = slider('A', -128, 127, 1, a, f, v => { a = v; draw(true); }), sb = slider('B', -128, 127, 1, b, f, v => { b = v; draw(true); });
    el.append(sa.el, sb.el, out);
    function draw(u) {
      const sum = a + b, c = s8(sum), bad = sum !== c, X = v => 240 + v * .86;
      const g = svg(480, 120, { 'aria-label': m(c) });
      g.append(s('rect', { x: X(-128), y: 44, width: X(127) - X(-128), height: 22, class: 'bxg', rx: 4 }), line(X(-256), 55, X(254), 55, 'lns'));
      for (const v of [-128, 0, 127]) g.append(line(X(v), 40, X(v), 70, 'ln'), txt(X(v), 88, m(v), 'm s'));
      if (bad) g.append(line(X(sum), 55, X(c), 55, 'lnr dash'), s('circle', { cx: X(sum), cy: 55, r: 7, class: 'bxr' }), txt(X(sum), 30, m(sum), 'm r'));
      g.append(s('circle', { cx: X(c), cy: 55, r: 8, class: bad ? 'fr' : 'fg' }), txt(X(c), bad ? 112 : 30, m(c), 'm b'));
      out.replaceChildren(g, h('div', { class: 'cellg mono' }, `${bin(a & 255, 8)} + ${bin(b & 255, 8)} → ${bin(c & 255, 8)}`), h('p', { class: 'msg ' + (bad ? 'ng' : '') }, t(bad ? 'bad' : 'good', { a: m(a), b: b < 0 ? `(${m(b)})` : b, s: m(sum), c: m(c) })), h('p', { class: 'lbl' }, t('rule')));
      if (!u) return;
      if (bad && a > 0) api.done(0); if (bad && a < 0) api.done(1); if (a * b < 0 && ++mixed >= 3) api.done(2);
    }
    draw();
  });
})();
