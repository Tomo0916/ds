/* 「複製」に足した体験 */
(() => {
  const { add, h, s, svg, txt, line, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = (m, c) => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, c ? h('b', { class: c }, m) : m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x);

  add('readlag', (el, t, api) => {
    const F = 4; let lag = 3, m = 0, R = rng(3), log, miss, cnt, ld; const view = h('div'), reset = () => { log = []; miss = 0; cnt = 0; ld = 0; R = rng(3); }; reset();
    /* 会員100人が、投稿した wait 秒後に自分の投稿を見に来る。読みこみのほとんどは、人の投稿 */
    el.append(slider(t('lag'), 0, 10, 1, lag, v => t('sec', { n: v }), v => { lag = +v; draw(1); }).el, row(t('m'), pick([0, 1, 2].map(i => [i, t('m' + i)]), m, v => { m = +v; draw(1); }).el), view);
    function draw(u) {
      const r = rng(7), N = 2000, own = .1; let bad = 0, own0 = 0; const load = Array(F + 1).fill(0); for (let i = 0; i < N; i++) { const isOwn = r() < own, wait = r() * 5, f = 1 + Math.floor(r() * F), L = lag * (.5 + r()); if (isOwn) own0++; const lead = m === 1 || (m === 2 && isOwn && wait < 60 && wait <= 15); if (lead) load[0]++; else { load[f]++; if (isOwn && wait < L) bad++; } }
      const g = svg(480, 176, { 'aria-label': t('aria') }), W = v => v / N * 330; load.forEach((v, i) => { const y = 6 + i * 34; g.append(txt(4, y + 18, i ? t('fo', { n: i }) : t('ld'), i ? 's' : 's b'), s('rect', { x: 104, y, width: Math.max(2, W(v)), height: 24, rx: 4, style: `fill:var(--${i ? 'blue' : 'acc'})` }), txt(112 + W(v), y + 18, `${Math.round(v / N * 100)}%`, 's b')); });
      const p = bad / own0 * 100, hot = load[0] / N > .5; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('bad'), t('per', { n: Math.round(p) }), bad ? 'ng' : 'ok'), rd(t('big'), `${Math.round(Math.max(...load) / N * 100)}%`, hot ? 'ng' : 'ok')), msg(t(hot ? 's1' : bad ? 's0' : m === 2 ? 's2' : 's3'), bad || hot ? 'ng' : 'ok')); if (!u) return; if (m === 0 && p >= 50) api.done(0); if (m === 2 && lag >= 5 && !bad) api.done(1);
    }
    draw();
  });
})();
