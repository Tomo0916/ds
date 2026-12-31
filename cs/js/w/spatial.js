/* 技術：立体音響 */
(() => {
  const { h, s, svg, txt, line, path, btn, slider, pick, rng } = window.CS;
  const read = (a, b) => h('div', { class: 'read' }, h('span', {}, a), h('b', {}, b));
  const RAD = Math.PI / 180, side = a => { let q = ((a + 180) % 360 + 360) % 360 - 180; if (q > 90) q = 180 - q; if (q < -90) q = -180 - q; return q; };
  const itd = a => { const q = side(a) * RAD; return .0875 / 343 * (q + Math.sin(q)) * 1e6; };                       /* 右の耳に早く届くとき＋。マイクロ秒 */
  const ild = (a, f) => 20 * Math.sin(side(a) * RAD) * (f * f) / (f * f + 2500 * 2500);                              /* 高い音ほど、頭のかげが濃い（目安） */
  let ac, cur; const stop = () => { if (cur) try { cur.stop(); } catch (e) {} cur = null; };
  function play(L, R) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ac = ac || new A(); if (ac.state === 'suspended') ac.resume(); stop(); const b = ac.createBuffer(2, L.length, 44100); b.getChannelData(0).set(L); b.getChannelData(1).set(R); cur = ac.createBufferSource(); cur.buffer = b; cur.connect(ac.destination); cur.start(); }
  /* 1つの音を、ある向きから聞こえるように、左右へ分ける。低い所はそのまま、高い所だけ頭のかげで弱める */
  function place(x, angOf, L, R, useT = 1, useL = 1) { const N = x.length; let l1 = 0, r1 = 0; const at = p => { const k = Math.floor(p), q = p - k; return k < 0 || k + 1 >= N ? 0 : x[k] * (1 - q) + x[k + 1] * q; }; for (let i = 0; i < N; i++) { const a = angOf(i), d = useT ? itd(a) * .0441 / 2 : 0, g = useL ? 10 ** (-Math.abs(ild(a, 5000)) / 20) : 1, l = at(i - 20 - d), r = at(i - 20 + d), sr = side(a); l1 += .22 * (l - l1); r1 += .22 * (r - r1); L[i] += l1 + (l - l1) * (sr > 0 ? g : 1); R[i] += r1 + (r - r1) * (sr < 0 ? g : 1); } }
  const knock = (N, every, tone, seed) => { const R = rng(seed), x = new Float32Array(N); for (let k = 2000; k < N - 6000; k += every) for (let i = 0; i < 5000; i++) x[k + i] += (tone ? Math.sin(6.2832 * tone * i / 44100) * .5 + (R() - .5) * .15 : (R() - .5) * .8) * Math.exp(-i / 900) * Math.min(1, i / 30); return x; };
  const head = (g, cx, cy, r, rot) => { const e = s('g', { transform: `rotate(${rot} ${cx} ${cy})` }, s('ellipse', { cx: cx - r, cy, rx: r * .16, ry: r * .3, class: 'fb' }), s('ellipse', { cx: cx + r, cy, rx: r * .16, ry: r * .3, class: 'fa' }), s('path', { d: `M${cx - r * .2} ${cy - r * .95}L${cx} ${cy - r * 1.3}L${cx + r * .2} ${cy - r * .95}Z`, class: 'fs' }), s('circle', { cx, cy, r, class: 'fs' })); g.append(e); };

  /* 1. 2つの耳に届く差 */
  window.CS.add('sndhead', (el, t, api) => {
    let a = 40, m = 'b'; const hist = [], view = h('div');
    function draw(u) {
      const v = svg(480, 236, { 'aria-label': t('aria'), 'data-fit': 1 }), cx = 130, cy = 122, sx = cx + 104 * Math.sin(a * RAD), sy = cy - 104 * Math.cos(a * RAD), d = itd(a), q = ild(a, 5000);
      v.append(s('circle', { cx, cy, r: 104, fill: 'none', class: 'lns dash' }), line(sx, sy, cx - 34, cy, 'lnb'), line(sx, sy, cx + 34, cy, 'lna')); head(v, cx, cy, 34, 0); v.append(s('circle', { cx: sx, cy: sy, r: 9, class: 'fg' }), txt(cx, 10, t('mae'), 'm s'), txt(cx, 234, t('ushiro'), 'm s'));
      const X = us => 262 + us / 800 * 200, dl = Math.max(0, d), dr = Math.max(0, -d), gl = 10 ** (-Math.max(0, q) / 20), gr = 10 ** (-Math.max(0, -q) / 20); const w = (us, g, y, c) => { let p = `M254 ${y}L${X(us).toFixed(1)} ${y}`; for (let i = 0; i <= 40; i++) p += `L${(X(us) + i * .9).toFixed(1)} ${(y - Math.sin(i / 3) * Math.exp(-i / 14) * 34 * g).toFixed(1)}`; p += `L470 ${y}`; v.append(path(p, c)); };
      v.append(txt(254, 22, t('hidari'), 's'), txt(254, 130, t('migi'), 's')); w(dl, gl, 68, 'lnb'); w(dr, gr, 176, 'lna'); v.append(line(X(0), 30, X(0), 216, 'lns dash'));
      view.replaceChildren(v, h('div', { class: 'reads' }, read(t('jikan'), t('us', { n: Math.round(Math.abs(d)) })), read(t('ooki'), t('db', { n: Math.abs(q).toFixed(0) }))), h('p', { class: 'msg' }, Math.abs(d) < 25 ? t('s_mid') : t('s_side', { a: t(d > 0 ? 'migi' : 'hidari') })));
      if (u) { hist.push(a); if (Math.abs(d) > 645) api.done(0); if (Math.abs(d) > 60 && hist.some(b => Math.abs(itd(b) - d) < 14 && Math.abs(((a - b) % 360 + 540) % 360 - 180) > 30)) api.done(1); }
    }
    el.append(slider(t('muki'), -180, 180, 5, a, v => t('do', { n: v }), v => { a = v; draw(1); }).el, pick([['b', t('ryo')], ['t', t('jidake')], ['l', t('oodake')]], 'b', v => { m = v; }).el, h('div', { class: 'row' }, btn(t('narasu'), () => { const x = knock(44100, 14000, 0, 3), L = new Float32Array(x.length), R = new Float32Array(x.length); place(x, () => a, L, R, m !== 'l', m !== 't'); play(L, R); }, 'main'), btn(t('mawasu'), () => { const x = knock(44100 * 6, 8000, 0, 3), L = new Float32Array(x.length), R = new Float32Array(x.length); place(x, i => i / x.length * 360, L, R, m !== 'l', m !== 't'); play(L, R); }), btn(t('tomeru'), stop)), view); draw();
  });

  /* 2. 高い音では、ずれがわからない */
  window.CS.add('sndphase', (el, t, api) => {
    const F = [200, 300, 500, 700, 1000, 1500, 2000, 3000, 5000]; let i0 = 2, a = 60; const view = h('div');
    function draw(u) {
      const f = F[i0], d = itd(a), T = 1e6 / f, c = []; for (let k = -8; k <= 8; k++) { const q = d + k * T; if (Math.abs(q) <= 657) c.push(q); }
      const v = svg(480, 236, { 'aria-label': t('aria'), 'data-fit': 1 }), X = us => 20 + us / 3000 * 440, wave = (dl, y, cls, g) => { let p = ''; for (let i = 0; i <= 440; i++) p += `${i ? 'L' : 'M'}${20 + i} ${(y - Math.sin(6.2832 * (i / 440 * 3000 - dl) / T) * 26 * g).toFixed(1)}`; v.append(path(p, cls)); };
      const g = 10 ** (-ild(a, f) / 20); wave(0, 40, 'lna', 1); wave(d, 106, 'lnb', g); v.append(txt(20, 10, t('migi'), 's'), txt(20, 78, t('hidari'), 's')); const x0 = T / 4; v.append(line(X(x0), 14, X(x0), 134, 'lna dash')); for (let k = -3; k < 20; k++) { const q = x0 + d + k * T; if (q > 0 && q < 3000 && Math.abs(q - x0) <= 657) v.append(s('circle', { cx: X(q), cy: 106 - 26 * g, r: 5, class: 'fb' })); }
      const Z = us => 240 + us / 657 * 200; v.append(line(40, 190, 440, 190, 'ln'), txt(40, 212, t('masa_h'), 'm s'), txt(240, 212, t('masa_m'), 'm s'), txt(440, 212, t('masa_r'), 'm s'), txt(20, 160, t('koho'), 's')); c.forEach(q => v.append(s('circle', { cx: Z(q), cy: 190, r: 7, class: Math.abs(q - d) < 1 ? 'fg' : 'fs' })));
      view.replaceChildren(v, h('div', { class: 'reads' }, read(t('kohosu'), t('ko', { n: c.length })), read(t('ooki'), t('db', { n: ild(a, f).toFixed(0) }))), h('p', { class: 'msg' }, c.length === 1 ? t('s_one') : t('s_many')));
      if (u) { if (c.length === 1 && f >= 700) api.done(0); if (c.length >= 3 && ild(a, f) >= 5) api.done(1); }
    }
    el.append(slider(t('takasa'), 0, 8, 1, i0, v => t('hz', { n: F[v] }), v => { i0 = v; draw(1); }).el, slider(t('muki'), 0, 90, 5, a, v => t('do', { n: v }), v => { a = v; draw(1); }).el, view); draw();
  });

  /* 3. 首を回して、前か後ろかを見やぶる */
  window.CS.add('sndturn', (el, t, api) => {
    const R = rng(Date.now() % 9973); let a, turn = 0, win = 0, st = 0; const view = h('div'), sl = slider(t('kubi'), -40, 40, 5, 0, v => t('do', { n: v }), v => { turn = v; if (!st) draw(); });
    function next() { a = (20 + Math.floor(R() * 5) * 10) * (R() < .5 ? 1 : -1); if (R() < .5) a = a > 0 ? 180 - a : -180 - a; st = 0; turn = 0; sl.set(0); draw(); }
    function draw() {
      const f = side(a), b = f > 0 ? 180 - f : -180 - f, d = itd(a - turn), v = svg(480, 226, { 'aria-label': t('aria'), 'data-fit': 1 }), cx = 120, cy = 112, pt = (q, on, lab) => { const x = cx + 88 * Math.sin(q * RAD), y = cy - 88 * Math.cos(q * RAD); v.append(s('circle', { cx: x, cy: y, r: 12, class: st ? (on ? 'fg' : 'fs') : 'fs' }), txt(x, y + 4, st ? (on ? '♪' : '') : '?', 'm s b'), txt(x, y + (q === f ? -18 : 28), lab, 'm s')); };
      v.append(s('circle', { cx, cy, r: 88, fill: 'none', class: 'lns dash' })); head(v, cx, cy, 30, turn); pt(f, a === f, t('mae')); pt(b, a === b, t('ushiro'));
      const Z = us => 350 + us / 700 * 110; const row = (y, us, name, c) => { v.append(txt(240, y - 14, name, 's'), line(240, y, 460, y, 'lns'), line(350, y - 7, 350, y + 7, 'ln'), s('circle', { cx: Z(us), cy: y, r: 7, class: c })); }; row(56, d, t('ima'), 'fa'); row(120, itd(f - turn), t('moshimae'), 'fb'); row(184, itd(b - turn), t('moshiushi'), 'fb');
      view.replaceChildren(v, h('p', { class: 'msg' }, st === 1 ? t('s_ok', { n: win }) : st === 2 ? t('s_ng') : turn ? t('s_turn') : t('s0')));
    }
    const ans = fr => { if (st) return; const ok = (Math.abs(a) < 90) === fr; if (ok) { win = turn ? win + 1 : 0; if (turn) { api.done(0); if (win >= 3) api.done(1); } } else win = 0; st = ok ? 1 : 2; draw(); };
    el.append(sl.el, h('div', { class: 'row' }, btn(t('mae'), () => ans(true)), btn(t('ushiro'), () => ans(false)), btn(t('tsugi'), next, 'main')), view); next();
  });

  /* 4. 音を、好きな所に置く */
  window.CS.add('sndmake', (el, t, api) => {
    let a = -60, b = 60; const view = h('div');
    function draw(u) {
      const v = svg(480, 262, { 'aria-label': t('aria'), 'data-fit': 1 }), cx = 96, cy = 112, dot = (q, c, n) => { const x = cx + 76 * Math.sin(q * RAD), y = cy - 76 * Math.cos(q * RAD); v.append(s('circle', { cx: x, cy: y, r: 11, class: c }), txt(x, y + 4, n, 'm s b')); };
      v.append(s('circle', { cx, cy, r: 76, fill: 'none', class: 'lns dash' })); head(v, cx, cy, 26, 0); dot(a, 'fg', '1'); dot(b, 'fr', '2');
      const X = ms => 220 + ms / 3 * 240, S = [[a, 'fg', [.4, 1.5], 1], [b, 'fr', [.95, 2.2], .8]]; [['hidari', 1, 90], ['migi', -1, 200]].forEach(([n, sg, y]) => { v.append(txt(220, y - 72, t(n), 's'), line(216, y, 470, y, 'ln')); S.forEach(([q, c, at, amp]) => at.forEach(ms => { const d = Math.max(0, sg * itd(q)) / 1000, g = 10 ** (-Math.max(0, sg * ild(q, 5000)) / 20); v.append(s('rect', { x: X(ms + d), y: y - 58 * g * amp, width: 7, height: 58 * g * amp, class: c })); })); });
      v.append(txt(340, 236, t('jiku'), 'm s')); const sep = Math.abs(side(a) - side(b));
      view.replaceChildren(v, h('div', { class: 'reads' }, read(t('hanare'), t('do', { n: Math.round(sep) }))), h('p', { class: 'msg' }, sep < 15 ? t('s_near') : t('s_far')));
      if (u) { if (sep >= 90) api.done(0); if (sep < 15) api.done(1); }
    }
    el.append(slider(t('oto1'), -180, 180, 5, a, v => t('do', { n: v }), v => { a = v; draw(1); }).el, slider(t('oto2'), -180, 180, 5, b, v => t('do', { n: v }), v => { b = v; draw(1); }).el, h('div', { class: 'row' }, btn(t('narasu'), () => { const n = 44100 * 3, x = knock(n, 15000, 420, 3), y = knock(n, 11000, 660, 5), L = new Float32Array(n), R = new Float32Array(n); place(x, () => a, L, R); place(y, () => b, L, R); play(L, R); }, 'main'), btn(t('tomeru'), stop)), view); draw();
  });
})();
