/* 単元「電源を入れてから、画面が出るまで」：バトンの受けわたし、署名の確認、サービスの始め方 */
(() => {
  const { add, h, s, svg, txt, box, line, arrow, btn, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v));

  add('bootchain', (el, t, api) => {
    let k = 0, was = false; const view = h('div'), nx = btn(t('next'), () => { if (k < 7) k++; if (k === 7) { api.done(0); } was = true; draw(); }, 'primary');
    el.append(h('div', { class: 'row' }, nx, btn(t('reset'), () => { if (was && k > 2) api.done(1); k = 0; draw(); }, 'sm')), view);
    function draw() {
      nx.disabled = k === 7; const S = svg(480, 330, { 'aria-label': t('aria') }), who = ['off', 'f', 'f', 'l', 'k', 'i', 's', 'u'][k], RAM = [[], [], [], ['l'], ['l', 'k', 'd'], ['k', 'd', 'i'], ['k', 'd', 'i', 's'], ['k', 'd', 'i', 's', 'u']][k], src = k >= 1 && k <= 2 ? 'rom' : k > 2 ? 'ram' : '';
      const cell = (x, y, w, key, on, dim) => { S.append(s('rect', { x, y, width: w, height: 34, rx: 7, style: `fill:var(${on ? '--acc' : '--card'});stroke:var(${on ? '--acc' : '--line'});stroke-width:2;opacity:${dim ? .45 : 1}` }), s('text', { x: x + w / 2, y: y + 22, class: 'm b s', style: on ? 'fill:#16181d' : '' }, t(key))); };
      S.append(txt(62, 24, t('cpu'), 'm b'), s('rect', { x: 4, y: 34, width: 116, height: 84, rx: 12, style: `fill:var(${k ? '--accsoft' : '--soft'});stroke:var(${k ? '--acc' : '--rule'});stroke-width:3` }), txt(62, 82, t(who), 'm b s' + (k ? '' : ' s')));
      S.append(txt(62, 176, t('rom'), 'm b'), box(2, 186, 120, 54, 'bxs', 10)); cell(8, 196, 108, 'f', k === 1 || k === 2);
      S.append(txt(236, 24, t('ram'), 'm b'), s('rect', { x: 162, y: 34, width: 148, height: 280, rx: 12, style: `fill:var(--soft);stroke:var(--rule);stroke-width:2;stroke-dasharray:${k < 2 ? '6 6' : 'none'}` })); if (!RAM.length) S.append(txt(236, 180, t(k < 2 ? k ? 'nouse' : 'empty' : 'empty'), 'm s')); RAM.forEach((q, i) => cell(170, 46 + i * 44, 132, q, q === who));
      S.append(txt(416, 24, t('disk'), 'm b'), box(354, 34, 124, 206, 'bxs', 12)); ['l', 'k', 'd', 's'].forEach((q, i) => cell(361, 46 + i * 46, 110, q, false, !k));
      if (src === 'rom') S.append(arrow(62, 160, 62, 122, 'ln lna', 'fa')); if (src === 'ram') { const y = 63 + RAM.indexOf(who) * 44; S.append(arrow(160, y, 124, Math.min(y, 100), 'ln lna', 'fa')); }
      ({ 3: [['l', 0]], 4: [['k', 1], ['d', 2]], 6: [['s', 3]] }[k] || []).forEach(([q, d]) => S.append(arrow(358, 63 + d * 46, 305, 63 + RAM.indexOf(q) * 44, 'ln lnb', 'fb')));
      view.replaceChildren(h('div', { class: 'read' }, rd(t('who'), t(who))), S, h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:5em' }, t('t' + k)));
    }
    draw();
  });

  add('verify', (el, t, api) => {
    const P = ['f', 'l', 'k', 'd']; let bad = '', chk = 1, ran = false; const view = h('div'), set = () => { ran = false; draw(); };
    el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('what')), pick([['', t('n')], ...P.map(p => [p, t(p)])], '', v => { bad = v; set(); }).el), h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('check')), pick([[1, t('on')], [0, t('off')]], 1, v => { chk = v; set(); }).el), h('div', { class: 'row' }, btn(t('go'), () => { ran = true; draw(); }, 'primary')), view);
    function draw() {
      const b = P.indexOf(bad), stop = chk && b > 0 ? b : 9, S = svg(480, 190, { 'aria-label': t('check') });
      P.forEach((p, i) => { const x = 2 + i * 125, run = ran && i < stop, fk = p === bad, st = ran && i === stop ? 'stop' : run ? fk ? 'bad' : 'fine' : ran ? 'notyet' : fk ? 'bad' : 'fine'; S.append(s('rect', { x, y: 60, width: 101, height: 62, rx: 12, style: `fill:var(${fk ? '--ngbg' : run ? '--okbg' : '--soft'});stroke:var(${fk ? '--ng' : run ? '--ok' : '--rule'});stroke-width:${run || fk ? 3 : 2}` }), txt(x + 50, 96, t(p), 'm b', { style: 'font-size:12.5px' }), txt(x + 50, 146, t(st), 'm s b' + (st === 'stop' || st === 'bad' ? ' r' : run ? ' g' : '')));
        if (i < 3) { const go = ran && i + 1 < stop, no = ran && i + 1 === stop; S.append(arrow(x + 103, 91, x + 123, 91, 'ln ' + (no ? 'lnr' : go ? 'lng' : ''), no ? 'fr' : go ? 'fg' : 'fk')); if (chk) S.append(txt(x + 113, 40, no ? '✗' : go ? '✓' : '?', 'm l b ' + (no ? 'r' : go ? 'g' : ''))); } });
      const m = !ran ? 's0' : b < 0 ? 'ok' : !chk ? 'fooled' : b === 0 ? 'root' : 'caught'; if (ran) { if (m === 'caught' && bad === 'l') api.done(0); if (m === 'fooled') api.done(1); if (m === 'root') api.done(2); }
      view.replaceChildren(S, h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:5em' }, h('b', { class: m === 'ok' || m === 'caught' ? 'ok' : m === 's0' ? '' : 'ng' }, m === 'ok' || m === 'caught' ? '✓ ' : m === 's0' ? '' : '✗ '), t(m, { b: b > 0 ? t(P[b - 1]) : '' })));
    }
    draw();
  });

  add('services', (el, t, api) => {
    const K = 'abcdefg'.split(''), T = [3, 1, 5, 2, 4, 2, 1], B = [[], [0], [1], [2], [0], [1], [4, 5]]; let w = 0, fast = -1; const view = h('div'), seen = new Set(), run = f => { const D = T.map((v, i) => i === f ? v / 2 : v), st = [], en = [], from = []; let u = 0; D.forEach((d, i) => { if (!w) { st[i] = u; u += d; } else { const b = B[i].slice().sort((x, y) => en[y] - en[x])[0]; from[i] = b; st[i] = b === undefined ? 0 : en[b]; } en[i] = st[i] + d; }); const path = new Set(); if (w) for (let i = 6; i !== undefined; i = from[i]) path.add(i); return { st, en, path }; };
    el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('way')), pick([[0, t('w0')], [1, t('w1')]], 0, v => { w = v; draw(); }).el), h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('fast')), pick([[-1, t('none')], ...K.slice(0, 6).map((k, i) => [i, t(k)])], -1, v => { fast = v; draw(); }).el), view);
    function draw() {
      const q = run(fast), o = run(-1), S = svg(480, 290, { 'aria-label': t('aria') }), X = v => 100 + v * 19.4, tot = q.en[6]; seen.add(w); if (seen.size === 2) api.done(0); if (w && fast >= 0) api.done(tot === o.en[6] ? 1 : 2);
      for (let v = 0; v <= 18; v += 3) S.append(line(X(v), 14, X(v), 258, 'lns'), txt(X(v), 278, v, 'm s mono'));
      if (w) B.forEach((b, i) => b.forEach(j => { const on = q.path.has(i) && q.path.has(j) && q.en[j] === q.st[i]; S.append(s('path', { d: `M${X(q.en[j])},${29 + j * 35} C${X(q.en[j]) + 14},${29 + j * 35} ${X(q.st[i]) - 14},${29 + i * 35} ${X(q.st[i])},${29 + i * 35}`, class: on ? 'ln lna' : 'ln dash' })); }));
      K.forEach((k, i) => { const y = 18 + i * 35, on = q.path.has(i); S.append(txt(94, y + 17, t(k), 'e b'), s('rect', { x: X(q.st[i]), y, width: (q.en[i] - q.st[i]) * 19.4, height: 23, rx: 5, style: `fill:var(${on ? '--acc' : i === fast ? '--ok' : '--blue'})` }), txt(X(q.en[i]) + 6, y + 17, t('sec', { n: q.en[i] - q.st[i] }), 's')); });
      view.replaceChildren(h('div', { class: 'read' }, rd(t('total'), t('sec', { n: tot }))), S, h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, t(!w ? 's0' : fast < 0 ? 's1' : tot === o.en[6] ? 's2' : 's3')));
    }
    draw();
  });
})();
