/* 技術の紹介「メッセージ」 */
(() => {
  const { add, h, s, svg, txt, line, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = (m, c) => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, c ? h('b', { class: c }, m) : m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x);
  /* 見た目だけの、かきまぜた文字（本物の暗号ではない） */
  const scr = (m, k) => { let z = k * 7919 + 17; return [...m].map((c, i) => { z = (z * 48271 + c.codePointAt(0) * 31 + i) % 2147483647; return 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghkmnpqrstuvwxyz23456789+/'[z % 56]; }).join(''); };

  add('whosees', (el, t, api) => {
    let m = 1, at = 1; const inp = h('input', { type: 'text', value: t('def'), maxlength: 16, 'aria-label': t('in'), style: 'width:100%;box-sizing:border-box' }), view = h('div'); inp.addEventListener('input', () => draw(1)); el.append(h('p', { class: 'lbl', style: 'margin:.2em 0' }, t('in')), inp, row(t('m'), pick([0, 1, 2].map(i => [i, t('m' + i)]), m, v => { m = +v; draw(1); }).el), view);
    function draw(u) {
      const M = inp.value || '…', open = i => i === 0 || i === 4 || m === 0 || (m === 1 && i === 2), g = svg(480, 122, { 'data-fit': 1, 'aria-label': t('aria') }); let F; for (let i = 0; i < 4; i++) g.append(line(78 + i * 95, 46, 97 + i * 95, 46, 'ln')); for (let i = 0; i < 5; i++) { const x = 4 + i * 95, G = s('g', { role: 'button', tabindex: 0, 'aria-pressed': String(at === i), 'aria-label': t('p' + i), style: 'cursor:pointer' }, s('rect', { x, y: 12, width: 92, height: 74, rx: 10, class: open(i) ? (i % 4 ? 'bxr' : 'bxg') : 'bxb', style: at === i ? 'stroke-width:4' : '' }), txt(x + 46, 42, t('p' + i), 'm s b'), txt(x + 46, 66, t(open(i) ? 'yes' : 'no'), 'm s')); const f = () => { at = i; draw(1); view.querySelectorAll('g[role=button]')[i].focus(); }; G.addEventListener('click', f); G.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } }); g.append(G); } g.append(txt(50 + at * 95, 108, '▲', 'm s'));
      view.replaceChildren(g, h('div', { style: 'border:1px solid var(--line);border-radius:10px;padding:.6em .8em;margin:.3em 0' }, h('p', { class: 'lbl', style: 'margin:0 0 .3em' }, t('see', { p: t('p' + at) })), h('p', { class: 'mono', style: 'margin:0;overflow-wrap:anywhere' }, open(at) ? M : scr(M, m * 5 + (m === 1 ? at : 0))), at === 2 || at === 0 || at === 4 ? h('p', { style: 'margin:.4em 0 0' }, t('meta', { n: [...M].length })) : ''), msg(t(at % 4 === 0 ? 's0' : open(at) ? (m ? 's2' : 's1') : at === 2 ? 's4' : 's3'), at % 4 === 0 ? '' : open(at) ? 'ng' : 'ok')); if (!u) return; if (m === 1 && at === 2) api.done(0); if (m === 2 && at === 2) api.done(1);
    }
    draw();
  });

  add('keyratchet', (el, t, api) => {
    const S = [0, 0, 1, 0, 1, 1, 0, 0, 1, 0, 1, 0], N = S.length; let m = 0, k = 5; const view = h('div'); el.append(row(t('m'), pick([0, 1, 2].map(i => [i, t('m' + i)]), 0, v => { m = +v; draw(1); }).el), slider(t('k'), 1, N, 1, k, v => t('ban', { n: v }), v => { k = +v; draw(1); }).el, view);
    function draw(u) {
      const bad = Array(N).fill(false); if (m === 0) bad.fill(true); else { let b = false; for (let j = k; j < N; j++) { if (m === 2 && S[j] === 0 && b) break; bad[j] = true; if (S[j]) b = true; } }
      const g = svg(480, 268, { 'data-fit': 1, 'aria-label': t('aria') }), w = 38.6; g.append(txt(4, 16, t('a'), 's b'), txt(4, 262, t('b'), 's b')); let hue = 0; for (let i = 0; i < N; i++) { const x = 8 + i * w, y = S[i] ? 150 : 28; if (m === 2 && i && S[i] !== S[i - 1]) hue++; g.append(line(x + 17, y + (S[i] ? 0 : 54), x + 17, S[i] ? 128 : 112, 'dash'), s('rect', { x, y, width: 34, height: 54, rx: 7, class: bad[i] ? 'bxr' : 'bxg' }), txt(x + 17, y + 23, i + 1, 'm b'), txt(x + 17, y + 43, t(bad[i] ? 'x' : 'o'), 'm s')); g.append(s('circle', { cx: x + 17, cy: 120, r: 10, class: ['fa', 'fb', 'fg'][m === 0 ? 0 : m === 1 ? 0 : hue % 3], style: m === 1 ? `opacity:${1 - i * .065}` : '' })); if (i < N - 1 && m && !(m === 2 && S[i + 1] !== S[i])) g.append(txt(x + 36, 125, '→', 'm s')); }
      const X = 8 + k * w - 2; g.append(line(X, 20, X, 228, 'lnr'), txt(Math.min(400, Math.max(80, X)), 244, t('koko'), 'm s r')); const c = bad.filter(Boolean).length, old = bad.slice(0, k).filter(Boolean).length, fu = bad.slice(k).filter(Boolean).length; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('old'), t('tu', { n: old }), old ? 'ng' : 'ok'), rd(t('fu'), t('tu', { n: fu }), fu ? 'ng' : 'ok')), msg(t('s' + m), m === 0 ? 'ng' : m === 2 ? 'ok' : '')); if (!u) return; (draw.z = draw.z || new Set()).add(m + '-' + k); if ([0, 1, 2].every(q => draw.z.has(q + '-' + k))) api.done(0); if (m === 2 && c < N - k) api.done(1);
    }
    draw();
  });

  add('safenum', (el, t, api) => {
    let sd = 1, ok = 0, ans = null, cmp = false; const view = h('div'), gen = r => Array.from({ length: 12 }, () => String(Math.floor(r() * 1e5)).padStart(5, '0')); el.append(view);
    const grid = (a, b) => h('div', { class: 'mono', style: 'display:grid;grid-template-columns:repeat(3,auto);gap:.15em .5em;justify-content:start;font-size:.95em' }, ...a.map((x, i) => h('span', { style: b && b[i] !== x ? 'color:var(--ng)' : '' }, x)));
    function draw() {
      const r = rng(sd * 577 + 3), bad = [1, 0, 1, 0, 0, 1, 1, 0][sd % 8] === 1, A = gen(r), B = bad ? gen(r) : A, box = (n, a, b) => h('div', { style: 'flex:1 1 200px;border:1px solid var(--line);border-radius:12px;padding:.6em .8em' }, h('b', {}, t(n)), h('p', { style: 'margin:.3em 0;color:var(--sub);font-size:.88em' }, t(n + 't')), cmp ? grid(a, ans === null ? null : b) : h('p', { class: 'mono', style: 'margin:0' }, '…'));
      const go = v => () => { if (ans !== null) return; ans = v; if ((v === 1) === bad) ok++; else ok = 0; if (ok >= 3) api.done(0); draw(); view.querySelector('button').focus(); };
      view.replaceChildren(h('div', { style: 'display:flex;flex-wrap:wrap;gap:.6em' }, box('a', A, B), box('b', B, A)), h('div', { class: 'row', style: 'margin-top:.6em' }, ...(ans === null ? (cmp ? [btn(t('same'), go(0)), btn(t('diff'), go(1))] : [btn(t('cmp'), () => { cmp = true; draw(); view.querySelector('button').focus(); })]) : [btn(t('next'), () => { sd++; ans = null; cmp = false; draw(); view.querySelector('button').focus(); })])), h('div', { class: 'read' }, rd(t('ren'), t('kai', { n: ok }), ok >= 3 ? 'ok' : '')), msg(t(ans === null ? (cmp ? 's1' : 's0') : bad ? 's2' : 's3'), ans === null ? '' : (ans === 1) === bad ? 'ok' : 'ng'));
    }
    draw();
  });
})();
