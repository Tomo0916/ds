/* 単元「文字列の検索」 */
(() => {
  const { add, h, btn, pick } = window.CS;
  add('find', (el, t, api) => {
    let mode = 'naive', T, W, pos, j, c, seen, hits, end, msg, sh; const view = h('div'), tab = h('div'), info = h('p', { class: 'read' }), m = h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' });
    const it = h('textarea', { rows: 2, maxlength: 60, 'aria-label': t('text'), oninput: init }), iw = h('input', { type: 'text', maxlength: 12, 'aria-label': t('word'), oninput: init }); it.value = t('dt'); iw.value = t('dw');
    const b1 = btn(t('step'), () => { step(); draw(); }, 'primary'), b2 = btn(t('all'), () => { while (!end) step(); draw(); });
    function init() { T = [...it.value.replace(/\n/g, ' ')]; W = [...iw.value]; pos = 0; c = 0; seen = new Set(); hits = []; const n = W.length; j = mode === 'skip' ? n - 1 : 0; end = !n || T.length < n || T.length > 60; msg = end ? t('bad') : t('start'); sh = new Map(); W.slice(0, -1).forEach((x, i) => sh.set(x, n - 1 - i)); draw(); }
    function move(k) { pos += k; j = mode === 'skip' ? W.length - 1 : 0; if (pos + W.length > T.length) finish(); }
    function finish() { end = true; const r = c / T.length; msg += ' ' + (hits.length ? t('hit', { n: hits.length }) : t('miss')); if (mode === 'naive') api.done(0); else { if (r < .4) api.done(1); if (r >= 1) api.done(2); } }
    function step() {
      if (end) return; const n = W.length, x = T[pos + j], w = W[j], k = mode === 'skip' ? sh.get(T[pos + n - 1]) || n : 1; c++; seen.add(pos + j);
      if (x !== w) { msg = t('s_ne', { c: x, d: w, k }); move(k); return; } const last = mode === 'skip' ? j === 0 : j === n - 1; if (last) { hits.push(pos); msg = t('s_ok', { k }); move(k); return; } msg = t('s_eq', { c: x }); j += mode === 'skip' ? -1 : 1;
    }
    function draw() {
      const inH = i => hits.some(p => i >= p && i < p + W.length), cell = (x, st) => h('span', { style: 'display:inline-block;width:1.55em;text-align:center;line-height:1.7;font-size:17px;border-bottom:3px solid transparent;' + st }, x === ' ' ? '\u00a0' : x);
      view.replaceChildren(h('div', { role: 'img', 'aria-label': t('aria', { n: T.length, k: seen.size }), style: 'margin:10px 0;overflow-wrap:anywhere' }, ...T.map((x, i) => { const on = !end && i >= pos && i < pos + W.length, cur = !end && i === pos + j; return h('span', { style: 'display:inline-block;vertical-align:top;margin-bottom:6px' }, cell(x, (seen.has(i) ? 'border-bottom-color:var(--acc);' : '') + (inH(i) ? 'background:var(--okbg);color:var(--ok);font-weight:700;' : !seen.has(i) ? 'opacity:.6;' : '')), h('br'), cell(on ? W[i - pos] : ' ', on ? 'background:var(--accsoft);color:var(--acctext);font-weight:700;' + (cur ? 'outline:2px solid var(--acc);outline-offset:-2px;' : '') : '')); })));
      const S = [...sh].map(([x, k]) => h('span', { class: 'cell' }, `${x} ${k}`)); tab.replaceChildren(...(mode === 'skip' && W.length ? [h('p', { class: 'lbl' }, t('tab')), h('div', { class: 'cellg' }, ...S, h('span', { class: 'cell a' }, `${t('other')} ${W.length}`))] : []));
      info.replaceChildren(h('span', {}, t('cnt'), h('b', {}, String(c))), h('span', {}, t('rate'), h('b', {}, T.length ? (c / T.length).toFixed(2) : '0'))); m.textContent = msg; b1.disabled = b2.disabled = end;
    }
    el.append(h('p', { class: 'lbl' }, t('text')), it, h('p', { class: 'lbl' }, t('word')), iw, pick([['naive', t('naive')], ['skip', t('skip')]], mode, v => { mode = v; init(); }).el, h('div', { class: 'row' }, b1, b2, btn(t('reset'), init, 'sm')), view, m, tab, info); init();
  });
})();
