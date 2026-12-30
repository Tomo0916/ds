/* 単元「情報量」 */
(() => {
  const { add, h, s, svg, txt, box, line, path, btn, slider } = window.CS, f2 = v => (Math.abs(v - Math.round(v)) < 1e-9 ? String(Math.round(v)) : v.toFixed(2));
  add('ask', (el, t, api) => {
    let secret, cand, sel, n, got, m, over; const g = h('div', { style: 'display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:6px;max-width:560px' }), read = h('div', { class: 'read' }), msg = h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.5em' });
    const b1 = btn(t('ask'), () => { const a = cand.size, inn = sel.has(secret), nx = new Set([...cand].filter(c => sel.has(c) === inn)), i = Math.log2(a / nx.size); if (sel.size === 1 && !inn && a === 16) api.done(1); n++; got += i; cand = nx; m = i === 0 ? t.html('zero') : t.html(inn ? 'yes' : 'no', { a, b: nx.size, i: f2(i) }); sel = new Set(); if (nx.size === 1) { over = true; m += `<br><b class="ok">${t.html('win', { c: secret + 1, n, t: f2(got) })}</b>`; if (n <= 4) api.done(0); } draw(); }, 'primary');
    el.append(g, h('div', { class: 'row' }, b1, btn(t('new'), () => init(), 'sm')), read, msg);
    function init() { secret = Math.floor(Math.random() * 16); cand = new Set(Array.from({ length: 16 }, (_, i) => i)); sel = new Set(); n = got = 0; over = false; m = t.html('start'); draw(); }
    function draw() {
      g.replaceChildren(...Array.from({ length: 16 }, (_, i) => { const live = cand.has(i), on = sel.has(i), win = over && live; const b = h('button', { type: 'button', 'aria-label': t('card', { n: i + 1 }), 'aria-pressed': String(on), style: `font:700 17px var(--mono);height:58px;border-radius:10px;cursor:pointer;border:2px solid ${win ? 'var(--ok)' : on ? 'var(--acc)' : 'var(--line)'};background:${win ? 'var(--okbg)' : on ? 'var(--accsoft)' : 'var(--card)'};color:${on ? 'var(--acctext)' : 'var(--ink)'};${live ? '' : 'opacity:.25'}`, onclick: () => { if (on) sel.delete(i); else sel.add(i); draw(); } }, String(i + 1)); b.disabled = over || !live; return b; }));
      b1.disabled = over || !sel.size; read.replaceChildren(...[['q', n], ['left', cand.size], ['got', f2(got)]].map(([k, v]) => h('span', {}, t(k) + ' ', h('b', {}, String(v)), k === 'got' ? ' ' + t('bit') : ''))); msg.innerHTML = m;
    }
    init();
  });

  const H = p => p <= 0 || p >= 1 ? 0 : -(p * Math.log2(p) + (1 - p) * Math.log2(1 - p));
  const huff = (p, k) => { let q = Array.from({ length: 1 << k }, (_, m) => { let c = 0; for (let x = m; x; x >>= 1) c += x & 1; return p ** (k - c) * (1 - p) ** c; }).sort((a, b) => a - b), r = [], i = 0, j = 0, T = 0; const pop = () => j >= r.length || (i < q.length && q[i] <= r[j]) ? q[i++] : r[j++]; for (let c = 1; c < q.length; c++) { const v = pop() + pop(); T += v; r.push(v); } return T / k; };
  add('tossbits', (el, t, api) => {
    let p = 90, k = 1; const view = h('div'), msg = h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.5em' });
    el.append(slider(t('p'), 50, 99, 1, p, v => v + '%', v => { p = v; draw(true); }).el, slider(t('k'), 1, 10, 1, k, v => t('kv', { n: v }), v => { k = v; draw(true); }).el, view, msg);
    function draw(u) {
      const e = H(p / 100), c = huff(p / 100, k), g = svg(720, 250, { 'aria-label': t('aria') }), X = v => 40 + v / 100 * 250, Y = v => 206 - v * 170; let d = ''; for (let i = 0; i <= 100; i++) d += `${i ? 'L' : 'M'}${X(i).toFixed(1)},${Y(H(i / 100)).toFixed(1)}`;
      g.append(txt(4, 16, t('cur'), 'b s'), line(40, 206, 290, 206, 'ln'), line(40, 206, 40, 30, 'ln'), txt(34, Y(1) + 4, '1', 's e mono'), txt(34, 210, '0', 's e mono'), path(d, 'ln lnb'), line(X(p), 206, X(p), Y(e), 'ln dash'), s('circle', { cx: X(p), cy: Y(e), r: 7, class: 'fa' })); [0, 50, 100].forEach(v => g.append(txt(X(v), 226, v + '%', 's m mono')));
      g.append(txt(340, 16, t('unit'), 'b s')); [['raw', 1, 'bx bxs'], ['huf', c, 'bx bxa'], ['lim', e, 'bx bxb']].forEach(([n, v, cl], i) => { const y = 34 + i * 62; g.append(txt(340, y + 10, t(n), 's'), box(340, y + 16, Math.max(2, v * 290), 26, cl, 4), txt(348 + v * 290, y + 35, v.toFixed(3), 'mono b')); });
      view.replaceChildren(g); msg.innerHTML = p === 50 ? t.html('fair') : t.html('v', { a: c.toFixed(3), b: e.toFixed(3), c: Math.round((c / e - 1) * 100) }); if (!u) return; if (p === 50 && k > 1) api.done(0); if (p === 90 && c < .5) api.done(1); if (p === 95 && c / e < 1.1) api.done(2);
    }
    draw();
  });

  add('msg', (el, t, api) => {
    const S = { s1: 'ああああああああああいあああああ', s2: 'すもももももももものうち、ももはもも、すももはすもも', s3: 'あいうえおかきくけこさしすせそた' }; let v = S.s2; const inp = h('input', { type: 'text', value: v, maxlength: 60, 'aria-label': t('in'), style: 'width:100%', oninput: () => { v = inp.value; draw(true); } }), read = h('div', { class: 'read' }), top = h('p', { class: 'lbl' }), msg = h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.5em' });
    el.append(h('div', { class: 'row' }, ...['s1', 's2', 's3'].map(k => btn(t(k), () => { v = inp.value = S[k]; draw(true); }, 'sm'))), inp, read, top, msg);
    function draw(u) {
      const a = [...v], c = {}; a.forEach(x => { c[x] = (c[x] || 0) + 1; }); const n = a.length, E = Object.entries(c).sort((x, y) => y[1] - x[1]), e = E.reduce((q, [, m]) => q + m / n * Math.log2(n / m), 0);
      read.replaceChildren(...[['n', n], ['k', E.length], ['h', n ? e.toFixed(2) : '0']].map(([k, x]) => h('span', {}, t(k) + ' ', h('b', {}, String(x)), k === 'h' ? ' ' + t('bit') : ''))); top.replaceChildren(t('top') + '：', ...E.slice(0, 8).map(([x, m]) => h('span', { class: 'cell', style: 'display:inline-block;margin:0 5px 4px 0' }, `${x === ' ' ? '␣' : x} ${m}`)));
      msg.innerHTML = !n ? t.html('empty') : E.length === 1 ? t.html('one') : t.html('tot', { a: Math.ceil(e * n), b: new TextEncoder().encode(v).length * 8 }); if (!u || !n) return; if (E.length === 1) api.done(0); if (E.length >= 4 && Math.abs(e - 2) < 1e-9) api.done(1);
    }
    draw();
  });
})();
