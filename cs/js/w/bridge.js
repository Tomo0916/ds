/* 技術：橋の健康診断 */
(() => {
  const { h, s, svg, txt, line, path, btn, slider, pick, rng } = window.CS;
  const read = (a, b) => h('div', { class: 'read' }, h('span', {}, a), h('b', {}, b));
  const gauss = r => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.2832 * r());

  /* 1. たたいて、音の高さを見る */
  window.CS.add('brbeat', (el, t, api) => {
    let k = 0, z = 'me', q = null, sel = 0, heard = new Set(), said = null, seed = 5, u = false; const view = h('div'), ctl = h('div');
    const newq = () => { const R = rng(seed++ * 13), b = Math.floor(R() * 3); q = [0, 1, 2].map(i => i === b ? .25 + R() * .15 : R() * .03); heard = new Set(); said = null; sel = 0; }; newq();
    const f = d => 4.5 * Math.sqrt(1 - d);
    function draw() {
      const d = z === 'me' ? k / 100 : q[sel], on = z === 'me' || heard.has(sel), F = f(d), R = rng(Math.round(d * 1000) + 3), g = svg(480, 230, { 'data-fit': 1, 'aria-label': t('aria') }), w = i => Math.exp(-i / 520) * Math.sin(6.2832 * F * i / 200) + gauss(R) * .12, W = Array.from({ length: 800 }, (_, i) => w(i));
      g.append(txt(10, 14, t('yure'), 's'), line(20, 60, 470, 60, 'ln dash')); if (on) g.append(path(W.slice(0, 450).map((v, i) => (i ? 'L' : 'M') + (20 + i) + ',' + (60 - v * 34).toFixed(1)).join(' '), 'lnb'));
      const P = []; for (let x = 2.5; x <= 6; x += .025) { let c = 0, e = 0; W.forEach((v, i) => { c += v * Math.cos(6.2832 * x * i / 200); e += v * Math.sin(6.2832 * x * i / 200); }); P.push([x, Math.hypot(c, e)]); } const mx = Math.max(...P.map(p => p[1])), X = x => 40 + (x - 2.5) * 120, best = P.find(p => p[1] === mx)[0]; g.append(line(30, 200, 470, 200, 'ln'), txt(10, 118, t('naka'), 's')); for (const x of [3, 4, 5, 6]) g.append(txt(X(x), 216, t('hz', { n: x }), 'm s')); g.append(line(X(4.5), 126, X(4.5), 200, 'lng dash')); if (on) g.append(path(P.map((p, i) => (i ? 'L' : 'M') + X(p[0]).toFixed(1) + ',' + (200 - p[1] / mx * 70).toFixed(1)).join(' '), 'lna', { 'stroke-width': 2 }));
      ctl.replaceChildren(...(z === 'me' ? [slider(t('yowari'), 0, 50, 1, k, v => t('pc', { n: v }), v => { u = true; k = v; draw(); }).el] : [h('div', { class: 'row' }, ...[0, 1, 2].map(i => btn(t('tataku', { n: 'ABC'[i] }), () => { u = true; sel = i; heard.add(i); draw(); }, i === sel && on ? 'pri' : ''))), h('div', { class: 'row' }, ...[0, 1, 2].map(i => btn(t('kore', { n: 'ABC'[i] }), () => { u = true; said = i; if (q[i] > .1 && heard.size === 3) api.done(1); draw(); }, 'sm')), btn(t('betsu'), () => { newq(); draw(); }, 'sm'))]));
      view.replaceChildren(g, h('div', { class: 'reads' }, read(t('hayasa'), on ? t('hz', { n: best.toFixed(2) }) : '-'), read(t('sagari'), on ? t('pc', { n: Math.max(0, Math.round((1 - best / 4.5) * 100)) }) : '-')), h('p', { class: 'msg' }, z === 'me' ? t(k === 0 ? 's0' : 1 - F / 4.5 >= .1 ? 's_sagaru' : 's_sukoshi', { n: Math.round((1 - F / 4.5) * 100), k }) : t(said === null ? 'q0' : q[said] > .1 ? (heard.size === 3 ? 'q_ok' : 'q_kan') : 'q_ng')));
      if (u && z === 'me' && best / 4.5 <= .9) api.done(0);
    }
    el.append(pick([['me', t('m_me')], ['quiz', t('m_quiz')]], z, v => { u = true; z = v; draw(); }).el, ctl, view); draw();
  });

  /* 2. 気温のせいか、傷みのせいか */
  window.CS.add('brtemp', (el, t, api) => {
    const R = rng(23), N = 720, T = [], E = []; let w = 0; for (let i = 0; i < N; i++) { w = w * .8 + gauss(R) * 1.8; T.push(13 - 12 * Math.cos(6.2832 * (i - 15) / 365) + w); E.push(gauss(R) * .035); }
    let d = 0, z = 'toki', u = false; const saw = {}, view = h('div'), S0 = 420;
    function draw() {
      const F = T.map((c, i) => (4.8 - .032 * (c - 5)) * (1 - (i >= S0 ? d / 100 : 0)) + E[i]), y = 365; let sx = 0, sy = 0, sxx = 0, sxy = 0; for (let i = 0; i < y; i++) { sx += T[i]; sy += F[i]; sxx += T[i] * T[i]; sxy += T[i] * F[i]; } const b = (y * sxy - sx * sy) / (y * sxx - sx * sx), a = (sy - b * sx) / y, Z = F.map((f, i) => f - (a + b * T[i])), sd = Math.sqrt(Z.slice(0, y).reduce((q, v) => q + v * v, 0) / y); let al = -1; for (let i = y; i < N; i++) { let m = 0; for (let j = i - 13; j <= i; j++) m += Z[j]; if (m / 14 < -4 * sd / Math.sqrt(14)) { al = i; break; } }
      const g = svg(480, 220, { 'data-fit': 1, 'aria-label': t('aria') }), X = i => 46 + i * .58, on = z === 'hiku', Y = on ? v => 100 - v * 130 : v => 190 - (v - 3.6) * 110; let dd = '';
      if (z === 'kion') { const XT = c => 60 + (c + 8) * 9; for (const c of [0, 10, 20, 30]) g.append(txt(XT(c), 210, t('do', { n: c }), 'm s')); for (let i = 0; i < N; i += 3) g.append(s('circle', { cx: XT(T[i]), cy: Y(F[i]), r: 2.5, class: i >= S0 && d ? 'fr' : 'fb' })); g.append(line(XT(-4), Y(a + b * -4), XT(32), Y(a + b * 32), 'lna', { 'stroke-width': 2 }), txt(470, 200, t('ondo'), 'e s')); }
      else { for (let i = 0; i < N; i += 3) dd += (i ? 'L' : 'M') + X(i).toFixed(1) + ',' + Y(on ? Z[i] : F[i]).toFixed(1); g.append(path(dd, 'lnb', { 'stroke-width': 1.5 }), txt(46, 210, t('ichi'), 's'), txt(X(365), 210, t('ni'), 'm s')); if (on) g.append(line(46, 100, 470, 100, 'ln dash')); if (on && al >= 0) g.append(line(X(al), 24, X(al), 196, 'lnr', { 'stroke-width': 2 }), txt(X(al) - 5, 34, t('keiho'), 'e s r')); }
      g.append(txt(46, 14, t(on ? 'tate2' : 'tate'), 's')); if (!on) for (const v of [4, 4.5, 5]) g.append(txt(40, Y(v) + 4, v.toFixed(1), 'e s'));
      if (u) saw[z] = d; view.replaceChildren(g, h('div', { class: 'reads' }, read(t('kikan'), !on ? '-' : al >= S0 ? t('nichi', { n: al - S0 }) : t('nasi')), read(t('haba'), t('pc', { n: Math.round((Math.max(...F.slice(0, y)) - Math.min(...F.slice(0, y))) / 4.5 * 100) }))), h('p', { class: 'msg' }, t(z === 'toki' ? (d >= 8 ? 's_kana' : d ? 's_kakure' : 's0') : z === 'kion' ? 's_sen' : al >= S0 ? 's_mie' : d ? 's_chiisai' : 's_nani')));
      if (u && d === 5 && saw.toki === 5 && z === 'hiku' && al >= S0) api.done(0); if (u && d > 0 && d <= 2 && z === 'hiku') api.done(1);
    }
    el.append(slider(t('itami'), 0, 12, 1, d, v => t('pc', { n: v }), v => { u = true; d = v; draw(); }).el, pick([['toki', t('toki')], ['kion', t('kion')], ['hiku', t('hiku')]], z, v => { u = true; z = v; draw(); }).el, view); draw();
  });

  /* 3. ひびを、さがす */
  window.CS.add('brcrack', (el, t, api) => {
    const R = rng(41), W = 60, H = 40, I = new Float32Array(W * H), C = new Uint8Array(W * H); for (let i = 0; i < W * H; i++) I[i] = .72 + gauss(R) * .045; const blob = (x, y, rx, ry, k) => { for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const q = ((i - x) / rx) ** 2 + ((j - y) / ry) ** 2; if (q < 1) I[j * W + i] -= k * (1 - q * .5); } }; blob(46, 9, 8, 5, .38); blob(9, 32, 6, 5, .33); for (let i = 0; i < 9; i++) blob(4 + R() * 52, 4 + R() * 32, 1.4, 1.3, .4); let y = 8; for (let x = 6; x < 54; x++) { const yy = Math.round(y); for (const o of (x % 7 ? [0] : [0, 1])) { const i = (yy + o) * W + x; I[i] = Math.min(I[i], .36 + gauss(R) * .06); C[i] = 1; } y += .42 + gauss(R) * .55; y = Math.max(3, Math.min(H - 4, y)); }
    let th = 0, z = 'zen', u = false; const view = h('div'), tot = C.reduce((a, b) => a + b);
    function draw() {
      const M = new Uint8Array(W * H); for (let i = 0; i < M.length; i++) M[i] = I[i] < th / 100 ? 1 : 0; if (z === 'hoso') { const S = new Uint8Array(W * H); for (let i = 0; i < M.length; i++) if (M[i] && !S[i]) { const q = [i]; S[i] = 1; let x0 = W, x1 = 0, y0 = H, y1 = 0; for (let n = 0; n < q.length; n++) { const x = q[n] % W, y = Math.floor(q[n] / W); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const X = x + a, Y = y + b, j = Y * W + X; if (X >= 0 && Y >= 0 && X < W && Y < H && M[j] && !S[j]) { S[j] = 1; q.push(j); } } } const L = Math.max(x1 - x0, y1 - y0) + 1; if (L < 6 || q.length / L > 2.2) q.forEach(j => M[j] = 0); } }
      const g = svg(480, 320, { 'data-fit': 1, 'aria-label': t('aria'), 'shape-rendering': 'crispEdges' }); let hit = 0, bad = 0; for (let i = 0; i < W * H; i++) { const x = i % W * 8, yy = Math.floor(i / W) * 8, v = Math.round(Math.max(0, Math.min(1, I[i])) * 255); g.append(s('rect', { x, y: yy, width: 8, height: 8, style: `fill:rgb(${v},${v},${v})` })); if (M[i]) { C[i] ? hit++ : bad++; g.append(s('rect', { x, y: yy, width: 8, height: 8, class: C[i] ? 'fa' : 'fb', opacity: .85 })); } }
      const re = hit / tot; view.replaceChildren(g, h('div', { class: 'reads' }, read(t('mitsuke'), t('pc', { n: Math.round(re * 100) })), read(t('gokai'), t('ko', { n: bad }))), h('p', { class: 'msg' }, t(re < .8 && bad > 60 ? 's_futo' : re < .1 ? 's0' : re < .8 ? 's_tarinai' : bad <= 25 ? 's_ok' : z === 'zen' ? 's_shimi' : 's_futo')));
      if (u && z === 'zen' && re >= .8) api.done(0); if (u && re >= .8 && bad <= 25) api.done(1);
    }
    el.append(slider(t('kurasa'), 0, 80, 2, th, v => t('pc', { n: v }), v => { u = true; th = v; draw(); }).el, pick([['zen', t('zen')], ['hoso', t('hoso')]], z, v => { u = true; z = v; draw(); }).el, view); draw();
  });
})();
