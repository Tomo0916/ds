/* 「2038年問題」の体験：秒数から日付を出す、未来を計算する */
(() => {
  const { add, h, s, svg, txt, line, slider, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = (m, c) => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, c ? h('b', { class: c }, m) : m), LIM = 2147483647, leap = y => y % 4 === 0 && y % 100 !== 0 || y % 400 === 0, cm = v => String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

  add('sec2date', (el, t, api) => {
    const EX = [86400 * 3 + 3600 * 5 + 7, 1000000000, 1709164800, 1806570000]; let v = EX[0], k = 0; const view = h('div'); el.append(h('div', { class: 'row' }, pick(EX.map((q, i) => [String(i), cm(q)]), '0', x => { v = EX[+x]; k = 0; draw(); }).el), view); let foc = 0; const seen = {};
    function draw(u) {
      const D = Math.floor(v / 86400), r = v % 86400, H = Math.floor(r / 3600), M = Math.floor(r % 3600 / 60), S = r % 60; let y = 1970, d = D, n = 0; while (d >= (leap(y) ? 366 : 365)) { d -= leap(y) ? 366 : 365; n += leap(y); y++; } const ML = [31, leap(y) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]; let m = 0, e = d; while (e >= ML[m]) e -= ML[m++]; const W = [t('d0'), t('d1'), t('d2'), t('d3'), t('d4'), t('d5'), t('d6')][(D + 4) % 7];
      const rows = [t('r1', { v: cm(v), d: cm(D), r: cm(r) }), t('r2', { r: cm(r), a: H, b: M, c: S }), t('r3', { d: cm(D), y, n, e: d + 1 }), t('r4', { m: m + 1, q: e + 1 }), t('r5', { d: cm(D), k: D % 7, w: W })]; const b1 = btn(t('st'), () => { k++; foc = 1; draw(1); }, 'primary'); b1.disabled = k >= 5; view.replaceChildren(h('div', { class: 'row' }, b1), h('ol', { style: 'min-height:15em;padding-left:1.4em;margin:.5em 0' }, ...rows.slice(0, k).map(q => h('li', { style: 'margin:.35em 0' }, q))), h('div', { class: 'read' }, rd(t('ans'), k >= 5 ? t('fmt', { y, m: m + 1, d: e + 1, w: W, H, M: String(M).padStart(2, '0'), S: String(S).padStart(2, '0') }) : '—', k >= 5 ? 'ok' : '')));
      if (foc && !b1.disabled) b1.focus({ preventScroll: true }); if (!u || k < 5) return; api.done(0); if (v === EX[2]) api.done(1);
    }
    draw();
  });

  add('futuresum', (el, t, api) => {
    const YS = 31556952, OF = [YS, YS * 10, 1e9, YS * 35, YS * 50]; let k = 1, y = 2010; const view = h('div'); el.append(slider(t('y'), 1985, 2040, 1, y, v => t('nen', { n: v }), v => { y = +v; draw(1); }).el, h('div', { class: 'row' }, pick(OF.map((_, i) => [String(i), t('o' + i)]), '1', v => { k = +v; draw(1); }).el), view);
    function draw(u) {
      const now = (y - 1969.5) * YS, sum = now + OF[k], wrap = sum > LIM, shown = wrap ? sum - 2 ** 32 : sum, yr = q => Math.floor(1970 + q / YS), dead = now > LIM, X = q => 12 + (q - 1900) / 200 * 456, g = svg(480, 118, { 'data-fit': 1, 'aria-label': t('aria', { a: y, b: yr(shown) }) }); g.append(line(12, 60, 468, 60, 'ln')); [1900, 1950, 2000, 2050, 2100].forEach(q => g.append(line(X(q), 56, X(q), 64, 'ln'), txt(X(q), 80, q, (q === 1900 ? '' : q === 2100 ? 'e' : 'm') + ' s'))); g.append(s('rect', { x: X(1901.9), y: 54, width: X(2038.05) - X(1901.9), height: 12, class: 'bxg' }), line(X(2038.05), 34, X(2038.05), 72, 'ln lnr'), txt(X(2038.05) + 4, 44, '2038', 's')); g.append(s('circle', { cx: X(y), cy: 60, r: 6, class: 'fb' }), s('circle', { cx: X(Math.min(2098, yr(sum))), cy: 60, r: 6, class: wrap ? 'fs' : 'fg', style: wrap ? 'opacity:.6' : '' })); if (wrap) g.append(s('circle', { cx: X(yr(shown)), cy: 60, r: 7, class: 'fr' }), s('path', { d: `M${X(Math.min(2098, yr(sum)))} 52Q${(X(yr(sum)) + X(yr(shown))) / 2} 0 ${X(yr(shown))} 50`, class: 'ln lnr dash', style: 'fill:none' })); g.append(txt(12, 108, t('lg'), 's'));
      const first = Math.floor(1970 + (LIM - OF[k]) / YS); view.replaceChildren(g, h('div', { class: 'read' }, rd(t('ex'), t('nen', { n: yr(sum) })), rd(t('sh'), t('nen', { n: yr(shown) }), wrap ? 'ng' : 'ok')), msg(t(dead ? 's3' : wrap ? 's1' : 's0', { n: first }), wrap ? 'ng' : '')); if (!u) return; if (wrap && y <= 2010) api.done(0); if (k === 2 && wrap && y <= 2007) api.done(1);
    }
    draw();
  });
})();
