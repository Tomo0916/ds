/* 単元「配列・リスト・スタック・キュー」 */
(() => {
  const { add, h, s, svg, txt, box, line, path, arrow, btn, slider, pick } = window.CS;
  add('arrlink', (el, t, api) => {
    let A, tot, mark, msg, cnt, fr, at = 5, nx = 10; const view = h('div'), m = h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }), bg = h('button', { type: 'button', class: 'btn primary', onclick: () => op('g') });
    el.append(slider(t('at'), 0, 7, 1, at, v => String(v), v => { at = v; bg.innerHTML = t.html('get', { n: at }); }).el, h('div', { class: 'row' }, bg, btn(t('front'), () => op('f')), btn(t('mid'), () => op('m')), btn(t('last'), () => op('l')), btn(t('reset'), init, 'sm')), view, m); bg.innerHTML = t.html('get', { n: at });
    function init() { A = [31, 58, 12, 77, 40, 95, 23, 66]; tot = [0, 0]; mark = [[], []]; cnt = null; msg = 'm0'; fr = 0; nx = 10; draw(); }
    function op(k) {
      const n = A.length; let a, b, p; if (k !== 'g' && n >= 12) { msg = 'full'; m.textContent = t(msg); return; }
      if (k === 'g') { a = 1; b = at + 1; mark = [[at], Array.from({ length: at + 1 }, (_, i) => i)]; if (at === 7) api.done(1); } else { p = k === 'f' ? 0 : k === 'l' ? n : n >> 1; A.splice(p, 0, nx++); a = n - p + 1; b = k === 'f' ? 1 : p + 1; mark = [Array.from({ length: n - p + 1 }, (_, i) => p + i), Array.from({ length: b }, (_, i) => k === 'f' ? 0 : i)]; if (k !== 'f') mark[1].push(p); }
      fr = k === 'f' ? fr + 1 : 0; if (fr >= 3) api.done(0); tot[0] += a; tot[1] += b; cnt = [a, b]; msg = 'm' + k; draw();
    }
    function draw() {
      const g = svg(480, 214, { 'aria-label': `${t('arr')} / ${t('lnk')}` }), W = 39;
      g.append(txt(0, 16, t('arr'), 'b'), txt(0, 110, t('lnk'), 'b')); if (cnt) g.append(txt(478, 16, t('ca', { n: cnt[0] }), 'e b'), txt(478, 110, t('cl', { n: cnt[1] }), 'e b'));
      A.forEach((v, i) => { const on = mark[0].includes(i); g.append(box(4 + i * W, 28, W, 40, on ? 'bxa' : 'bx', 0), txt(4 + i * W + W / 2, 54, v, 'm b mono'), txt(4 + i * W + W / 2, 84, i, 'm s mono')); });
      const P = A.map((_, i) => [4 + i * W, 128 + (i * 37 % 3) * 20]); P.forEach(([x, y], i) => { if (i < P.length - 1) g.append(arrow(x + 30, y + 13, P[i + 1][0] - 1, P[i + 1][1] + 13, 'ln')); }); P.forEach(([x, y], i) => { g.append(box(x, y, 30, 27, mark[1].includes(i) ? 'bxa' : 'bx', 6), txt(x + 15, y + 19, A[i], 'm b mono')); });
      view.replaceChildren(g, h('p', { class: 'lbl' }, t('total', { a: tot[0], b: tot[1] }))); m.textContent = t(msg);
    }
    init();
  });
  add('grow', (el, t, api) => {
    let n = 20, k = 'one'; const view = h('div');
    el.append(pick([['one', t('one')], ['dbl', t('dbl')]], k, v => { k = v; draw(true); }).el, slider(t('n'), 1, 64, 1, n, v => String(v), v => { n = v; draw(true); }).el, view);
    const sim = (m, n) => { let cap = 1, c = 0; const S = []; for (let i = 0; i < n; i++) { let cp = 0; if (i === cap) { cp = i; cap = m === 'one' ? cap + 1 : cap * 2; } c += cp; S.push([cp, c]); } return S; };
    function draw(u) {
      const S = sim(k, n), c = S[n - 1][1], top = Math.max(16, sim('one', n)[n - 1][1]), g = svg(480, 236, { 'aria-label': t('res', { n, c, a: (c / n).toFixed(1) }).replace(/<[^>]+>/g, '') }), X = i => 44 + i * 6.7, Y = v => 210 - v / top * 180;
      for (let q = 0; q <= 4; q++) g.append(line(44, Y(top * q / 4), 474, Y(top * q / 4), 'lns'), txt(38, Y(top * q / 4) + 4, Math.round(top * q / 4), 'e s'));
      S.forEach(([a, b], i) => { g.append(s('rect', { x: X(i), y: Y(b), width: 5.4, height: Math.max(.5, 210 - Y(b)), class: 'fa', opacity: .35 }), s('rect', { x: X(i), y: Y(a), width: 5.4, height: Math.max(0, 210 - Y(a)), class: 'fa' })); }); g.append(txt(0, 14, t('y'), 's'), txt(474, 230, t('n'), 'e s'));
      view.replaceChildren(g, h('p', { class: 'msg', html: '<b>' + t.html('res', { n, c: c.toLocaleString('en'), a: (c / n).toFixed(1) }) + '</b>' })); if (!u) return; if (n === 64) api.done(k === 'one' ? 0 : 1);
    }
    draw();
  });
  add('paren', (el, t, api) => {
    let q = '(a[b]{c})', i, st, msg, end; const M = { ')': '(', ']': '[', '}': '{' }, view = h('div'), m = h('p', { class: 'msg', 'aria-live': 'polite' }), inp = h('input', { type: 'text', value: q, maxlength: 24, 'aria-label': t('text'), oninput: () => { q = inp.value; init(); } }), b1 = btn(t('step'), () => { step(); draw(); }, 'primary'), b2 = btn(t('all'), () => { while (!end) step(); draw(); });
    el.append(h('p', { class: 'lbl' }, t('text')), inp, h('div', { class: 'row' }, b1, b2, btn(t('reset'), init, 'sm')), view, m);
    function init() { i = 0; st = []; msg = ''; end = false; draw(); }
    const cnt = c => [...q].filter(x => x === c).length;
    function fin(k, v, ok) { end = true; msg = `<b class="${ok ? 'ok' : 'ng'}">${t.html(k, v)}</b>`; if (ok && cnt('(') + cnt('[') + cnt('{') > 0) api.done(0); if (!ok && ['()', '[]', '{}'].every(p => cnt(p[0]) === cnt(p[1]))) api.done(1); }
    function step() {
      if (end) return; if (i >= q.length) return fin(st.length ? 'left' : 'ok', { o: st[st.length - 1] }, !st.length);
      const c = q[i++]; if ('([{'.includes(c)) { st.push(c); msg = t.html('push', { c }); } else if (M[c]) { const o = st[st.length - 1]; if (!o) return fin('bade', { c }); if (o !== M[c]) return fin('bad', { o, c }); st.pop(); msg = t.html('pop', { o }); } else msg = t.html('skip', { c }); if (i >= q.length) { const mm = msg; fin(st.length ? 'left' : 'ok', { o: st[st.length - 1] }, !st.length); msg = mm + '<br>' + msg; }
    }
    function draw() {
      const D = Math.max(st.length, 3), H = 40 + D * 34 + 10, g = svg(480, 74 + H, { 'aria-label': t('st') + ' ' + st.join('') }), W = Math.min(44, 468 / Math.max(1, q.length)); [...q].forEach((c, k) => g.append(box(6 + k * W, 10, W - 4, 42, k === i - 1 ? 'bxa' : k < i ? 'bxs' : 'bx', 6), txt(4 + k * W + W / 2, 38, c, 'm b mono l')));
      const B = 74 + H - 12; g.append(path(`M160 ${B - D * 34 - 8}V${B}H320V${B - D * 34 - 8}`, 'ln', { style: 'stroke-width:3' }), txt(146, B - 6, t('st'), 'e b')); if (!st.length) g.append(txt(240, B - 14, t('empty'), 'm s')); st.forEach((c, k) => g.append(box(170, B - 34 * (k + 1) - 2, 140, 30, k === st.length - 1 ? 'bxa' : 'bxb', 5), txt(240, B - 34 * k - 14, c, 'm b mono l')));
      view.replaceChildren(g); m.innerHTML = msg; b1.disabled = b2.disabled = end;
    }
    init();
  });
})();
