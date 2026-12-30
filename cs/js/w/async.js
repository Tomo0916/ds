/* 非同期処理：待ち方の図、イベントループ、画面の固まり */
(() => {
  const { add, h, s, svg, txt, box, line, btn, pick, slider } = window.CS;
  const rd = (l, v, c) => h('div', {}, h('span', {}, l), h('b', { class: c || '' }, v));

  add('timeline', (el, t, api) => {
    let m = 0, wt = 300, ca = 20, u = false; const base = {}, view = h('div'), OFF = [1, 1.4, .8];
    el.append(pick([0, 1, 2].map(i => [i, t('m' + i)]), 0, v => { m = v; u = true; draw(); }).el, slider(t('wait'), 0, 500, 50, wt, v => t('ms', { n: v }), v => { wt = v; u = true; draw(); }).el, slider(t('calc'), 10, 200, 10, ca, v => t('ms', { n: v }), v => { ca = v; u = true; draw(); }).el, view);
    /* 仕事：計算 → 待つ → 計算 */
    const plan = M => { const W = OFF.map(o => Math.round(wt * o)), S = [[], [], []]; let T = 0; if (M === 0) W.forEach((w, i) => { S[i].push([0, T, T + ca], [1, T + ca, T + ca + w], [0, T + ca + w, T + 2 * ca + w]); T += 2 * ca + w; }); else if (M === 2) W.forEach((w, i) => { S[i].push([0, 0, ca], [1, ca, ca + w], [0, ca + w, 2 * ca + w]); T = Math.max(T, 2 * ca + w); }); else { const back = W.map((w, i) => [i, ca * (i + 1) + w]); W.forEach((w, i) => { if (i) S[i].push([2, 0, ca * i]); S[i].push([0, ca * i, ca * (i + 1)], [1, ca * (i + 1), ca * (i + 1) + w]); }); let now = ca * 3; back.sort((a, b) => a[1] - b[1]).forEach(([i, r]) => { const st = Math.max(now, r); if (st > r) S[i].push([2, r, st]); S[i].push([0, st, st + ca]); now = st + ca; }); T = now; } return { S, T }; };
    function draw() {
      const all = [0, 1, 2].map(plan), mx = Math.max(...all.map(a => a.T)), { S, T } = all[m], g = svg(720, 190, { 'aria-label': t('aria') }), X = v => 80 + v / mx * 620; S.forEach((r, i) => { const y = 14 + i * 50; g.append(txt(8, y + 25, t('job', { n: i + 1 }), 'b')); r.forEach(([k, a, b]) => { if (b > a) g.append(s('rect', { x: X(a), y: k ? y + 9 : y, width: Math.max(1, X(b) - X(a) - 1), height: k ? 20 : 38, rx: k ? 3 : 5, style: k === 0 ? 'fill:var(--acc)' : k === 1 ? 'fill:color-mix(in srgb,var(--ink) 18%,var(--card))' : 'fill:none;stroke:var(--acc);stroke-width:1.5;stroke-dasharray:4 4' })); }); });
      g.append(line(X(T), 6, X(T), 164, 'ln lnb dash'), txt(Math.min(700, X(T)), 182, t('ms', { n: T }), (X(T) > 640 ? 'e' : 'm') + ' b s'));
      const key = (st, l) => h('span', { style: 'display:inline-flex;align-items:center;gap:6px;margin-right:14px' }, h('i', { style: 'width:18px;height:12px;border-radius:3px;' + st }), l), who = m === 2 ? 3 : 1, near = wt * 3.2 < ca * 2;
      view.replaceChildren(h('div', { class: 'read' }, rd(t('total'), t('ms', { n: T }), T < all[0].T * .7 ? 'ok' : ''), rd(t('use'), Math.round(ca * 6 / who / T * 100) + '%')), g, h('p', { class: 'lbl' }, key('background:var(--acc)', t('k0')), key('background:color-mix(in srgb,var(--ink) 18%,var(--card))', t('k1')), key('border:1.5px dashed var(--acc)', t('k2'))), h('p', { class: 'msg', 'aria-live': 'polite' }, t(m === 0 ? near ? 'seqc' : 'seq' : m === 2 ? 'thr' : near ? 'cal' : 'asy')));
      const k = wt + ',' + ca; base[k] = base[k] || new Set(); base[k].add(m); if (base[k].has(0) && base[k].has(1) && wt >= 100) api.done(0); if (!u) return; if (wt === 0 && m === 1) api.done(1); if (m === 2 && ca >= 100) api.done(2);
    }
    draw();
  });

  /* プログラム：行ごとに [コード, 命令]。命令は log / timer / then */
  const PROG = [
    [['console.log("A");', ['log', 'A']], ['setTimeout(() => {', ['timer', 'T1', [['log', 'B', 2]]]], ['  console.log("B");'], ['}, 0);'], ['console.log("C");', ['log', 'C']]],
    [['setTimeout(() => {', ['timer', 'T1', [['log', 'A', 1]]]], ['  console.log("A");'], ['}, 0);'], ['Promise.resolve().then(() => {', ['then', 'P1', [['log', 'B', 4]]]], ['  console.log("B");'], ['});'], ['console.log("C");', ['log', 'C']]],
    [['setTimeout(() => {', ['timer', 'T1', [['log', 'A', 1], ['then', 'P1', [['log', 'B', 3]], 2]]]], ['  console.log("A");'], ['  Promise.resolve().then(() => {'], ['    console.log("B");'], ['  });'], ['}, 0);'], ['setTimeout(() => {', ['timer', 'T2', [['log', 'C', 7]]]], ['  console.log("C");'], ['}, 0);']]
  ];
  add('eventloop', (el, t, api) => {
    let p = 0, st; const init = () => { st = { q: PROG[p].map((l, i) => l[1] && [...l[1].slice(0, 2), l[1][2], l[1][0] === 'log' ? l[1][2] ?? i : i]).filter(Boolean).map(x => ({ op: x[0], n: x[1], body: x[0] === 'log' ? null : x[2], at: x[3] })), who: t('main'), micro: [], tasks: [], out: [], at: -1, msg: t('s0'), end: false, mainDone: false }; };
    init(); const view = h('div'), body = b => b.map(x => x[0] === 'log' ? { op: 'log', n: x[1], at: x[2] } : { op: x[0], n: x[1], body: x[2], at: x[3] });
    const step = () => { if (st.end) return; if (st.q.length) { const o = st.q.shift(), nm = x => /^[TP]\d$/.test(x) ? t(x[0]) + x[1] : x; if (o.op !== 'log') o.n = nm(o.n); st.at = o.at; if (o.op === 'log') { st.out.push(o.n); st.msg = t('slog', { x: o.n }); } else { (o.op === 'timer' ? st.tasks : st.micro).push(o); st.msg = t('sadd', { x: o.n }); } return; }
      if (!st.mainDone) { st.mainDone = true; st.who = null; st.at = -1; st.msg = t('send'); return; }
      const m = st.micro.length, o = (m ? st.micro : st.tasks).shift(); if (o) { st.who = o.n; st.q = body(o.body); st.at = o.at; st.msg = t(m ? 'smicro' : 'stask', { x: o.n }); } else { st.who = null; st.at = -1; st.end = true; st.msg = t('sdone'); api.done(p); } };
    el.append(pick([0, 1, 2].map(i => [i, t('p' + i)]), 0, v => { p = v; init(); draw(); }).el, h('div', { class: 'row' }, btn(t('next'), () => { step(); draw(); }, 'primary'), btn(t('run'), () => { for (let i = 0; i < 60 && !st.end; i++) step(); draw(); }), btn(t('reset'), () => { init(); draw(); }, 'sm')), view);
    function draw() {
      const chip = (x, c) => h('span', { style: `display:inline-block;padding:3px 11px;border-radius:8px;border:2px solid var(${c});font:600 15px var(--mono);margin:2px 6px 2px 0` }, x), lane = (l, a, c) => h('div', { style: 'border:1px solid var(--line);border-radius:10px;padding:6px 12px;min-height:64px' }, h('div', { class: 'lbl', style: 'margin:0' }, l), ...(a.length ? a.map(x => chip(x, c)) : [h('span', { style: 'color:var(--sub);font-size:14px' }, t('none'))]));
      view.replaceChildren(h('div', { style: 'font:15px/1.7 var(--mono);background:var(--soft);border-radius:12px;padding:10px 0;margin:8px 0;overflow-x:auto' }, ...PROG[p].map((l, i) => h('div', { style: `white-space:pre;padding:0 14px;${i === st.at ? 'background:var(--accsoft);box-shadow:inset 4px 0 var(--acc)' : ''}` }, l[0]))),
        h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:8px' }, lane(t('stack'), st.who ? [st.who] : [], '--acc'), lane(t('micro'), st.micro.map(x => x.n), '--ok'), lane(t('tasks'), st.tasks.map(x => x.n), '--blue'), lane(t('out'), st.out, '--ink')), h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, st.msg));
    }
    draw();
  });

  add('freeze', (el, t, api) => {
    const LONG = /jsdom/.test(navigator.userAgent) ? 6 : 1500, dot = s('circle', { cx: 60, cy: 40, r: 18, class: 'fa' }), g = svg(480, 80, { 'aria-label': t('aria') }, line(40, 40, 440, 40, 'ln lns'), dot), msg = h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:5em' }, t('idle')); let n = 0, on = false; const cnt = h('span', { class: 'lbl' }, t('cnt', { n })), burn = ms => { const e = performance.now() + ms; let x = 0; while (performance.now() < e) x += Math.sqrt(x + 1); return x; };
    const dis = v => { A.disabled = B.disabled = v; on = v; }, A = btn(t('a'), () => { if (on) return; dis(true); setTimeout(() => { burn(LONG); setTimeout(() => { msg.textContent = t('adone'); dis(false); api.done(0); }, 0); }, 60); }, 'primary'), B = btn(t('b'), () => { if (on) return; dis(true); msg.textContent = t('busy'); let left = LONG; const go = () => { if (!el.isConnected) return; const c = Math.min(10, left); burn(c); left -= c; if (left > 0) setTimeout(go, 6); else { msg.textContent = t('bdone'); dis(false); api.done(1); } }; setTimeout(go, 30); });
    el.append(h('div', { class: 'row' }, A, B), g, h('div', { class: 'row' }, btn(t('click'), () => { n++; cnt.textContent = t('cnt', { n }); }, 'sm'), cnt), msg);
    const tick = T => { if (!el.isConnected && T > 3000) return; dot.setAttribute('cx', (240 + 180 * Math.sin(T / 500)).toFixed(1)); requestAnimationFrame(tick); }; requestAnimationFrame(tick);
  });
})();
