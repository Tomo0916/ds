/* 講座：どうやるか、何がほしいか */
(() => {
  const { h, s, svg, txt, line, btn, slider, pick, rng } = window.CS;
  const read = (a, b) => h('div', { class: 'read' }, h('span', {}, a), h('b', {}, b));

  /* 1. 手順で書く、ほしい物で書く */
  window.CS.add('dctwo', (el, t, api) => {
    const P = [['p0', 17, 62], ['p1', 22, 88], ['p2', 19, 71], ['p3', 25, 54], ['p4', 20, 93], ['p5', 18, 80]]; let q = 0, k = 0; const view = h('div'), seen = new Set();
    const HOW = [['how0', 'how1', 'how2', 'how3', 'how4'], ['how0', 'how1b', 'how2', 'how3', 'how4'], ['how0', 'how1', 'how2', 'how3', 'how4', 'how5c', 'how6c', 'how7c']], WHAT = [['w0', 'w1', 'w2'], ['w0', 'w1', 'w2b'], ['w0', 'w1', 'w2', 'w3c']], NEW = [[], ['how1b', 'w2b'], ['how5c', 'how6c', 'how7c', 'w3c']];
    function trace() { const out = [], tr = [['how0', null, []]]; for (let i = 0; i < 6; i++) { const ok = q === 1 ? P[i][2] >= 80 : P[i][1] >= 20; tr.push([q === 1 ? 'how1b' : 'how1', i, [...out]]); if (ok) { out.push(i); tr.push(['how2', i, [...out]]); } tr.push(['how3', i, [...out]]); } if (q === 2) { for (let a = 0; a < out.length; a++) for (let b = a + 1; b < out.length; b++) { const sw = P[out[b]][2] > P[out[a]][2]; tr.push(['how6c', null, [...out]]); if (sw) { [out[a], out[b]] = [out[b], out[a]]; tr.push(['how7c', null, [...out]]); } } } tr.push(['how4', null, [...out]]); return tr; }
    function draw(u) {
      const tr = trace(); k = Math.min(k, tr.length - 1); const [ln, cur, out] = tr[k], end = k === tr.length - 1; const code = (L, on) => h('div', { style: 'font-family:var(--mono,monospace);font-size:.86rem;line-height:1.75;border:1px solid var(--rule,#8886);border-radius:8px;padding:10px 12px;overflow-x:auto;white-space:pre' }, ...L.map(x => h('div', { style: (on === x ? 'background:#ff5a0040;' : '') + (NEW[q].includes(x) ? 'font-weight:700;text-decoration:underline;text-underline-offset:4px' : '') }, t(x))));
      view.replaceChildren(h('div', { style: 'display:flex;flex-wrap:wrap;gap:6px;margin:10px 0' }, ...P.map((p, i) => h('span', { style: `border:1px solid var(--rule,#8886);border-radius:6px;padding:4px 8px;font-size:.84rem;${cur === i ? 'outline:3px solid #ff5a00;' : ''}` }, t('hito', { a: t(p[0]), b: p[1], c: p[2] })))), h('p', { class: 's' }, t('douyaru')), code(HOW[q], ln), h('p', { class: 's' }, t('nani')), code(WHAT[q], null), h('div', { class: 'reads' }, read(t('kekka'), out.length ? out.map(i => t(P[i][0])).join('、') : '-'), read(t('susumi'), `${k + 1}/${tr.length}`)), h('p', { class: 'msg' }, !end ? t('s0') : q === 0 ? t('s_end') : q === 1 ? t('s_one') : t('s_three')));
      if (u && end) { seen.add(q); api.done(0); if (seen.size === 3) api.done(1); }
    }
    el.append(pick([['0', t('q0')], ['1', t('q1')], ['2', t('q2')]], '0', v => { q = +v; k = 0; draw(); }).el, view, h('div', { class: 'row' }, btn(t('hitotsu'), () => { k++; draw(1); }, 'main'), btn(t('saigo'), () => { k = 999; draw(1); }), btn(t('hajime'), () => { k = 0; draw(); }))); draw();
  });

  /* 2. 言わないから、選べる */
  window.CS.add('dcplan', (el, t, api) => {
    const N = [100, 1000, 1e4, 1e5, 1e6], PC = [.0001, .01, .1, 1, 5, 20, 100]; let n = 3, p = 2, win = [0, 0]; const view = h('div');
    function draw(u) {
      const rows = N[n], hit = Math.max(1, rows * PC[p] / 100), scan = Math.ceil(rows / 100), idx = Math.ceil(Math.log(rows) / Math.log(200)) + hit, best = scan <= idx ? 0 : 1; const v = svg(480, 150, { 'aria-label': t('aria'), 'data-fit': 1 }), W = q => 8 + Math.log10(Math.max(1, q)) / 6 * 290;
      [[t('zenbu'), scan], [t('sakuin'), idx]].forEach(([a, c], i) => { const y = 16 + i * 62; v.append(txt(16, y + 8, a, 's' + (i === best ? ' b' : '')), s('rect', { x: 16, y: y + 16, width: W(c), height: 26, rx: 4, class: i === best ? 'fg' : 'fs' }), txt(24 + W(c), y + 34, t('kai', { n: Math.round(c).toLocaleString('en-US') }), i === best ? 'b' : '')); }); v.append(txt(470, 144, t('meyasu'), 'e s'));
      if (u) win[best] = 1; const r = Math.max(scan, idx) / Math.min(scan, idx);
      view.replaceChildren(v, h('div', { class: 'reads' }, read(t('erabu'), best ? t('sakuin') : t('zenbu')), read(t('chigai'), t('bai', { n: r < 10 ? r.toFixed(1) : Math.round(r).toLocaleString('en-US') }))), h('p', { class: 'msg' }, best ? t('s_idx') : t('s_scan')));
      if (u) { if (win[0] && win[1]) api.done(0); if (best && r >= 1000) api.done(1); }
    }
    el.append(slider(t('gyo'), 0, 4, 1, n, v => t('ken', { n: N[v].toLocaleString('en-US') }), v => { n = v; draw(1); }).el, slider(t('atari'), 0, 6, 1, p, v => PC[v] + '%', v => { p = v; draw(1); }).el, view); draw();
  });

  /* 3. あるべき姿に、近づけ続ける */
  window.CS.add('dcloop', (el, t, api) => {
    let m = 'tejun', want, real, log, brk = 0, sum = 0, nid = 0; const view = h('div'), R = rng(41);
    function reset() { want = 3; real = []; log = []; nid = 0; draw(); }
    const add = k => { for (let i = 0; i < k; i++) real.push({ id: ++nid, ok: true }); };
    function run() {
      if (m === 'tejun') { add(3); log.unshift(t('l_add', { n: 3 })); } else { const dead = real.filter(q => !q.ok).length; real = real.filter(q => q.ok); const d = want - real.length; if (d > 0) add(d); if (d < 0) real.splice(d); log.unshift(!dead && !d ? t('l_none') : [dead ? t('l_del', { n: dead }) : '', d > 0 ? t('l_add', { n: d }) : d < 0 ? t('l_cut', { n: -d }) : ''].filter(Boolean).join('、')); }
      const good = real.filter(q => q.ok).length; if (m === 'tejun' && good > want) api.done(0); if (m === 'sugata' && good === want && !real.some(q => !q.ok)) { if (brk >= 2) sum = 1; if (sum) api.done(1); }
      draw();
    }
    function hit() { const L = real.filter(q => q.ok); if (L.length) { L[Math.floor(R() * L.length)].ok = false; brk++; } draw(); }
    function draw() {
      const v = svg(480, 96, { 'aria-label': t('aria'), 'data-fit': 1 }); real.slice(0, 11).forEach((q, i) => { const x = 12 + i * 42; v.append(s('rect', { x, y: 20, width: 36, height: 54, rx: 5, class: q.ok ? 'fg' : 'fr', opacity: q.ok ? .85 : .5 }), txt(x + 18, 52, q.ok ? '○' : '×', 'm b')); }); if (!real.length) v.append(txt(240, 52, t('kara'), 'm s'));
      const good = real.filter(q => q.ok).length, bad = real.length - good;
      view.replaceChildren(v, h('div', { class: 'reads' }, read(t('hoshii'), t('dai', { n: want })), read(t('ugoku'), t('dai', { n: good }))), h('p', { class: 'msg' }, good === want && !bad ? t('s_ok') : good > want ? t('s_over') : t('s_less')), h('p', { class: 's' }, log.length ? t('kiroku') + log.slice(0, 3).join(' ／ ') : ''));
    }
    el.append(pick([['tejun', t('tejun')], ['sugata', t('sugata')]], 'tejun', v => { m = v; brk = 0; sum = 0; reset(); }).el, slider(t('hoshii'), 1, 8, 1, 3, v => t('dai', { n: v }), v => { want = v; draw(); }).el, view, h('div', { class: 'row' }, btn(t('jikkou'), run, 'main'), btn(t('kowasu'), hit), btn(t('hajime'), reset))); reset();
  });
})();
