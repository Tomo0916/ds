/* 「分けて数える」に足した体験 */
(() => {
  const { add, h, s, svg, txt, line, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = (m, c) => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, c ? h('b', { class: c }, m) : m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x);

  add('mergeok', (el, t, api) => {
    const D = [[80, 95], [60, 40, 55, 70, 65], [90, 70, 85]], ALL = D.flat(), Q = ['sum', 'max', 'avg', 'med', 'kind'], W = ['ans', 'pair', 'all']; let q = 2, w = 0; const seen = new Set(), view = h('div'); el.append(row(t('q'), pick(Q.map((k, i) => [i, t(k)]), q, v => { q = +v; draw(1); }).el), row(t('w'), pick(W.map((k, i) => [i, t(k)]), w, v => { w = +v; draw(1); }).el), view);
    const sum = a => a.reduce((x, y) => x + y, 0), med = a => { const b = [...a].sort((x, y) => x - y), n = b.length; return n % 2 ? b[(n - 1) / 2] : (b[n / 2 - 1] + b[n / 2]) / 2; }, F = { sum, max: a => Math.max(...a), avg: a => sum(a) / a.length, med, kind: a => new Set(a).size }, f1 = v => String(Math.round(v * 10) / 10);
    function draw(u) {
      const k = Q[q], real = F[k](ALL); let sent, res; if (w === 0) { sent = D.map(d => [F[k](d)]); const v = sent.flat(); res = k === 'sum' || k === 'kind' ? sum(v) : F[k](v); } else if (w === 1) { sent = D.map(d => [sum(d), d.length]); const S = sum(sent.map(x => x[0])), n = sum(sent.map(x => x[1])); res = k === 'sum' ? S : k === 'avg' ? S / n : null; } else { sent = D; res = real; }
      const ok = res != null && Math.abs(res - real) < 1e-9, g = svg(480, 210, { 'aria-label': t('aria') }); D.forEach((d, i) => { const x = 6 + i * 160; g.append(txt(x + 74, 16, t('mc', { n: i + 1 }), 'm s b'), s('rect', { x, y: 24, width: 148, height: 52, rx: 7, class: 'bxs' })); g.append(txt(x + 74, 55, d.join(' '), 'm s mono')); g.append(s('line', { x1: x + 74, y1: 78, x2: 240, y2: 148, class: 'lna', style: `stroke-width:${1.5 + sent[i].length * 1.3}` })); const z = txt(x + 74 + (240 - x - 74) * .3, 106, w === 2 ? t('ko', { n: d.length }) : `(${sent[i].map(f1).join(', ')})`, 'm s b'); z.setAttribute('style', 'paint-order:stroke;stroke:var(--card);stroke-width:7px'); g.append(z); }); g.append(s('rect', { x: 150, y: 148, width: 180, height: 50, rx: 8, class: ok ? 'bxg' : 'bxr' }), txt(240, 179, res == null ? t('no') : f1(res), 'm b'));
      const st = res == null ? 's3' : !ok ? 's1' : w === 2 ? (k === 'med' || k === 'kind' ? 's4' : 's5') : 's2'; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('real'), f1(real)), rd(t('res'), res == null ? '？' : f1(res), ok ? 'ok' : 'ng'), rd(t('sent'), t('ko', { n: sum(sent.map(x => x.length)) }))), msg(t(st), ok ? 'ok' : 'ng')); if (!u) return; if (k === 'avg' && w === 1) api.done(0); if (res != null) seen.add(k + w); if (['med', 'kind'].some(x => seen.has(x + 0) && seen.has(x + 2))) api.done(1);
    }
    draw();
  });
})();
