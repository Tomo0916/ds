/* 講座：P と NP の、追加の体験。1つの問題を、3つの見た目で */
(() => {
  const { h, svg, txt, s, btn, pick, rng } = window.CS;
  const read = (a, b) => h('div', { class: 'read' }, h('span', {}, a), h('b', {}, b));

  window.CS.add('sameq', (el, t, api) => {
    const N = 8, R = rng(Date.now() % 90001), view = h('div'); let E, S, V = 0, best, seen;
    const has = (a, b) => E.has(Math.min(a, b) * 10 + Math.max(a, b)), okay = m => { for (let a = 0; a < N; a++) for (let b = a + 1; b < N; b++) if (m >> a & 1 && m >> b & 1 && has(a, b)) return false; return true; }, cnt = m => { let c = 0; for (; m; m &= m - 1) c++; return c; };
    function fresh() { for (;;) { E = new Set(); while (E.size < 12) { const a = Math.floor(R() * N), b = Math.floor(R() * N); if (a < b) E.add(a * 10 + b); } let ways = 0; best = 0; for (let m = 0; m < 256; m++) if (okay(m)) { const c = cnt(m); if (c > best) { best = c; ways = 1; } else if (c === best) ways++; } if (best === 4 && ways <= 2) break; } S = 0; seen = new Set([V]); }
    const P = i => { const a = -Math.PI / 2 + i * Math.PI / 4; return [240 + 150 * Math.cos(a), 126 + 92 * Math.sin(a)]; };
    function draw() {
      const g = svg(480, 252, { 'data-fit': 1, 'aria-label': t('aria') }); let bad = 0;
      for (let a = 0; a < N; a++) for (let b = a + 1; b < N; b++) {
        const e = has(a, b), both = S >> a & 1 && S >> b & 1, wrong = e && both; if (wrong) bad++;
        if (V < 2 ? e : (!e || wrong)) { const [x, y] = P(a), [X, Y] = P(b); g.append(s('line', { x1: x, y1: y, x2: X, y2: Y, class: wrong ? 'lnr' + (V === 2 ? ' dash' : '') : V === 2 && both ? 'lnb' : 'ln', 'stroke-width': wrong ? 4 : V === 2 && both ? 3 : 1.5 })); }
      }
      for (let i = 0; i < N; i++) { const [x, y] = P(i), on = V === 1 ? !(S >> i & 1) : S >> i & 1; const flip = () => { S ^= 1 << i; draw(); if (okay(S) && cnt(S) === best) { api.done(0); seen = new Set([V]); } }; g.append(s('g', { style: 'cursor:pointer', role: 'button', tabindex: 0, 'aria-label': t('hito', { n: i + 1 }), 'aria-pressed': String(!!on), onclick: flip, onkeydown: e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); } } }, s('circle', { cx: x, cy: y, r: 19, class: on ? (V === 1 ? 'bxa' : 'bxb') : 'bx' }), txt(x, y + 5, i + 1, 'm' + (on ? ' b' : '')))); }
      const c = cnt(S), win = !bad && c === best;
      view.replaceChildren(h('p', {}, t('q' + V)), g, h('div', { class: 'reads' }, read(t('e' + V), t('nin', { n: V === 1 ? N - c : c })), read(t('b' + V), t('hon', { n: bad }))), h('p', { class: 'msg' }, bad ? t('s_bad' + V) : win ? t('s_win' + V) : t('s_ok' + V, { n: V === 1 ? N - best : best })));
    }
    fresh(); el.append(h('div', { class: 'row' }, pick([0, 1, 2].map(k => [k, t('v' + k)]), V, v => { V = v; seen.add(v); draw(); if (okay(S) && cnt(S) === best && seen.size === 3) api.done(1); }).el), view, h('div', { class: 'row' }, btn(t('again'), () => { fresh(); draw(); }, 'sm'))); draw();
  });
})();
