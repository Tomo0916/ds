/* 技術の紹介「Wi-Fi」：くじで順番、かくれた相手、チャンネルの重なり */
(() => {
  const { add, h, s, svg, txt, line, path, pick, slider, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, m), bar = (x, y, w, H, c) => s('rect', { x, y, width: Math.max(.6, w), height: H, rx: 2, style: `fill:var(${c})` });

  add('turns', (el, t, api) => {
    const L = 14; let n = 4, m = 1; const view = h('div'), memo = {}; let many = false;
    const sim = () => memo[n + ',' + m] = memo[n + ',' + m] || (() => { const r = rng(21), cw = Array(n).fill(16), dr = i => m ? r() * cw[i] | 0 : 0, b = cw.map((_, i) => dr(i)), ev = []; let T = 0, ok = 0, bad = 0;
      for (let e = 0; e < 4000; e++) { const k = Math.min(...b), who = b.map((x, i) => x === k ? i : -1).filter(i => i >= 0), good = who.length === 1; if (T < 160) ev.push({ T: T + 1, k, who, good }); T += 1 + k + L; good ? ok++ : bad++; for (let i = 0; i < n; i++) if (b[i] === k) { cw[i] = m < 2 || good ? 16 : Math.min(1024, cw[i] * 2); b[i] = dr(i); } else b[i] -= k; }
      return { ev, use: ok * L / T * 100, bad: bad / (ok + bad) * 100 }; })();
    el.append(slider(t('n'), 1, 40, 1, n, v => t('nn', { n: v }), v => { n = v; draw(); }).el, h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('way')), pick([0, 1, 2].map(i => [i, t('w' + i)]), m, v => { m = v; draw(); }).el), view);
    function draw() {
      const R = sim(), q = Math.min(5, n), S = svg(480, 40 + (q + 1) * 34, { 'aria-label': t('aria') }), X = v => 42 + v * 2.7, end = 160; const row = (y, l, b) => S.append(txt(36, y + 17, l, 'e s' + (b ? ' b' : '')), line(42, y + 24, 476, y + 24, 'lns'));
      for (let i = 0; i < q; i++) row(6 + i * 34, t('pcn', { i: i + 1 })); const by = 22 + q * 34; row(by, t('air'), 1);
      R.ev.forEach(e => { for (let i = 0; i < q; i++) for (let k = 0; k < e.k && e.T + k < end; k++) S.append(s('circle', { cx: X(e.T + k) + 1.3, cy: 24 + i * 34, r: 1.1, style: 'fill:var(--sub)' })); const a = e.T + e.k, w = Math.min(L, end - a) * 2.7 - 1.2; if (w <= 0) return; const c = e.good ? '--blue' : '--ng'; e.who.filter(i => i < q).forEach(i => S.append(bar(X(a), 8 + i * 34, w, 21, c))); S.append(bar(X(a), by + 2, w, 21, c)); });
      if (m === 0 && n > 1) api.done(0); if (m === 1 && n >= 20) { many = true; api.done(1); } if (m === 2 && n >= 20 && many) api.done(2);
      view.replaceChildren(h('div', { class: 'read' }, rd(t('use'), t('pc', { n: Math.round(R.use) }), R.use > 65 ? 'ok' : ''), rd(t('bad'), t('pc', { n: Math.round(R.bad) }), R.bad > 30 ? 'ng' : '')), S, h('p', { class: 'lbl' }, t('more')), msg(t(n === 1 ? 's0' : !m ? 's1' : m === 2 ? 's4' : n >= 12 ? 's3' : 's2')));
    }
    draw();
  });

  add('hiddenpc', (el, t, api) => {
    const RG = 30, D = 90, TL = 700; let d = 8, q = 0, hid = false; const view = h('div'), memo = {};
    const sim = (hear, q) => memo[[hear, q]] = memo[[hear, q]] || (() => {
      const r = rng(8), S = [0, 1].map(() => ({ cw: 16, b: r() * 16 | 0, tx: 0, st: 0, kind: 0, bad: false, wait: 0 })), log = []; let good = 0, ng = 0, tot = 0; const N = 30000;
      for (let T = 0; T < N; T++) {
        const was = S.map(a => a.tx > 0); S.forEach((a, i) => { const o = S[1 - i]; if (a.tx || a.wait > 0 || (hear && was[1 - i])) return; if (a.b > 0) { a.b--; return; } a.tx = q ? 3 : D; a.kind = q ? 0 : 1; a.st = T; a.bad = false; });
        if (S[0].tx && S[1].tx) S[0].bad = S[1].bad = true;
        S.forEach((a, i) => { if (a.wait > 0) a.wait--; if (!a.tx || --a.tx) return; if (T < TL) log.push([i, a.st, T + 1, a.bad ? 2 : a.kind]); if (a.kind) { tot++; a.bad ? ng++ : good++; } if (!a.bad && !a.kind) { a.kind = 1; a.tx = D; a.st = T + 1; S[1 - i].wait = D + 2; return; } a.cw = a.bad ? Math.min(1024, a.cw * 2) : 16; a.b = 2 + (r() * a.cw | 0); });
      }
      return { log, use: good * D / N * 100, bad: ng / tot * 100 }; })();
    el.append(slider(t('d'), 4, 28, 1, d, v => t('m', { n: v }), v => { d = v; draw(); }).el, h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('rts')), pick([[0, t('r0')], [1, t('r1')]], q, v => { q = v; draw(); }).el), view);
    function draw() {
      const hear = 2 * d <= RG, R = sim(hear, q), S = svg(480, 250, { 'aria-label': t('aria') }), X = v => 240 + v * 5.4, cy = 78; S.append(s('circle', { cx: X(-d), cy, r: RG * 5.4, style: 'fill:var(--accsoft);stroke:var(--acc);stroke-dasharray:5 4;opacity:.8' })); S.append(s('rect', { x: 0, y: 156, width: 480, height: 94, style: 'fill:var(--card)' }));
      S.append(line(X(-d), cy, X(d), cy, 'lns'), s('rect', { x: 222, y: cy - 13, width: 36, height: 26, rx: 5, style: 'fill:var(--ink)' }), txt(240, cy + 32, t('ap'), 'm s b')); [['A', -d], ['B', d]].forEach(([l, x]) => S.append(s('circle', { cx: X(x), cy, r: 15, style: `fill:var(${l === 'B' && !hear ? '--ng' : '--ok'})` }), txt(X(x), cy + 5, l, 'm b', { style: 'fill:var(--card)' })));
      [0, 1].forEach(i => S.append(txt(14, 187 + i * 36, 'AB'[i], 'm b'), line(28, 194 + i * 36, 476, 194 + i * 36, 'lns'))); R.log.forEach(([i, a, b, k]) => { if (a < TL) S.append(bar(28 + a * 448 / TL, 172 + i * 36, (Math.min(TL, b) - a) * 448 / TL - .5, 21, ['--acc', '--blue', '--ng'][k])); });
      if (!hear && !q) { hid = true; api.done(0); } if (!hear && q && hid) api.done(1);
      view.replaceChildren(h('div', { class: 'read' }, rd(t('hear'), t(hear ? 'h1' : 'h0'), hear ? 'ok' : 'ng'), rd(t('bad'), t('pc', { n: Math.round(R.bad) }), R.bad > 25 ? 'ng' : ''), rd(t('use'), t('pc', { n: Math.round(R.use) }))), S, h('div', { class: 'row lbl' }, ...['--acc', '--blue', '--ng'].map((c, i) => h('span', {}, h('i', { style: `display:inline-block;width:12px;height:12px;border-radius:3px;background:var(${c});margin-right:5px;vertical-align:-1px` }), t('l' + i)))), msg(t(q ? hear ? 's3' : 's2' : hear ? 's0' : 's1')));
    }
    draw();
  });

  add('channels', (el, t, api) => {
    const NB = [[1, 6], [1, 6, 6, 11], [2, 5, 8, 12]]; let c = 4, q = 1, tried = new Set(), user = false; const view = h('div');
    el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('near')), pick([0, 1, 2].map(i => [i, t('n' + i)]), q, v => { q = v; tried = new Set([c]); draw(); }).el), slider(t('ch'), 1, 13, 1, c, v => t('c', { n: v }), v => { c = v; user = true; draw(); }).el, view);
    function draw() {
      const same = NB[q].filter(x => x === c).length, part = NB[q].filter(x => x !== c && Math.abs(x - c) < 5).length, S = svg(480, 220, { 'aria-label': t('aria') }), X = v => 62 + (v - 1) * 29.6; S.append(line(4, 186, 476, 186, 'ln')); for (let v = 1; v <= 13; v++) S.append(txt(X(v), 206, v, 'm s mono' + (v === c ? ' b' : '')));
      const hump = (x, H) => { const w = 29.6; return `M${X(x) - 2.45 * w},186C${X(x) - 2 * w},186 ${X(x) - 2.05 * w},${186 - H} ${X(x) - 1.6 * w},${186 - H}L${X(x) + 1.6 * w},${186 - H}C${X(x) + 2.05 * w},${186 - H} ${X(x) + 2 * w},186 ${X(x) + 2.45 * w},186Z`; }, cnt = {};
      NB[q].forEach(x => { cnt[x] = (cnt[x] || 0) + 1; const p = x !== c && Math.abs(x - c) < 5; S.append(path(hump(x, 104 - (cnt[x] - 1) * 24), '', { style: `fill:var(${p ? '--ng' : '--sub'});fill-opacity:.2;stroke:var(${p ? '--ng' : '--sub'});stroke-width:2` })); }); S.append(path(hump(c, 150), '', { style: 'fill:var(--acc);fill-opacity:.25;stroke:var(--acc);stroke-width:3' }));
      tried.add(c); if (user && !part && q === 1) api.done(0); if (c === 3 && q === 1) api.done(1); if (q === 2 && tried.size >= 5) api.done(2);
      view.replaceChildren(h('div', { class: 'read' }, rd(t('same'), t('k', { n: same })), rd(t('part'), t('k', { n: part }), part ? 'ng' : 'ok')), S, msg(t(part ? 's2' : same ? 's1' : 's0')));
    }
    draw();
  });
})();
