/* 技術の紹介「落とし物タグ」 */
(() => {
  const { add, h, s, svg, txt, line, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = (m, c) => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, c ? h('b', { class: c }, m) : m);

  add('crowdfind', (el, t, api) => {
    /* 町を歩く人。タグの近く（届く範囲）を通ると、場所が送られる */
    const NS = [2, 5, 10, 30, 100]; let k = 1, run = null, sd = 1; const W = 460, Hh = 170, view = h('div'); el.append(slider(t('n'), 0, 4, 1, k, v => t('per', { n: NS[v] }), v => { k = +v; run = null; draw(); }).el, h('div', { class: 'row' }, btn(t('go'), () => { run = sim(NS[k], sd++); draw(1); }, 'primary')), view);
    function sim(n, seed) { const r = rng(seed * 131), tag = [70 + r() * 330, 40 + r() * 100], A = [...Array(n)].map(() => { const p = [r() * W, r() * Hh]; return { p, d: [r() * W, r() * Hh], path: [[...p]] }; }), hits = []; for (let m = 1; m <= 180; m++) for (const a of A) { const dx = a.d[0] - a.p[0], dy = a.d[1] - a.p[1], L = Math.hypot(dx, dy); if (L < 6) a.d = [r() * W, r() * Hh]; else { a.p[0] += dx / L * 5; a.p[1] += dy / L * 5; } if (m % 3 === 0 && m <= 90) a.path.push([...a.p]); if (Math.hypot(a.p[0] - tag[0], a.p[1] - tag[1]) < 12) { if (!a.in) { hits.push([m, a.p[0], a.p[1]]); a.in = 1; } } else a.in = 0; } return { tag, A, hits }; }
    function draw(u) {
      const g = svg(480, 190, { 'data-fit': 1, 'aria-label': t('aria', { n: run ? run.hits.length : 0 }) }); g.append(s('rect', { x: 6, y: 6, width: 468, height: 178, rx: 8, class: 'bx' })); if (run) { run.A.slice(0, 40).forEach(a => g.append(s('path', { d: 'M' + a.path.map(q => `${(q[0] + 10).toFixed(0)} ${(q[1] + 10).toFixed(0)}`).join('L'), class: 'ln', style: 'fill:none;opacity:.22;stroke-width:1.2' }))); g.append(s('circle', { cx: run.tag[0] + 10, cy: run.tag[1] + 10, r: 12, class: 'ln lna', style: 'fill:none;stroke-dasharray:3 3' })); run.hits.forEach(q => g.append(s('circle', { cx: q[1] + 10, cy: q[2] + 10, r: 4, class: 'fg' }))); g.append(s('circle', { cx: run.tag[0] + 10, cy: run.tag[1] + 10, r: 5, class: 'fa' })); }
      const f = run && run.hits.length ? run.hits[0][0] : null; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('hit'), run ? t('kai', { n: run.hits.length }) : '—', run && !run.hits.length ? 'ng' : ''), rd(t('first'), run ? f ? t('fun', { n: f }) : t('nai') : '—', f ? 'ok' : '')), msg(t(!run ? 's0' : !f ? 's1' : NS[k] >= 30 ? 's3' : 's2'), run ? f ? 'ok' : 'ng' : '')); if (!u) return; if (NS[k] <= 5) api.done(0); if (NS[k] >= 100 && f && f <= 20) api.done(1);
    }
    draw();
  });

  const hx = (n, r) => [...Array(n)].map(() => '0123456789abcdef'[Math.floor(r() * 16)]).join('');
  add('rollname', (el, t, api) => {
    /* 駅の受信機3つが聞いた名前。固定／15分ごと */
    let roll = false, own = false; const view = h('div'), bx = h('div', { class: 'row' }); el.append(h('div', { class: 'row' }, pick([['0', t('m0')], ['1', t('m1')]], '0', v => { roll = v === '1'; draw(1); }).el), bx, view); const PL = [t('p0'), t('p1'), t('p2'), t('p3')], TM = ['8:05', '8:40', '12:10', '18:30'], me = 1;
    function draw(u) {
      bx.replaceChildren((() => { const b = btn(t('own'), () => { own = !own; draw(1); bx.firstChild.focus(); }, own ? 'on' : ''); b.setAttribute('aria-pressed', String(own)); return b; })()); const rows = PL.flatMap((p, i) => { const r = rng(50 + i * 7), L = [0, 1, 2].map(k => ({ i, k, id: hx(8, rng(900 + k * 77 + (roll || k !== me ? i * 13 : 0))) })); return L.sort((a, b) => a.id < b.id ? -1 : 1); }), g = svg(480, 196, { 'data-fit': 1, 'aria-label': t('aria') }); PL.forEach((p, i) => { const x = 6 + i * 119; g.append(txt(x + 55, 16, p, 'm s b'), txt(x + 55, 32, TM[i], 'm s')); rows.filter(q => q.i === i).forEach((q, j) => { const y = 42 + j * 40, mine = own && q.k === me, link = !roll && q.k === me; g.append(s('rect', { x, y, width: 110, height: 32, rx: 6, class: link || mine ? 'bxa' : 'bx' }), txt(x + 55, y + 21, q.id, 'm mono s')); }); }); if (!roll || own) g.append(txt(240, 186, t(own ? 'mine' : 'same'), 'm s'));
      view.replaceChildren(g, msg(t(!roll ? 's0' : own ? 's2' : 's1'), !roll ? 'ng' : 'ok')); if (!u) return; if (roll && !own) api.done(0); if (roll && own) api.done(1);
    }
    draw();
  });

  add('stalkalert', (el, t, api) => {
    /* 持ち主とはなれたタグ。名前を変える間かく R 分。いっしょに動いた人は D 分続けて同じ名前を見たら気づく */
    const RS = [15, 60, 240, 1440]; let r = 0, d = 60; const view = h('div'); el.append(slider(t('r'), 0, 3, 1, r, v => t('r' + v), v => { r = +v; draw(1); }).el, slider(t('d'), 15, 480, 15, d, v => v < 60 ? t('fun', { n: v }) : t('jikan', { n: (v / 60).toFixed(v % 60 ? 2 : 0) }), v => { d = +v; draw(1); }).el, view);
    function draw(u) {
      const R = RS[r], find = R >= d, false_ = d <= 45 ? 'many' : d <= 120 ? 'some' : 'few', g = svg(480, 120, { 'data-fit': 1, 'aria-label': t('aria') }), X = m => 14 + m / 960 * 452; const cls = ['bxb', 'bxg', 'bxa', 'bx']; for (let m = 0, i = 0; m < 960; m += R, i++) g.append(s('rect', { x: X(m), y: 26, width: Math.max(1, X(Math.min(960, m + R)) - X(m) - 1), height: 30, class: cls[i % 4] })); g.append(txt(14, 16, t('nm'), 's'), s('rect', { x: X(0), y: 66, width: X(d) - X(0), height: 14, rx: 4, class: find ? 'fg' : 'fr' }), txt(X(d) + 8, 78, t('nd'), 's')); [0, 4, 8, 12, 16].forEach(q => g.append(txt(X(q * 60) + (q ? -4 : 0), 106, t('jikan', { n: q }), (q ? 'e' : '') + ' s')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('fd'), t(find ? 'yes' : 'no'), find ? 'ok' : 'ng'), rd(t('fa'), t(false_), false_ === 'many' ? 'ng' : ''), rd(t('pv'), t(R <= 60 ? 'pv2' : R <= 240 ? 'pv1' : 'pv0'))), msg(t(!find ? 's0' : false_ === 'many' ? 's1' : 's2'), find && false_ !== 'many' ? 'ok' : 'ng')); if (!u) return; if (!find) api.done(0); if (find && false_ !== 'many') api.done(1);
    }
    draw();
  });
})();
