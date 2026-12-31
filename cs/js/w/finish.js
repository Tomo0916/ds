/* 技術：写真判定 */
(() => {
  const { h, s, svg, txt, line, path, btn, slider, pick, rng } = window.CS;
  const read = (a, b) => h('div', { class: 'read' }, h('span', {}, a), h('b', {}, b));

  /* 走る人の形（メートル）。胴の前のはしが、時刻 0 に x=0 を通る。毎秒 10m */
  const STEP = 2.3, foot = (px, k) => { const c = px / (2 * STEP) + k / 2 + 50, n = Math.floor(c), q = c - n, X = (n - k / 2 - 50) * 2 * STEP + .55; if (q < .24) return [X, .05]; const w = (q - .24) / .76, e = w * w * (3 - 2 * w); return [X + e * 2 * STEP, .05 + Math.sin(w * Math.PI) * .55]; };
  function parts(t) { const x = 10 * t - .25, hip = [x, .95], sh = [x + .12, 1.45], P = []; for (const k of [0, 1]) { const f = foot(x, k), kn = [(hip[0] + f[0]) / 2 + .2, (hip[1] + f[1]) / 2 + .06]; P.push([hip, kn, .075, 1], [kn, f, .055, 1], [f, [f[0] + .2, f[1] + .02], .045, 1]); const a = Math.sin((x / (2 * STEP) + k / 2) * 6.28319) * 1.1, el = [sh[0] + Math.sin(a) * .28, sh[1] - Math.cos(a) * .28]; P.push([sh, el, .05, 1], [el, [el[0] + .22 * Math.cos(a * .6), el[1] + .1 + .1 * Math.sin(a)], .042, 1]); } P.push([[x + .24, 1.7], [x + .25, 1.74], .1, 2], [hip, sh, .13, 0]); return P; }
  const hitAt = (P, x, y) => { let r = -1; for (const [a, b, w, c] of P) { const dx = b[0] - a[0], dy = b[1] - a[1], q = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy + 1e-9))), ex = x - a[0] - q * dx, ey = y - a[1] - q * dy; if (ex * ex + ey * ey < w * w) { if (c === 0) return 0; r = c; } } return r; };
  const COL = [[[255, 100, 20], [150, 110, 95], [190, 140, 115]], [[70, 130, 255], [95, 110, 145], [125, 145, 190]]], BG = [46, 50, 54];

  window.CS.add('fnslit', (el, t, api) => {
    const W = 440, H = 120, MM = 2.5 / H, SPAN = .33, mk = () => h('canvas', { width: W, height: H, role: 'img', style: 'width:100%;display:block;border-radius:6px;margin:4px 0' }), c1 = mk(), c2 = mk(); c1.setAttribute('aria-label', t('aria1')); c2.setAttribute('aria-label', t('aria2'));
    const g1 = c1.getContext && c1.getContext('2d'), g2 = c2.getContext && c2.getContext('2d'), info = h('div'), R = rng(Date.now() % 71993); let F, rate = 1000, cur = 0, ans = null, run = 0, photo = null;
    const RT = [25, 50, 100, 250, 1000, 4000], fresh = () => { const d = (3 + Math.floor(R() * 8)) / 1000 * (R() < .5 ? 1 : -1); F = [0, d]; ans = null; };
    const px = (P, x, y) => { for (let k = 0; k < 2; k++) { const q = hitAt(P[k], x, y - k * .42); if (q >= 0) return COL[k][q]; } return y < .02 ? [90, 70, 60] : BG; };
    const T = i => .15 - i / W * SPAN;                                          /* 右ほど早い */
    const snap = q => Math.floor(q * rate) / rate + .5 / rate;
    function shoot() { if (!g2) return; const im = g2.createImageData(W, H); let last = null, col = null; for (let i = 0; i < W; i++) { const q = snap(T(i)); if (q !== last) { last = q; const P = F.map(f => parts(q - f)); col = []; for (let j = 0; j < H; j++) col.push(px(P, 0, (H - 6 - j) * MM)); } for (let j = 0; j < H; j++) { const o = (j * W + i) * 4, c = col[j]; im.data[o] = c[0]; im.data[o + 1] = c[1]; im.data[o + 2] = c[2]; im.data[o + 3] = 255; } } photo = im; }
    function draw() {
      if (g1) { const P = F.map(f => parts(cur - f)), im = g1.createImageData(W, H), z = 5.2 / W; for (let i = 0; i < W; i++) for (let j = 0; j < H; j++) { const o = (j * W + i) * 4, c = px(P, (i - W * .62) * z, (H - 6 - j) * MM * 1.25 - .05); im.data[o] = c[0]; im.data[o + 1] = c[1]; im.data[o + 2] = c[2]; im.data[o + 3] = 255; } g1.putImageData(im, 0, 0); g1.fillStyle = '#fff'; g1.fillRect(W * .62, 0, 1.5, H); g2.putImageData(photo, 0, 0); g2.fillStyle = '#fff'; g2.fillRect((.15 - cur) / SPAN * W, 0, 1.2, H); }
      const same = snap(F[0]) === snap(F[1]);
      info.replaceChildren(h('div', { class: 'reads' }, read(t('sen'), t('byo', { n: (9.8 + cur).toFixed(3) })), read(t('haba'), t('mm', { n: 10000 / rate >= 10 ? Math.round(10000 / rate) : (10000 / rate).toFixed(1) }))), h('p', { class: 'msg' }, ans === null ? (same ? t('s_same') : t('s0')) : ans ? t('s_ok', { n: Math.abs(F[1] * 1000).toFixed(0), k: run }) : t('s_ng', { a: t(F[1] > 0 ? 'orenji' : 'ao'), n: Math.abs(F[1] * 1000).toFixed(0) })));
    }
    const say = k => { if (ans !== null) return; ans = (F[1] > 0 ? 0 : 1) === k; run = ans ? run + 1 : 0; if (ans && rate >= 1000 && run >= 2) api.done(0); draw(); };
    const sl = slider(t('sen'), -150, 150, .5, 0, v => t('ms', { n: (v > 0 ? '+' : '') + v }), v => { cur = v / 1000; draw(); });
    fresh(); shoot(); el.append(slider(t('maisu'), 0, 5, 1, 4, v => t('mai', { n: RT[v].toLocaleString('en-US') }), v => { rate = RT[v]; shoot(); draw(); if (snap(F[0]) === snap(F[1])) api.done(1); }).el, h('p', { class: 's' }, t('ima')), c1, h('p', { class: 's' }, t('shashin')), c2, sl.el, h('div', { class: 'row' }, btn(t('orenji'), () => say(0)), btn(t('ao'), () => say(1)), btn(t('tsugi'), () => { fresh(); shoot(); draw(); }, 'main')), info); draw();
  });

  /* 2. 号砲の音が、届くまで */
  window.CS.add('fngun', (el, t, api) => {
    let m = 'ju'; const view = h('div'), r = 150;
    function draw(u) {
      const v = svg(480, 268, { 'aria-label': t('aria'), 'data-fit': 1 }), D = [...Array(8)].map((_, i) => m === 'ju' ? 2 + i * 1.22 : 1); v.append(s('circle', { cx: 34, cy: 20, r: 8, class: m === 'ju' ? 'fr' : 'fs' }), txt(50, 25, t(m === 'ju' ? 'pisutoru' : 'speaker'), 's'));
      D.forEach((d, i) => { const y = 42 + i * 26, a = d / 340 * 1000, X = q => 60 + q * 1.9; v.append(txt(48, y + 14, i + 1, 'e b'), s('rect', { x: X(0), y, width: a * 1.9, height: 18, class: 'fa' }), s('rect', { x: X(a), y, width: r * 1.9, height: 18, class: 'fb', opacity: .6 }), txt(X(a + r) + 6, y + 14, t('ms', { n: (a + r).toFixed(0) }), 's mono')); }); v.append(txt(60, 262, t('oto'), 's'), txt(260, 262, t('hannou'), 's'), s('rect', { x: 44, y: 253, width: 10, height: 10, class: 'fa' }), s('rect', { x: 244, y: 253, width: 10, height: 10, class: 'fb' }));
      const df = (Math.max(...D) - Math.min(...D)) / 340 * 1000; view.replaceChildren(v, h('div', { class: 'reads' }, read(t('sa'), t('ms', { n: df.toFixed(0) })), read(t('kyori'), t('cm', { n: (df / 1000 * 1000).toFixed(0) }))), h('p', { class: 'msg' }, t(m === 'ju' ? 's_ju' : 's_sp'))); if (u) api.done(m === 'sp' ? 0 : 1);
    }
    el.append(pick([['ju', t('ju')], ['sp', t('sp')]], 'ju', v => { m = v; draw(1); }).el, view); draw();
  });

  /* 3. あなたの反応の速さ */
  window.CS.add('fnreact', (el, t, api) => {
    let st = 0, t0 = 0, tm = null, log = []; const lamp = h('button', { type: 'button', class: 'btn main', style: 'width:100%;min-height:96px;font-size:1.2rem;margin:10px 0' }), info = h('div'); const now = () => (window.performance ? performance.now() : Date.now());
    function face() { lamp.textContent = st === 0 ? t('hajimeru') : st === 1 ? t('youi') : t('ima'); lamp.style.background = st === 2 ? '#1f9d63' : st === 1 ? '#5a5f66' : ''; lamp.style.color = st ? '#fff' : ''; const ok = log.filter(q => q >= 100), avg = ok.length ? ok.reduce((a, b) => a + b, 0) / ok.length : 0, last = log[log.length - 1]; info.replaceChildren(h('div', { class: 'reads' }, read(t('kondo'), log.length ? (last < 0 ? t('hayai') : t('ms', { n: Math.round(last) })) : '-'), read(t('heikin'), ok.length ? t('ms', { n: Math.round(avg) }) : '-')), h('p', { class: 'msg' }, !log.length ? t('s0') : last < 100 ? t('s_f') : t('s_ok'))); }
    lamp.addEventListener('pointerdown', e => { e.preventDefault(); act(); }); lamp.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (!e.repeat) act(); } });
    function act() { if (st === 0) { st = 1; tm = setTimeout(() => { st = 2; face(); t0 = now(); }, 1200 + Math.random() * 2300); } else { const q = st === 2 ? now() - t0 : -1; clearTimeout(tm); st = 0; log.push(q); if (q < 100) api.done(1); if (log.filter(z => z >= 100).length >= 3) api.done(0); } face(); }
    el.append(lamp, info); face();
  });
})();
