/* 追加の体験：知っている店か、知らない店か（バンディット問題） */
(() => {
  const { add, h, s, svg, txt, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v));
  add('bandit', (el, t, api) => {
    const N = 30; let sd = 1, r, P, n, w, k, tot, over, res = null; const view = h('div'), ctl = h('div', { class: 'row' });
    const shops = q => { const a = [.3, .5, .75]; for (let i = 2; i > 0; i--) { const j = Math.floor(q() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const init = () => { r = rng(sd * 131 + 9); P = shops(r); n = [0, 0, 0]; w = [0, 0, 0]; k = tot = 0; over = false; res = null; };
    /* 3つの作戦を、それぞれ2000回まねして平均する */
    const sim = () => { const q = rng(77), T = 2000, out = [0, 0, 0]; for (let a = 0; a < 3; a++) for (let z = 0; z < T; z++) { const p = shops(q), n = [0, 0, 0], w = [0, 0, 0]; for (let i = 0; i < N; i++) { let c; const best = () => { let b = 0, m = -1; for (let j = 0; j < 3; j++) { const v = n[j] ? w[j] / n[j] : .5; if (v > m) { m = v; b = j; } } return b; }; if (a === 0) c = Math.floor(q() * 3); else if (a === 1) c = i < 3 ? i : best(); else { c = 0; let m = -1; for (let j = 0; j < 3; j++) { const v = n[j] ? w[j] / n[j] + .5 * Math.sqrt(Math.log(i + 1) / n[j]) : 9; if (v > m) { m = v; c = j; } } } n[c]++; const g = q() < p[c]; if (g) { w[c]++; out[a]++; } } } return out.map(v => v / T); };
    const go = i => { if (k >= N) return; n[i]++; k++; if (r() < P[i]) { w[i]++; tot++; } if (k >= N) { over = true; res = res || sim(); } draw(1); const b = ctl.querySelectorAll('button')[over ? 3 : i]; b.focus(); };
    function draw(u) {
      const g = svg(480, over ? 262 : 130, { 'data-fit': 1, 'aria-label': t('aria') }); for (let i = 0; i < 3; i++) { const y = 8 + i * 40, m = n[i] ? w[i] / n[i] : 0; g.append(txt(4, y + 21, t('mise', { n: 'ABC'[i] }), 's b'), s('rect', { x: 46, y, width: 230, height: 30, rx: 6, class: 'bx' }), s('rect', { x: 46, y, width: Math.max(.1, 230 * m), height: 30, rx: 6, class: 'fa' })); if (over) g.append(s('rect', { x: 45 + 230 * P[i], y: y - 4, width: 3, height: 38, class: 'fg' })); g.append(txt(286, y + 20, n[i] ? t('seiseki', { n: n[i], w: w[i], p: Math.round(m * 100) }) : t('mada'), 's')); }
      if (over) [tot, ...res].forEach((v, i) => { const y = 138 + i * 31; g.append(txt(140, y + 17, t('st' + i), 'e s' + (i ? '' : ' b')), s('rect', { x: 148, y, width: v / N * 270, height: 24, rx: 4, class: i ? 'fb' : 'fa' }), txt(156 + v / N * 270, y + 17, i ? v.toFixed(1) : v, 's b')); });
      const top = P.indexOf(Math.max(...P)), okk = n[top] >= Math.max(...n); view.replaceChildren(g, h('div', { class: 'read' }, rd(t('left'), t('kai', { n: N - k })), rd(t('tot'), t('kai', { n: tot }))), h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, over ? h('b', { class: okk ? 'ok' : 'ng' }, t(okk ? 's2' : 's3', { a: 'ABC'[top] })) : t(k ? (Math.min(...n) ? 's1' : 's4') : 's0'))); ctl.replaceChildren(...[0, 1, 2].map(i => { const b = btn(t('iku', { n: 'ABC'[i] }), () => go(i)); b.disabled = over; return b; }), btn(t('re'), () => { sd++; init(); draw(1); })); if (!u) return; if (over) { api.done(0); if (okk && tot >= res[0]) api.done(1); }
    }
    init(); el.append(view, ctl); draw();
  });
})();
