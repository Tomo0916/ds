/* 技術の紹介「プリンター」 */
(() => {
  const { add, h, s, svg, txt, slider, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = (m, c) => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, c ? h('b', { class: c }, m) : m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x);
  /* 小さな絵（夕焼けの海）。x,y は 0〜1、返すのは r,g,b 0〜1 */
  const pic = (x, y) => { const d = Math.hypot((x - .62) * 1.5, y - .42); if (d < .14 && y < .56) return [1, .82, .25]; if (y < .56) { const t = y / .56; return [.25 + .75 * t, .35 + .25 * t, .75 - .45 * t]; } const b = Math.abs(x - .24), hy = y - .62; if (hy > 0 && hy < .07 && b < .13 - hy * .7) return [.12, .1, .14]; if (hy <= 0 && hy > -.2 && x > .235 && x < .235 + .1 * (hy + .2) / .2) return [.95, .93, .9]; const w = Math.sin(y * 90 + x * 6) * .06, r = Math.max(0, 1 - Math.abs(x - .62) / .13) * .5; return [.12 + r + w, .32 + r * .6 + w, .55 + w]; };
  const cmyk = ([r, g, b], uk = 1) => { const c = 1 - Math.min(1, Math.max(0, r)), m = 1 - Math.min(1, Math.max(0, g)), y = 1 - Math.min(1, Math.max(0, b)), k = uk ? Math.min(c, m, y) : 0; return k >= .999 ? [0, 0, 0, 1] : uk ? [(c - k) / (1 - k), (m - k) / (1 - k), (y - k) / (1 - k), k] : [c, m, y, 0]; };
  /* 網点：マスの中心からの遠さで、しきい値を決める。面積の割合が、濃さになる */
  const cell = (u, v) => { const a = Math.cos(2 * Math.PI * u), b = Math.cos(2 * Math.PI * v); return .5 - (a + b) / 4; };
  /* cell の値を面積の割合へ直す表 */
  const LUT = (() => { const H = new Float64Array(257), N = 200; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) H[Math.floor(cell((i + .5) / N, (j + .5) / N) * 256)]++; let a = 0; for (let i = 0; i < 257; i++) { const v = H[i]; H[i] = (a + v / 2) / (N * N); a += v; } return H; })(), scr = (x, y, p, deg) => { const r = deg * Math.PI / 180, c = Math.cos(r), q = Math.sin(r); return LUT[Math.floor(cell((x * c + y * q) / p, (-x * q + y * c) / p) * 256)]; };
  const INK = [[0, .62, .88], [.88, .05, .5], [1, .92, 0], [.09, .09, .1]], ANG = [15, 75, 0, 45];

  add('cmykdots', (el, t, api) => {
    let z = 1, pl = 4; const W = 480, H = 320, cv = h('canvas', { width: W, height: H, role: 'img', 'aria-label': t('aria'), style: 'display:block;width:100%;height:auto;border-radius:10px' }), g = cv.getContext && cv.getContext('2d'), note = h('div'), seen = new Set(); el.append(row(t('p'), pick([4, 0, 1, 2, 3].map(i => [i, t('p' + i)]), 4, v => { pl = +v; draw(1); }).el), slider(t('z'), 1, 16, 1, 1, v => t('bai', { n: v }), v => { z = +v; draw(1); }).el, cv, note);
    function draw(u) {
      if (g) { const D = g.createImageData(W, H), P = 3.2, cx = 298, cy = 178; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const S = z < 4 ? 2 : 1; let R = 0, G = 0, B = 0; for (let a = 0; a < S; a++) for (let b = 0; b < S; b++) { const X = cx + (x + (a + .5) / S - W / 2) / z - (z === 1 ? cx - W / 2 : 0), Y = cy + (y + (b + .5) / S - H / 2) / z - (z === 1 ? cy - H / 2 : 0), c = cmyk(pic(X / W, Y / H)); let r = 1, gg = 1, bb = 1; for (let i = 0; i < 4; i++) if ((pl === 4 || pl === i) && c[i] > scr(X, Y, P, ANG[i])) { r *= INK[i][0]; gg *= INK[i][1]; bb *= INK[i][2]; } R += r; G += gg; B += bb; } const k = (y * W + x) * 4, q = 250 / (S * S); D.data[k] = R * q; D.data[k + 1] = G * q; D.data[k + 2] = B * q; D.data[k + 3] = 255; } g.putImageData(D, 0, 0); }
      note.replaceChildren(msg(t(pl < 4 ? 's2' : z < 4 ? 's0' : 's1'))); if (!u) return; if (pl === 4 && z >= 8) api.done(0); if (pl < 4) { seen.add(pl); if (seen.size === 4) api.done(1); }
    }
    draw();
  });

  add('moire2', (el, t, api) => {
    let a = 5, n = 2; const W = 480, H = 300, P = 6, cv = h('canvas', { width: W, height: H, role: 'img', 'aria-label': t('aria'), style: 'display:block;width:100%;height:auto;border-radius:10px' }), g = cv.getContext && cv.getContext('2d'), view = h('div'); el.append(slider(t('a'), 0, 45, 1, a, v => t('do', { n: v }), v => { a = +v; draw(1); }).el, cv, view);
    function draw(u) {
      if (g) { const D = g.createImageData(W, H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let A = 0, B = 0; for (const [i, j] of [[.25, .25], [.75, .25], [.25, .75], [.75, .75]]) { const c = scr(x + i, y + j, P, 0) < .4 ? 1 : 0, m = scr(x + i, y + j, P, a) < .4 ? 1 : 0; A += c / 4; B += m / 4; } const k = (y * W + x) * 4; D.data[k] = 250 * (1 - A) + 250 * A * INK[0][0]; D.data[k] *= 1 - B * (1 - INK[1][0]); D.data[k + 1] = 250 * (1 - A * (1 - INK[0][1])) * (1 - B * (1 - INK[1][1])); D.data[k + 2] = 250 * (1 - A * (1 - INK[0][2])) * (1 - B * (1 - INK[1][2])); D.data[k + 3] = 255; } g.putImageData(D, 0, 0); }
      const per = a ? 1 / (2 * Math.sin(a * Math.PI / 360)) : Infinity; view.replaceChildren(h('div', { class: 'read' }, rd(t('per'), a ? t('ten', { n: per < 10 ? per.toFixed(1) : Math.round(per) }) : t('nai'), !a || per > 4 ? 'ng' : 'ok')), msg(t(!a ? 's0' : per > 4 ? 's1' : 's2'), !a || per > 4 ? 'ng' : 'ok')); if (!u) return; if (a >= 1 && a <= 5) api.done(0); if (a >= 30) api.done(1);
    }
    draw();
  });

  add('blackink', (el, t, api) => {
    let uk = 0, sh = 0, dk = 100; const view = h('div'); el.append(row(t('u'), pick([0, 1].map(i => [i, t('u' + i)]), 0, v => { uk = +v; draw(1); }).el), slider(t('d'), 20, 100, 10, dk, v => v + '%', v => { dk = +v; draw(1); }).el, slider(t('sh'), 0, 4, 1, 0, v => t('mm', { n: (v * .05).toFixed(2) }), v => { sh = +v; draw(1); }).el, view);
    function draw(u) {
      const L = uk ? [0, 0, 0, dk] : [dk, dk, dk, 0], sum = L.reduce((a, b) => a + b), g = svg(480, 214, { 'data-fit': 1, 'aria-label': t('aria') }), O = [[-1, -.6], [1, .3], [-.2, 1], [0, 0]], C = ['#00a0e0', '#e0127f', '#ffeb00', '#18181a']; g.append(s('rect', { x: 0, y: 0, width: 480, height: 150, rx: 10, style: 'fill:#fafafa' })); const G = s('g', { style: 'isolation:isolate' }); L.forEach((v, i) => { if (v) G.append(s('text', { x: 240 + O[i][0] * sh * 3, y: 108 + O[i][1] * sh * 3, 'text-anchor': 'middle', style: `fill:${C[i]};fill-opacity:${v / 100};font-size:84px;font-weight:700;mix-blend-mode:multiply` }, t('moji'))); }); g.append(G);
      ['c', 'm', 'y', 'k'].forEach((c, i) => { const x = 8 + i * 118; g.append(s('rect', { x, y: 164, width: 108, height: 14, rx: 4, class: 'fk' }), s('rect', { x, y: 164, width: Math.max(.1, L[i] * 1.08), height: 14, rx: 4, style: `fill:${C[i]};stroke:var(--sub);stroke-width:1` }), txt(x + 54, 200, `${t(c)} ${L[i]}%`, 'm s')); });
      const bad = !uk && sh > 0; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('sum'), sum + '%', sum > 200 ? 'ng' : 'ok')), msg(t(uk ? (sh ? 's3' : 's2') : bad ? 's1' : 's0'), uk ? 'ok' : bad ? 'ng' : '')); if (!u) return; if (bad && sh >= 2) api.done(0); if (uk && sh >= 2) api.done(1);
    }
    draw();
  });

  add('yellowdot', (el, t, api) => {
    /* 2005年にEFFが読み解いた15×8の並び。製造番号と日時は、ここで作った架空のもの */
    const V = { 14: 0x27, 13: 0x05, 12: 0x81, 11: 0x36 }, B = Array.from({ length: 8 }, () => Array(15).fill(0)), bcd = v => (v >> 4) * 10 + (v & 15), val = { 2: 42, 5: 15, 6: 19, 7: 11, 8: 26, 10: 127, 11: bcd(0x36), 12: bcd(0x81), 13: bcd(0x05), 14: bcd(0x27) };
    for (const [c, v] of Object.entries(val)) for (let r = 0; r < 7; r++) B[r + 1][c - 1] = v >> (6 - r) & 1; for (let r = 1; r < 8; r++) B[r][0] = 1 - B[r].slice(1).reduce((a, b) => a + b) % 2; for (let c = 0; c < 15; c++) { let q = 0; for (let r = 1; r < 8; r++) q += B[r][c]; B[0][c] = 1 - q % 2; }
    let blue = 0, col = 6, foc = null, flips = 0; const NAME = { 1: 'c1', 2: 'c2', 5: 'c5', 6: 'c6', 7: 'c7', 8: 'c8', 10: 'c10', 11: 'cs', 12: 'cs', 13: 'cs', 14: 'cs' }, view = h('div'); el.append(row(t('li'), pick([0, 1].map(i => [i, t('li' + i)]), 0, v => { blue = +v; draw(1); }).el), slider(t('col'), 1, 15, 1, col, v => t('ban', { n: v }), v => { col = +v; draw(1); }).el, view);
    function draw(u) {
      const g = svg(480, 268, { 'data-fit': 1, 'aria-label': t('aria') }), X = c => 62 + c * 27.5, Y = r => 24 + r * 27, br = [], bc = []; for (let r = 1; r < 8; r++) if (B[r].reduce((a, b) => a + b) % 2 === 0) br.push(r); for (let c = 0; c < 15; c++) { let q = 0; for (let r = 0; r < 8; r++) q += B[r][c]; if (q % 2 === 0) bc.push(c); }
      g.append(s('rect', { x: 44, y: 6, width: 422, height: 224, rx: 8, style: `fill:${blue ? '#1b3f9c' : '#fbfbf7'}` })); let F; const on = blue ? '#050a1c' : '#f3ecae'; if (blue) { g.append(s('rect', { x: X(col - 1) - 13, y: 9, width: 26, height: 218, rx: 6, style: 'fill:none;stroke:#fff;stroke-width:2' })); for (let r = 0; r < 8; r++) g.append(txt(38, Y(r) + 5, r ? 2 ** (7 - r) : t('pa'), 'e s' + (br.includes(r) ? ' b' : ''))); for (const c of bc) g.append(s('rect', { x: X(c) - 12, y: 10, width: 24, height: 216, style: 'fill:#ff6b5e;fill-opacity:.35' })); for (const r of br) g.append(s('rect', { x: 46, y: Y(r) - 12, width: 418, height: 24, style: 'fill:#ff6b5e;fill-opacity:.35' })); }
      for (let r = 0; r < 8; r++) for (let c = 0; c < 15; c++) { const G = s('g', blue ? { role: 'button', tabindex: 0, 'aria-label': t('ten', { r: r + 1, c: c + 1, v: t(B[r][c] ? 'ari' : 'nasi') }), style: 'cursor:pointer' } : {}, s('rect', { x: X(c) - 13, y: Y(r) - 13, width: 26, height: 26, style: 'fill:transparent' })); if (B[r][c]) G.append(s('circle', { cx: X(c), cy: Y(r), r: blue ? 7 : 4, style: `fill:${on}` })); else if (blue) G.append(s('circle', { cx: X(c), cy: Y(r), r: 1.6, style: 'fill:#fff;fill-opacity:.5' })); if (blue) { const f = () => { B[r][c] ^= 1; foc = r + '-' + c; flips++; draw(1); }; G.addEventListener('click', f); G.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } }); if (foc === r + '-' + c) F = G; } g.append(G); }
      let v = 0; for (let r = 1; r < 8; r++) v = v * 2 + B[r][col - 1]; g.append(txt(44, 254, blue ? t('retu', { n: col }) : t('mimi'), 's')); const nm = t(NAME[col] || 'cx'), bad = br.length + bc.length; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('su'), blue ? v : '？'), rd(t('imi'), blue ? nm : '？')), msg(t(!blue ? 's0' : bad ? 's2' : 's1'), blue && bad ? 'ng' : '')); if (F) F.focus(); foc = null; if (!u) return; if (blue && bc.length === 1 && br.length === 1) api.done(1);
    }
    const ans = h('input', { type: 'text', inputmode: 'numeric', style: 'width:4.5em', 'aria-label': t('q') }), res = h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:1.6em' }), go = () => { const v = ans.value.replace(/[０-９]/g, c => String.fromCharCode(c.charCodeAt(0) - 0xfee0)).trim(), ok = +v === 19 && v !== ''; res.replaceChildren(h('b', { class: ok ? 'ok' : 'ng' }, t(ok ? 'q1' : 'q0'))); if (ok) api.done(0); }; ans.addEventListener('keydown', e => { if (e.key === 'Enter') go(); }); draw(); el.append(row(t('q'), ans, btn(t('chk'), go)), res);
  });
})();
