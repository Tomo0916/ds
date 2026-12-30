/* 単元「ビットと2進数」の体験ツール */
(() => {
  const { add, h, svg, s, txt, box, line, path, btn, bits, slider, bin, inline } = window.CS;

  /* 2段階と10段階に同じノイズを加えて送る */
  add('noise', (el, t, api) => {
    const W = 720, H = 250, N = 12, VMAX = 3.3;
    let amp = 0.1, run = 0;
    const out = h('div');
    const sl = slider(t('noise'), 0, 2.4, 0.05, amp, v => `±${v.toFixed(2)}V`, v => { amp = v; });
    el.append(sl.el, h('div', { class: 'row' }, btn(t('send'), () => { run++; draw(); }, 'primary')), out);
    function panel(levels, title, rnd) {
      const st = VMAX / (levels - 1), x0 = 46, w = W - x0 - 10, y = v => H - 62 - (v + 0.5) / (VMAX + 1) * (H - 84);
      const sent = Array.from({ length: N }, () => Math.floor(rnd() * levels));
      const seen = sent.map(d => d * st + (rnd() * 2 - 1) * amp);
      const got = seen.map(v => Math.max(0, Math.min(levels - 1, Math.round(v / st))));
      const miss = got.filter((g, i) => g !== sent[i]).length;
      const g = svg(W, H, { 'aria-label': `${title} ${t('miss', { n: miss, m: N })}` });
      for (let i = 0; i < levels; i++) { g.append(line(x0, y(i * st), W - 10, y(i * st), 'lns')); if (levels === 2 || i % 3 === 0) g.append(txt(x0 - 8, y(i * st) + 4, (i * st).toFixed(1), 's e')); }
      g.append(txt(4, 14, t('v'), 's'));
      const cw = w / N;
      let d = '';
      sent.forEach((v, i) => { d += `${i ? 'L' : 'M'}${x0 + i * cw} ${y(v * st)}H${x0 + (i + 1) * cw}`; });
      g.append(path(d, 'lnb'));
      seen.forEach((v, i) => {
        const cx = x0 + (i + .5) * cw, bad = got[i] !== sent[i], cy = Math.max(6, Math.min(H - 50, y(v)));
        g.append(line(cx, y(sent[i] * st), cx, cy, bad ? 'lnr' : 'lns'), s('circle', { cx, cy, r: 5, class: bad ? 'fr' : 'fk' }));
        g.append(txt(cx, H - 26, sent[i], 'm mono bl'), txt(cx, H - 6, got[i], 'm mono b ' + (bad ? 'r' : '')));
      });
      g.append(txt(0, H - 26, t('sent'), 's bl'), txt(0, H - 6, t('got'), 's'));
      return [miss, h('div', {}, h('p', { class: 'msg' }, h('b', {}, title), '　', h('span', { class: miss ? 'ng' : 'ok' }, t('miss', { n: miss, m: N }))), g)];
    }
    function draw() {
      const r = window.CS.rng(run * 97 + 5);
      const [m2, a] = panel(2, t('two'), r), [m10, b] = panel(10, t('ten'), r);
      out.replaceChildren(a, b);
      if (run && m10 > 0 && m2 === 0) api.done(0);
      if (run && m2 > 0) api.done(1);
    }
    draw();
  });

  /* ビット数と区別できる数 */
  add('count', (el, t, api) => {
    const out = h('div');
    const sl = slider(t('bits'), 1, 10, 1, 3, v => String(v), draw);
    el.append(sl.el, out);
    let touched = false;
    function draw(b) {
      const n = 2 ** b, cols = Math.min(32, 2 ** Math.ceil(b / 2 + (b > 4 ? .5 : 0))), rows = n / cols, c = 640 / 32;
      const size = b <= 4 ? 34 : b <= 6 ? 24 : 18;
      const W = 640, x0 = (W - cols * size) / 2;
      const g = svg(W, rows * size + 4, { 'aria-label': t('n', { b, n }) });
      for (let i = 0; i < n; i++) g.append(box(x0 + (i % cols) * size + 1, Math.floor(i / cols) * size + 1, size - 3, size - 3, i < n / 2 ? 'bxs' : 'bxa', 3));
      const kids = [h('p', { style: 'font-size:20px;margin:8px 0' }, h('b', {}, t('n', { b, n }))), g];
      if (b <= 4) kids.push(h('p', { class: 'lbl' }, t('few')), h('div', { class: 'cellg' }, ...Array.from({ length: n }, (_, i) => h('span', { class: 'cell ' + (i < n / 2 ? '' : 'a') }, bin(i, b)))));
      out.replaceChildren(...kids);
      if (touched) { if (b === 6) api.done(0); if (b === 9) api.done(1); }
      touched = true;
    }
    draw(3);
  });

  add('place', (el, t) => {
    const W = 720, g = svg(W, 230, { 'aria-label': `${t('dec')} ${t('sumd')} / ${t('bin')} ${t('sumb')}` });
    const row = (y, title, ds, ws, sum, on) => {
      g.append(txt(0, y + 40, title, 'b'));
      ds.forEach((d, i) => {
        const x = 200 + (4 - ds.length + i) * 82;
        g.append(txt(x + 34, y + 10, '×' + ws[i], 'm s'), box(x, y + 16, 68, 44, on(d) ? 'bxa' : 'bxs'), txt(x + 34, y + 46, d, 'm xl mono b'));
      });
      g.append(txt(200 + 4 * 82 + 176, y + 44, sum, 'e mono'));
    };
    row(4, t('dec'), ['3', '4', '5'], [100, 10, 1], t('sumd'), () => true);
    row(120, t('bin'), ['1', '1', '0', '1'], [8, 4, 2, 1], t('sumb'), d => d === '1');
    el.append(g);
  });

  const W8 = [128, 64, 32, 16, 8, 4, 2, 1];
  add('cards', (el, t, api) => {
    const out = h('div');
    const b = bits(8, { labels: W8, value: 0, on: draw });
    el.append(b.el, out);
    function draw(v) {
      const on = W8.filter(w => v & w);
      out.replaceChildren(h('p', { class: 'read' }, h('span', {}, t('sum'), h('b', {}, v)), h('span', {}, t('bin'), h('b', {}, bin(v, 8)))), h('p', { class: 'msg mono' }, on.length ? on.join(' + ') + ' = ' + v : t('none')));
      [13, 100, 255].forEach((x, i) => { if (v === x) api.done(i); });
    }
    draw(0);
  });

  add('convert', (el, t, api) => {
    let n = 42, r = 42, i = 0, ds = [];
    const inp = h('input', { type: 'text', class: 'in', inputmode: 'numeric', value: '42', 'aria-label': t('num') });
    const msg = h('p', { class: 'msg' }), log = h('ol', { class: 'lbl' }), row = h('div', { class: 'bitrow' });
    const st = btn(t('step'), step, 'primary'), al = btn(t('all'), () => { while (i < 8) step(); });
    el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('num')), inp, btn(t('start'), begin)), row, h('div', { class: 'row' }, st, al), msg, log);
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') begin(); });
    function begin() {
      const v = Number(inp.value.normalize('NFKC'));
      if (!Number.isInteger(v) || v < 0 || v > 255 || inp.value.trim() === '') { msg.textContent = t('range'); return; }
      n = r = v; i = 0; ds = []; log.replaceChildren(); msg.innerHTML = t.html('ready'); draw();
    }
    function step() {
      if (i >= 8) return;
      const w = W8[i], can = r >= w;
      log.append(h('li', { html: t.html(can ? 'can' : 'cannot', { r, w, q: r - w }) }));
      if (can) r -= w; ds.push(can ? 1 : 0); i++;
      msg.innerHTML = i === 8 ? t.html('fin', { n, b: ds.join('') }) : '';
      if (i === 8) api.done(0);
      draw();
    }
    function draw() {
      row.replaceChildren(...W8.map((w, k) => h('span', { class: 'sw', 'aria-pressed': ds[k] ? 'true' : 'false', style: k === i ? 'border-color:var(--acc)' : '' }, h('small', {}, w), ds[k] === undefined ? '?' : String(ds[k]))));
      st.disabled = al.disabled = i >= 8;
    }
    begin();
  });

  add('hex', (el, t, api) => {
    const out = h('div');
    const w4 = [8, 4, 2, 1, 8, 4, 2, 1];
    const b = bits(8, { labels: w4, value: 0x3C, on: draw });
    b.el.style.gap = '6px'; b.el.children[4].style.marginLeft = '10px';
    el.append(b.el, out);
    function draw(v) {
      const H = '0123456789ABCDEF', a = v >> 4, c = v & 15;
      out.replaceChildren(h('p', { class: 'msg mono' }, `${bin(a, 4)} = ${a} → ${H[a]}　　${bin(c, 4)} = ${c} → ${H[c]}`), h('p', { class: 'read' }, h('span', {}, t('hexl'), h('b', {}, H[a] + H[c])), h('span', {}, t('decl'), h('b', {}, v))));
      if (v === 0xA5) api.done(0); if (v === 0xFF) api.done(1);
    }
    draw(0x3C);
  });

  add('add8', (el, t, api) => {
    const a = bits(8, { labels: W8, value: 0b11111110, on: draw }), b = bits(8, { labels: W8, value: 0b00000001, on: draw });
    const car = h('div', { class: 'bitrow' }), ans = h('div', { class: 'bitrow' }), msg = h('p', { class: 'msg' }), va = h('span', { class: 'mono' }), vb = h('span', { class: 'mono' });
    el.append(h('p', { class: 'lbl' }, t('carry')), car, h('p', { class: 'lbl' }, 'A = ', va), a.el, h('p', { class: 'lbl' }, 'B = ', vb), b.el, h('p', { class: 'lbl' }, t('ans')), ans, msg);
    function draw() {
      if (!b) return;
      const x = a.v, y = b.v, sum = x + y, c = sum & 255;
      let k = 0; const cs = [];
      for (let i = 0; i < 8; i++) { cs.unshift(k); k = ((x >> i & 1) + (y >> i & 1) + k) >> 1; }
      car.replaceChildren(...cs.map(v => h('span', { class: 'cell ' + (v ? 'a' : '') }, v)));
      ans.replaceChildren(...[...bin(c, 8)].map(d => h('span', { class: 'sw', 'aria-pressed': d === '1' ? 'true' : 'false' }, d)));
      va.textContent = x; vb.textContent = y;
      msg.innerHTML = k ? t.html('over', { a: x, b: y, s: sum, c, d: 256 }) : t.html('fine', { a: x, b: y, c });
      msg.className = 'msg ' + (k ? 'ng' : '');
      if (started) { if ((x === 255 && y === 1) || (x === 1 && y === 255)) api.done(0); if ((x === 100 && y === 200) || (x === 200 && y === 100)) api.done(1); }
      started = true;
    }
    let started = false;
    draw();
  });
})();
