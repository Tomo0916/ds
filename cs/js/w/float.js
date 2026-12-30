/* 単元「小数の表し方と誤差」の体験ツール */
(() => {
  const { add, h, svg, s, txt, line, box, btn, bits, slider, pick, bin } = window.CS;
  const m = v => String(v).replace('-', '−');

  add('fcards', (el, t, api) => {
    const W = [8, 4, 2, 1, '1/2', '1/4', '1/8', '1/16'], out = h('div');
    const b = bits(8, { labels: W, value: 0, on: draw });
    b.el.children[4].style.marginLeft = '14px';
    el.append(b.el, out);
    function draw(v) {
      const x = v / 16, on = W.filter((_, i) => v >> (7 - i) & 1), bs = bin(v, 8);
      out.replaceChildren(h('p', { class: 'read' }, h('span', {}, t('sum'), h('b', {}, x)), h('span', {}, t('bin'), h('b', {}, bs.slice(0, 4).replace(/^0{1,3}/, '') + '.' + bs.slice(4)))),
        h('p', { class: 'msg mono' }, on.length ? on.join(' + ') + ' = ' + x : t('none')), x > 0 && x < 0.5 ? h("p", { class: "msg" }, t("near", { d: +Math.abs(x - 0.1).toFixed(4) })) : "");
      if (x === 5.75) api.done(0); if (x === 0.625) api.done(1); if (x === 0.125) api.done(2);
    }
    draw(0);
  });

  add('tenth', (el, t, api) => {
    const K = 1000; let x = 100, r = 100, seen, ds, over;
    const log = h('ol', { class: 'lbl' }), msg = h('p', { class: 'msg' }), now = h('p', { class: 'msg mono' });
    const f = v => String(v / K), st = btn(t('step'), step, 'primary');
    const reset = v => { x = r = v; seen = [v]; ds = ''; over = false; log.replaceChildren(); msg.textContent = ''; now.textContent = t('now', { b: '0.' }); st.disabled = false; };
    el.append(pick([100, 200, 300, 500, 625, 750, 900].map(v => [v, f(v)]), 100, reset).el, h('div', { class: 'row' }, st), now, log, msg);
    function step() {
      if (over) return;
      const b = r * 2, d = b >= K ? 1 : 0, r2 = b - d * K;
      ds += d; log.append(h('li', { html: t.html('row', { a: f(r), b: f(b), d, r: f(r2) }) }));
      const at = seen.indexOf(r2); r = r2;
      now.textContent = t('now', { b: '0.' + ds });
      if (r2 === 0) { over = true; msg.innerHTML = t.html('end', { x: f(x), b: '0.' + ds }); api.done(1); }
      else if (at >= 0) { over = true; now.textContent = t('now', { b: '0.' + ds.slice(0, at) + '(' + ds.slice(at) + ')(' + ds.slice(at) + ')…' }); msg.innerHTML = t.html('loop', { r: f(r2), x: f(x) }); if (x === 100) api.done(0); }
      else seen.push(r2);
      st.disabled = over;
    }
    reset(100);
  });

  /* 16ビット浮動小数点数 */
  const dec = v => { const sg = v >> 15 ? -1 : 1, e = v >> 10 & 31, f = v & 1023; if (e === 31) return f ? NaN : sg * Infinity; return e ? sg * (1 + f / 1024) * 2 ** (e - 15) : sg * f / 1024 * 2 ** -14; };
  function enc(x) { /* いちばん近い並び（同じ近さなら偶数の側） */
    const sg = x < 0 ? 0x8000 : 0; x = Math.abs(x); let lo = 0, hi = 0x7c00;
    while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (dec(mid) <= x) lo = mid; else hi = mid; }
    const a = x - dec(lo), b = dec(hi) - x; return sg | (a < b || (a === b && !(lo & 1)) ? lo : hi);
  }
  add('f16', (el, t, api) => {
    let flips = 9, preset = 0;
    const out = h('div');
    const b = bits(16, { value: enc(1), on: v => { flips++; draw(v); }, cls: i => i === 0 ? 'fs1' : i < 6 ? 'fe1' : 'fm1' });
    b.el.classList.add('b16');
    b.el.children[1].style.marginLeft = '6px'; b.el.children[6].style.marginLeft = '6px';
    const put = (x) => { b.set(enc(x)); flips = x === 1 ? 0 : 9; if (x === 0.1) api.done(0); };
    el.append(h('style', {}, '.b16 .sw{min-width:0;font-size:17px;min-height:46px;border-width:1.5px}.b16{gap:2px}.b16 .fe1{border-color:var(--acc)}.b16 .fm1{border-color:var(--blue)}.b16 .fe1[aria-pressed=true]{background:var(--acc);color:#fff}.b16 .fm1[aria-pressed=true]{background:var(--blue);color:var(--card)}'),
      b.el, h('p', { class: 'lbl' }, `${t('s')} 1　|　`, h('span', { style: 'color:var(--acctext)' }, `${t('e')} 5`), '　|　', h('span', { style: 'color:var(--blue)' }, `${t('m')} 10`)), h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('set')), ...[1, 0.1, 0.5, -2, 100, 2048].map(x => btn(m(x), () => put(x), 'sm'))), out);
    function draw(v) {
      const x = dec(v), e = v >> 10 & 31, f = v & 1023;
      const str = Number.isNaN(x) ? 'NaN' : x === Infinity ? '∞' : x === -Infinity ? '−∞' : m(Object.is(x, -0) ? '-0' : x);
      out.replaceChildren(h('p', { class: 'read' }, h('span', {}, t('val'), h('b', { class: 'vv' }, str))),
        e === 31 ? h('p', { class: 'msg' }, t('inf')) : e === 0 ? h('p', { class: 'msg' }, t('sub')) : h('ul', { class: 'lbl' }, h('li', { html: t.html('exp', { e, p: m(e - 15) }) }), h('li', { html: t.html('frac', { f: 1 + f / 1024 }) })));
      if (x === 1.5 && flips === 1) api.done(1); if (x === 6) api.done(2); if (x === 65504) api.done(3);
    }
    flips = 0; draw(b.v);
  });

  add('gaps', (el, t, api) => {
    const out = h('div'), sl = slider(t('bits'), 1, 5, 1, 2, v => String(v), v => draw(v, true));
    el.append(sl.el, out);
    function draw(b, u) {
      const X = v => 14 + v * 28.2, g = svg(480, 90, { 'aria-label': t('bits') + ' ' + b });
      g.append(line(X(0), 50, X(16), 50, 'ln'));
      for (let e = 0; e < 4; e++) { const lo = 2 ** e, gap = lo / 2 ** b; if (e % 2 === 0) g.insertBefore(s('rect', { x: X(lo), y: 14, width: X(2 * lo) - X(lo), height: 36, class: 'fx' }), g.firstChild); for (let k = 0; k < 2 ** b; k++) { const v = lo + k * gap; g.append(line(X(v), 22, X(v), 50, 'lna')); } }
      g.append(line(X(16), 22, X(16), 50, 'lna'));
      [1, 2, 4, 8, 16].forEach(v => g.append(line(X(v), 50, X(v), 58, 'ln'), txt(X(v), 76, v, 'm')));
      out.replaceChildren(g, h('ul', { class: 'lbl' }, ...[0, 1, 2, 3].map(e => h('li', {}, t('g', { a: 2 ** e, b: 2 ** (e + 1), g: 2 ** e / 2 ** b })))));
      if (u && b >= 4) api.done(0);
    }
    draw(2);
  });
})();
