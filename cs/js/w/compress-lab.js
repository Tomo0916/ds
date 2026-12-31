/* 「圧縮」に足した体験 */
(() => {
  const { add, h, s, svg, txt, line, slider, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = (m, c) => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, c ? h('b', { class: c }, m) : m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x);

  add('lzback', (el, t, api) => {
    const EX = ['e0', 'e1', 'e2'], view = h('div'), inp = h('input', { type: 'text', maxlength: 60, value: t('e0'), 'aria-label': t('w'), style: 'width:100%;font:inherit;padding:.6em .8em;border:1.5px solid var(--line);border-radius:8px;background:var(--card);color:var(--ink)' }); let sel = -1;
    el.append(row(t('ex'), ...EX.map((k, i) => btn(t('n' + i), () => { inp.value = t(k); sel = -1; draw(1); }))), h('label', { class: 'lbl', style: 'display:block' }, t('w')), inp, view); inp.addEventListener('input', () => { sel = -1; draw(1); });
    /* 3文字以上同じ並びが前にあれば、（何文字前, 何文字） */
    const enc = a => { const R = []; let i = 0; while (i < a.length) { let bl = 0, bd = 0; for (let d = 1; d <= i; d++) { let l = 0; while (i + l < a.length && l < 30 && a[i + l] === a[i + l - d]) l++; if (l > bl) { bl = l; bd = d; } } if (bl >= 3) { R.push({ i, l: bl, d: bd }); i += bl; } else { R.push({ i, l: 1, d: 0 }); i++; } } return R; };
    function draw(u) {
      const a = [...inp.value].slice(0, 60), R = enc(a), cur = R[sel], sz = R.reduce((x, r) => x + (r.d ? 2 : 1), 0), cell = i => { const src = cur && cur.d && i >= cur.i - cur.d && i < cur.i - cur.d + Math.min(cur.l, cur.d), dst = cur && i >= cur.i && i < cur.i + cur.l; return h('span', { style: `display:inline-block;min-width:1.35em;text-align:center;padding:.12em 0;margin:1px;border-radius:4px;background:${dst ? 'var(--acc)' : src ? 'var(--bluesoft)' : 'var(--soft)'};${dst ? 'color:#101114;font-weight:700' : ''}` }, a[i] === ' ' ? '␣' : a[i]); };
      view.replaceChildren(h('div', { style: 'line-height:1.9;margin:.8em 0' }, ...a.map((_, i) => cell(i))), h('p', { class: 'lbl' }, t('out')), h('div', { style: 'display:flex;flex-wrap:wrap;gap:4px' }, ...R.map((r, i) => r.d ? h('button', { type: 'button', 'aria-pressed': String(i === sel), style: `font:inherit;padding:.25em .6em;border-radius:6px;border:1.5px solid var(--${i === sel ? 'acc' : 'blue'});background:var(--card);color:var(--ink);cursor:pointer`, onclick: () => { sel = i; draw(1); api.done(0); } }, t('ref', { d: r.d, l: r.l })) : h('span', { style: 'padding:.3em .15em' }, a[r.i] === ' ' ? '␣' : a[r.i]))), h('div', { class: 'read' }, rd(t('org'), t('ko', { n: a.length })), rd(t('new'), t('ko', { n: sz }), sz * 2 <= a.length && a.length ? 'ok' : '')), msg(!a.length ? t('s0') : cur && cur.d ? (cur.l > cur.d ? t('s3', { d: cur.d, l: cur.l }) : t('s2', { d: cur.d, l: cur.l })) : R.some(r => r.d) ? t('s1') : t('s4'))); if (!u) return; if (a.length >= 12 && sz * 4 <= a.length) api.done(1);
    }
    draw();
  });
})();
