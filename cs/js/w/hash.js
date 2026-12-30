/* 単元「ハッシュ表」 */
(() => {
  const { add, h, svg, txt, box, btn, slider } = window.CS;
  add('hasht', (el, t, api) => {
    const P = ['さとう', 'すずき', 'たかはし', 'たなか', 'いとう', 'わたなべ', 'やまもと', 'なかむら', 'こばやし', 'かとう', 'よしだ', 'やまだ']; let mb = 3, D = [], last = null, msg = '', worst8 = 0; const view = h('div'), m = h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:5em' }), inp = h('input', { type: 'text', value: 'さとう', maxlength: 12, 'aria-label': t('key') });
    const H = k => { let v = 0; for (const c of k) v = (Math.imul(v, 31) + c.codePointAt(0)) >>> 0; return v; }, M = () => 2 ** mb, B = k => H(k) % M();
    el.append(h('p', { class: 'lbl' }, t('key')), inp, h('div', { class: 'row' }, btn(t('put'), () => put(inp.value.trim()), 'primary'), btn(t('find'), find), btn(t('many'), () => { P.forEach(k => D.includes(k) || D.push(k)); msg = ''; last = null; draw(true); }), btn(t('clear'), () => { D = []; msg = ''; last = null; draw(); }, 'sm')), slider(t('size'), 2, 5, 1, mb, v => String(2 ** v), v => { mb = v; msg = ''; last = null; draw(true); }).el, m, view);
    const calc = k => t.html('calc', { h: H(k).toLocaleString('en'), m: M(), b: B(k) }) + '<br>', at = b => D.filter(k => B(k) === b);
    function put(k) { if (!k || D.length >= 40) return; const b = B(k), n = at(b).length; msg = calc(k); if (D.includes(k)) msg += t.html('mhas'); else { msg += n ? `<b class="ng">${t.html('mcol', { b, n })}</b>` : t.html('mput', { b }); D.push(k); } last = b; draw(true); }
    function find() { const k = inp.value.trim(); if (!k) return; const b = B(k), L = at(b), i = L.indexOf(k); msg = calc(k) + (i >= 0 ? `<b class="ok">${t.html('mfind', { b, n: i + 1 })}</b>` : t.html('mno', { b, n: L.length })); last = b; if (i < 0 && D.length) api.done(2); draw(); }
    function draw(u) {
      const mm = M(), C = mm <= 8 ? 1 : mm <= 16 ? 2 : 4, R = mm / C, W = 712 / C, L = Array.from({ length: mm }, (_, b) => at(b)), x = Math.max(0, ...L.map(l => l.length)), g = svg(720, R * 40 + 4, { 'aria-label': t('size') + ' ' + mm });
      L.forEach((l, b) => { const X = 4 + ((b / R) | 0) * W, Y = 2 + (b % R) * 40, w = W - 10; g.append(box(X, Y, w, 34, b === last ? 'bxa' : l.length > 1 ? 'bxr' : l.length ? 'bxb' : 'bxs', 6), txt(X + 8, Y + 22, b, 'mono b s')); const cw = C === 1 ? 78 : C === 2 ? 72 : 66, fit = Math.max(1, Math.floor((w - 32) / cw)); l.slice(0, fit).forEach((k, i) => g.append(txt(X + 34 + i * cw, Y + 22, (i ? '→ ' : '') + (k.length > 5 ? k.slice(0, 4) + '…' : k), 'b', { style: `font-size:${C === 4 ? 12 : 13}px` }))); if (l.length > fit) g.append(txt(X + w - 6, Y + 22, '+' + (l.length - fit), 'e b r', { style: 'font-size:12px' })); });
      m.innerHTML = msg; view.replaceChildren(g, h('p', { class: 'msg' }, t('load', { n: D.length, m: mm, a: (D.length / mm).toFixed(2), x })));
      if (!u) return; if (x >= 2 && D.length >= 12) { api.done(0); if (mm < 32) worst8 = Math.max(worst8, x); } if (mm === 32 && D.length >= 12 && x < worst8) api.done(1);
    }
    draw();
  });
})();
