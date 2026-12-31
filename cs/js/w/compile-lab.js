/* 単元「コンパイラ」の体験：何回動かすなら、翻訳が得か */
(() => {
  const { add, h, s, svg, txt, line, slider } = window.CS;
  add('jitline', (el, t, api) => {
    /* 1回あたりの時間は、本文の表の値。準備の時間は、めやす */
    const F = [n => .5 + n * .78e-9, n => .04 + Math.min(n, 1e5) * 3e-8 + (n > 1e5 ? .005 + (n - 1e5) * 1.13e-9 : 0), n => .02 + n * 65e-9], C = ['var(--acc)', 'var(--blue)', 'var(--ok)']; let k = 20; const view = h('div'), N = v => Math.pow(10, v / 10), big = v => v >= 1e8 ? t('oku', { n: +(v / 1e8).toPrecision(2) }) : v >= 1e4 ? t('man', { n: +(v / 1e4).toPrecision(2) }) : t('kai', { n: Math.round(v) }), tm = v => v < 1 ? t('ms', { n: Math.round(v * 1000) }) : v < 100 ? t('sec', { n: v < 10 ? v.toFixed(1) : Math.round(v) }) : v < 7200 ? t('min', { n: Math.round(v / 60) }) : t('hour', { n: (v / 3600).toFixed(1) });
    el.append(slider(t('n'), 10, 110, 1, k, v => big(N(v)), v => { k = +v; draw(1); }).el, view);
    function draw(u) {
      const T = F.map(f => f(N(k))), b = T.indexOf(Math.min(...T)), g = svg(480, 236, { 'aria-label': t('aria') }), X = v => 40 + (v - 10) * 4.3, Y = v => 200 - (Math.log10(v) + 2) * 30; [[.01, '10ms'], [1, '1s'], [100, '100s'], [10000, '3h']].forEach(([v, w]) => g.append(line(40, Y(v), 474, Y(v), 'lns'), txt(36, Y(v) + 5, w, 'e s mono'))); F.forEach((f, i) => { let d = ''; for (let v = 10; v <= 110; v++) d += `${d ? 'L' : 'M'}${X(v).toFixed(1)} ${Y(f(N(v))).toFixed(1)}`; g.append(s('path', { d, style: `fill:none;stroke:${C[i]};stroke-width:3` })); }); g.append(line(X(k), 14, X(k), 200, 'ln')); T.forEach((v, i) => g.append(s('circle', { cx: X(k), cy: Y(v), r: i === b ? 8 : 5, style: `fill:${C[i]};stroke:var(--card);stroke-width:2` }))); [[20, 'e2'], [40, 'e4'], [80, 'e8'], [100, 'e10']].forEach(([v, w]) => g.append(txt(X(v), 220, t(w), 'm s')));
      view.replaceChildren(g, h('div', { class: 'read' }, ...T.map((v, i) => h('div', {}, h('span', { style: `border-left:12px solid ${C[i]};padding-left:.4em` }, t('l' + i)), h('b', { class: i === b ? 'ok' : '' }, tm(v))))), h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, t('s' + b))); if (!u) return; if (b === 2) api.done(0); if (b === 1) api.done(1); if (b === 0) api.done(2);
    }
    draw();
  });
})();
