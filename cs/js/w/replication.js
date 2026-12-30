/* 単元「たくさんの機械で同じデータを持つ」 */
(() => {
  const { add, h, s, svg, txt, box, line, path, arrow, btn } = window.CS;

  add('lagfig', (el, t) => {
    const g = svg(720, 270, { 'aria-label': t('title') });
    const col = [[120, 'you', 'bxa'], [370, 'ld', 'bxb'], [610, 'fo', 'bx']];
    col.forEach(([x, k, c]) => g.append(box(x - 80, 12, 160, 36, c, 8), txt(x, 36, t(k), 'm s b'), line(x, 48, x, 258, 'lns')));
    const m = (x1, y1, x2, y2, k, c, f, x) => g.append(arrow(x1, y1, x2, y2, c, f), txt(x || (x1 + x2) / 2, Math.min(y1, y2) - 6, t(k), 'm s'));
    m(124, 84, 366, 84, 'a1', 'lna', 'fa'); m(366, 118, 124, 118, 'a2', 'lnb', 'fb');
    m(124, 164, 606, 164, 'a3', 'lna', 'fa', 246); m(606, 200, 124, 200, 'a4', 'lnr', 'fr', 246);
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
        e.append(box(X(i), 44, W, 194, !n.up ? 'bxs' : n.lead ? 'bxa' : 'bx', 8), txt(X(i) + W / 2, 68, t('node', { n: i + 1 }), 'm b'), txt(X(i) + W / 2, 90, n.up ? (n.lead ? t('ldr') : t('fol')) : t('off'), 'm s' + (n.lead ? ' b' : '') + ''), txt(X(i) + W / 2, 110, t('term', { n: n.term }), 'm s'));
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

/* 台数と、止まる時間 */
(() => {
  const { add, h, s, svg, txt, line, path, pick, slider, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, m);
  add('avail', (el, t, api) => {
    const PP = [.9, .95, .99, .995, .999]; let n = 1, i = 2, m = 0; const view = h('div'), seen = {}, C = (n, k) => { let r = 1; for (let j = 1; j <= k; j++) r = r * (n - k + j) / j; return r; }, need = (n, m) => m ? (n >> 1) + 1 : 1, dn = (n, p, m) => { let d = 0; for (let k = 0; k < need(n, m); k++) d += C(n, k) * p ** k * (1 - p) ** (n - k); return d; };
    const tm = d => { const sec = d * 365 * 86400; return sec >= 86400 ? t('day', { n: (sec / 86400).toFixed(1) }) : sec >= 3600 ? t('hour', { n: (sec / 3600).toFixed(1) }) : sec >= 60 ? t('min', { n: (sec / 60).toFixed(1) }) : sec >= .1 ? t('sec', { n: sec.toFixed(1) }) : t('zero'); };
    el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('rule')), pick([[0, t('m0')], [1, t('m1')]], 0, v => { m = v; draw(); }).el), slider(t('n'), 1, 7, 1, n, v => t('nk', { n: v }), v => { n = v; draw(); }).el, slider(t('p'), 0, 4, 1, i, v => +(PP[v] * 100).toFixed(1) + '%', v => { i = v; draw(); }).el, view);
    function draw() {
      const p = PP[i], d = dn(n, p, m), S = svg(480, 216, { 'aria-label': t('aria') }), X = v => 118 + Math.max(0, Math.log10(v * 365 * 86400) + 1) * 30; for (let k = 1; k <= 7; k++) { const y = 6 + (k - 1) * 30, q = dn(k, p, m); S.append(txt(4, y + 17, t('nk', { n: k }), 's' + (k === n ? ' b' : '')), s('rect', { x: 46, y: y + 2, width: Math.max(2, X(q) - 118), height: 20, rx: 4, style: `fill:var(${k === n ? '--acc' : '--bluesoft'});stroke:var(${k === n ? '--acc' : '--blue'})` }), txt(56 + Math.max(2, X(q) - 118), y + 17, tm(q), 's' + (k === n ? ' b' : ''))); }
      seen[m + '' + n] = d; if (!m && n >= 2) api.done(0); if (m && seen['13'] !== undefined && seen['14'] !== undefined) api.done(1); if (m && i === 2 && d * 365 * 86400 < 600) api.done(2);
      view.replaceChildren(h('div', { class: 'read' }, rd(t('ok'), t('off', { n: n - need(n, m) })), rd(t('dt'), tm(d), d < .0002 ? 'ok' : 'ng')), S, msg(t(!m ? n === 1 ? 's0' : 's1' : n === 1 ? 's0' : n === 2 ? 's2' : n % 2 ? 's3' : 's4')));
    }
    draw();
  });
})();
