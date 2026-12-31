/* 単元「計算量」の体験：自分の機械で、2つの手順の時間を測る */
(() => {
  const { add, h, s, svg, txt, line, btn } = window.CS;
  add('selfclock', (el, t, api) => {
    const NS = [1000, 2000, 4000, 8000, 16000]; let R = [], busy = false, gen = 0; const view = h('div'), now = () => performance.now(); el.append(view);
    const data = n => { const a = new Int32Array(n); let x = 7; for (let i = 0; i < n; i++) { x = (x * 48271) % 2147483647; a[i] = i * 64 + (x & 63); } for (let i = n - 1; i > 0; i--) { x = (x * 48271) % 2147483647; const j = x % (i + 1), q = a[i]; a[i] = a[j]; a[j] = q; } return a; };
    const slow = a => { for (let i = 0; i < a.length; i++) { const v = a[i]; for (let j = i + 1; j < a.length; j++) if (a[j] === v) return true; } return false; }, fast = a => { const S = new Set(); for (let i = 0; i < a.length; i++) { if (S.has(a[i])) return true; S.add(a[i]); } return false; };
    /* 短すぎて測れないときは、くり返して平均する */
    const clock = (f, a) => { let k = 0; const t0 = now(); let d = 0; do { f(a); k++; d = now() - t0; } while (d < 12 && k < 4000); return d / k; };
    const run = () => { const g = ++gen; R = []; busy = true; draw(); const A = NS.map(data); clock(slow, A[0]); clock(fast, A[0]); const next = i => { if (g !== gen) return; if (i >= NS.length) { busy = false; draw(); api.done(0); return; } R.push([NS[i], clock(slow, A[i]), clock(fast, A[i])]); draw(); setTimeout(() => next(i + 1), 40); }; setTimeout(() => next(0), 40); };
    const ms = v => v >= 1000 ? t('sec', { n: (v / 1000).toFixed(1) }) : t('ms', { n: v >= 10 ? Math.round(v) : v >= .1 ? v.toFixed(1) : v.toFixed(3) }), long = v => v < 6e4 ? t('sec', { n: Math.round(v / 1000) }) : v < 36e5 ? t('min', { n: Math.round(v / 6e4) }) : t('hour', { n: (v / 36e5).toFixed(1) });
    function draw() {
      const g = svg(480, 232, { 'aria-label': t('aria') }), mx = Math.max(1, ...R.map(r => r[1])), W = 88; NS.forEach((n, i) => { const x = 30 + i * W, r = R[i]; g.append(txt(x + 36, 222, n.toLocaleString('en-US'), 'm s mono')); if (!r) return; [[r[1], 'fa', 0], [r[2], 'fb', 38]].forEach(([v, c, dx]) => { const H = Math.max(2, v / mx * 158); g.append(s('rect', { x: x + dx, y: 200 - H, width: 34, height: H, class: c })); }); g.append(txt(x + 17, 192 - Math.max(2, r[1] / mx * 158), ms(r[1]), 'm s mono')); }); g.append(line(20, 200, 470, 200, 'ln'));
      const end = R.length === NS.length, rt = i => end ? Math.pow(R[4][i] / R[1][i], 1 / 3) : 0, a = rt(1), b = rt(2), big = (i, k) => R[4][i] * Math.pow(1e6 / 16000, k), sw = (c, w) => h('span', { style: 'display:inline-flex;align-items:center;gap:.35em;margin-right:1em;font-size:.9em' }, h('i', { style: `width:.9em;height:.9em;border-radius:3px;background:var(${c})` }), w), rd = (k, v) => h('div', {}, h('span', {}, k), h('b', {}, v)), go = btn(t('go'), run, 'primary'); go.disabled = busy;
      view.replaceChildren(h('div', { class: 'row' }, go), h('div', {}, sw('--acc', t('l0')), sw('--blue', t('l1'))), g, h('div', { class: 'read' }, rd(t('r0'), end ? t('bai', { n: a.toFixed(1) }) : '？'), rd(t('r1'), end ? t('bai', { n: b.toFixed(1) }) : '？'), rd(t('p0'), end ? long(big(1, 2)) : '？'), rd(t('p1'), end ? ms(big(2, 1)) : '？')), h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, t(end ? 's1' : busy ? 's2' : 's0')));
    }
    draw();
  });
})();
