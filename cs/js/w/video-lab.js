/* 技術の紹介「動画の圧縮」に足した体験：Iフレームの間かくと、こわれ方 */
(() => {
  const { add, h, s, svg, txt, slider } = window.CS;
  add('gopbreak', (el, t, api) => {
    const N = 60; let G = 30, bad = 7; const view = h('div'), tried = new Set(); el.append(slider(t('G'), 1, 60, 1, G, v => t('ko', { n: v }), v => { G = +v; draw(1); }).el, view);
    function draw(u) {
      const isI = i => i % G === 0, nI = Math.ceil(N / G), size = nI * 10 + (N - nI), end = bad < 0 ? 0 : Math.min(N, (Math.floor(bad / G) + 1) * G), lost = bad < 0 ? 0 : end - bad, g = svg(480, 176, { 'data-fit': 1, 'aria-label': t('aria') }); for (let i = 0; i < N; i++) { const x = 4 + i % 15 * 31.6, y = 4 + Math.floor(i / 15) * 43, br = bad >= 0 && i >= bad && i < end, e = s('g', { role: 'button', tabindex: 0, style: 'cursor:pointer', 'aria-label': t('koma', { n: i + 1, k: isI(i) ? 'I' : 'P' }) }, s('rect', { x, y, width: 29, height: 38, rx: 4, class: br ? 'bxr' : isI(i) ? 'bxa' : 'bxb' }), txt(x + 14.5, y + 24, i === bad ? '×' : isI(i) ? 'I' : 'P', 'm s' + (isI(i) || i === bad ? ' b' : ''))), go = () => { bad = i; draw(1); }; e.addEventListener('click', go); e.addEventListener('keydown', v => { if (v.key === 'Enter' || v.key === ' ') { v.preventDefault(); go(); } }); g.append(e); }
      const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)); view.replaceChildren(g, h('div', { class: 'read' }, rd(t('size'), t('man', { n: size })), rd(t('lost'), t('sec', { n: (lost / 30).toFixed(1) }), lost > 20 ? 'ng' : lost < 8 ? 'ok' : ''), rd(t('wait'), t('sec', { n: ((G - 1) / 30).toFixed(1) }))), h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, t(G <= 3 ? 's2' : G >= 40 ? 's1' : 's0', { n: size }))); if (!u) return; if (lost >= 30) api.done(0); if (size <= 110 && G <= 15) api.done(1);
    }
    draw();
  });
})();
