/* 技術の紹介「文章を書くAI」に足した体験：まれな言葉が、いつか選ばれる */
(() => {
  const { add, h, s, svg, txt, slider } = window.CS;
  add('tailrisk', (el, t, api) => {
    let T = 10, n = 100, keep = 100; const N = [10, 30, 100, 300, 1000], view = h('div'); el.append(slider(t('T'), 3, 18, 1, T, v => (v / 10).toFixed(1), v => { T = +v; draw(1); }).el, slider(t('n'), 0, 4, 1, 2, v => t('go', { n: N[v] }), v => { n = N[v]; draw(1); }).el, slider(t('keep'), 80, 100, 1, keep, v => v >= 100 ? t('zen') : t('top', { n: v }), v => { keep = +v; draw(1); }).el, view);
    function draw(u) {
      /* それらしい言葉20個（点数 5 から 0.15 ずつ下がる）と、おかしな言葉2000個（点数 -5.3） */
      const G = [...Array(20)].map((_, i) => Math.exp((5 - i * .15) / (T / 10))), bad = 2000 * Math.exp(-5.3 / (T / 10)), sum = G.reduce((a, b) => a + b, 0) + bad; let P = G.map(x => x / sum), B = bad / sum; if (keep < 100) { let c = 0, k = 0; while (k < 20 && c < keep / 100) c += P[k++]; const need = c >= keep / 100 ? 0 : keep / 100 - c; P = P.map((x, i) => i < k ? x : 0); B = Math.min(B, need); const z = P.reduce((a, b) => a + b, 0) + B; P = P.map(x => x / z); B /= z; }
      const any = 1 - (1 - B) ** n, g = svg(480, 200, { 'aria-label': t('aria') }), mx = Math.max(...P, B); P.forEach((p, i) => g.append(s('rect', { x: 8 + i * 19, y: 168 - p / mx * 140, width: 16, height: Math.max(.1, p / mx * 140), class: 'fb' }))); g.append(s('rect', { x: 410, y: 168 - B / mx * 140, width: 56, height: Math.max(B > 1e-7 ? 1.5 : .1, B / mx * 140), class: 'fr' }), txt(198, 188, t('l0'), 'm s'), txt(438, 188, t('l1'), 'm s'), txt(438, 160 - B / mx * 140, B < 1e-5 ? '0%' : (B * 100).toPrecision(2) + '%', 'm s b'));
      const first = P[0] / (P.reduce((a, b) => a + b, 0) || 1); view.replaceChildren(g, h('div', { class: 'read' }, h('div', {}, h('span', {}, t('any')), h('b', { class: any > .5 ? 'ng' : any < .05 ? 'ok' : '' }, any < .001 ? '0%' : any > .999 ? '100%' : (any * 100).toFixed(any < .1 ? 1 : 0) + '%')), h('div', {}, h('span', {}, t('p1')), h('b', {}, Math.round(first * 100) + '%'))), h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, t(any > .5 ? 's1' : first > .3 ? 's2' : keep < 100 && B < 1e-6 ? 's3' : 's0'))); if (!u) return; if (any > .5) api.done(0); if (T >= 10 && n === 1000 && any < .05) api.done(1);
    }
    draw();
  });
})();
