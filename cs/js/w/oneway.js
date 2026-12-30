/* 講座「難しさを、味方にする：一方通行の計算」 */
(() => {
  const { add, h, s, svg, txt, line, slider, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x), nf = n => n.toLocaleString('en-US');
  /* SHA-256（標準のとおり）。文字列 → 16進数の先頭16けた */
  const K = [], H0 = []; { const pr = []; for (let n = 2; pr.length < 64; n++) if (pr.every(p => n % p)) pr.push(n); const fr = x => Math.floor((x - Math.floor(x)) * 2 ** 32) >>> 0; pr.forEach((p, i) => { K.push(fr(Math.cbrt(p))); if (i < 8) H0.push(fr(Math.sqrt(p))); }); }
  const sha = str => {
    const m = new TextEncoder().encode(str), L = ((m.length + 8) >> 6) + 1, w = new Uint32Array(L * 16), rr = (v, k) => (v >>> k) | (v << (32 - k)); m.forEach((b, i) => { w[i >> 2] |= b << (24 - (i % 4) * 8); }); w[m.length >> 2] |= 0x80 << (24 - (m.length % 4) * 8); w[L * 16 - 1] = m.length * 8; let H = H0.slice();
    for (let b = 0; b < L; b++) { const W = new Uint32Array(64); for (let i = 0; i < 64; i++) W[i] = i < 16 ? w[b * 16 + i] : W[i - 16] + (rr(W[i - 15], 7) ^ rr(W[i - 15], 18) ^ (W[i - 15] >>> 3)) + W[i - 7] + (rr(W[i - 2], 17) ^ rr(W[i - 2], 19) ^ (W[i - 2] >>> 10)); let [a, q, c, d, e, f, g, z] = H; for (let i = 0; i < 64; i++) { const t1 = (z + (rr(e, 6) ^ rr(e, 11) ^ rr(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + W[i]) >>> 0, t2 = ((rr(a, 2) ^ rr(a, 13) ^ rr(a, 22)) + ((a & q) ^ (a & c) ^ (q & c))) >>> 0; z = g; g = f; f = e; e = (d + t1) >>> 0; d = c; c = q; q = a; a = (t1 + t2) >>> 0; } H = [a, q, c, d, e, f, g, z].map((v, i) => (v + H[i]) >>> 0); }
    return H.map(v => v.toString(16).padStart(8, '0')).join('').slice(0, 16);
  };

  add('factorrace', (el, t, api) => {
    let d = 2, P = [53, 89], jv = 0; const view = h('div'), isP = n => { if (n % 2 === 0) return n === 2; for (let i = 3; i * i <= n; i += 2) if (n % i === 0) return false; return n > 1; }, one = () => { const lo = 10 ** (d - 1); let x = Math.floor(lo * (2 + Math.random() * 7.9)) | 1; while (!isP(x)) x += 2; return x < lo * 10 ? x : lo === 1 ? 7 : one(); }, make = () => { let a = one(), b = one(), g = 0; while (b === a && g++ < 50) b = one(); P = [a, b]; jv = 0; };
    const sl = slider(t('d'), 1, 7, 1, d, v => t('ko', { n: v }), v => { d = +v; make(); draw(1); });
    el.append(sl.el, h('div', { class: 'row' }, btn(t('jev'), () => { d = 5; sl.set(5); P = [89681, 96079]; jv = 1; draw(1); }, 'primary'), btn(t('again'), () => { make(); draw(1); })), view);
    function draw(u) {
      const N = P[0] * P[1]; let q = 2, c = 1; if (N % 2) { q = 3; c = 2; while (N % q) { q += 2; c++; } } const m = d * d, r = c / m, g = svg(480, 112, { 'aria-label': t('aria') }), W = v => 12 + Math.log10(Math.max(1, v)) / 7 * 440;
      for (let k = 0; k <= 7; k++) g.append(line(12 + k * 440 / 7, 6, 12 + k * 440 / 7, 92, 'lns'), txt(12 + k * 440 / 7, 108, ['1', '10', '100', '1000', t('u4'), t('u5'), t('u6'), t('u7')][k], (k === 7 ? 'e' : k ? 'm' : '') + ' s')); [[m, '--ok', 12], [c, '--ng', 50]].forEach(([v, k, y]) => g.append(s('rect', { x: 12, y, width: Math.max(4, W(v) - 12), height: 28, rx: 4, style: `fill:var(${k})` })));
      view.replaceChildren(h('div', { class: 'read' }, rd(t('prod'), nf(N)), rd(t('go'), t('kai', { n: nf(m) }), 'ok'), rd(t('back'), t('kai', { n: nf(c) }), r > 100 ? 'ng' : '')), g, h('p', { class: 'mono', style: 'font-weight:700' }, `${t('fac')}：${nf(q)} × ${nf(N / q)}`), msg(jv ? t('j') : t('ratio', { n: r < 10 ? r.toFixed(1) : nf(Math.round(r)) }))); if (!u) return; if (jv) api.done(0); if (r > 1e4) api.done(1);
    }
    draw();
  });

  add('phonejanken', (el, t, api) => {
    let m = 0, ch = 0, hand, salt, tag, tab, me, knew; const view = h('div'), HN = i => t('h' + i), S = i => m === 2 ? HN(i) + '/' + salt : HN(i), fresh = () => { hand = Math.floor(Math.random() * 3); salt = Array.from({ length: 8 }, () => '0123456789abcdef'[Math.floor(Math.random() * 16)]).join(''); tag = m ? sha(S(hand)) : HN(hand); tab = false; me = null; knew = false; };
    /* 0 グー、1 チョキ、2 パー。(相手 − 自分 + 3) % 3 が 1 なら自分の勝ち */
    const res = (a, b) => a === b ? 'draw' : (b - a + 3) % 3 === 1 ? 'win' : 'lose';
    fresh(); el.append(row(t('m'), pick([0, 1, 2].map(i => [i, t('m' + i)]), m, v => { m = +v; fresh(); draw(); }).el), row(t('a'), pick([0, 1].map(i => [i, t('a' + i)]), ch, v => { ch = +v; fresh(); draw(); }).el), view);
    const code = x => h('b', { class: 'mono', style: 'font-size:16px;overflow-wrap:anywhere' }, x);
    function draw() {
      const V = [h('p', {}, t('got') + '：', code(tag))]; if (m) V.push(h('div', { class: 'row' }, btn(t('calc'), () => { tab = true; draw(); }, 'sm')));
      if (tab) V.push(h('table', { class: 't', style: 'min-width:0' }, ...[0, 1, 2].map(i => { const x = sha(HN(i)), eq = x === tag; return h('tr', { style: eq ? 'background:var(--accsoft)' : '' }, h('td', { style: 'white-space:nowrap' }, HN(i)), h('td', { class: 'mono' }, eq ? h('b', {}, x) : x)); })));
      V.push(row(t('mine'), ...[0, 1, 2].map(i => { const b = btn(HN(i), () => { knew = tab && m === 1; me = i; draw(); }, me === i ? 'on' : ''); b.disabled = me !== null; return b; })));
      let M = m === 0 ? 's0' : m === 1 ? (tab ? 's1b' : 's1') : tab ? 's2' : 's1x'; if (me !== null) {
        const cheat = ch && res(me, hand) !== 'lose', said = cheat ? (me + 2) % 3 : hand, R = res(me, said), z = m ? sha(S(said)) : null, ok = !m || z === tag; V.push(h('p', {}, t('open') + '：', code(S(said)), '　', h('b', { class: R === 'win' ? 'ok' : R === 'lose' ? 'ng' : '' }, t(R)))); if (m) V.push(h('p', {}, t('check') + '：', code(z), h('br'), h('b', { class: ok ? 'ok' : 'ng' }, t(ok ? 'same' : 'diff')))); V.push(h('div', { class: 'row' }, btn(t('again'), () => { fresh(); draw(); }, 'primary')));
        M = !m ? 'r2' : ok ? 'r0' : 'r1'; if (m === 1 && knew && res(me, hand) === 'win') api.done(0); if (m === 2 && !ok) api.done(1);
      }
      view.replaceChildren(...V, msg(t(M)));
    }
    draw();
  });

  add('zkcolor', (el, t, api) => {
    const N = 8, E = [], C = ['--acc', '--blue', '--ok'], XY = Array.from({ length: N }, (_, i) => [36 + i * 58.2, i % 2 ? 190 : 50]); for (let i = 0; i < N; i++) for (const j of [1, 2]) if (i + j < N) E.push([i, i + j]);
    let w = 0, base, cov, open, n, bad, L, know; const view = h('div'), reset = () => { const k = 1 + Math.floor(Math.random() * (N - 2)); base = Array.from({ length: N }, (_, i) => (w === 1 && i > k ? i - 1 : i) % 3); n = 0; bad = false; open = null; L = {}; know = {}; cov = base; };
    const ask = e => { if (bad) return; const p = [0, 1, 2]; if (w !== 2) for (let i = 2; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; } cov = base.map(c => p[c]); open = e; n++; const [a, b] = E[e]; if (cov[a] === cov[b]) bad = true; else { const k = cov[a] + '' + cov[b]; L[k] = (L[k] || 0) + 1; } if (w === 2) { know[a] = cov[a]; know[b] = cov[b]; } };
    reset(); el.append(row(t('w'), pick([0, 1, 2].map(i => [i, t('w' + i)]), w, v => { w = +v; reset(); draw(); }).el), view);
    function draw() {
      const g = svg(480, 240, { 'aria-label': t('aria') }), all = Object.keys(know).length === N, pr = (12 / 13) ** n; E.forEach(([a, b], i) => { const [x, y] = XY[a], [p, q] = XY[b], on = open === i, go = () => { ask(i); draw(); }; g.append(line(x, y, p, q, 'ln' + (on ? (bad ? ' lnr' : ' lna') : '')), s('line', { x1: x, y1: y, x2: p, y2: q, style: 'stroke:transparent;stroke-width:26;cursor:pointer', 'data-hit': 1, role: 'button', tabindex: 0, 'aria-label': t('e', { n: i + 1 }), onclick: go, onkeydown: k => { if (k.key === 'Enter' || k.key === ' ') { k.preventDefault(); go(); } } })); });
      XY.forEach(([x, y], i) => { const o = open !== null && E[open].includes(i), kn = know[i] !== undefined; g.append(s('circle', { cx: x, cy: y, r: 21, style: o ? `fill:var(${C[cov[i]]});stroke:var(--ink);stroke-width:3;pointer-events:none` : `fill:${kn ? `color-mix(in srgb,var(${C[know[i]]}) 45%,var(--card))` : 'var(--card)'};stroke:var(--line);stroke-width:2;pointer-events:none` })); if (!o && !kn) g.append(txt(x, y + 6, '？', 'm b', { style: 'pointer-events:none' })); });
      const b1 = btn(t('one'), () => { ask(Math.floor(Math.random() * 13)); draw(); }, 'primary'), b2 = btn(t('ten'), () => { for (let i = 0; i < 10 && !bad; i++) ask(Math.floor(Math.random() * 13)); draw(); }); b1.disabled = b2.disabled = bad;
      const dot = c => h('i', { style: `display:inline-block;width:14px;height:14px;border-radius:50%;background:var(${C[c]});vertical-align:-2px` }), lg = h('div', { style: 'display:grid;grid-template-columns:repeat(6,1fr);gap:4px;text-align:center' }, ...[[0, 1], [0, 2], [1, 0], [1, 2], [2, 0], [2, 1]].map(([a, b]) => h('div', {}, dot(a), ' ', dot(b), h('br'), h('b', { class: 'mono' }, String(L[a + '' + b] || 0)))));
      view.replaceChildren(g, h('div', { class: 'row' }, b1, b2, btn(t('again'), () => { reset(); draw(); }, 'sm')), h('div', { class: 'read' }, rd(t('n'), t('kai', { n })), rd(t('p'), bad ? '—' : (pr * 100).toFixed(pr < .1 ? 1 : 0) + '%', pr < .01 ? 'ok' : '')), h('p', { class: 'lbl' }, t('log')), lg, msg(t(!n ? 's0' : bad ? 's2' : all ? 's5' : w === 2 ? 's4' : pr < .01 ? 's3' : 's1')));
      if (bad) api.done(0); if (w === 0 && pr < .01) api.done(1); if (all) api.done(2);
    }
    draw();
  });
})();
