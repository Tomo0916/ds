/* 単元「正規表現とオートマトン」 */
(() => {
  const { add, h, s, svg, txt, line, path, arrow, btn, pick } = window.CS;
  add('dfa', (el, t, api) => {
    const D = c => c >= '0' && c <= '9';
    const M = {
      zip: { rx: '^\\d{3}-\\d{4}$', n: 9, ok: [8], f: (q, c) => q === 3 ? (c === '-' ? 4 : -1) : q < 8 && D(c) ? q + 1 : -1, xy: i => [26 + i * 53.5, 70], e: Array.from({ length: 8 }, (_, i) => [i, i + 1, i === 3 ? '-' : t('digit')]), v: '100-0001' },
      even: { rx: '^(0*10*1)*0*$', n: 2, ok: [0], f: (q, c) => c === '1' ? 1 - q : c === '0' ? q : -1, xy: i => [130 + i * 180, 90], e: [[0, 1, '1'], [1, 0, '1'], [0, 0, '0'], [1, 1, '0']], v: '10110' },
      abc: { rx: '^ab*c$', n: 3, ok: [2], f: (q, c) => q === 0 && c === 'a' ? 1 : q === 1 && c === 'b' ? 1 : q === 1 && c === 'c' ? 2 : -1, xy: i => [80 + i * 120, 90], e: [[0, 1, 'a'], [1, 1, 'b'], [1, 2, 'c']], v: 'abbbc' }
    };
    let k = 'zip', src = M.zip.v, i, q, end; const view = h('div'), m = h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }), inp = h('input', { type: 'text', value: src, maxlength: 16, class: 'mono', 'aria-label': t('text'), oninput: () => { src = inp.value; init(); } }), b1 = btn(t('step'), () => { step(); draw(); }, 'primary'), b2 = btn(t('all'), () => { while (!end) step(); draw(); });
    el.append(pick([['zip', t('zip')], ['even', t('even')], ['abc', t('abc')]], k, v => { k = v; src = inp.value = M[k].v; init(); }).el, h('p', { class: 'lbl' }, t('text')), inp, h('div', { class: 'row' }, b1, b2, btn(t('reset'), init, 'sm')), view, m);
    function init() { i = 0; q = 0; end = src.length === 0; draw(); }
    function step() { if (end) return; if (q >= 0) q = M[k].f(q, src[i]); i++; if (i >= src.length) { end = true; const ok = M[k].ok.includes(q); if (ok && k === 'zip') api.done(0); if (ok && k === 'even' && src.length >= 5) api.done(1); } }
    function draw() {
      const A = M[k], g = svg(480, 214, { 'aria-label': t('at', { n: q < 0 ? t('dead') : q }) }), r = k === 'zip' ? 17 : 27;
      A.e.forEach(([a, b, l]) => { const [x, y] = A.xy(a), [p, z] = A.xy(b); if (a === b) { g.append(path(`M${x - 13} ${y - r + 3}C${x - 34} ${y - r - 42} ${x + 34} ${y - r - 42} ${x + 13} ${y - r + 3}`, 'ln'), s('polygon', { class: 'fk', points: `${x + 12},${y - r + 5} ${x + 10},${y - r - 7} ${x + 21},${y - r - 3}` }), txt(x, y - r - 37, l, 'm b mono')); } else { const o = A.e.some(e => e[0] === b && e[1] === a) ? (a < b ? -9 : 9) : 0, d = Math.sign(p - x); g.append(arrow(x + d * r, y + o, p - d * (r + 3), z + o, 'ln'), txt((x + p) / 2, y + (o > 0 ? 26 : -9 + o), l, 'm b ' + (l.length > 1 ? '' : 'mono'), l.length > 1 ? { style: 'font-size:10.5px' } : {})); } });
      for (let j = 0; j < A.n; j++) { const [x, y] = A.xy(j); g.append(s('circle', { cx: x, cy: y, r, class: j === q ? 'bxa' : 'bx' })); if (A.ok.includes(j)) g.append(s('circle', { cx: x, cy: y, r: r - 5, class: 'ln' })); g.append(txt(x, y + 5, j, 'm b mono')); }
      g.append(s('circle', { cx: 436, cy: 140, r: 27, class: q < 0 ? 'bxr' : 'bxs' }), txt(436, 145, t('dead'), 'm s', { style: 'font-size:11.5px' }));
      const W = Math.min(36, 462 / Math.max(1, src.length)); [...src].forEach((c, j) => g.append(s('rect', { x: 8 + j * W, y: 166, width: W - 3, height: 38, rx: 5, class: j < i ? 'bxs' : j === i ? 'bxa' : 'bx' }), txt(6.5 + j * W + W / 2, 191, c, 'm b mono')));
      view.replaceChildren(h('p', { class: 'lbl' }, t('rx'), h('code', { class: 'mono' }, A.rx)), g); const ok = A.ok.includes(q); m.innerHTML = end ? (q < 0 ? `<b class="ng">${t.html('out')}</b>` : ok ? `<b class="ok">${t.html('ok')}</b>` : `<b class="ng">${t.html('ng')}</b>`) : q < 0 ? t.html('out') : t.html('at', { n: q }); b1.disabled = b2.disabled = end;
    }
    init();
  });
  add('regex', (el, t, api) => {
    const L = ['090-1234-5678', '03-1234-5678', '123-4567', '2026-12-30', 'aoi@example.com', 'room 301', '090-12-345', 'Tel: 123-4567890'], view = h('div', { style: 'margin-top:8px' }), inp = h('input', { type: 'text', value: '\\d+', maxlength: 40, class: 'mono', spellcheck: 'false', autocapitalize: 'off', 'aria-label': t('pat'), oninput: () => draw(true) });
    el.append(h('p', { class: 'lbl' }, t('pat')), inp, h('div', { class: 'row' }, ...[['ex1', '\\d+'], ['ex3', '[a-z]+']].map(([k, v]) => btn(t(k), () => { inp.value = v; draw(true); }, 'sm'))), view);
    function draw(u) {
      let re; try { re = new RegExp(inp.value, 'g'); } catch (e) { view.replaceChildren(h('p', { class: 'msg ng' }, t('bad'))); return; }
      const hits = []; const rows = L.map((x, i) => { const P = []; let last = 0, any = false, n = 0; re.lastIndex = 0; for (let m; n++ < 40 && (m = re.exec(x));) { any = true; if (!m[0].length) { re.lastIndex++; if (re.lastIndex > x.length) break; continue; } P.push(x.slice(last, m.index), h('mark', { style: 'background:var(--acc);color:#111214;border-radius:3px;padding:1px 0' }, m[0])); last = m.index + m[0].length; } P.push(x.slice(last)); if (any && inp.value) hits.push(i); return h('div', { class: 'mono', style: `padding:5px 10px;border-radius:7px;font-size:15px;${any && inp.value ? 'background:var(--accsoft)' : ''}` }, ...P); });
      view.replaceChildren(...rows, h('p', { class: 'msg' }, t('hit', { n: hits.length }))); if (!u) return; const eq = a => hits.join() === a; if (eq('2')) api.done(0); if (eq('0,1')) api.done(1); if (eq('3')) api.done(2);
    }
    draw();
  });
})();
