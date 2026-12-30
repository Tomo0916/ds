/* 単元「スコープとクロージャ」 */
(() => {
  const { add, h, s, svg, txt, line, box, arrow, pick, slider, btn, esc } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x);

  add('reach', (el, t, api) => {
    let w = 0; const view = h('div'), seen = new Set(), FN = [[2, 9], [11, 19], [21, 28], [30, 37]], ln = Array.from({ length: 40 }, (_, i) => 70 + (i * 53) % 190); el.append(row(t('w'), pick([0, 1, 2].map(i => [i, t('w' + i)]), 0, v => { w = v; draw(); }).el), view);
    function draw() {
      const S = svg(480, 236, { 'aria-label': t('aria') }), hit = i => w === 0 || (w === 1 ? i >= 11 && i <= 19 : i >= 14 && i <= 17); let n = 0; for (let i = 0; i < 40; i++) { const c = (i / 20) | 0, y = 8 + (i % 20) * 11.2, inF = FN.some(([a, b]) => i > a && i <= b), lp = i > 14 && i <= 17, x = 12 + c * 236 + (inF ? 14 : 0) + (lp ? 14 : 0); if (hit(i)) n++; S.append(s('rect', { x, y, width: Math.min(ln[i], 200), height: 7, rx: 3, style: `fill:var(${hit(i) ? '--acc' : '--sub'});opacity:${hit(i) ? 1 : .3}` })); } seen.add(w); if (seen.size === 3) api.done(0); view.replaceChildren(h('div', { class: 'read' }, rd(t('k'), t('n', { n }), n > 20 ? 'ng' : 'ok')), S, msg(t('s' + w)));
    }
    draw();
  });

  const G = v => ({ n: 'g', v, up: -1 }), F = (n, v, up, dead) => ({ n, v, up, dead });
  const PR = [
    { code: ['name = "Aoi"', 'def hello():', '    print(name)', 'hello()'], st: [[0, [G({ name: '"Aoi"' })], 'a1', ''], [1, [G({ name: '"Aoi"', hello: 'ƒ' })], 'a2', ''], [3, [G({ name: '"Aoi"', hello: 'ƒ' }), F('hello', {}, 0)], 'a3', ''], [2, [G({ name: '"Aoi"', hello: 'ƒ' }), F('hello', {}, 0)], 'a4', 'Aoi', [1, 0, 'name']], [3, [G({ name: '"Aoi"', hello: 'ƒ' })], 'a5', 'Aoi']] },
    { code: ['x = 10', 'def f():', '    x = 99', '    print(x)', 'f()', 'print(x)'], st: [[0, [G({ x: 10 })], 'b1', ''], [1, [G({ x: 10, f: 'ƒ' })], 'b2', ''], [4, [G({ x: 10, f: 'ƒ' }), F('f', {}, 0)], 'b3', ''], [2, [G({ x: 10, f: 'ƒ' }), F('f', { x: 99 }, 0)], 'b4', '', [1, 1, 'x']], [3, [G({ x: 10, f: 'ƒ' }), F('f', { x: 99 }, 0)], 'b5', '99', [1, 1, 'x']], [4, [G({ x: 10, f: 'ƒ' })], 'b6', '99'], [5, [G({ x: 10, f: 'ƒ' })], 'b7', '99 10', [0, 0, 'x']]] },
    { code: ['def make():', '    n = 0', '    def add():', '        nonlocal n', '        n += 1', '        return n', '    return add', 'c = make()', 'print(c())', 'print(c())'], st: [[0, [G({ make: 'ƒ' })], 'c1', ''], [7, [G({ make: 'ƒ' }), F('make', {}, 0)], 'c2', ''], [1, [G({ make: 'ƒ' }), F('make', { n: 0 }, 0)], 'c3', ''], [2, [G({ make: 'ƒ' }), F('make', { n: 0, add: 'ƒ' }, 0)], 'c4', ''], [7, [G({ make: 'ƒ', c: 'ƒ add' }), F('make', { n: 0, add: 'ƒ' }, 0, 1)], 'c5', ''], [8, [G({ make: 'ƒ', c: 'ƒ add' }), F('make', { n: 0, add: 'ƒ' }, 0, 1), F('add', {}, 1)], 'c6', ''], [4, [G({ make: 'ƒ', c: 'ƒ add' }), F('make', { n: 1, add: 'ƒ' }, 0, 1), F('add', {}, 1)], 'c7', '1', [2, 1, 'n']], [4, [G({ make: 'ƒ', c: 'ƒ add' }), F('make', { n: 2, add: 'ƒ' }, 0, 1), F('add', {}, 1)], 'c8', '1 2', [2, 1, 'n']]] }];
  add('scopewalk', (el, t, api) => {
    let p = 0, k = 0; const view = h('div'), slot = h('div'); const mk = () => slot.replaceChildren(slider(t('st'), 1, PR[p].st.length, 1, 1, v => t('sn', { n: v, m: PR[p].st.length }), v => { k = v - 1; draw(); }).el, h('div', { class: 'row' }, btn(t('nx'), () => { const i = slot.querySelector('input'); if (k < PR[p].st.length - 1) { i.value = k + 2; i.dispatchEvent(new Event('input', { bubbles: true })); } }, 'primary')));
    el.append(row(t('p'), pick([0, 1, 2].map(i => [i, t('p' + i)]), 0, v => { p = v; k = 0; mk(); draw(); }).el), slot, view); mk();
    function draw() {
      const { code, st } = PR[p], [ln, fr, note, out, look] = st[k], S = svg(480, 24 + fr.length * 74, { 'aria-label': t('aria') }); fr.forEach((f, i) => { const y = 6 + i * 74, x = 6 + i * 42, w = 400 - i * 42, E = Object.entries(f.v); S.append(s('rect', { x, y, width: w, height: 62, rx: 8, style: `fill:var(${f.dead ? '--accsoft' : i ? '--bluesoft' : '--soft'});stroke:var(${f.dead ? '--acc' : i ? '--blue' : '--sub'});stroke-width:1.5;${f.dead ? 'stroke-dasharray:5 3' : ''}` }), txt(x + 10, y + 18, f.n === 'g' ? t('g') : f.n + '()', 's b')); if (!E.length) S.append(txt(x + 10, y + 44, t('none'), 's')); let cx = x + 10; E.forEach(([a, b]) => { const s1 = `${a} = ${b}`, W = 18 + s1.length * 8.2, on = look && look[1] === i && look[2] === a; S.append(s('rect', { x: cx, y: y + 27, width: W, height: 26, rx: 5, style: `fill:var(--card);stroke:var(${on ? '--ok' : '--rule'});stroke-width:${on ? 3 : 1.2}` }), txt(cx + W / 2, y + 45, s1, 'm mono s b')); cx += W + 8; }); });
      if (look && look[0] !== look[1]) { const y0 = 6 + look[0] * 74 + 30, y1 = 6 + look[1] * 74 + 34; S.append(arrow(424, y0, 424, y1 + 2, 'lna'), txt(436, (y0 + y1) / 2 + 5, look[2] + '?', 'b mono s')); }
      if (k === st.length - 1) api.done(p); const pre = h('div', { style: 'font-family:monospace;font-size:.95rem;line-height:1.75;background:var(--soft);border-radius:8px;padding:8px 4px;overflow-x:auto;white-space:pre', class: 'cw' }, ...code.map((c, i) => h('div', { style: `padding:0 8px;border-left:4px solid ${i === ln ? 'var(--acc)' : 'transparent'};${i === ln ? 'background:var(--accsoft)' : ''}` }, c)));
      view.replaceChildren(pre, msg(t(note)), S, h('p', { class: 'lbl' }, t('out') + '：', h('b', { style: 'font-family:monospace;color:var(--ink)' }, out || t('none'))));
    }
    draw();
  });

  add('counters', (el, t, api) => {
    let C = [], sh = false, g = 0, last = ''; const view = h('div'), cb = h('input', { type: 'checkbox', onchange: () => { sh = cb.checked; C = C.map(() => 0); g = 0; last = ''; draw(); } });
    el.append(h('div', { class: 'row' }, btn(t('mk'), () => { if (C.length < 4) C.push(0); last = ''; draw(); }, 'primary'), btn(t('rs'), () => { C = []; g = 0; last = ''; draw(); }, 'sm')), h('label', { style: 'display:flex;gap:10px;align-items:flex-start;margin:.7em 0;cursor:pointer' }, cb, h('span', {}, t('sh'))), view);
    const cnt = [0, 0, 0, 0];
    function draw() {
      const S = svg(480, 190, { 'aria-label': t('aria') }); C.forEach((v, i) => { const x = 8 + i * 118; S.append(s('rect', { x, y: 6, width: 108, height: 40, rx: 8, style: 'fill:var(--bluesoft);stroke:var(--blue);stroke-width:1.5' }), txt(x + 54, 31, `ƒ ${'abcd'[i]}`, 'm b mono')); if (!sh) S.append(arrow(x + 54, 46, x + 54, 104, 'lna'), s('rect', { x, y: 106, width: 108, height: 58, rx: 8, style: 'fill:var(--accsoft);stroke:var(--acc);stroke-width:1.5' }), txt(x + 54, 124, t('box'), 'm s'), txt(x + 54, 150, 'n = ' + v, 'm b mono')); else S.append(arrow(x + 54, 46, 180 + i * 40, 104, 'lna')); }); if (sh) S.append(s('rect', { x: 150, y: 106, width: 180, height: 58, rx: 8, style: 'fill:var(--accsoft);stroke:var(--acc);stroke-width:1.5' }), txt(240, 124, t('gl'), 'm s'), txt(240, 150, 'n = ' + g, 'm b mono'));
      const bs = h('div', { class: 'row' }, ...C.map((_, i) => btn(`${'abcd'[i]}()`, () => { if (sh) { g++; last = String(g); cnt[i]++; if (C.length > 1 && g > 1) api.done(1); } else { C[i]++; last = String(C[i]); if (C.filter(x => x > 0).length > 1) api.done(0); } draw(); })));
      view.replaceChildren(S, bs, h('div', { class: 'read' }, rd(t('r'), last || '—')), msg(t(!C.length ? 's0' : sh ? 's2' : 's1')));
    }
    draw();
  });
})();
