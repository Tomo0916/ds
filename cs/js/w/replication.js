/* 単元「たくさんの機械で同じデータを持つ」 */
(() => {
  const { add, h, s, svg, txt, box, line, path, arrow, btn } = window.CS;

  add('lagfig', (el, t) => {
    const g = svg(720, 270, { 'aria-label': t('title') });
    const col = [[120, 'you', 'bxa'], [370, 'ld', 'bxb'], [610, 'fo', 'bx']];
    col.forEach(([x, k, c]) => g.append(box(x - 80, 12, 160, 36, c, 8), txt(x, 36, t(k), 'm s b'), line(x, 48, x, 258, 'lns')));
    const m = (x1, y1, x2, y2, k, c, f) => g.append(arrow(x1, y1, x2, y2, c, f), txt((x1 + x2) / 2, Math.min(y1, y2) - 6, t(k), 'm s'));
    m(124, 84, 366, 84, 'a1', 'lna', 'fa'); m(366, 118, 124, 118, 'a2', 'lnb', 'fb');
    m(124, 164, 606, 164, 'a3', 'lna', 'fa'); m(606, 200, 124, 200, 'a4', 'lnr', 'fr');
    g.append(arrow(374, 128, 606, 238, 'lnb dash', 'fb'), txt(500, 244, t('a5'), 'm s'));
    el.append(g);
  });

  add('raft', (el, t, api) => {
    let N, cut, c, ev; const out = h('div'), row = h('div', { class: 'row' }), msg = h('p', { class: 'msg', 'aria-live': 'polite' });
    const comp = i => N.map((_, j) => j).filter(j => N[j].up && (!cut || (j < 2) === (i < 2)));
    const comps = () => cut ? [comp(0), comp(2)] : [comp(0)];
    const newer = (a, b) => { const x = a.log[a.log.length - 1]?.term || 0, y = b.log[b.log.length - 1]?.term || 0; return x - y || a.log.length - b.log.length; };
    function init() { N = Array.from({ length: 5 }, () => ({ up: true, term: 1, lead: false, log: [], com: 0 })); N[0].lead = true; cut = false; c = 0; ev = ['', t('start')]; draw(); }
    /* つながっている仲間どうしで、リーダーを決めて、ログをそろえる */
    function settle() {
      const lost = [], el2 = []; let stuck = false;
      comps().forEach(g => {
        if (!g.length) return; const T = Math.max(...g.map(i => N[i].term));
        g.forEach(i => { if (N[i].lead && N[i].term < T) N[i].lead = false; });
        let L = g.find(i => N[i].lead);
        if (L === undefined) { if (g.length < 3) { stuck = true; return; } L = g.reduce((a, b) => newer(N[b], N[a]) > 0 ? b : a); g.forEach(i => { N[i].term = T + 1; N[i].lead = i === L; }); el2.push(L); }
        const ld = N[L];
        g.forEach(i => { const n = N[i]; n.term = ld.term; if (i !== L) { n.log.forEach((e, k) => { if (ld.log[k]?.v !== e.v) lost.push(e.v); }); n.log = ld.log.slice(); } });
        if (g.length >= 3) ld.com = ld.log.length;
        g.forEach(i => { N[i].com = Math.max(0, ld.com); });
      });
      return { lost: [...new Set(lost)], elect: el2, stuck };
    }
    function write(i) {
      const v = 'ABCDEFGHIJKL'[c]; if (!v || N[i].log.length >= 8) { ev = ['', t('full')]; return draw(); } c++;
      N[i].log.push({ v, term: N[i].term }); settle(); const k = comp(i).length;
      if (k >= 3) { ev = ['ok', t('okw', { v, k })]; if (N.filter(n => !n.up).length === 2) api.done(0); } else { ev = ['ng', t('ngw', { v, k })]; if (cut) api.done(2); }
      draw();
    }
    function flip(i) {
      const was = N[i].lead; N[i].up = !N[i].up; if (!N[i].up) N[i].lead = false; const r = settle();
      if (r.elect.length) { ev = ['', t('elect', { n: r.elect[0] + 1, m: N[r.elect[0]].term })]; if (was) api.done(1); } else if (r.lost.length) ev = ['', t('lost', { v: r.lost.join('・') })]; else ev = [r.stuck ? 'ng' : '', t(r.stuck ? 'stuck' : N[i].up ? 'up' : 'down', { n: i + 1 })];
      draw();
    }
    function net() {
      cut = !cut; const r = settle();
      if (cut) ev = ['', t('cutm') + (r.elect.length ? t('elect', { n: r.elect[0] + 1, m: N[r.elect[0]].term }) : '')]; else { ev = ['', t('join') + (r.lost.length ? t('lost', { v: r.lost.join('・') }) : '')]; if (r.lost.length) api.done(3); }
      draw();
    }
    function draw() {
      const g = svg(720, 250, { 'aria-label': t('aria', { n: N.filter(n => n.up).length }) }), W = 132, X = i => 14 + i * 140;
      g.append(line(X(0) + 66, 24, X(4) + 66, 24, 'ln')); for (let i = 0; i < 5; i++) g.append(line(X(i) + 66, 24, X(i) + 66, 44, 'ln'));
      if (cut) g.append(s('rect', { x: X(1) + 118, y: 8, width: 36, height: 32, style: 'fill:var(--card)' }), txt(X(1) + 136, 31, '✕', 'm b r l'), line(X(1) + 136, 44, X(1) + 136, 240, 'lnr dash'));
      N.forEach((n, i) => {
        const e = s('g', { 'data-hit': 1, role: 'button', tabindex: 0, 'aria-label': t(n.up ? 'tip1' : 'tip0', { n: i + 1 }), style: 'cursor:pointer', onclick: () => flip(i), onkeydown: q => { if (q.key === 'Enter' || q.key === ' ') { q.preventDefault(); flip(i); } } });
        e.append(box(X(i), 44, W, 194, !n.up ? 'bxs' : n.lead ? 'bxa' : 'bx', 8), txt(X(i) + W / 2, 68, t('node', { n: i + 1 }), 'm b' + (n.up ? '' : ' g')), txt(X(i) + W / 2, 90, n.up ? (n.lead ? t('ldr') : t('fol')) : t('off'), 'm s' + (n.lead ? ' b' : '') + (n.up ? '' : ' g')), txt(X(i) + W / 2, 110, t('term', { n: n.term }), 'm s g'));
        n.log.forEach((q, k) => { const x = X(i) + 10 + k % 4 * 29, y = 124 + Math.floor(k / 4) * 50, ok = k < n.com; e.append(box(x, y, 25, 40, n.up ? (ok ? 'bxg' : 'bx') : 'bxs', 4), txt(x + 12.5, y + 18, q.v, 'm mono b s'), txt(x + 12.5, y + 34, ok ? '✓' : '？', 'm s')); });
        g.append(e);
      });
      out.replaceChildren(g);
      const L = N.map((n, i) => i).filter(i => N[i].up && N[i].lead);
      row.replaceChildren(...L.map(i => btn(t('w', { n: i + 1 }), () => write(i), 'primary')), btn(t(cut ? 'heal' : 'cut'), net), btn(t('reset'), init, 'sm'));
      msg.className = 'msg ' + ev[0]; msg.textContent = ev[1];
    }
    el.append(out, row, msg); init();
  });
})();
