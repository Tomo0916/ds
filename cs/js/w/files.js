/* 単元「ファイルシステム」 */
(() => {
  const { add, h, svg, s, txt, box, arrow, btn } = window.CS;
  add('parts', (el, t) => {
    const g = svg(480, 190, { 'aria-label': `${t('dir')} → ${t('inode')} → ${t('data')}` }), row = (x, y, w, a, b, c) => g.append(box(x, y, w, 32, c || 'bx', 0), txt(x + 10, y + 21, a, 's'), txt(x + w - 10, y + 21, b, 'e mono b'));
    g.append(txt(0, 18, t('dir'), 'b')); row(0, 30, 132, t('name'), t('no'), 'bxs'); row(0, 62, 132, 'sea.jpg', '12', 'bxa'); row(0, 94, 132, 'memo.txt', '15');
    g.append(arrow(134, 78, 158, 78, 'lna', 'fa'), txt(162, 18, t('inode') + ' 12', 'b')); row(162, 30, 158, t('size'), '9,800'); row(162, 62, 158, t('blk'), '37, 38, 52', 'bxa'); 
    g.append(arrow(322, 78, 344, 78, 'lna', 'fa'), txt(348, 18, t('data'), 'b'));
    [35, 36, 37, 38, 39, 40, 50, 51, 52].forEach((n, i) => { const X = 348 + (i % 3) * 44, Y = 30 + ((i / 3) | 0) * 50, on = [37, 38, 52].includes(n); g.append(box(X, Y, 40, 44, on ? 'bxa' : 'bxs', 6), txt(X + 20, Y + 27, n, 'm mono ' + (on ? 'b' : 's'))); }); el.append(g);
  });
  add('fs', (el, t, api) => {
    const N = 48, NM = ['a.txt', 'sea.jpg', 'song.mp3', 'memo.txt', 'cat.png', 'movie.mp4', 'plan.doc', 'data.csv'], C = ['bxa', 'bxb', 'bxg', 'bxr']; let F, own, old, sel, no, cnt; const view = h('div'), m = h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' });
    el.append(h('div', { class: 'row' }, btn(t('new'), () => mk(), 'primary'), btn(t('app'), app), btn(t('ren'), ren), btn(t('del'), del), btn(t('reset'), init, 'sm')), m, view);
    const col = f => C[f.no % 4], take = k => { const b = []; for (let i = 0; i < N && b.length < k; i++) if (own[i] === null) b.push(i); return b.length === k ? b : null; };
    const put = (f, b) => b.forEach(i => { own[i] = f; old[i] = f.name; f.b.push(i); });
    function mk(q) { const b = take(4 + cnt % 3 * 2); if (!b) return say(t('full')); let nm = NM[cnt % NM.length]; if (F.some(f => f.name === nm)) nm = cnt + '-' + nm; const f = { no: no++, name: nm, b: [] }; cnt++; F.push(f); put(f, b); sel = f; q === 1 ? draw() : say(t.html('cnew', { n: nm, b: b.join(', ') })); }
    function app() { if (!sel) return; const b = take(2); if (!b) return say(t('full')); put(sel, b); if (sel.b.some((v, i) => i && v !== sel.b[i - 1] + 1)) api.done(2); say(t.html('capp', { n: sel.name, b: b.join(', ') })); }
    function ren() { if (!sel) return; sel.name = sel.name.startsWith('new-') ? sel.name.slice(4) : 'new-' + sel.name; api.done(0); say(t.html('cren', { n: sel.name })); }
    function del() { if (!sel) return; const n = sel.name; sel.b.forEach(i => { own[i] = null; }); F = F.filter(f => f !== sel); sel = F[0] || null; api.done(1); say(t.html('cdel', { n })); }
    function say(x) { m.innerHTML = x; draw(); }
    function init() { F = []; own = Array(N).fill(null); old = Array(N).fill(''); sel = null; no = 12; cnt = 0; mk(1); mk(1); sel = F[0]; m.textContent = ''; draw(); }
    function draw() {
      const g = svg(480, 4 * 50, { 'aria-label': t('disk') }); own.forEach((f, i) => { const X = (i % 12) * 40, Y = ((i / 12) | 0) * 50; g.append(box(X + 1, Y + 1, 37, 44, f ? col(f) : 'bx', 5), txt(X + 5, Y + 14, i, 's', { style: 'font-size:10px' })); const n = f ? f.no : ''; if (f) { g.append(txt(X + 19.5, Y + 34, n, 'm b mono')); if (f === sel) g.append(s('rect', { x: X + 1, y: Y + 1, width: 37, height: 44, rx: 5, fill: 'none', stroke: 'var(--ink)', 'stroke-width': 3 })); } else if (old[i]) g.append(txt(X + 19.5, Y + 33, old[i].replace('new-', '').slice(0, 5), 'm s', { style: 'font-size:10.5px;text-decoration:line-through' })); });
      const cell = 'padding:6px 10px;border-bottom:1px solid var(--rule);display:flex;justify-content:space-between;gap:10px';
      view.replaceChildren(h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:6px 18px' }, h('div', {}, h('p', { class: 'lbl' }, t('dir')), ...(F.length ? F.map(f => h('button', { type: 'button', style: cell + ';width:100%;font:inherit;color:inherit;text-align:left;cursor:pointer;border-width:0 0 1px;border-radius:6px;background:' + (f === sel ? 'var(--accsoft)' : 'transparent'), 'aria-pressed': String(f === sel), onclick: () => { sel = f; draw(); } }, h('span', {}, f.name), h('b', { class: 'mono' }, f.no))) : [h('p', { class: 'lbl' }, t('none'))])), h('div', {}, h('p', { class: 'lbl' }, t('ino')), ...F.map(f => h('div', { style: cell + (f === sel ? ';background:var(--accsoft);border-radius:6px' : '') }, h('span', { class: 'mono', style: 'font-size:14px;line-height:1.7;overflow-wrap:anywhere' }, t('info', { n: f.no, b: f.b.join(', ') })))))), h('p', { class: 'lbl' }, t('disk')), g, h('p', { class: 'lbl' }, t('leg')));
    }
    init();
  });
  add('crash', (el, t, api) => {
    let j = false, i, cut; const pts = new Set(), view = h('div'), m = h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:5em' }), ck = h('input', { type: 'checkbox', onchange: () => { j = ck.checked; init(); } });
    const S = () => j ? ['j0', 'j1', 'j2', 'j3', 'j4', 'j5'] : ['w1', 'w2', 'w3'], go = btn(t('go'), () => { if (!cut && i < S().length) i++; draw(); }, 'primary'), pw = btn(t('cut'), off);
    el.append(h('label', { class: 'sl', style: 'grid-template-columns:auto 1fr' }, ck, t('jr')), h('div', { class: 'row' }, go, pw, btn(t('reset'), init, 'sm')), view, m);
    function init() { i = 0; cut = false; m.textContent = ''; draw(); }
    function off() { if (cut) return; cut = true; const L = S().length, good = k => `<b class="ok">${t(k)}</b>`; if (i === L) m.innerHTML = good('all'); else if (!j) { m.innerHTML = i ? `<b class="ng">${t('n' + i)}</b>` : good('r0'); if (i === 2) api.done(0); } else { m.innerHTML = i < 2 ? good(i ? 'u' : 'r0') : good(i < 3 ? 'u' : 'd'); pts.add(i); if (pts.size >= 3) api.done(1); } draw(); }
    function draw() { const L = S(), g = svg(480, L.length * 42 + 4, { 'aria-label': `${i} / ${L.length}` }); L.forEach((k, n) => { const y = 4 + n * 42, d = n < i; g.append(box(0, y, 480, 34, d ? 'bxg' : cut ? 'bxs' : n === i ? 'bxa' : 'bxs', 7), txt(16, y + 22, `${n + 1}. ${t(k)}`, d || (n === i && !cut) ? 'b' : 's')); }); if (cut && i < L.length) g.append(s('line', { x1: 0, x2: 480, y1: 4 + i * 42 - 4, y2: 4 + i * 42 - 4, class: 'lnr', style: 'stroke-width:4' })); view.replaceChildren(g); go.disabled = cut || i >= L.length; pw.disabled = cut; }
    init();
  });
})();
