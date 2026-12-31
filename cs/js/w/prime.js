/* 講座「素数をさがす」 */
(() => {
  const { add, h, s, svg, txt, line, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = (m, c) => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, c ? h('b', { class: c }, m) : m);
  const isP = n => { if (n < 2) return false; for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; };

  add('gcdtile', (el, t, api) => {
    let a = 21, b = 15, k = 0; const view = h('div'); const steps = () => { const L = []; let x = 0, y = 0, w = a, hh = b, i = 0; while (w && hh) { const z = Math.min(w, hh), hor = w >= hh; const q = Math.floor((hor ? w : hh) / z); for (let j = 0; j < q; j++) L.push({ x: x + (hor ? j * z : 0), y: y + (hor ? 0 : j * z), z, i }); if (hor) { x += q * z; w -= q * z; } else { y += q * z; hh -= q * z; } i++; } return L; };
    el.append(slider(t('a'), 10, 40, 1, a, v => v, v => { a = +v; k = 0; draw(); }).el, slider(t('b'), 5, 30, 1, b, v => v, v => { b = +v; k = 0; draw(); }).el, view); let foc = 0;
    function draw(u) {
      const L = steps(), n = L[L.length - 1].i + 1, g0 = L[L.length - 1].z, sc = Math.min(456 / a, 220 / b), g = svg(480, b * sc + 12, { 'data-fit': 1, 'aria-label': t('aria', { a, b }) }), done = k >= n; g.append(s('rect', { x: 6, y: 6, width: a * sc, height: b * sc, class: 'bx' })); L.filter(q => q.i < k).forEach(q => { g.append(s('rect', { x: 6 + q.x * sc + .5, y: 6 + q.y * sc + .5, width: q.z * sc - 1, height: q.z * sc - 1, class: q.i === n - 1 ? 'bxa' : ['bxb', 'bxg'][q.i % 2] })); if (q.z * sc > 22) g.append(txt(6 + (q.x + q.z / 2) * sc, 6 + (q.y + q.z / 2) * sc + 5, q.z, 'm s')); });
      let x = a, y = b; if (x < y) [x, y] = [y, x]; const row = []; for (let i = 0; i < k && y; i++) { row.push(`${x} ÷ ${y} → ${t('am')} ${x % y}`);[x, y] = [y, x % y]; } const b1 = btn(t('st'), () => { k++; foc = 1; draw(1); }, 'primary'); b1.disabled = done; const b2 = btn(t('re'), () => { k = 0; foc = 1; draw(1); }); view.replaceChildren(h('div', { class: 'row' }, b1, b2), g, h('p', { class: 'mono', style: 'min-height:3.2em;margin:.5em 0' }, row.join('　')), h('div', { class: 'read' }, rd(t('gc'), done ? g0 : '—', done ? 'ok' : ''), rd(t('kz'), t('kai', { n: k }))), msg(t(!k ? 's0' : !done ? 's1' : g0 === 1 ? 's3' : 's2', { n: g0 }), done ? 'ok' : '')); if (foc) (done ? b2 : b1).focus({ preventScroll: true }); if (!u) return; if (done && g0 > 1) api.done(0); if (done && n >= 5) api.done(1);
    }
    draw();
  });

  add('sievegrid', (el, t, api) => {
    const N = 120; let P = [], work = 0; const view = h('div'), dead = new Map(), row = h('div', { class: 'row' }); el.append(row, view); let foc = 0;
    function draw(u) {
      const nx = [...Array(N - 1)].map((_, i) => i + 2).find(v => !dead.has(v) && !P.includes(v)), over = !nx || nx * nx > N; const b1 = btn(over ? t('end') : t('go', { n: nx }), () => { P.push(nx); for (let q = nx * nx; q <= N; q += nx) { work++; if (!dead.has(q)) dead.set(q, P.length); } foc = 1; draw(1); }, 'primary'); b1.disabled = over; const b2 = btn(t('re'), () => { P = []; dead.clear(); work = 0; foc = 1; draw(); }); row.replaceChildren(b1, b2); if (foc) (over ? b2 : b1).focus({ preventScroll: true });
      const g = svg(480, 332, { 'data-fit': 1, 'aria-label': t('aria', { n: N - 1 - dead.size }) }); for (let v = 1; v <= N; v++) { const x = 6 + (v - 1) % 12 * 39, y = 6 + Math.floor((v - 1) / 12) * 32.4, d = dead.get(v), last = d === P.length && d; g.append(s('rect', { x, y, width: 36, height: 29, rx: 4, class: v === 1 ? 'bx' : P.includes(v) ? 'bxa' : last ? 'bxr' : d ? 'bx' : over ? 'bxg' : 'bxb', style: d && !last || v === 1 ? 'opacity:.35' : '' }), txt(x + 18, y + 20, v, 'm s' + (d || v === 1 ? '' : ' b'))); }
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('lf'), t('ko', { n: N - 1 - dead.size }), over ? 'ok' : ''), rd(t('wk'), t('kai', { n: work }))), msg(t(!P.length ? 's0' : over ? 's2' : P.length === 1 ? 's3' : 's1', { n: P[P.length - 1] || 0, m: (P[P.length - 1] || 0) ** 2 }), over ? 'ok' : '')); if (!u) return; if (P.length === 1) api.done(0); if (over) api.done(1);
    }
    draw();
  });

  const pw = (a, e, n) => { let r = 1n; a = BigInt(a) % (n = BigInt(n)); e = BigInt(e); while (e) { if (e & 1n) r = r * a % n; a = a * a % n; e >>= 1n; } return r; }, mr = (a, n) => { n = BigInt(n); let d = n - 1n, z = 0; while (!(d & 1n)) { d >>= 1n; z++; } let x = pw(a, d, n); if (x === 1n || x === n - 1n) return true; for (let i = 1; i < z; i++) { x = x * x % n; if (x === n - 1n) return true; } return false; };
  add('fermat', (el, t, api) => {
    const NS = [97, 91, 341, 561]; let n = 91, md = 0, L = [], sd = 1; const view = h('div'), R = h('div'), seen = {}; let nk = '91'; el.append(h('div', { class: 'row' }, pick(NS.map(v => [String(v), String(v)]), '91', v => { n = +v; L = []; draw(); }).el), h('div', { class: 'row' }, pick([['0', t('m0')], ['1', t('m1')]], '0', v => { md = +v; L = []; draw(); }).el), h('div', { class: 'row' }, btn(t('go'), () => { const r = rng(sd++ * 97 + n); for (let i = 0; i < 10; i++) { const a = 2 + Math.floor(r() * (n - 3)); L.push([a, md ? mr(a, n) : pw(a, n - 1, n) === 1n]); } draw(1); }, 'primary')), view);
    function draw(u) {
      const g = svg(480, 148, { 'data-fit': 1, 'aria-label': t('aria', { n }) }), S = L.slice(-20); S.forEach(([a, ok], i) => { const x = 6 + i % 10 * 47, y = 24 + Math.floor(i / 10) * 44; g.append(s('rect', { x, y, width: 43, height: 38, rx: 4, class: ok ? 'bxg' : 'bxr' }), txt(x + 21, y + 24, a, 'm s b')); }); if (!S.length) for (let i = 0; i < 20; i++) g.append(s('rect', { x: 6 + i % 10 * 47, y: 24 + Math.floor(i / 10) * 44, width: 43, height: 38, rx: 4, class: 'bx', 'stroke-dasharray': '4 3' })); g.append(txt(6, 14, t('hd'), 's'), txt(6, 132, t('lg'), 's')); let fool = 0; for (let a = 1; a < n; a++) fool += md ? mr(a, n) : pw(a, n - 1, n) === 1n; const bad = L.filter(q => !q[1]).length, pr = isP(n);
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('ps'), L.length ? t('bun', { a: L.length - bad, n: L.length }) : '—'), rd(t('fl'), pr ? t('prm') : (fool / (n - 1) * 100).toFixed(0) + '%')), msg(L.length ? t(bad ? 's1' : 's2', { n }) + (pr || bad ? '' : t('un')) : t('s0'), bad ? 'ng' : L.length ? 'ok' : '')); if (!u) return; if (n === 97 && !bad) api.done(0); if (n === 561 && md) seen.b = 1; if (n === 561 && !md) seen.a = 1; if (seen.a && seen.b) api.done(1);
    }
    draw();
  });

  add('primehunt', (el, t, api) => {
    let d = 20, R = null, sd = Math.floor(Math.random() * 1e6), H = []; const SM = [...Array(200)].map((_, i) => i).filter(isP).map(BigInt), view = h('div'), Z = h('div'); el.append(slider(t('d'), 5, 100, 5, d, v => t('keta', { n: v }), v => { d = +v; R = null; H = []; draw(); }).el, h('div', { class: 'row' }, btn(t('go'), () => { const r = rng(sd++); const K = []; for (; ;) { let q = String(1 + Math.floor(r() * 9)); while (q.length < d) q += Math.floor(r() * 10); const n = BigInt(q); if (SM.some(p => n % p === 0n && n !== p)) { K.push(0); continue; } if ([2, 3, 5, 7, 11, 13, 17, 19, 23, 29].every(a => mr(a, n))) { K.push(2); R = { K, q }; break; } K.push(1); } H.push(K.length); draw(1); }, 'primary')), view);
    function draw(u) { const g = svg(480, 132, { 'data-fit': 1, 'aria-label': t('aria', { n: R ? R.K.length : 0 }) }); g.append(s('rect', { x: 6, y: 20, width: 468, height: 104, rx: 6, class: 'bx' })); if (R) { const K = R.K, c = K.length > 520 ? 78 : K.length > 180 ? 52 : 30, z = 460 / c; K.slice(-Math.floor(96 / z) * c).forEach((v, i) => g.append(s('rect', { x: 10 + i % c * z, y: 24 + Math.floor(i / c) * z, width: z - 1.4, height: z - 1.4, class: v === 2 ? 'fg' : v ? 'fr' : 'fs', style: v ? '' : 'opacity:.45' }))); } g.append(txt(6, 13, t('lg'), 's')); view.replaceChildren(g, h('p', { class: 'mono', style: 'overflow-wrap:anywhere;min-height:3em;margin:.4em 0' }, R ? R.q : ''), h('div', { class: 'read' }, rd(t('n'), R ? t('kai', { n: R.K.length }) : '—', R ? 'ok' : ''), rd(t('av'), H.length ? (H.reduce((a, b) => a + b) / H.length).toFixed(0) : '—'), rd(t('ex'), (2.3026 * d).toFixed(0))), msg(t(R ? 's1' : 's0', { n: d }))); if (!u) return; if (H.length >= 5) api.done(0); if (d >= 100) api.done(1); }
    draw();
  });
})();
