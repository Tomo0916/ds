/* 技術：列車のダイヤ */
(() => {
  const { h, s, svg, txt, line, path, btn, slider, pick } = window.CS;
  const read = (a, b) => h('div', { class: 'read' }, h('span', {}, a), h('b', {}, b));
  const ST = [0, 4, 9, 14, 20, 26], NAME = ['A', 'B', 'C', 'D', 'E', 'F'];   /* 駅の位置（各駅停車で走る分数） */

  /* 1. すじを引く */
  window.CS.add('diaplan', (el, t, api) => {
    let dep = 5, at = 0; const view = h('div');
    const local = () => { const a = []; let x = 0; ST.forEach((q, i) => { if (i) x += ST[i] - ST[i - 1]; a.push([x, i]); let stop = i && i < 5 ? 1 : 0; if (at === i && i) stop = Math.max(1, dep + ST[i] * .55 + 1 - x); x += stop; a.push([x, i]); }); return a; };
    function draw(u) {
      const L = local(), E = ST.map((q, i) => [dep + q * .55, i]), v = svg(480, 260, { 'aria-label': t('aria'), 'data-fit': 1 }), X = m => 40 + m * 9.4, Y = i => 20 + ST[i] / 26 * 206; ST.forEach((q, i) => v.append(line(40, Y(i), 472, Y(i), 'lns'), txt(30, Y(i) + 4, NAME[i], 'e b'))); for (let m = 0; m <= 45; m += 10) v.append(line(X(m), 14, X(m), 232, 'lns dash'), txt(X(m), 250, t('fun', { n: m }), 'm s'));
      v.append(path(L.map(([m, i], k) => `${k ? 'L' : 'M'}${X(m)} ${Y(i)}`).join(''), 'lnb', { style: 'stroke-width:3' }), path(E.map(([m, i], k) => `${k ? 'L' : 'M'}${X(m)} ${Y(i)}`).join(''), 'lna', { style: 'stroke-width:3' }));
      let bad = null; for (let i = 0; i < 5; i++) { const ld = L[i * 2 + 1][0], la = L[i * 2 + 2][0], ed = E[i][0], ea = E[i + 1][0]; if ((ld - ed) * (la - ea) < 0) { const f = (ed - ld) / ((ed - ld) - (ea - la)); bad = [ld + (la - ld) * f, Y(i) + (Y(i + 1) - Y(i)) * f, 'x']; break; } const g = Math.min(Math.abs(ld - ed), Math.abs(la - ea)); if (g < .95 && !bad) bad = Math.abs(ld - ed) < .95 ? [ed, Y(i), 'n'] : [ea, Y(i + 1), 'n']; }
      if (bad) v.append(s('circle', { cx: X(bad[0]), cy: bad[1], r: 13, fill: 'none', class: 'lnr', style: 'stroke-width:3' }));
      const la = L[L.length - 1][0], ea = E[5][0];
      view.replaceChildren(v, h('div', { class: 'reads' }, read(t('kaku'), t('fun', { n: la.toFixed(0) })), read(t('kyu'), t('fun', { n: ea.toFixed(0) }))), h('p', { class: 'msg' }, bad ? (bad[2] === 'x' ? t('s_cross') : t('s_near')) : ea < la ? t('s_pass', { a: NAME[at] }) : t('s_after')));
      if (u) { if (bad && bad[2] === 'x') api.done(0); if (!bad && ea < la) api.done(1); if (!bad && ea < la && la <= 34) api.done(2); }
    }
    el.append(slider(t('hassha'), 2, 20, 1, dep, v => t('fun', { n: v }), v => { dep = v; draw(1); }).el, pick([['0', t('nashi')], ['1', 'B'], ['2', 'C'], ['3', 'D'], ['4', 'E']].map(([a, b]) => [a, a === '0' ? b : t('matsu', { a: b })]), '0', v => { at = +v; draw(1); }).el, view); draw();
  });

  /* 2. 遅れが、広がる */
  const sim = (H, buf, D, N = 12) => { const S = 6, run = 4, min = 2, plan = [], real = []; for (let k = 0; k < N; k++) { plan.push([]); real.push([]); for (let j = 0; j < S; j++) { plan[k].push(k * H + j * run); let a = j ? real[k][j - 1] + run - buf + (k === 2 && j === 2 ? D : 0) : k * H; a = Math.max(a, plan[k][j]); if (k) a = Math.max(a, real[k - 1][j] + min); real[k].push(a); } } return { plan, real }; };
  window.CS.add('diadelay', (el, t, api) => {
    let H = 3, buf = 0, D = 8, base = 0; const view = h('div');
    function draw(u) {
      const { plan, real } = sim(H, buf / 60, D), v = svg(480, 250, { 'aria-label': t('aria'), 'data-fit': 1 }), end = 12 * H + 34, X = m => 14 + m / end * 456, Y = j => 16 + j * 40; for (let j = 0; j < 6; j++) v.append(line(14, Y(j), 470, Y(j), 'lns')); const p = a => a.map((m, j) => `${j ? 'L' : 'M'}${X(m).toFixed(1)} ${Y(j)}`).join('');
      plan.forEach(a => v.append(path(p(a), 'lns dash'))); let n = 0, sum = 0, last = 0; real.forEach((a, k) => { const d = a[5] - plan[k][5]; if (d > .5) { n++; last = k + 1; } sum += Math.max(0, d); v.append(path(p(a), d > .5 ? 'lna' : 'lnb')); }); v.append(txt(14, 240, t('jikan'), 's'));
      const dl = real[2][5] - plan[2][5]; view.replaceChildren(v, h('div', { class: 'reads' }, read(t('okure'), t('hon', { n })), read(t('goukei'), t('fun', { n: Math.round(sum) }))), h('p', { class: 'msg' }, last === 12 ? t('s_all') : n > 1 ? t('s_some', { n: last }) : t('s_one')));
      if (u) { if (last === 12) api.done(0); if (D >= 8 && n <= 4) api.done(1); }
    }
    el.append(slider(t('kankaku'), 2.5, 8, .5, H, v => t('fun', { n: v }), v => { H = v; draw(1); }).el, slider(t('yoyu'), 0, 60, 10, buf, v => t('byo', { n: v }), v => { buf = v; draw(1); }).el, slider(t('tomaru'), 1, 15, 1, D, v => t('fun', { n: v }), v => { D = v; draw(1); }).el, view); draw();
  });

  /* 3. 何本、とりやめるか */
  window.CS.add('diacancel', (el, t, api) => {
    let c = 0; const view = h('div'), hist = new Set();
    function draw(u) {
      const N = 14, H = 5, B = 25, keep = []; for (let k = 0; k < N; k++) if (k < 1 || k > c) keep.push(k); let prev = -99, dl = 0, wait = 0, last = -5; const real = keep.map(k => { const p = k * H; let r = Math.max(p, k ? B + 0 : 0, prev + 2.5); if (k === 0) r = 0; prev = r; dl += r - p; return [k, r]; }); real.forEach(([, r]) => { const g = Math.max(0, r - last); wait += g * g / 2 * 20; last = Math.max(last, r); }); wait += Math.max(0, 75 - last) ** 2 / 2 * 20;
      const v = svg(480, 170, { 'aria-label': t('aria'), 'data-fit': 1 }), X = m => 24 + m / 70 * 440; v.append(txt(24, 16, t('yotei'), 's'), txt(24, 84, t('jissai'), 's'), s('rect', { x: X(1), y: 92, width: X(B) - X(1), height: 36, class: 'fr', opacity: .2 }), txt((X(1) + X(B)) / 2, 114, t('tomari'), 'm s'), line(24, 128, 470, 128, 'ln')); for (let k = 0; k < N; k++) v.append(s('rect', { x: X(k * H) - 5, y: 24, width: 10, height: 26, rx: 3, class: keep.includes(k) ? 'fb' : 'fs', opacity: keep.includes(k) ? 1 : .35 })); real.forEach(([k, r]) => { if (r <= 70) v.append(s('rect', { x: X(r) - 5, y: 100, width: 10, height: 26, rx: 3, class: r - k * H > .5 ? 'fa' : 'fb' }), line(X(k * H), 50, X(r), 100, 'lns')); }); [0, 20, 40, 60].forEach(m => v.append(txt(X(m), 146, t('fun', { n: m }), 'm s')));
      hist.add(c); view.replaceChildren(v, h('div', { class: 'reads' }, read(t('okure'), t('fun', { n: Math.round(dl) })), read(t('machi'), t('hito', { n: Math.round(wait).toLocaleString('en-US') }))), h('p', { class: 'msg' }, c === 0 ? t('s0') : c >= 11 ? t('s_all') : t('s_mid')));
      if (u) { if (c >= 12) api.done(0); if (hist.size >= 6) api.done(1); }
    }
    el.append(slider(t('yasumu'), 0, 13, 1, 0, v => t('hon', { n: v }), v => { c = v; draw(1); }).el, view); draw();
  });
})();
