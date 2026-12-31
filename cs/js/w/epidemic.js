/* 感染の広がり：ますの中の広がり、3つのグループの式、報告のおくれ、うつす人のかたより */
(() => {
  const { h, s, svg, txt, box, line, path, btn, slider, pick, rng } = window.CS;
  const read = (l, v) => h('span', { class: 'read' }, l, h('b', { class: 'mono' }, v));

  /* 1. 免疫のある人の割合と、広がり */
  window.CS.add('sirgrid', (el, t, api) => {
    const W = 36, H = 22, N = W * H, R0 = 4; let p = 0, day = 0, st, R, hist = []; const view = h('div'), ends = new Set();
    const init = () => { R = rng(31 + p); st = new Uint8Array(N); for (let i = 0; i < N; i++) if (R() * 100 < p) st[i] = 3; const q = [N / 2 + W / 2, N / 2 + 6, N / 2 + W + 27]; q.forEach(i => { st[i | 0] = 1; }); day = 0; hist = [3]; };
    const step = () => { const inf = []; for (let i = 0; i < N; i++) if (st[i] === 1) inf.push(i); inf.forEach(i => { for (let k = 0; k < R0; k++) { const x = i % W, y = i / W | 0; let j; if (R() < .55) { const a = x + Math.floor(R() * 5) - 2, b = y + Math.floor(R() * 5) - 2; if (a < 0 || b < 0 || a >= W || b >= H) continue; j = b * W + a; } else j = Math.floor(R() * N); if (st[j] === 0) st[j] = 4; } st[i] = 2; }); let n = 0; for (let i = 0; i < N; i++) if (st[i] === 4) { st[i] = 1; n++; } hist.push(n); day++; return n; };
    const count = k => st.reduce((a, x) => a + (x === k), 0);
    function draw() {
      const q = 13, v = svg(480, H * q + 12, { 'aria-label': t('aria'), 'data-fit': 1 }), C = ['fs', 'fr', 'fa', 'fb'];
      for (let i = 0; i < N; i++) v.append(s('circle', { cx: 12 + i % W * q, cy: 12 + (i / W | 0) * q, r: st[i] === 1 ? 5.6 : 4.2, class: C[st[i]], opacity: st[i] === 0 ? .55 : 1 }));
      const sick = count(1) + count(2), open = N - count(3), over = day > 0 && count(1) === 0;
      view.replaceChildren(v, h('div', { class: 'reads' }, read(t('sedai'), day), read(t('kan'), Math.round(sick / N * 100) + '%'), read(t('heik'), (R0 * (1 - p / 100)).toFixed(1))), h('p', { class: 'msg' }, day === 0 ? t('s0') : !over ? t('s_go') : sick < N * .06 ? t('s_stop') : t('s_wide', { n: Math.round((open - sick) / N * 100) })));
      if (over) { ends.add(p); if (sick > N * .5) api.done(0); if (sick < N * .06) api.done(1); }
    }
    init(); el.append(slider(t('men'), 0, 95, 5, p, v => v + '%', v => { p = v; init(); draw(); }).el, h('div', { class: 'row' }, btn(t('mae'), () => { if (count(1)) step(); draw(); }), btn(t('goku'), () => { let n = count(1); while (n) n = step(); draw(); }), btn(t('hajime'), () => { init(); draw(); })), view); draw();
  });

  /* 2. 式で計算する */
  window.CS.add('sircurve', (el, t, api) => {
    let r0 = 2.5, cut = 0, from = 30; const D = 200, view = h('div');
    const sim = (r0, cut, from) => { let S = .999999, I = .000001; const a = [], g = 1 / 5; for (let d = 0; d < D; d++) { a.push(I); for (let k = 0; k < 10; k++) { const b = r0 * g * (d >= from ? 1 - cut / 100 : 1), n = b * S * I * .1, m = g * I * .1; S -= n; I += n - m; } } return { a, tot: 1 - S - I, pk: Math.max(...a), at: a.indexOf(Math.max(...a)) }; };
    function draw(u) {
      const o = sim(r0, cut, from), b = sim(r0, 0, 0), v = svg(480, 214, { 'aria-label': t('aria'), 'data-fit': 1 }), X = d => 40 + d * 2.13, Y = i => 176 - i * 330;
      const pl = (a, c, f) => { let d = `M${X(0)} ${Y(0)}`; a.forEach((y, i) => { d += `L${X(i).toFixed(1)} ${Y(y).toFixed(1)}`; }); v.append(f ? s('path', { d: d + `L${X(D - 1)} ${Y(0)}Z`, class: c, opacity: .55 }) : path(d, c)); };
      for (const y of [.1, .3, .5]) v.append(line(40, Y(y), 466, Y(y), 'lns'), txt(36, Y(y) + 4, y * 100 + '%', 'e s')); v.append(line(40, Y(.04), 466, Y(.04), 'lnr dash'), txt(466, Y(.04) - 5, t('byo'), 'e s r'));
      pl(b.a, 'ln dash'); pl(o.a, 'fa', 1); v.append(line(40, 176, 466, 176, 'ln')); for (const d of [0, 50, 100, 150, 200]) v.append(txt(X(d), 194, t('nichi', { n: d }), 'm s')); if (cut) v.append(line(X(from), 10, X(from), 176, 'lnb dash'), txt(X(from) + 4, 22, t('taisaku'), 's'));
      view.replaceChildren(v, h('div', { class: 'reads' }, read(t('pk'), (o.pk * 100).toFixed(1) + '%'), read(t('tot'), Math.round(o.tot * 100) + '%')), h('p', { class: 'msg' }, r0 <= 1 ? t('s_none') : cut === 0 ? t('s0') : o.pk <= .04 ? t('s_flat') : from > b.at - 5 ? t('s_late') : t('s_low')));
      if (u) { if (r0 <= 1) api.done(0); if (r0 >= 2.5 && o.pk <= .04) api.done(1); }
    }
    el.append(slider(t('r0'), .5, 5, .1, r0, v => v.toFixed(1), v => { r0 = v; draw(1); }).el, slider(t('cut'), 0, 80, 5, cut, v => v + '%', v => { cut = v; draw(1); }).el, slider(t('from'), 0, 80, 5, from, v => t('nichi', { n: v }), v => { from = v; draw(1); }).el, view); draw();
  });

  /* 3. 「このごろ減ってきた」は本当か */
  window.CS.add('rtlag', (el, t, api) => {
    const T = d => Math.round(40 * Math.exp(d * .075)), F = [.08, .24, .42, .58, .71, .81, .88, .93, .96, .98, 1]; let now = 20, fix = false; const saw = new Set(), view = h('div');
    function draw(u) {
      const v = svg(480, 210, { 'aria-label': t('aria'), 'data-fit': 1 }), n0 = now - 19, mx = T(now) * 1.12, w = 21; let last = 0;
      for (let i = 0; i < 20; i++) { const d = n0 + i, f = F[Math.min(10, now - d)], tr = T(d), ob = Math.round(tr * f), x = 36 + i * w, H = q => q / mx * 160; v.append(s('rect', { x, y: 176 - H(ob), width: w - 3, height: H(ob), class: 'fb' })); if (fix && f < 1 && f > .2) { const es = ob / f; v.append(s('rect', { x, y: 176 - H(es), width: w - 3, height: H(es) - H(ob), class: 'fa', opacity: .6 })); } if (i % 5 === 4) v.append(txt(x + 9, 194, t('nichi', { n: d }), 'm s')); if (i === 17) last = ob; }
      v.append(line(32, 176, 460, 176, 'ln'));
      const pk = Math.max(...[...Array(20)].map((_, i) => Math.round(T(n0 + i) * F[Math.min(10, now - n0 - i)])));
      view.replaceChildren(v, h('div', { class: 'reads' }, read(t('top'), pk), read(t('mikka'), last)), h('p', { class: 'msg' }, fix ? t('s_fix') : t('s0')));
      if (u) { if (!fix) { saw.add(now); if (saw.size >= 3) api.done(0); } else api.done(1); }
    }
    el.append(slider(t('kyou'), 20, 45, 1, now, v => t('nichi', { n: v }), v => { now = v; draw(1); }).el, pick([[false, t('f0')], [true, t('f1')]], fix, v => { fix = v; draw(1); }).el, view); draw();
  });

  /* 4. 平均は同じ、かたよりがちがう */
  window.CS.add('superspread', (el, t, api) => {
    let m = 'e', runs = [], seed = 3; const did = new Set(), view = h('div'), R = 1.8;
    const pois = (l, Rn) => { let k = 0, p = Math.exp(-l), q = p, u = Rn(); while (u > q && k < 400) { k++; p *= l / k; q += p; } return k; };
    const gam = (k, Rn) => { let g = 0; const d = k + 1 - 1 / 3, c = 1 / Math.sqrt(9 * d); for (;;) { const x = Math.sqrt(-2 * Math.log(1 - Rn())) * Math.cos(6.2832 * Rn()), v = (1 + c * x) ** 3; if (v > 0 && Math.log(1 - Rn()) < .5 * x * x + d - d * v + d * Math.log(v)) { g = d * v; break; } } return g * Math.pow(1 - Rn(), 1 / k); };
    const kid = Rn => pois(m === 'e' ? R : R * gam(.16, Rn) / .16, Rn);
    function go() { const Rn = rng(seed++ * 97); runs = []; for (let i = 0; i < 100; i++) { let c = 1, tot = 1; for (let g = 0; g < 12 && c && tot < 200; g++) { let n = 0; for (let j = 0; j < c; j++) n += kid(Rn); c = n; tot += n; } runs.push({ tot, out: c === 0 }); } did.add(m); api.done(0); if (did.size === 2) api.done(1); draw(); }
    function draw() {
      const v = svg(480, 216, { 'aria-label': t('aria'), 'data-fit': 1 }); for (let i = 0; i < 100; i++) { const r = runs[i], x = 30 + i % 20 * 22, y = 22 + (i / 20 | 0) * 40; v.append(s('circle', { cx: x, cy: y, r: r ? Math.min(17, 2.5 + Math.sqrt(r.tot) * 1.05) : 3, class: !r ? 'fs' : r.out ? 'fb' : 'fr', opacity: r && !r.out ? .8 : 1 })); }
      const o = runs.filter(r => r.out).length;
      view.replaceChildren(v, h('div', { class: 'reads' }, read(t('kie'), runs.length ? t('kai', { n: o }) : '-'), read(t('hiro'), runs.length ? t('kai', { n: 100 - o }) : '-')), h('p', { class: 'msg' }, !runs.length ? t('s0') : m === 'e' ? t('s_e') : t('s_k')));
    }
    el.append(pick([['e', t('m_e')], ['k', t('m_k')]], m, v => { m = v; runs = []; draw(); }).el, h('div', { class: 'row' }, btn(t('go'), go)), view); draw();
  });
})();
