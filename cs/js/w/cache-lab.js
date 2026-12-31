/* 単元「メモリの階層とキャッシュ」の体験：自分の機械で、段の境目を測る */
(() => {
  const { add, h, s, svg, txt, line, path, btn } = window.CS;
  add('memladder', (el, t, api) => {
    const KB = [8, 16, 32, 64, 128, 256, 512, 1024, 2048, 4096, 8192, 16384, 32768]; let R = [], busy = false, gen = 0; const view = h('div'), now = () => performance.now(); el.append(view);
    /* 64バイトごとに1つ、次に読む場所を書いておき、でたらめな順に1周させる（先読みがきかない） */
    const mk = kb => { const n = kb * 16, a = new Int32Array(n * 16), o = new Int32Array(n); for (let i = 0; i < n; i++) o[i] = i; let x = 7; for (let i = n - 1; i > 0; i--) { x = (x * 48271) % 2147483647; const j = x % i, q = o[i]; o[i] = o[j]; o[j] = q; } for (let i = 0; i < n; i++) a[i * 16] = o[i] * 16; return a; };
    const walk = (a, k) => { let p = 0; for (let i = 0; i < k; i++) p = a[p]; return p; }; let sink = 0;
    const clock = a => { sink += walk(a, Math.min(a.length >> 4, 3e5)); let b = 1e9; for (let r = 0; r < 3; r++) { let k = 0; const t0 = now(); let d = 0; do { sink += walk(a, 2e5); k += 2e5; d = now() - t0; } while (d < 8); b = Math.min(b, d * 1e6 / k); } return b; };
    const run = () => { const g = ++gen; R = []; busy = true; draw(); const a0 = mk(64); clock(a0); const next = i => { if (g !== gen) return; if (i >= KB.length) { busy = false; draw(); api.done(0); return; } R.push(clock(mk(KB[i]))); draw(); setTimeout(() => next(i + 1), 20); }; setTimeout(() => next(0), 30); };
    const nm = k => k >= 1024 ? `${k / 1024}MB` : `${k}KB`;
    function draw() {
      const g = svg(480, 236, { 'aria-label': t('aria') }), mx = Math.max(4, ...R) * 1.12, X = i => 46 + i * 35, Y = v => 196 - v / mx * 176; [0, .5, 1].forEach(f => { const v = mx / 1.12 * f; g.append(line(40, Y(v), 474, Y(v), 'lns'), txt(36, Y(v) + 5, v < 10 ? v.toFixed(1) : Math.round(v), 'e s mono')); }); KB.forEach((k, i) => { if (!(i % 2)) g.append(txt(X(i), 214, nm(k), 'm s mono')); }); g.append(txt(474, 232, t('x'), 'e s'), txt(42, 12, t('y'), 's')); if (R.length > 1) { const p = path('M' + R.map((v, i) => `${X(i)} ${Y(v).toFixed(1)}`).join('L'), 'lna'); p.style.fill = 'none'; p.style.strokeWidth = 3; g.append(p); } R.forEach((v, i) => g.append(s('circle', { cx: X(i), cy: Y(v), r: 5, class: 'fa' })));
      const end = R.length === KB.length, lo = Math.min(...R), hi = Math.max(...R), rd = (k, v) => h('div', {}, h('span', {}, k), h('b', {}, v)), go = btn(t('go'), run, 'primary'); go.disabled = busy; view.replaceChildren(h('div', { class: 'row' }, go), g, h('div', { class: 'read' }, rd(t('lo'), end ? t('ns', { n: lo.toFixed(1) }) : '？'), rd(t('hi'), end ? t('ns', { n: hi.toFixed(hi < 10 ? 1 : 0) }) : '？'), rd(t('ra'), end ? t('bai', { n: Math.round(hi / lo) }) : '？')), h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, t(end ? 's1' : busy ? 's2' : 's0')));
    }
    draw();
  });
})();
