/* 追加の体験：窓を1つずらすたびに、数を計算し直す（ローリングハッシュ） */
(() => {
  const { add, h, s, svg, txt, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v));
  add('rollhash', (el, t, api) => {
    const T = '31415926535897932384626433832795', K = '2643', L = 4; let M = 7, i = 0, fake = [], hit = -1; const view = h('div'), ctl = h('div', { class: 'row' }), H = v => +v % M, seen = new Set();
    el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('m')), pick([7, 97, 997].map(v => [v, t('mod', { n: v })]), M, v => { M = +v; reset(); draw(1); }).el), view, ctl);
    const reset = () => { i = 0; fake = []; hit = -1; look(); }, look = () => { const w = T.slice(i, i + L); if (H(w) === H(K)) w === K ? hit = i : fake.push(i); }, next = () => { if (hit < 0 && i + L < T.length) { i++; look(); } };
    function draw(u) {
      const g = svg(480, 150, { 'data-fit': 1, 'aria-label': t('aria') }), w = T.slice(i, i + L), eq = H(w) === H(K); for (let k = 0; k < T.length; k++) { const x = 4 + k % 16 * 29.6, y = 6 + (k / 16 | 0) * 42, inn = k >= i && k < i + L; g.append(s('rect', { x, y, width: 27, height: 34, rx: 5, class: inn ? (eq ? (w === K ? 'bxg' : 'bxr') : 'bxa') : 'bx' }), txt(x + 13.5, y + 23, T[k], 'm mono' + (inn ? ' b' : ''))); }
      let f; if (i) { const a = T[i - 1], old = H(T.slice(i - 1, i - 1 + L)); f = t('calc', { o: old, a, p: 1000 % M, b: T[i + L - 1], r: H(w), m: M }); } else f = t('first', { w, r: H(w), m: M }); g.append(txt(4, 112, f, 's mono'), txt(4, 138, t('want', { k: K, r: H(K) }), 's mono'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('now'), H(w), eq ? (w === K ? 'ok' : 'ng') : ''), rd(t('fake'), t('kai', { n: fake.length }), fake.length ? 'ng' : 'ok')), h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, eq ? h('b', { class: w === K ? 'ok' : 'ng' }, t(w === K ? 's2' : 's1')) : t(i ? 's3' : 's0'))); const B = [btn(t('go'), () => { next(); draw(1); ctl.children[0].focus(); }), btn(t('all'), () => { while (hit < 0 && i + L < T.length) next(); draw(1); }), btn(t('re'), () => { reset(); draw(1); })]; B[0].disabled = B[1].disabled = hit >= 0; ctl.replaceChildren(...B); if (!u) return; if (hit >= 0) { api.done(0); seen.add(M); if (seen.has(7) && seen.has(997)) api.done(1); }
    }
    reset(); draw();
  });
})();
