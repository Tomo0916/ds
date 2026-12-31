/* 「ヒープ」に足した体験 */
(() => {
  const { add, h, s, svg, txt, line, slider, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = (m, c) => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, c ? h('b', { class: c }, m) : m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x);

  add('medstream', (el, t, api) => {
    let A, seq, out = false; const view = h('div'), SRC = [310, 280, 450, 390, 330, 520, 300, 360, 410, 340, 370, 290, 480]; const reset = () => { A = SRC.slice(0, 3); seq = 3; out = false; }; reset(); el.append(view);
    const lo = [], hi = [];
    function draw(u) {
      const S = [...A].sort((a, b) => a - b), k = Math.ceil(S.length / 2), L = S.slice(0, k), R = S.slice(k), med = !S.length ? 0 : S.length % 2 ? L[k - 1] : (L[k - 1] + R[0]) / 2, avg = S.length ? S.reduce((a, b) => a + b, 0) / S.length : 0, g = svg(480, 226, { 'aria-label': t('aria') });
      const heapify = (a, c) => { const q = []; a.forEach(v => { q.push(v); let i = q.length - 1; while (i && c(q[i], q[(i - 1) >> 1])) { const p = (i - 1) >> 1; [q[i], q[p]] = [q[p], q[i]]; i = p; } }); return q; }, inA = x => A.filter(v => x.includes(v)); const HL = heapify(inA(L), (a, b) => a > b), HR = heapify(inA(R), (a, b) => a < b);
      const tree = (H, cx, cl, up) => H.forEach((v, i) => { const d = Math.floor(Math.log2(i + 1)), n = 1 << d, p = i + 1 - n, W = 200, x = cx - W / 2 + (p + .5) * W / n, y = 62 + d * 52; if (i) { const pi = (i - 1) >> 1, pd = d - 1, pn = 1 << pd, px = cx - W / 2 + (pi + 1 - pn + .5) * W / pn; g.append(line(x, y - 14, px, y - 38, 'lns')); } g.append(s('rect', { x: x - 23, y: y - 14, width: 46, height: 28, rx: 8, style: `fill:var(--${i ? cl + 'soft' : cl});${i ? '' : ''}` })); const z = txt(x, y + 5, v, 'm s mono'); if (!i) z.setAttribute('style', 'fill:#101114;font-weight:700'); g.append(z); });
      g.append(txt(118, 22, t('lo'), 'm s'), txt(362, 22, t('hi'), 'm s'), s('line', { x1: 240, y1: 32, x2: 240, y2: 190, class: 'dash lns' })); tree(HL, 118, 'blue'); tree(HR, 362, 'acc');
      view.replaceChildren(g, h('div', { class: 'row' }, btn(t('add'), () => { if (seq < SRC.length) A.push(SRC[seq++]); draw(1); }, 'pri'), btn(t('big'), () => { if (!A.includes(9000)) { A.push(9000); out = true; } draw(1); }), btn(t('re'), () => { reset(); draw(); })), h('div', { class: 'read' }, rd(t('n'), t('ko', { n: A.length })), rd(t('med'), A.length ? t('man', { n: Math.round(med) }) : '－', 'ok'), rd(t('avg'), A.length ? t('man', { n: Math.round(avg) }) : '－', out ? 'ng' : '')), msg(t(!A.length ? 's0' : out ? 's3' : A.length % 2 ? 's1' : 's2'))); if (!u) return; if (A.length >= 7) api.done(0); if (out && A.length >= 6) api.done(1);
    }
    draw();
  });
})();
