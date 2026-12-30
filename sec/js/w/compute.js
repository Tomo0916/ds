(() => {
  const { add, h, s, svg, txt, line, box, say, btn, slider } = window.CS;
  add('shamir', (el, t, api) => {
    const S = 37, A = 9, sel = []; const g = h('div'), m = say(), names = ['A', 'B', 'C', 'D', 'E'];
    const bs = names.map((n, i) => btn(t('p', { n }), () => { const k = sel.indexOf(i); if (k >= 0) sel.splice(k, 1); else { if (sel.length === 2) sel.shift(); sel.push(i); } draw(); })); el.append(h('div', { class: 'row' }, ...bs), g, m.el); draw();
    function draw() {
      const W = 640, H = 300, X = x => 60 + x * 100, Y = v => 270 - v * 2.4, y = i => S + A * (i + 1), v = svg(W, H, { 'aria-label': 'line' }); bs.forEach((b, i) => { b.classList.toggle('on', sel.includes(i)); b.setAttribute('aria-pressed', String(sel.includes(i))); });
      v.append(line(X(0), 14, X(0), 276, 'ln'), line(X(0), 270, 620, 270, 'ln')); [0, 50, 100].forEach(q => v.append(txt(X(0) - 8, Y(q) + 5, q, 'e s')));
      if (sel.length === 1) { const i = sel[0], p = [X(i + 1), Y(y(i))]; for (let q = 0; q <= 100; q += 12.5) v.append(line(X(0), Y(q), p[0], p[1], 'lns dash')); }
      if (sel.length === 2) { v.append(line(X(0), Y(S), X(5.4), Y(S + A * 5.4), 'lna'), s('circle', { cx: X(0), cy: Y(S), r: 9, class: 'bxa', style: 'fill:var(--acc)' }), txt(X(0) + 14, Y(S) - 12, S, 'l b')); }
      sel.forEach(i => v.append(s('circle', { cx: X(i + 1), cy: Y(y(i)), r: 8, style: 'fill:var(--ink)' }), txt(X(i + 1), Y(y(i)) + 28, `${names[i]} (${i + 1}, ${y(i)})`, 'm')));
      g.replaceChildren(v); m.set(sel.length === 0 ? t('zero') : sel.length === 1 ? t('one') : t('two', { s: S }), sel.length === 2 ? 'ok' : ''); if (sel.length === 1) api.done(0); if (sel.length === 2) api.done(1);
    }
  });
  add('homo', (el, t, api) => {
    const pw = (b, e) => { let r = 1; for (let i = 0; i < e; i++) r = r * b % 33; return r; }; let mv = 0, ready = 0; const o = h('div', { class: 'scroll' }), m = say();
    const a = slider(t('a'), 2, 8, 1, 4, String, () => { mv++; draw(); }), b = slider(t('b'), 2, 8, 1, 7, String, () => { mv++; draw(); }); el.append(a.el, b.el, o, m.el); ready = 1; draw();
    function draw() { if (!ready) return; const x = pw(a.v, 3), y = pw(b.v, 3), z = x * y % 33, d = pw(z, 7); const r = (l, v, c) => h('tr', {}, h('td', {}, l), h('td', { class: 'mono ' + c, style: 'font-size:20px;font-weight:600' }, v)); o.replaceChildren(h('table', { class: 't' }, r(t('ea'), x, 'ng'), r(t('eb'), y, 'ng'), r(t('mul'), z, 'ng'), r(t('dec'), d, 'ok'), r(t('true'), a.v * b.v % 33, ''))); m.set(t('ok'), 'ok'); if (mv > 2) api.done(0); }
  });
  add('cave', (el, t, api) => {
    let r = []; const c = h('div', { class: 'cellg' }), p = h('b'), m = say(); const one = () => { if (r.includes(0)) return; const v = Math.random() < .5 ? 1 : 0; r.push(v); draw(); return v; };
    el.append(h('div', { class: 'row' }, btn(t('go'), one, 'primary'), btn(t('go10'), () => { let n = 0; while (one() === 1 && n++ < 40); }), btn(t('again'), () => { r = []; draw(); })), c, h('div', { class: 'read' }, t('read'), p), m.el); draw();
    function draw() { c.replaceChildren(...r.map(v => h('span', { class: 'cell ' + (v ? 'g' : 'r') }, t(v ? 'ok' : 'ng')))); p.textContent = r.length ? '1 / ' + (2 ** r.length).toLocaleString() : '1'; m.set(t('msg')); if (r.includes(0)) api.done(0); }
  });
})();
