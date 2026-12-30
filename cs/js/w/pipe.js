/* 単元「パイプとシェル」 */
(() => {
  const { add, h, s, svg, txt, line, box, arrow, pick, slider, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = (m, c) => h('p', { class: 'msg', 'aria-live': 'polite' }, c ? h('b', { class: c }, m) : m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x);
  const LOG = ['aoi 図書館 200', 'ken 食堂 200', 'aoi 食堂 404', 'rin 図書館 200', 'aoi 図書館 200', 'ken 食堂 500', 'aoi 食堂 200', 'rin 食堂 404', 'ken 食堂 200', 'mei 図書館 200', 'aoi 体育館 200', 'ken 体育館 200'];
  const cmp = (a, b) => a < b ? -1 : a > b ? 1 : 0, CM = [['grep -v 200', L => L.filter(x => !x.includes('200'))], ["cut -d' ' -f1", L => L.map(x => x.split(' ')[0])], ["cut -d' ' -f2", L => L.map(x => x.split(' ')[1] || x)], ['sort', L => [...L].sort(cmp)], ['uniq -c', L => { const o = []; L.forEach(x => { const p = o[o.length - 1]; if (p && p[1] === x) p[0]++; else o.push([1, x]); }); return o.map(([n, x]) => `${n} ${x}`); }], ['sort -rn', L => [...L].sort((a, b) => (parseInt(b) || 0) - (parseInt(a) || 0) || cmp(b, a))], ['head -3', L => L.slice(0, 3)], ['wc -l', L => [String(L.length)]]];
  add('pipeline', (el, t, api) => {
    let P = [], at = 0; const view = h('div'); el.append(h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:8px;margin:.6em 0' }, ...CM.map((c, i) => h('button', { type: 'button', class: 'btn', style: 'text-align:left;display:block;padding:8px 12px;line-height:1.5', onclick: () => { if (P.length < 7) { P.push(i); at = P.length; draw(); } } }, h('b', { style: 'font-family:monospace;display:block' }, c[0]), h('span', { style: 'font-size:.85rem;font-weight:400' }, t('c' + i))))), h('div', { class: 'row' }, btn(t('undo'), () => { P.pop(); at = P.length; draw(); }, 'sm'), btn(t('clr'), () => { P = []; at = 0; draw(); }, 'sm'), btn(t('ex'), () => { P = [2, 3, 4, 5]; at = 4; draw(); }, 'sm')), view);
    function draw() {
      let L = LOG; const S = [L]; P.forEach(i => { L = CM[i][1](L); S.push(L); }); const k = P.join(''), O = S[at]; if (/^1345/.test(k)) api.done(0); if (/^1.*4/.test(k) && !/3.*4/.test(k)) api.done(1); if (k === '07') api.done(2);
      const bad = P.some((c, i) => c === 4 && !P.slice(0, i).some(q => q === 3 || q === 5));
      view.replaceChildren(h('div', { style: 'font-family:monospace;background:var(--soft);border-radius:8px;padding:10px 12px;line-height:1.9;margin:.6em 0' }, 'cat log.txt', ...P.map((c, i) => h('span', { style: `opacity:${i < at ? 1 : .4}` }, h('b', { style: 'color:var(--acc)' }, ' | '), CM[c][0]))), ...(P.length ? [slider(t('see'), 0, P.length, 1, at, v => t('at', { k: v }), v => { at = v; out(S[at]); }).el] : []), o);
      function out(Q) { o.replaceChildren(h('div', { class: 'read' }, rd(t('n'), t('nn', { n: Q.length }))), h('div', { style: 'font-family:monospace;border:1px solid var(--rule);border-radius:8px;padding:8px 12px;line-height:1.7;min-height:22em;white-space:pre;overflow-x:auto' }, ...Q.map(x => h('div', {}, x))), msg(t(bad ? 'w4' : P.length ? 's1' : 's0'), bad ? 'ng' : '')); }
      out(O);
    }
    const o = h('div'); draw();
  });

  const CMD = ['check', 'check > ok.txt', 'check 2> err.txt', 'check > all.txt 2>&1', 'check | wc -l'];
  add('redirect', (el, t, api) => {
    let p = 0; const view = h('div'), seen = new Set(); el.append(h('div', { class: 'row', style: 'font-family:monospace' }, pick(CMD.map((c, i) => [i, c]), 0, v => { p = v; draw(); }).el), view);
    function draw() {
      seen.add(p); if (seen.size === 5) api.done(0); const S = svg(480, 250, { 'aria-label': t('aria') }), bx = (x, y, w, hh, c, b) => S.append(s('rect', { x, y, width: w, height: hh, rx: 8, style: `fill:var(${c});stroke:var(${b});stroke-width:1.5` }));
      const ok = [t('okl'), t('okm')], er = [t('er')], scr = [[...ok, ...er], er, ok, [], ['2', ...er]][p]; bx(6, 70, 100, 92, '--accsoft', '--acc'); S.append(txt(56, 121, t('prog'), 'm b mono'));
      const to1 = [70, 196, 70, 196, 196][p], to2 = [94, 94, 196, 220, 94][p]; S.append(arrow(108, 98, 256, to1 - (p === 3 ? 6 : 0), 'lna'), arrow(108, 136, 256, to2, 'lnr')); S.append(txt(112, 40, t('o1'), 's b'), txt(112, 226, t('o2'), 's b'), line(118, 46, 124, 90, 'dash'), line(118, 212, 124, 144, 'dash'));
      bx(262, 8, 212, 116, '--soft', '--sub'); S.append(txt(274, 26, t('scr'), 's b')); scr.forEach((x, i) => S.append(txt(274, 50 + i * 24, x, p === 4 && i === 0 ? 'b' : '')));
      if (p === 1 || p === 2 || p === 3) { bx(262, 156, 212, 90, '--card', '--ok'); S.append(txt(274, 174, t('file', { f: [0, 'ok.txt', 'err.txt', 'all.txt'][p] }), 's b')); [0, ok, er, [...ok, ...er]][p].forEach((x, i) => S.append(txt(274, 195 + i * 20, x, ''))); }
      if (p === 4) { bx(262, 166, 120, 60, '--bluesoft', '--blue'); S.append(txt(322, 201, t('nx'), 'm b mono'), arrow(352, 164, 352, 128, 'lna')); }
      view.replaceChildren(S, h('p', { class: 'msg', style: 'min-height:3.4em' }, t('s' + p)));
    }
    draw();
  });

  add('pipeflow', (el, t, api) => {
    let vw = 4, vr = 4, cut = false, on = false, T = 0, w = 0, r = 0, cw = 0, cr = 0, sw = 0, sr = 0, tm = null; const N = 40, B = 8, view = h('div'), go = btn(t('go'), () => { if (on) stop(); else { if (sw > 1 || sr > 1) reset(); on = true; go.textContent = t('st'); tm = setInterval(tick, 50); } }, 'primary'), cb = h('input', { type: 'checkbox', onchange: () => { cut = cb.checked; stop(); reset(); } }), f = v => t('x', { n: v });
    el.append(slider(t('w'), 1, 16, 1, vw, f, v => { vw = v; }).el, slider(t('r'), 1, 16, 1, vr, f, v => { vr = v; }).el, h('label', { style: 'display:flex;gap:10px;align-items:flex-start;margin:.7em 0;cursor:pointer' }, cb, h('span', {}, t('cut'))), h('div', { class: 'row' }, go, btn(t('rs'), () => { stop(); reset(); }, 'sm')), view);
    function stop() { on = false; clearInterval(tm); go.textContent = t('go'); }
    function reset() { w = r = cw = cr = sw = sr = T = 0; draw(); }
    function tick() { /* sw/sr: 0 動作 1 待ち 2 終了 3 止められた */
      if (!el.isConnected) return stop(); T++; if (sw < 2) { cw += vw * .05; if (cw >= 1) { if (sr === 2) sw = 3; else if (w - r >= B) { sw = 1; cw = 1; } else { w++; cw -= 1; sw = w >= N ? 2 : 0; } } } if (sr < 2) { cr += vr * .05; if (cr >= 1) { if (w === r) { if (sw >= 2) sr = 2; else { sr = 1; cr = 1; } } else { r++; cr -= 1; sr = 0; if (cut && r >= 5) sr = 2; } } }
      if (sw === 1) api.done(0); if (sr === 1 && r > 2) api.done(1); if (sw === 3) api.done(2); draw(); if (sw >= 2 && sr >= 2) stop();
    }
    function draw() {
      const S = svg(480, 150, { 'aria-label': t('aria') }), st = q => t(['b2', 'b1', 'b3', 'b4'][q]), P = (x, n, q, v) => { S.append(s('rect', { x, y: 20, width: 104, height: 84, rx: 9, style: `fill:var(${q === 1 ? '--ngbg' : q >= 2 ? '--soft' : '--okbg'});stroke:var(${q === 1 ? '--ng' : q >= 2 ? '--sub' : '--ok'});stroke-width:2` }), txt(x + 52, 44, n, 'm b'), txt(x + 52, 70, t('nn', { n: v }), 'm b l mono'), txt(x + 52, 93, T || q ? st(q) : '', 'm s')); }; P(4, t('in'), sw, w); P(372, t('out'), sr, r); S.append(s('rect', { x: 122, y: 40, width: 236, height: 42, rx: 6, style: 'fill:var(--card);stroke:var(--ink);stroke-width:2' }), txt(240, 104, t('bf') + ' ' + t('nn', { n: w - r }), 'm s')); for (let i = 0; i < w - r; i++) { const x = 330 - i * 29; S.append(s('rect', { x: x - 2, y: 47, width: 25, height: 28, rx: 5, style: 'fill:var(--acc)' }), txt(x + 10.5, 66, r + i + 1, 'm s b', { style: 'fill:#16181d' })); }
      view.replaceChildren(S, h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:5em' }, t(!T ? 's0' : sw === 3 ? 's5' : sr === 2 ? 's4' : sw === 1 ? 's1' : sr === 1 ? 's2' : 's3')));
    }
    draw();
  });
})();
